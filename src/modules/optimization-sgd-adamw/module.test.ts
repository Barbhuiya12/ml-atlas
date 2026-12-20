import { describe, expect, it } from 'vitest';

function quadLoss([x, y]: [number, number]): number {
  return 0.1 * x * x + 2.5 * y * y;
}

function quadGrad([x, y]: [number, number]): [number, number] {
  return [0.2 * x, 5.0 * y];
}

function cosineWarmup(step: number, total: number, warmup: number, peak: number, minLr = 0): number {
  if (step < warmup) return peak * (step / Math.max(1, warmup));
  const p = Math.min(1, Math.max(0, (step - warmup) / Math.max(1, total - warmup)));
  return minLr + 0.5 * (peak - minLr) * (1 + Math.cos(Math.PI * p));
}

describe('optimization-sgd-adamw verification', () => {
  it('reduces loss on a narrow canyon and shows Momentum beats plain SGD', () => {
    const lr = 0.25;
    let sgd: [number, number] = [3.0, 1.0];
    let mom: [number, number] = [3.0, 1.0];
    let vMom: [number, number] = [0, 0];

    for (let i = 0; i < 40; i++) {
      const gs = quadGrad(sgd);
      sgd = [sgd[0] - lr * gs[0], sgd[1] - lr * gs[1]];

      const gm = quadGrad(mom);
      vMom = [0.85 * vMom[0] + gm[0], 0.85 * vMom[1] + gm[1]];
      mom = [mom[0] - lr * vMom[0], mom[1] - lr * vMom[1]];
    }

    expect(quadLoss(sgd)).toBeLessThan(quadLoss([3.0, 1.0]));
    expect(quadLoss(mom)).toBeLessThan(quadLoss(sgd));
  });

  it('shrinks parameters with decoupled weight decay even when gradient is zero', () => {
    let w = 2.0;
    const lr = 0.1;
    const wd = 0.1;
    w = w * (1 - lr * wd);
    expect(w).toBeCloseTo(1.98, 9);
  });

  it('matches linear warmup and cosine decay endpoints', () => {
    expect(cosineWarmup(0, 100, 10, 1e-3)).toBeCloseTo(0, 9);
    expect(cosineWarmup(10, 100, 10, 1e-3)).toBeCloseTo(1e-3, 9);
    expect(cosineWarmup(100, 100, 10, 1e-3, 1e-4)).toBeCloseTo(1e-4, 9);
  });
});
