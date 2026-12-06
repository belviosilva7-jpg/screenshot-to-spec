import { mean } from 'simple-statistics';

export type TeamMatchSample = {
  goalsFor: number;
  goalsAgainst: number;
};

export function averageGoals(samples: TeamMatchSample[]) {
  if (samples.length === 0) return null;
  return {
    scored: mean(samples.map((sample) => sample.goalsFor)),
    conceded: mean(samples.map((sample) => sample.goalsAgainst)),
    sampleSize: samples.length,
  };
}

export function poissonProbability(goals: number, expectedGoals: number) {
  if (!Number.isInteger(goals) || goals < 0 || !Number.isFinite(expectedGoals) || expectedGoals < 0) {
    throw new Error('Parâmetros inválidos para a distribuição de Poisson.');
  }
  let factorial = 1;
  for (let value = 2; value <= goals; value += 1) factorial *= value;
  return Math.exp(-expectedGoals) * expectedGoals ** goals / factorial;
}

export function outcomeProbabilities(homeExpectedGoals: number, awayExpectedGoals: number) {
  const maxGoals = 10;
  let home = 0;
  let draw = 0;
  let away = 0;
  for (let homeGoals = 0; homeGoals <= maxGoals; homeGoals += 1) {
    for (let awayGoals = 0; awayGoals <= maxGoals; awayGoals += 1) {
      const probability = poissonProbability(homeGoals, homeExpectedGoals)
        * poissonProbability(awayGoals, awayExpectedGoals);
      if (homeGoals > awayGoals) home += probability;
      else if (homeGoals === awayGoals) draw += probability;
      else away += probability;
    }
  }
  const total = home + draw + away;
  if (total <= 0) throw new Error('Não foi possível calcular probabilidades.');
  return { home: home / total, draw: draw / total, away: away / total };
}
