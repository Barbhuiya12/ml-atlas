import { describe, expect, it } from 'vitest';
import {
  Value,
  bsplineBasis,
  checkGradient,
  cosineAlphaBarSchedule,
  createRng,
  crossEntropy,
  ddpmForwardSample,
  entropy,
  frobeniusNorm,
  gramSchmidt,
  jacobiEigenSymmetric,
  jsDivergence,
  klDivergence,
  linearBetaSchedule,
  matMul,
  matSub,
  normL2,
  numericalGradient,
  numericalHessian,
  otFlowInterpolate,
  otFlowVelocity,
  powerIteration,
  reconstructRankK,
  resetValueIds,
  sampleMultivariateGaussian2D,
  scaledDotProductAttention,
  softmax,
  solveLinearSystem,
  svd2x2,
  svdSymmetric,
  transpose,
  uniformClampedKnots,
} from './mathEngine';

describe('mathEngine linear algebra & decompositions', () => {
  it('solves linear systems accurately', () => {
    const A = [
      [2, 1, -1],
      [-3, -1, 2],
      [-2, 1, 2],
    ];
    const b = [8, -11, -3];
    const x = solveLinearSystem(A, b);
    expect(x[0]).toBeCloseTo(2, 9);
    expect(x[1]).toBeCloseTo(3, 9);
    expect(x[2]).toBeCloseTo(-1, 9);
  });

  it('produces orthonormal bases with Modified Gram-Schmidt', () => {
    const vecs = [
      [3, 1, 0],
      [2, 2, 1],
      [1, -1, 2],
    ];
    const { q } = gramSchmidt(vecs, true);
    for (let i = 0; i < q.length; i++) {
      expect(normL2(q[i])).toBeCloseTo(1, 9);
      for (let j = i + 1; j < q.length; j++) {
        const dotIJ = q[i].reduce((s, v, k) => s + v * q[j][k], 0);
        expect(Math.abs(dotIJ)).toBeLessThan(1e-9);
      }
    }
  });

  it('computes symmetric eigendecomposition via Jacobi rotations', () => {
    const A = [
      [4, 1, -2],
      [1, 3, 0],
      [-2, 0, 2],
    ];
    const { eigenvalues, eigenvectors: Q } = jacobiEigenSymmetric(A);
    const Lambda = eigenvalues.map((v, i) => eigenvalues.map((_, j) => (i === j ? v : 0)));
    const recon = matMul(matMul(Q, Lambda), transpose(Q));
    expect(frobeniusNorm(matSub(A, recon))).toBeLessThan(1e-9);
  });

  it('computes exact 2x2 SVD across general, reflection, and rank-1 matrices', () => {
    const cases = [
      [
        [3, 1],
        [1, 2],
      ],
      [
        [1, 2],
        [3, 4],
      ],
      [
        [-2, 0],
        [0, 1],
      ], // reflection (negative determinant)
      [
        [2, 4],
        [1, 2],
      ], // rank-1 singular
      [
        [0, 0],
        [0, 0],
      ], // zero matrix
    ];

    for (const A of cases) {
      const { U, S, Vt } = svd2x2(A);
      const Sigma = [
        [S[0], 0],
        [0, S[1]],
      ];
      const recon = matMul(matMul(U, Sigma), Vt);
      expect(frobeniusNorm(matSub(A, recon))).toBeLessThan(1e-8);
      const UtU = matMul(transpose(U), U);
      const VtV = matMul(Vt, transpose(Vt));
      expect(Math.abs(UtU[0][1])).toBeLessThan(1e-8);
      expect(Math.abs(VtV[0][1])).toBeLessThan(1e-8);
      expect(S[0]).toBeGreaterThanOrEqual(S[1]);
    }
  });

  it('satisfies Eckart-Young-Mirsky Frobenius error on symmetric matrices', () => {
    const A = [
      [5, 2, 1, 0],
      [2, 4, 0.5, 1],
      [1, 0.5, 3, -1],
      [0, 1, -1, 2],
    ];
    const { U, S, Vt } = svdSymmetric(A);
    for (let k = 1; k <= 4; k++) {
      const Ak = reconstructRankK(U, S, Vt, k);
      const empirical = frobeniusNorm(matSub(A, Ak));
      const theoretical = Math.sqrt(S.slice(k).reduce((s, v) => s + v * v, 0));
      expect(empirical).toBeCloseTo(theoretical, 8);
    }
  });

  it('converges power iteration to the dominant eigenvalue', () => {
    const A = [
      [2, 1],
      [1, 2],
    ];
    const res = powerIteration(A);
    expect(res.eigenvalue).toBeCloseTo(3, 6);
  });
});

describe('mathEngine calculus & reverse-mode autograd', () => {
  it('matches central finite differences on a branching computation graph', () => {
    const evalGraph = (xVal: number, wVal: number, bVal: number) => {
      resetValueIds();
      const x = new Value(xVal, { label: 'x' });
      const w = new Value(wVal, { label: 'w' });
      const b = new Value(bVal, { label: 'b' });
      const z = w.mul(x, 'wx').add(b, 'z');
      const a = z.tanh('a');
      // Fan-out on w via regularization term to test adjoint accumulation
      const loss = a.sub(0.5, 'err').pow(2, 'mse').add(w.pow(2).mul(0.1), 'loss');
      loss.backward();
      return { loss: loss.data, grads: [x.grad, w.grad, b.grad] };
    };

    const point = [1.2, -0.7, 0.35];
    const analytical = evalGraph(point[0], point[1], point[2]).grads;
    const numerical = numericalGradient((p) => evalGraph(p[0], p[1], p[2]).loss, point);
    const check = checkGradient(analytical, numerical, 1e-6);
    expect(check.passed).toBe(true);
  });

  it('computes accurate symmetric numerical Hessian', () => {
    const f = (w: number[]) => 2 * w[0] * w[0] + 3 * w[0] * w[1] + 5 * w[1] * w[1];
    const H = numericalHessian(f, [1, -1]);
    expect(H[0][0]).toBeCloseTo(4, 3);
    expect(H[0][1]).toBeCloseTo(3, 3);
    expect(H[1][0]).toBeCloseTo(3, 3);
    expect(H[1][1]).toBeCloseTo(10, 3);
  });
});

describe('mathEngine probability, attention, B-splines & diffusion', () => {
  it('verifies softmax normalization and information theory identities', () => {
    const p = softmax([1, 2, 3]);
    const q = softmax([0.5, 1.5, 2]);
    expect(p.reduce((s, v) => s + v, 0)).toBeCloseTo(1, 9);
    expect(klDivergence(p, p)).toBeCloseTo(0, 9);
    expect(crossEntropy(p, q)).toBeCloseTo(entropy(p) + klDivergence(p, q), 9);
    expect(jsDivergence(p, q)).toBeCloseTo(jsDivergence(q, p), 9);
  });

  it('samples reproducibly from 2D Gaussian RNG', () => {
    const r1 = createRng(42);
    const r2 = createRng(42);
    expect(sampleMultivariateGaussian2D(r1, [1, -1], [[2, 0.5], [0.5, 1]])).toEqual(
      sampleMultivariateGaussian2D(r2, [1, -1], [[2, 0.5], [0.5, 1]])
    );
  });

  it('ensures attention weight rows sum to 1', () => {
    const Q = [
      [1, 0],
      [0, 1],
    ];
    const K = [
      [1, 0.5],
      [0.2, 1],
    ];
    const V = [
      [1, 2],
      [3, 4],
    ];
    const { weights } = scaledDotProductAttention(Q, K, V);
    for (const row of weights) {
      expect(row.reduce((s, v) => s + v, 0)).toBeCloseTo(1, 9);
    }
  });

  it('satisfies Cox-de Boor B-spline partition of unity', () => {
    const numCtrl = 6;
    const degree = 3;
    const knots = uniformClampedKnots(numCtrl, degree);
    for (const t of [0, 0.15, 0.4, 0.72, 1]) {
      let sum = 0;
      for (let i = 0; i < numCtrl; i++) {
        const b = bsplineBasis(i, degree, t, knots);
        expect(b).toBeGreaterThanOrEqual(-1e-12);
        sum += b;
      }
      expect(sum).toBeCloseTo(1, 9);
    }
  });

  it('verifies diffusion schedule bounds and OT flow endpoints', () => {
    const lin = linearBetaSchedule(100);
    expect(lin.alphaBars[0]).toBeGreaterThan(lin.alphaBars[99]);
    const cos = cosineAlphaBarSchedule(100);
    expect(cos.alphaBars[0]).toBeGreaterThan(cos.alphaBars[99]);

    const x0 = [1, -2];
    const x1 = [4, 6];
    expect(ddpmForwardSample(x0, [0, 0], 1)).toEqual([1, -2]);
    expect(otFlowInterpolate(x0, x1, 0)).toEqual(x0);
    expect(otFlowInterpolate(x0, x1, 1)).toEqual(x1);
    expect(otFlowVelocity(x0, x1)).toEqual([3, 8]);
  });
});
