import { describe, expect, it } from 'vitest';
import { averageGoals, outcomeProbabilities, poissonProbability } from '@/lib/statistics';

describe('Statistical calculations', () => {
  it('returns no averages when there is no match sample', () => {
    expect(averageGoals([])).toBeNull();
  });

  it('calculates scored and conceded averages from real samples', () => {
    expect(averageGoals([{ goalsFor: 2, goalsAgainst: 1 }, { goalsFor: 0, goalsAgainst: 3 }]))
      .toEqual({ scored: 1, conceded: 2, sampleSize: 2 });
  });

  it('calculates the Poisson probability for zero goals', () => {
    expect(poissonProbability(0, 1)).toBeCloseTo(Math.exp(-1));
  });

  it('returns normalized 1X2 probabilities', () => {
    const probabilities = outcomeProbabilities(1.4, 0.9);
    expect(probabilities.home + probabilities.draw + probabilities.away).toBeCloseTo(1);
    expect(probabilities.home).toBeGreaterThan(probabilities.away);
  });

  it('rejects invalid expected goals', () => {
    expect(() => poissonProbability(1, -1)).toThrow();
  });
});
