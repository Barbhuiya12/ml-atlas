import { describe, expect, it } from 'vitest';
import { createRng, sampleMultivariateGaussian2D } from '../../lib/mathEngine';

function bayesPosterior(prior: number, sensitivity: number, falseAlarm: number): number {
  const tp = prior * sensitivity;
  const fp = (1 - prior) * falseAlarm;
  return tp / (tp + fp);
}

function gaussian1dPdf(x: number, mu: number, sigma: number): number {
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

function coinMleAndMap(heads: number, tails: number, alpha: number) {
  const mle = heads / (heads + tails);
  const map = (heads + alpha - 1) / (heads + tails + 2 * alpha - 2);
  return { mle, map };
}

describe('probability-gaussians-bayes verification', () => {
  it("computes Bayes' rule accurately for the base-rate paradox", () => {
    // 1% prevalence, 95% sensitivity, 5% false positive rate -> 0.0095 / (0.0095 + 0.0495)
    expect(bayesPosterior(0.01, 0.95, 0.05)).toBeCloseTo(0.0095 / 0.059, 6);
    expect(bayesPosterior(0.5, 0.9, 0.1)).toBeCloseTo(0.9, 6);
  });

  it('produces symmetric normalized 1D Gaussian densities and reproducible 2D samples', () => {
    expect(gaussian1dPdf(1.5, 0, 1)).toBeCloseTo(gaussian1dPdf(-1.5, 0, 1), 10);
    // Numerical integral on [-6, 6] should be ~1
    const dx = 0.01;
    let area = 0;
    for (let x = -6; x <= 6; x += dx) area += gaussian1dPdf(x, 0, 1) * dx;
    expect(area).toBeCloseTo(1, 3);

    const rng1 = createRng(7);
    const rng2 = createRng(7);
    const s1 = sampleMultivariateGaussian2D(rng1, [0, 0], [[1, 0.6], [0.6, 1]]);
    const s2 = sampleMultivariateGaussian2D(rng2, [0, 0], [[1, 0.6], [0.6, 1]]);
    expect(s1).toEqual(s2);
  });

  it('shows MAP shrinks extreme MLE coin-flip estimates toward 0.5', () => {
    const res = coinMleAndMap(3, 0, 2);
    expect(res.mle).toBeCloseTo(1.0, 9);
    expect(res.map).toBeCloseTo(4 / 5, 9); // 0.80 instead of overconfident 1.00

    // With flat prior alpha=1, MAP equals MLE exactly
    const flat = coinMleAndMap(3, 2, 1);
    expect(flat.map).toBeCloseTo(flat.mle, 9);
  });
});
