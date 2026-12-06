import { z } from 'zod';
import { supabaseAdmin } from '@/integrations/supabase/client.server';

const team = z.object({ id: z.number().optional(), name: z.string() });
const fixture = z.object({
  id: z.number(),
  utcDate: z.string(),
  status: z.string(),
  lastUpdated: z.string().optional(),
  area: z.object({ name: z.string() }).optional(),
  competition: z.object({ name: z.string(), code: z.string().nullable().optional() }),
  homeTeam: team,
  awayTeam: team,
  score: z.object({ fullTime: z.object({ home: z.number().nullable(), away: z.number().nullable() }) }),
});

async function providerRead<T>(path: string, schema: z.ZodType<T>): Promise<T> {
  const token = process.env['API_AUTH_TOKEN'];
  if (!token) throw new Error('Falta configurar API_AUTH_TOKEN no servidor.');
  const response = await fetch(`https://api.football-data.org/v4/${path}`, {
    headers: { 'X-Auth-Token': token, Accept: 'application/json' },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) {
    const detail = response.status === 403
      ? 'A subscrição não permite este recurso ou competição.'
      : response.status === 429
        ? 'Limite de pedidos do fornecedor atingido. Tente novamente mais tarde.'
        : `O fornecedor respondeu com o estado ${response.status}.`;
    console.error(`football-data.org [${response.status}]`);
    throw new Error(detail);
  }
  return schema.parse(await response.json());
}

export async function syncFootball() {
  const now = new Date();
  const from = new Date(now);
  from.setUTCDate(from.getUTCDate() - 1);
  const to = new Date(now);
  to.setUTCDate(to.getUTCDate() + 7);
  const dateFrom = from.toISOString().slice(0, 10);
  const dateTo = to.toISOString().slice(0, 10);

  try {
    const historyFrom = new Date(now);
    historyFrom.setUTCDate(historyFrom.getUTCDate() - 365);
    const historyDateFrom = historyFrom.toISOString().slice(0, 10);
    const historyDateTo = now.toISOString().slice(0, 10);

    // Jogos futuros e catálogo de competições são essenciais. O histórico é opcional:
    // alguns planos do fornecedor bloqueiam consultas históricas e isso não pode
    // impedir a atualização dos próximos jogos.
    const [payload, coverage] = await Promise.all([
      providerRead(
        `matches?dateFrom=${dateFrom}&dateTo=${dateTo}`,
        z.object({ matches: z.array(fixture) }),
      ),
      providerRead(
        'competitions',
        z.object({
          competitions: z.array(z.object({
            id: z.number(),
            name: z.string(),
            code: z.string().nullable(),
            area: z.object({ name: z.string() }).optional(),
          })),
        }),
      ),
    ]);

    let historyMatches: z.infer<typeof fixture>[] = [];
    let historyWarning: string | null = null;
    try {
      const history = await providerRead(
        `matches?dateFrom=${historyDateFrom}&dateTo=${historyDateTo}&status=FINISHED&limit=500`,
        z.object({ matches: z.array(fixture) }),
      );
      historyMatches = history.matches;
    } catch (error) {
      historyWarning = error instanceof Error ? error.message : 'Histórico indisponível no fornecedor.';
      console.warn('[FootScope] Histórico não atualizado; os jogos futuros continuam a sincronizar.');
    }

    const stamp = new Date().toISOString();
    const uniqueMatches = new Map(
      [...historyMatches, ...payload.matches].map((match) => [match.id, match]),
    );
    const rows = [...uniqueMatches.values()].map((match) => ({
      id: match.id,
      source_id: 'football-data',
      home_team: match.homeTeam.name,
      away_team: match.awayTeam.name,
      home_team_id: match.homeTeam.id ?? null,
      away_team_id: match.awayTeam.id ?? null,
      competition: match.competition.name,
      competition_code: match.competition.code ?? null,
      country: match.area?.name ?? null,
      kickoff: match.utcDate,
      status: match.status,
      home_score: match.score.fullTime.home,
      away_score: match.score.fullTime.away,
      provider_updated_at: match.lastUpdated ?? null,
      verified_at: stamp,
      updated_at: stamp,
    }));

    if (rows.length) {
      const { error } = await supabaseAdmin.from('matches').upsert(rows, { onConflict: 'id' });
      if (error) throw error;
    }

    const { error: sourceError } = await supabaseAdmin.from('data_sources').update({
      enabled: true,
      status: 'connected',
      last_sync_at: stamp,
      coverage: coverage.competitions,
    }).eq('id', 'football-data');
    if (sourceError) throw sourceError;

    const { error: logError } = await supabaseAdmin.from('sync_logs').insert({
      source_id: 'football-data',
      status: 'success',
      found: rows.length,
      updated: rows.length,
    });
    if (logError) throw logError;

    return { found: rows.length, updated: rows.length, competitions: coverage.competitions.length, historyWarning, at: stamp };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha desconhecida na sincronização.';
    await supabaseAdmin.from('sync_logs').insert({ source_id: 'football-data', status: 'error', error: message });
    await supabaseAdmin.from('data_sources').update({ status: 'error' }).eq('id', 'football-data');
    throw error;
  }
}
