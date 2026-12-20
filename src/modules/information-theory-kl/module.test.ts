import { describe, expect, it } from 'vitest';
import { crossEntropy, entropy, jsDivergence, klDivergence } from '../../lib/mathEngine';

const LOG2 = Math.log(2);

describe('information-theory-kl verification', () => {
  it('computes exact Shannon entropy bounds in bits', () => {
    const certain = [1, 0, 0, 0];
    const uniform4 = [0.25, 0.25, 0.25, 0.25];
    const weather = [0.5, 0.25, 0.125, 0.125];

    expect(entropy(certain) / LOG2).toBeCloseTo(0, 9);
    expect(entropy(uniform4) / LOG2).toBeCloseTo(2.0, 9);
    expect(entropy(weather) / LOG2).toBeCloseTo(1.75, 9);
  });

  it('satisfies H(p, q) = H(p) + D_KL(p || q) and non-negativity', () => {
    const p = [0.7, 0.2, 0.1];
    const q = [0.3, 0.5, 0.2];

    const h = entropy(p) / LOG2;
    const ce = crossEntropy(p, q) / LOG2;
    const kl = klDivergence(p, q) / LOG2;

    expect(kl).toBeGreaterThanOrEqual(0);
    expect(ce).toBeCloseTo(h + kl, 9);
  });

  it('shows KL divergence is asymmetric while JS divergence is symmetric', () => {
    const p = [0.9, 0.1];
    const q = [0.5, 0.5];
    expect(klDivergence(p, q)).not.toBeCloseTo(klDivergence(q, p), 3);
    expect(jsDivergence(p, q)).toBeCloseTo(jsDivergence(q, p), 9);
  });
});
