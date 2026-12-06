import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { averageGoals, outcomeProbabilities, poissonProbability } from '@/lib/statistics';

export const analyzeMatch = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ matchId: z.number().int().positive() }))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: match, error: matchError } = await supabaseAdmin
      .from('matches')
      .select('id,home_team,away_team,competition,kickoff,status')
      .eq('id', data.matchId)
      .maybeSingle();

    if (matchError) throw new Error('Não foi possível consultar este jogo.');
    if (!match) throw new Error('Jogo não encontrado.');
    if (new Date(match.kickoff).getTime() <= Date.now()) {
      throw new Error('A análise pré-jogo só está disponível antes do início da partida.');
    }

    const { data: history, error: historyError } = await supabaseAdmin
      .from('matches')
      .select('home_team,away_team,home_score,away_score,kickoff,status,competition')
      .eq('status', 'FINISHED')
      .lt('kickoff', match.kickoff)
      .not('home_score', 'is', null)
      .not('away_score', 'is', null)
      .order('kickoff', { ascending: false })
      .limit(1000);

    if (historyError) throw new Error('Não foi possível consultar o histórico de resultados.');
    const rows = history ?? [];
    const samplesFor = (teamName: string) => rows
      .filter((row) => row.home_team.toLocaleLowerCase() === teamName.toLocaleLowerCase()
        || row.away_team.toLocaleLowerCase() === teamName.toLocaleLowerCase())
      .slice(0, 10)
      .map((row) => row.home_team.toLocaleLowerCase() === teamName.toLocaleLowerCase()
        ? { goalsFor: row.home_score!, goalsAgainst: row.away_score! }
        : { goalsFor: row.away_score!, goalsAgainst: row.home_score! });

    const homeSamples = samplesFor(match.home_team);
    const awaySamples = samplesFor(match.away_team);
    const homeAverage = averageGoals(homeSamples);
    const awayAverage = averageGoals(awaySamples);

    if (!homeAverage || !awayAverage || homeSamples.length < 5 || awaySamples.length < 5) {
      return {
        available: false as const,
        reason: 'Ainda não existem pelo menos cinco jogos anteriores com resultado confirmado para cada equipa na base de dados.',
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
    const confidence = homeSamples.length >= 8 && awaySamples.length >= 8 ? 'Boa' : 'Limitada';
    const roundPercent = (value: number) => Math.round(value * 1000) / 10;

    return {
      available: true as const,
      homeTeam: match.home_team,
      awayTeam: match.away_team,
      competition: match.competition,
      kickoff: match.kickoff,
      model: 'Poisson + médias recentes | versão 1.0',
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
      explanation: 'Estimativa calculada a partir dos últimos jogos concluídos disponíveis para cada equipa. Não é garantia de resultado.',
    };
  });
