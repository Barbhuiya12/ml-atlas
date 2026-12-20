import { describe, expect, it } from 'vitest';
import {
  dot,
  frobeniusNorm,
  gramSchmidt,
  matMul,
  matSub,
  normL2,
  reconstructRankK,
  svd2x2,
  svdSymmetric,
  transpose,
} from '../../lib/mathEngine';

describe('linear-algebra-svd module verification', () => {
  it('reconstructs arbitrary, reflected, and rank-deficient 2x2 matrices exactly', () => {
    const matrices = [
      [
        [1.8, 0.8],
        [0.4, 1.2],
      ],
      [
        [1.0, 1.2],
        [0.0, 1.0],
      ], // shear
      [
        [-1.5, 0.3],
        [0.4, 0.9],
      ], // reflection
      [
        [1.5, 0.75],
        [1.0, 0.5],
      ], // rank-1
    ];

    for (const A of matrices) {
      const { U, S, Vt, det } = svd2x2(A);
      const Sigma = [
        [S[0], 0],
        [0, S[1]],
      ];
      const recon = matMul(matMul(U, Sigma), Vt);
      expect(frobeniusNorm(matSub(A, recon))).toBeLessThan(1e-8);
      // |det(A)| == sigma_1 * sigma_2
      expect(Math.abs(det ?? 0)).toBeCloseTo(S[0] * S[1], 8);
    }
  });

  it('keeps orthogonality error tiny with Modified Gram-Schmidt', () => {
    const v1 = [1.4, 0.5];
    const v2 = [0.6, 1.3];
    const { q, r } = gramSchmidt([v1, v2], true);
    expect(normL2(q[0])).toBeCloseTo(1, 9);
    expect(normL2(q[1])).toBeCloseTo(1, 9);
    expect(Math.abs(dot(q[0], q[1]))).toBeLessThan(1e-9);

    // Reconstruct A = Q * R where columns of A are v1, v2
    const Q = [
      [q[0][0], q[1][0]],
      [q[0][1], q[1][1]],
    ];
    const A = [
      [v1[0], v2[0]],
      [v1[1], v2[1]],
    ];
    expect(frobeniusNorm(matSub(A, matMul(Q, r)))).toBeLessThan(1e-9);
  });

  it('satisfies Eckart-Young Frobenius error identity on 4x4 symmetric matrices', () => {
    const A = [
      [4.0, 1.2, 0.4, 0.1],
      [1.2, 3.0, 0.8, -0.3],
      [0.4, 0.8, 2.2, 0.6],
      [0.1, -0.3, 0.6, 0.9],
    ];
    const { U, S, Vt } = svdSymmetric(A);
    const UtU = matMul(transpose(U), U);
    for (let i = 0; i < 4; i++) {
      expect(UtU[i][i]).toBeCloseTo(1, 8);
    }
    for (let k = 1; k <= 4; k++) {
      const Ak = reconstructRankK(U, S, Vt, k);
      const err = frobeniusNorm(matSub(A, Ak));
      const tail = Math.sqrt(S.slice(k).reduce((acc, s) => acc + s * s, 0));
      expect(err).toBeCloseTo(tail, 8);
    }
  });
});
