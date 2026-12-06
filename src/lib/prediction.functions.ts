import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { averageGoals, outcomeProbabilities, poissonProbability } from '@/lib/statistics';

const apiMatch = z.object({
  id: z.number(),
  utcDate: z.string(),
  status: z.string(),
  lastUpdated: z.string().optional(),
  area: z.object({ name: z.string() }).optional(),
  competition: z.object({ name: z.string(), code: z.string().nullable().optional() }),
  homeTeam: z.object({ id: z.number().optional(), name: z.string() }),
  awayTeam: z.object({ id: z.number().optional(), name: z.string() }),
  score: z.object({ fullTime: z.object({ home: z.number().nullable(), away: z.number().nullable() }) }),
});

export const analyzeMatch = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ matchId: z.number().int().positive() }))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: match, error: matchError } = await supabaseAdmin
      .from('matches')
      .select('id,home_team,away_team,home_team_id,away_team_id,competition,competition_code,kickoff,status')
      .eq('id', data.matchId)
      .maybeSingle();

    if (matchError) throw new Error('Não foi possível consultar este jogo.');
    if (!match) throw new Error('Jogo não encontrado.');
    if (new Date(match.kickoff).getTime() <= Date.now()) {
      throw new Error('A análise pré-jogo só está disponível antes do início da partida.');
    }

    // Primeiro garantir histórico real da mesma competição. A consulta é feita
    // no momento da análise para não depender de uma tabela histórica vazia.
    const token = process.env['API_AUTH_TOKEN'];
    if (match.competition_code && token) {
      const from = new Date(match.kickoff);
      from.setUTCDate(from.getUTCDate() - 365);
      const dateFrom = from.toISOString().slice(0, 10);
      const dateTo = new Date(match.kickoff).toISOString().slice(0, 10);
      const response = await fetch(
        `https://api.football-data.org/v4/competitions/${encodeURIComponent(match.competition_code)}/matches?dateFrom=${dateFrom}&dateTo=${dateTo}&status=FINISHED&limit=500`,
        { headers: { 'X-Auth-Token': token, Accept: 'application/json' }, signal: AbortSignal.timeout(20000) },
      );
      if (response.ok) {
        const payload = z.object({ matches: z.array(apiMatch) }).parse(await response.json());
        const stamp = new Date().toISOString();
        const historyRows = payload.matches.map((item) => ({
          id: item.id,
          source_id: 'football-data',
          home_team: item.homeTeam.name,
          away_team: item.awayTeam.name,
          home_team_id: item.homeTeam.id ?? null,
          away_team_id: item.awayTeam.id ?? null,
          competition: item.competition.name,
          competition_code: item.competition.code ?? match.competition_code,
          country: item.area?.name ?? null,
          kickoff: item.utcDate,
          status: item.status,
          home_score: item.score.fullTime.home,
          away_score: item.score.fullTime.away,
          provider_updated_at: item.lastUpdated ?? null,
          verified_at: stamp,
          updated_at: stamp,
        }));
        if (historyRows.length) {
          const { error } = await supabaseAdmin.from('matches').upsert(historyRows, { onConflict: 'id' });
          if (error) console.error('[FootScope] Não foi possível guardar o histórico importado:', error.message);
        }
      } else {
        console.warn(`[FootScope] Histórico da competição indisponível: HTTP ${response.status}`);
      }
    }

    const { data: history, error: historyError } = await supabaseAdmin
      .from('matches')
      .select('home_team,away_team,home_score,away_score,kickoff,status,competition')
      .eq('status', 'FINISHED')
      .eq('competition', match.competition)
      .lt('kickoff', match.kickoff)
      .not('home_score', 'is', null)
      .not('away_score', 'is', null)
      .order('kickoff', { ascending: false })
      .limit(1000);

    if (historyError) throw new Error('Não foi possível consultar o histórico de resultados.');
    const rows = history ?? [];
    const same = (a: string, b: string) => a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase();
    const samplesFor = (teamName: string) => rows
      .filter((row) => same(row.home_team, teamName) || same(row.away_team, teamName))
      .slice(0, 10)
      .map((row) => same(row.home_team, teamName)
        ? { goalsFor: row.home_score!, goalsAgainst: row.away_score! }
        : { goalsFor: row.away_score!, goalsAgainst: row.home_score! });

    const homeAll = samplesFor(match.home_team);
    const awayAll = samplesFor(match.away_team);
    const homeVenue = rows.filter((row) => same(row.home_team, match.home_team)).slice(0, 8)
      .map((row) => ({ goalsFor: row.home_score!, goalsAgainst: row.away_score! }));
    const awayVenue = rows.filter((row) => same(row.away_team, match.away_team)).slice(0, 8)
      .map((row) => ({ goalsFor: row.away_score!, goalsAgainst: row.home_score! }));
    const homeSamples = homeVenue.length >= 3 ? homeVenue : homeAll;
    const awaySamples = awayVenue.length >= 3 ? awayVenue : awayAll;

    // Não fabricar percentagens a partir de médias genéricas quando não há
    // qualquer resultado anterior das duas equipas nesta competição.
    if (homeSamples.length === 0 || awaySamples.length === 0) {
      return {
        available: false as const,
        reason: 'Ainda não há histórico suficiente das duas equipas nesta competição. A fonte de dados não devolveu resultados anteriores; não vamos inventar percentagens.',
        homeTeam: match.home_team,
        awayTeam: match.away_team,
        homeSampleSize: homeSamples.length,
        awaySampleSize: awaySamples.length,
        competition: match.competition,
      };
    }

    const homeAverage = averageGoals(homeSamples);
    const awayAverage = averageGoals(awaySamples);
    if (!homeAverage || !awayAverage) {
      return {
        available: false as const,
        reason: 'Não existem dados estatísticos válidos para calcular esta previsão.',
        homeTeam: match.home_team,
        awayTeam: match.away_team,
        homeSampleSize: homeSamples.length,
        awaySampleSize: awaySamples.length,
      };
    }

    const homeExpected = Math.max(0.15, Math.min(4.5, ((homeAverage.scored + awayAverage.conceded) / 2) * 1.08));
    const awayExpected = Math.max(0.15, Math.min(4.5, (awayAverage.scored + homeAverage.conceded) / 2));
    const outcomes = outcomeProbabilities(homeExpected, awayExpected);
    let over25 = 0;
    let bothScore = 0;
    const scorelines: { home: number; away: number; probability: number }[] = [];
    for (let h = 0; h <= 8; h += 1) {
      for (let a = 0; a <= 8; a += 1) {
        const probability = poissonProbability(h, homeExpected) * poissonProbability(a, awayExpected);
        if (h + a >= 3) over25 += probability;
        if (h > 0 && a > 0) bothScore += probability;
        scorelines.push({ home: h, away: a, probability });
      }
    }
    scorelines.sort((a, b) => b.probability - a.probability);
    const confidence = homeSamples.length >= 8 && awaySamples.length >= 8
      ? 'Boa'
      : homeSamples.length >= 5 && awaySamples.length >= 5 ? 'Moderada' : 'Baixa';
    const roundPercent = (value: number) => Math.round(value * 1000) / 10;

    return {
      available: true as const,
      homeTeam: match.home_team,
      awayTeam: match.away_team,
      competition: match.competition,
      kickoff: match.kickoff,
      model: 'Poisson + últimos resultados da competição + desempenho casa/fora',
      confidence,
      sampleSize: { home: homeSamples.length, away: awaySamples.length },
      expectedGoals: { home: Math.round(homeExpected * 100) / 100, away: Math.round(awayExpected * 100) / 100 },
      probabilities: {
        home: roundPercent(outcomes.home),
        draw: roundPercent(outcomes.draw),
        away: roundPercent(outcomes.away),
        over25: roundPercent(over25),
        under25: roundPercent(1 - over25),
        bothScore: roundPercent(bothScore),
        notBothScore: roundPercent(1 - bothScore),
      },
      mostLikelyScore: scorelines[0] ? `${scorelines[0].home}-${scorelines[0].away}` : '—',
      alternatives: scorelines.slice(1, 4).map((score) => ({
        score: `${score.home}-${score.away}`,
        probability: roundPercent(score.probability),
      })),
      explanation: 'Cálculo baseado nos últimos resultados reais disponíveis das equipas na mesma competição. Quando existem pelo menos três jogos no respetivo estádio, essa amostra é priorizada. Probabilidades não garantem resultados.',
    };
  });
