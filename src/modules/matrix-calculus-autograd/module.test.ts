import { describe, expect, it } from 'vitest';
import {
  Value,
  checkGradient,
  jacobiEigenSymmetric,
  numericalGradient,
  numericalHessian,
  resetValueIds,
  solveLinearSystem,
  vecScale,
} from '../../lib/mathEngine';

describe('matrix-calculus-autograd module verification', () => {
  it('matches finite differences for Single Neuron MSE with L2 fan-out', () => {
    const build = (x: number, w: number, b: number) => {
      resetValueIds();
      const vx = new Value(x, { label: 'x' });
      const vw = new Value(w, { label: 'w' });
      const vb = new Value(b, { label: 'b' });
      const pred = vw.mul(vx, 'wx').add(vb, 'z').tanh('a');
      const err = pred.sub(0.6, 'err');
      const reg = vw.pow(2, 'w²').mul(0.2, 'reg');
      const loss = err.pow(2, 'mse').add(reg, 'L');
      loss.backward();
      return { loss: loss.data, grads: [vx.grad, vw.grad, vb.grad] };
    };

    const p = [1.1, 0.8, -0.3];
    const ana = build(p[0], p[1], p[2]).grads;
    const num = numericalGradient((q) => build(q[0], q[1], q[2]).loss, p);
    expect(checkGradient(ana, num, 1e-6).passed).toBe(true);
  });

  it('matches finite differences for 2-class softmax cross-entropy loss', () => {
    const build = (z1: number, z2: number) => {
      resetValueIds();
      const vz1 = new Value(z1, { label: 'z₁' });
      const vz2 = new Value(z2, { label: 'z₂' });
      const e1 = vz1.exp('e₁');
      const e2 = vz2.exp('e₂');
      const sum = e1.add(e2, 'Σe');
      const p1 = e1.div(sum, 'p₁');
      const loss = p1.log('ln(p₁)').neg('L');
      loss.backward();
      return { loss: loss.data, grads: [vz1.grad, vz2.grad] };
    };

    const p = [0.7, 1.4];
    const ana = build(p[0], p[1]).grads;
    const num = numericalGradient((q) => build(q[0], q[1]).loss, p);
    expect(checkGradient(ana, num, 1e-6).passed).toBe(true);

    // Analytical softmax-CE gradient for target y=(1,0): [p1 - 1, p2]
    const s1 = Math.exp(p[0]) / (Math.exp(p[0]) + Math.exp(p[1]));
    expect(ana[0]).toBeCloseTo(s1 - 1, 9);
    expect(ana[1]).toBeCloseTo(1 - s1, 9);
  });

  it('classifies convex and saddle Hessians and jumps to exact quadratic optimum via Newton step', () => {
    const bowl = (w: number[]) => 1.5 * w[0] * w[0] + 0.5 * w[0] * w[1] + 2.5 * w[1] * w[1];
    const w0 = [1.4, -0.9];
    const g = numericalGradient(bowl, w0);
    const H = numericalHessian(bowl, w0);
    const { eigenvalues: eigsBowl } = jacobiEigenSymmetric(H);
    expect(eigsBowl[0]).toBeGreaterThan(0);
    expect(eigsBowl[1]).toBeGreaterThan(0);

    // Newton step on pure quadratic lands directly at origin [0, 0]
    const step = vecScale(solveLinearSystem(H, g), -1);
    expect(w0[0] + step[0]).toBeCloseTo(0, 4);
    expect(w0[1] + step[1]).toBeCloseTo(0, 4);

    // Hyperbolic saddle has eigenvalues of opposite sign
    const saddle = (w: number[]) => w[0] * w[0] - w[1] * w[1];
    const { eigenvalues: eigsSaddle } = jacobiEigenSymmetric(numericalHessian(saddle, [0, 0]));
    expect(eigsSaddle[0]).toBeGreaterThan(0);
    expect(eigsSaddle[1]).toBeLessThan(0);
  });
});
