/**
 * Pure TypeScript numerical engine powering ML Atlas interactive labs and tests.
 * Zero external runtime dependencies so every module stays lightweight and testable.
 */

export type Vec = number[];
export type Mat = number[][];

export const EPS = 1e-12;

// ---------------------------------------------------------------------------
// Vector & Matrix Fundamentals
// ---------------------------------------------------------------------------

export function vecAdd(a: Vec, b: Vec): Vec {
  if (a.length !== b.length) throw new Error(`vecAdd dimension mismatch: ${a.length} vs ${b.length}`);
  return a.map((v, i) => v + b[i]);
}

export function vecSub(a: Vec, b: Vec): Vec {
  if (a.length !== b.length) throw new Error(`vecSub dimension mismatch: ${a.length} vs ${b.length}`);
  return a.map((v, i) => v - b[i]);
}

export function vecScale(a: Vec, s: number): Vec {
  return a.map((v) => v * s);
}

export function dot(a: Vec, b: Vec): number {
  if (a.length !== b.length) throw new Error(`dot dimension mismatch: ${a.length} vs ${b.length}`);
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
  return sum;
}

export function normL2(a: Vec): number {
  return Math.sqrt(dot(a, a));
}

export function normL1(a: Vec): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += Math.abs(a[i]);
  return sum;
}

export function normalize(a: Vec, tol = EPS): Vec {
  const n = normL2(a);
  if (n < tol) return a.map(() => 0);
  return vecScale(a, 1 / n);
}

export function projectOnto(u: Vec, onto: Vec, tol = EPS): Vec {
  const denom = dot(onto, onto);
  if (denom < tol) return onto.map(() => 0);
  return vecScale(onto, dot(u, onto) / denom);
}

export function identity(n: number): Mat {
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
}

export function zeros(rows: number, cols: number): Mat {
  return Array.from({ length: rows }, () => Array(cols).fill(0));
}

export function transpose(A: Mat): Mat {
  if (A.length === 0) return [];
  const rows = A.length;
  const cols = A[0].length;
  const out = zeros(cols, rows);
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      out[j][i] = A[i][j];
    }
  }
  return out;
}

export function matMul(A: Mat, B: Mat): Mat {
  const m = A.length;
  const k = A[0]?.length ?? 0;
  const kB = B.length;
  const n = B[0]?.length ?? 0;
  if (k !== kB) throw new Error(`matMul shape mismatch: (${m}x${k}) * (${kB}x${n})`);
  const out = zeros(m, n);
  for (let i = 0; i < m; i++) {
    for (let p = 0; p < k; p++) {
      const aip = A[i][p];
      if (aip === 0) continue;
      for (let j = 0; j < n; j++) {
        out[i][j] += aip * B[p][j];
      }
    }
  }
  return out;
}

export function matVec(A: Mat, x: Vec): Vec {
  const m = A.length;
  const n = A[0]?.length ?? 0;
  if (n !== x.length) throw new Error(`matVec shape mismatch: (${m}x${n}) * (${x.length})`);
  const out = new Array<number>(m).fill(0);
  for (let i = 0; i < m; i++) {
    let s = 0;
    for (let j = 0; j < n; j++) s += A[i][j] * x[j];
    out[i] = s;
  }
  return out;
}

export function trace(A: Mat): number {
  const n = Math.min(A.length, A[0]?.length ?? 0);
  let s = 0;
  for (let i = 0; i < n; i++) s += A[i][i];
  return s;
}

export function det2x2(A: Mat): number {
  return A[0][0] * A[1][1] - A[0][1] * A[1][0];
}

export function frobeniusNorm(A: Mat): number {
  let s = 0;
  for (let i = 0; i < A.length; i++) {
    for (let j = 0; j < A[i].length; j++) {
      s += A[i][j] * A[i][j];
    }
  }
  return Math.sqrt(s);
}

export function matSub(A: Mat, B: Mat): Mat {
  return A.map((row, i) => row.map((v, j) => v - B[i][j]));
}

export function outer(u: Vec, v: Vec): Mat {
  return u.map((ui) => v.map((vj) => ui * vj));
}

export function getColumn(A: Mat, j: number): Vec {
  return A.map((row) => row[j]);
}

export function solveLinearSystem(A: Mat, b: Vec): Vec {
  const n = A.length;
  if (n === 0 || b.length !== n) throw new Error('Invalid dimensions for solveLinearSystem');
  const M: Mat = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxAbs = Math.abs(M[col][col]);
    for (let row = col + 1; row < n; row++) {
      const val = Math.abs(M[row][col]);
      if (val > maxAbs) {
        maxAbs = val;
        pivotRow = row;
      }
    }
    if (maxAbs < EPS) {
      throw new Error('Matrix is singular or nearly singular');
    }
    if (pivotRow !== col) {
      [M[col], M[pivotRow]] = [M[pivotRow], M[col]];
    }
    const pivot = M[col][col];
    for (let row = col + 1; row < n; row++) {
      const factor = M[row][col] / pivot;
      for (let j = col; j <= n; j++) {
        M[row][j] -= factor * M[col][j];
      }
    }
  }

  const x = new Array<number>(n).fill(0);
  for (let row = n - 1; row >= 0; row--) {
    let sum = M[row][n];
    for (let j = row + 1; j < n; j++) {
      sum -= M[row][j] * x[j];
    }
    x[row] = sum / M[row][row];
  }
  return x;
}

// ---------------------------------------------------------------------------
// Orthogonalization & Matrix Decompositions
// ---------------------------------------------------------------------------

export interface GramSchmidtStep {
  index: number;
  original: Vec;
  projections: { ontoIndex: number; coeff: number; vector: Vec }[];
  residual: Vec;
  norm: number;
  unit: Vec;
}

export interface GramSchmidtResult {
  q: Vec[];
  r: Mat;
  steps: GramSchmidtStep[];
}

export function gramSchmidt(vectors: Vec[], modified = true, tol = 1e-10): GramSchmidtResult {
  const k = vectors.length;
  const r = zeros(k, k);
  const q: Vec[] = [];
  const steps: GramSchmidtStep[] = [];

  for (let j = 0; j < k; j++) {
    const orig = [...vectors[j]];
    let v = [...vectors[j]];
    const projections: GramSchmidtStep['projections'] = [];

    for (let i = 0; i < j; i++) {
      const ref = modified ? v : orig;
      const coeff = dot(q[i], ref);
      r[i][j] = coeff;
      const proj = vecScale(q[i], coeff);
      projections.push({ ontoIndex: i, coeff, vector: proj });
      v = vecSub(v, proj);
    }

    const n = normL2(v);
    r[j][j] = n;
    const unit = n > tol ? vecScale(v, 1 / n) : v.map(() => 0);
    q.push(unit);
    steps.push({ index: j, original: orig, projections, residual: v, norm: n, unit });
  }

  return { q, r, steps };
}

export interface EigenResult {
  eigenvalues: number[];
  /** Matrix Q whose columns are unit eigenvectors: A = Q diag(eigenvalues) Q^T */
  eigenvectors: Mat;
}

/**
 * Symmetric eigendecomposition via Jacobi rotations.
 * Returns eigenvalues sorted descending and orthonormal eigenvector columns.
 */
export function jacobiEigenSymmetric(input: Mat, maxIter = 100, tol = 1e-12): EigenResult {
  const n = input.length;
  if (n === 0 || input[0].length !== n) {
    throw new Error('jacobiEigenSymmetric requires a non-empty square matrix');
  }
  const A: Mat = input.map((row, i) =>
    row.map((_, j) => 0.5 * (input[i][j] + input[j][i]))
  );
  const V: Mat = identity(n);

  for (let iter = 0; iter < maxIter * n; iter++) {
    let p = 0;
    let q = 1;
    let maxOff = 0;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const val = Math.abs(A[i][j]);
        if (val > maxOff) {
          maxOff = val;
          p = i;
          q = j;
        }
      }
    }
    if (maxOff < tol) break;

    const app = A[p][p];
    const aqq = A[q][q];
    const apq = A[p][q];

    const tau = (aqq - app) / (2 * apq);
    const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau));
    const c = 1 / Math.sqrt(1 + t * t);
    const s = t * c;

    A[p][p] = app - t * apq;
    A[q][q] = aqq + t * apq;
    A[p][q] = 0;
    A[q][p] = 0;

    for (let i = 0; i < n; i++) {
      if (i !== p && i !== q) {
        const aip = A[i][p];
        const aiq = A[i][q];
        A[i][p] = c * aip - s * aiq;
        A[p][i] = A[i][p];
        A[i][q] = s * aip + c * aiq;
        A[q][i] = A[i][q];
      }
    }

    for (let i = 0; i < n; i++) {
      const vip = V[i][p];
      const viq = V[i][q];
      V[i][p] = c * vip - s * viq;
      V[i][q] = s * vip + c * viq;
    }
  }

  const pairs = Array.from({ length: n }, (_, i) => ({
    value: A[i][i],
    vector: getColumn(V, i),
  })).sort((a, b) => b.value - a.value);

  const eigenvalues = pairs.map((p) => p.value);
  const eigenvectors = zeros(n, n);
  for (let j = 0; j < n; j++) {
    const col = normalize(pairs[j].vector);
    for (let i = 0; i < n; i++) {
      eigenvectors[i][j] = col[i];
    }
  }

  return { eigenvalues, eigenvectors };
}

export interface SVDResult {
  U: Mat;
  S: number[];
  Vt: Mat;
  conditionNumber: number;
  rank: number;
  det?: number;
}

/**
 * Exact 2x2 SVD A = U * diag(S) * Vt via symmetric eigendecomposition of A^T A.
 * Preserves orthonormality of U and V even for zero, rank-1, and reflection matrices.
 */
export function svd2x2(A: Mat, tol = 1e-10): SVDResult {
  const AtA = matMul(transpose(A), A);
  const { eigenvalues, eigenvectors: V } = jacobiEigenSymmetric(AtA);

  const s1 = Math.sqrt(Math.max(0, eigenvalues[0]));
  const s2 = Math.sqrt(Math.max(0, eigenvalues[1]));
  const v1 = getColumn(V, 0);
  const v2 = getColumn(V, 1);

  let u1: Vec;
  let u2: Vec;

  if (s1 > tol) {
    u1 = vecScale(matVec(A, v1), 1 / s1);
    if (s2 > tol) {
      u2 = vecScale(matVec(A, v2), 1 / s2);
      // Re-orthogonalize u2 against u1 to eliminate rounding drift for ill-conditioned inputs.
      u2 = normalize(vecSub(u2, vecScale(u1, dot(u1, u2))));
    } else {
      // Orthogonal unit complement of u1 in R^2.
      u2 = [-u1[1], u1[0]];
    }
  } else {
    u1 = [1, 0];
    u2 = [0, 1];
  }

  const U: Mat = [
    [u1[0], u2[0]],
    [u1[1], u2[1]],
  ];
  const Vt = transpose(V);
  const S = [s1, s2];
  const rank = (s1 > tol ? 1 : 0) + (s2 > tol ? 1 : 0);
  const conditionNumber = s2 > tol ? s1 / s2 : Infinity;

  return { U, S, Vt, conditionNumber, rank, det: det2x2(A) };
}

/**
 * Exact SVD for real symmetric matrices A = Q * Lambda * Q^T,
 * converting negative eigenvalues into positive singular values and sign-flipped U columns.
 */
export function svdSymmetric(A: Mat, tol = 1e-10): SVDResult {
  const n = A.length;
  const { eigenvalues, eigenvectors: Q } = jacobiEigenSymmetric(A);

  const pairs = eigenvalues.map((val, i) => ({
    sigma: Math.abs(val),
    sign: val >= 0 ? 1 : -1,
    vec: getColumn(Q, i),
  })).sort((a, b) => b.sigma - a.sigma);

  const U = zeros(n, n);
  const V = zeros(n, n);
  const S: number[] = [];

  for (let j = 0; j < n; j++) {
    S.push(pairs[j].sigma);
    for (let i = 0; i < n; i++) {
      V[i][j] = pairs[j].vec[i];
      U[i][j] = pairs[j].sign * pairs[j].vec[i];
    }
  }

  const rank = S.filter((s) => s > tol).length;
  const minPos = rank > 0 ? S[rank - 1] : 0;
  const conditionNumber = rank === n && minPos > tol ? S[0] / minPos : Infinity;

  return { U, S, Vt: transpose(V), conditionNumber, rank };
}

export function reconstructRankK(U: Mat, S: number[], Vt: Mat, k: number): Mat {
  const m = U.length;
  const n = Vt[0]?.length ?? 0;
  const limit = Math.max(0, Math.min(k, S.length));
  const out = zeros(m, n);
  for (let r = 0; r < limit; r++) {
    const sr = S[r];
    for (let i = 0; i < m; i++) {
      const uir = sr * U[i][r];
      for (let j = 0; j < n; j++) {
        out[i][j] += uir * Vt[r][j];
      }
    }
  }
  return out;
}

export function powerIteration(
  A: Mat,
  maxIter = 200,
  tol = 1e-10
): { eigenvalue: number; eigenvector: Vec; iterations: number } {
  const n = A.length;
  let v = normalize(Array.from({ length: n }, (_, i) => (i === 0 ? 1 : 0.37 * (i + 1))));
  let lambda = 0;
  let iter = 0;
  for (; iter < maxIter; iter++) {
    const Av = matVec(A, v);
    const nextLambda = dot(v, Av);
    const nextV = normalize(Av);
    if (normL2(vecSub(nextV, v)) < tol && Math.abs(nextLambda - lambda) < tol) {
      return { eigenvalue: nextLambda, eigenvector: nextV, iterations: iter + 1 };
    }
    v = nextV;
    lambda = nextLambda;
  }
  return { eigenvalue: lambda, eigenvector: v, iterations: iter };
}

// ---------------------------------------------------------------------------
// Numerical Calculus & Gradient Checking
// ---------------------------------------------------------------------------

export function numericalGradient(f: (x: Vec) => number, x: Vec, eps = 1e-6): Vec {
  const grad = new Array<number>(x.length).fill(0);
  for (let i = 0; i < x.length; i++) {
    const xp = [...x];
    const xm = [...x];
    xp[i] += eps;
    xm[i] -= eps;
    grad[i] = (f(xp) - f(xm)) / (2 * eps);
  }
  return grad;
}

export function numericalJacobian(f: (x: Vec) => Vec, x: Vec, eps = 1e-6): Mat {
  const y0 = f(x);
  const m = y0.length;
  const n = x.length;
  const J = zeros(m, n);
  for (let j = 0; j < n; j++) {
    const xp = [...x];
    const xm = [...x];
    xp[j] += eps;
    xm[j] -= eps;
    const yp = f(xp);
    const ym = f(xm);
    for (let i = 0; i < m; i++) {
      J[i][j] = (yp[i] - ym[i]) / (2 * eps);
    }
  }
  return J;
}

export function numericalHessian(f: (x: Vec) => number, x: Vec, eps = 1e-5): Mat {
  const n = x.length;
  const H = zeros(n, n);
  const fx = f(x);
  for (let i = 0; i < n; i++) {
    const xp = [...x];
    const xm = [...x];
    xp[i] += eps;
    xm[i] -= eps;
    H[i][i] = (f(xp) - 2 * fx + f(xm)) / (eps * eps);

    for (let j = i + 1; j < n; j++) {
      const xpp = [...x];
      const xpm = [...x];
      const xmp = [...x];
      const xmm = [...x];
      xpp[i] += eps;
      xpp[j] += eps;
      xpm[i] += eps;
      xpm[j] -= eps;
      xmp[i] -= eps;
      xmp[j] += eps;
      xmm[i] -= eps;
      xmm[j] -= eps;
      const hij = (f(xpp) - f(xpm) - f(xmp) + f(xmm)) / (4 * eps * eps);
      H[i][j] = hij;
      H[j][i] = hij;
    }
  }
  return H;
}

export function checkGradient(
  analytical: Vec,
  numerical: Vec,
  tol = 1e-5
): { maxAbsError: number; maxRelError: number; passed: boolean } {
  let maxAbsError = 0;
  let maxRelError = 0;
  for (let i = 0; i < analytical.length; i++) {
    const absErr = Math.abs(analytical[i] - numerical[i]);
    const denom = Math.max(1e-8, Math.abs(analytical[i]) + Math.abs(numerical[i]));
    const relErr = absErr / denom;
    if (absErr > maxAbsError) maxAbsError = absErr;
    if (relErr > maxRelError) maxRelError = relErr;
  }
  return { maxAbsError, maxRelError, passed: maxAbsError <= tol || maxRelError <= tol };
}

// ---------------------------------------------------------------------------
// Scalar Reverse-Mode Automatic Differentiation Engine
// ---------------------------------------------------------------------------

export interface LocalEdgeGrad {
  parentId: string;
  localDeriv: number;
  formula: string;
}

let _valueCounter = 0;

export function resetValueIds(): void {
  _valueCounter = 0;
}

export class Value {
  readonly id: string;
  label: string;
  data: number;
  grad: number;
  readonly op: string;
  readonly parents: Value[];
  readonly localGrads: LocalEdgeGrad[];
  private readonly _backward: () => void;

  constructor(
    data: number,
    options?: {
      id?: string;
      label?: string;
      op?: string;
      parents?: Value[];
      localGrads?: LocalEdgeGrad[];
      backward?: () => void;
    }
  ) {
    this.id = options?.id ?? `v${_valueCounter++}`;
    this.label = options?.label ?? this.id;
    this.data = data;
    this.grad = 0;
    this.op = options?.op ?? 'leaf';
    this.parents = options?.parents ?? [];
    this.localGrads = options?.localGrads ?? [];
    this._backward = options?.backward ?? (() => {});
  }

  add(other: Value | number, label?: string): Value {
    const b = other instanceof Value ? other : new Value(other, { label: String(other) });
    const out = new Value(this.data + b.data, {
      label,
      op: '+',
      parents: [this, b],
      localGrads: [
        { parentId: this.id, localDeriv: 1, formula: '1' },
        { parentId: b.id, localDeriv: 1, formula: '1' },
      ],
      backward: () => {
        this.grad += out.grad;
        b.grad += out.grad;
      },
    });
    return out;
  }

  sub(other: Value | number, label?: string): Value {
    const b = other instanceof Value ? other : new Value(other, { label: String(other) });
    const out = new Value(this.data - b.data, {
      label,
      op: '-',
      parents: [this, b],
      localGrads: [
        { parentId: this.id, localDeriv: 1, formula: '1' },
        { parentId: b.id, localDeriv: -1, formula: '-1' },
      ],
      backward: () => {
        this.grad += out.grad;
        b.grad -= out.grad;
      },
    });
    return out;
  }

  mul(other: Value | number, label?: string): Value {
    const b = other instanceof Value ? other : new Value(other, { label: String(other) });
    const out = new Value(this.data * b.data, {
      label,
      op: '×',
      parents: [this, b],
      localGrads: [
        { parentId: this.id, localDeriv: b.data, formula: b.label },
        { parentId: b.id, localDeriv: this.data, formula: this.label },
      ],
      backward: () => {
        this.grad += b.data * out.grad;
        b.grad += this.data * out.grad;
      },
    });
    return out;
  }

  div(other: Value | number, label?: string): Value {
    const b = other instanceof Value ? other : new Value(other, { label: String(other) });
    const da = 1 / b.data;
    const db = -this.data / (b.data * b.data);
    const out = new Value(this.data / b.data, {
      label,
      op: '÷',
      parents: [this, b],
      localGrads: [
        { parentId: this.id, localDeriv: da, formula: `1/${b.label}` },
        { parentId: b.id, localDeriv: db, formula: `-${this.label}/${b.label}²` },
      ],
      backward: () => {
        this.grad += da * out.grad;
        b.grad += db * out.grad;
      },
    });
    return out;
  }

  pow(exponent: number, label?: string): Value {
    const local = exponent * Math.pow(this.data, exponent - 1);
    const out = new Value(Math.pow(this.data, exponent), {
      label,
      op: `^${exponent}`,
      parents: [this],
      localGrads: [{ parentId: this.id, localDeriv: local, formula: `${exponent}·${this.label}^${exponent - 1}` }],
      backward: () => {
        this.grad += local * out.grad;
      },
    });
    return out;
  }

  neg(label?: string): Value {
    const out = new Value(-this.data, {
      label,
      op: 'neg',
      parents: [this],
      localGrads: [{ parentId: this.id, localDeriv: -1, formula: '-1' }],
      backward: () => {
        this.grad -= out.grad;
      },
    });
    return out;
  }

  exp(label?: string): Value {
    const val = Math.exp(this.data);
    const out = new Value(val, {
      label,
      op: 'exp',
      parents: [this],
      localGrads: [{ parentId: this.id, localDeriv: val, formula: `exp(${this.label})` }],
      backward: () => {
        this.grad += val * out.grad;
      },
    });
    return out;
  }

  log(label?: string): Value {
    const safe = Math.max(this.data, 1e-12);
    const local = 1 / safe;
    const out = new Value(Math.log(safe), {
      label,
      op: 'ln',
      parents: [this],
      localGrads: [{ parentId: this.id, localDeriv: local, formula: `1/${this.label}` }],
      backward: () => {
        this.grad += local * out.grad;
      },
    });
    return out;
  }

  tanh(label?: string): Value {
    const t = Math.tanh(this.data);
    const local = 1 - t * t;
    const out = new Value(t, {
      label,
      op: 'tanh',
      parents: [this],
      localGrads: [{ parentId: this.id, localDeriv: local, formula: '1 - tanh²' }],
      backward: () => {
        this.grad += local * out.grad;
      },
    });
    return out;
  }

  relu(label?: string): Value {
    const active = this.data > 0;
    const out = new Value(active ? this.data : 0, {
      label,
      op: 'ReLU',
      parents: [this],
      localGrads: [{ parentId: this.id, localDeriv: active ? 1 : 0, formula: active ? '1' : '0' }],
      backward: () => {
        this.grad += (active ? 1 : 0) * out.grad;
      },
    });
    return out;
  }

  sigmoid(label?: string): Value {
    const s = 1 / (1 + Math.exp(-this.data));
    const local = s * (1 - s);
    const out = new Value(s, {
      label,
      op: 'σ',
      parents: [this],
      localGrads: [{ parentId: this.id, localDeriv: local, formula: 'σ(1 - σ)' }],
      backward: () => {
        this.grad += local * out.grad;
      },
    });
    return out;
  }

  /** Step one node's local backward VJP rule. */
  stepBackward(): void {
    this._backward();
  }

  backward(): void {
    const topo = buildTopo(this);
    for (const node of topo) node.grad = 0;
    this.grad = 1;
    for (let i = topo.length - 1; i >= 0; i--) {
      topo[i].stepBackward();
    }
  }
}

export function buildTopo(root: Value): Value[] {
  const topo: Value[] = [];
  const visited = new Set<Value>();
  const visit = (node: Value) => {
    if (visited.has(node)) return;
    visited.add(node);
    for (const parent of node.parents) visit(parent);
    topo.push(node);
  };
  visit(root);
  return topo;
}

// ---------------------------------------------------------------------------
// Probability & Information Theory
// ---------------------------------------------------------------------------

/** Deterministic Mulberry32 PRNG for reproducible interactive sampling. */
export function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sampleGaussian(rng: () => number): number {
  const u1 = Math.max(rng(), 1e-12);
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

export function sampleMultivariateGaussian2D(
  rng: () => number,
  mean: [number, number],
  cov: [[number, number], [number, number]]
): [number, number] {
  const l11 = Math.sqrt(Math.max(0, cov[0][0]));
  const l21 = l11 > EPS ? cov[1][0] / l11 : 0;
  const l22 = Math.sqrt(Math.max(0, cov[1][1] - l21 * l21));
  const z1 = sampleGaussian(rng);
  const z2 = sampleGaussian(rng);
  return [mean[0] + l11 * z1, mean[1] + l21 * z1 + l22 * z2];
}

export function softmax(logits: Vec): Vec {
  const maxVal = Math.max(...logits);
  const exps = logits.map((z) => Math.exp(z - maxVal));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

export function logSoftmax(logits: Vec): Vec {
  const maxVal = Math.max(...logits);
  const logSumExp = maxVal + Math.log(logits.reduce((s, z) => s + Math.exp(z - maxVal), 0));
  return logits.map((z) => z - logSumExp);
}

export function entropy(p: Vec): number {
  let h = 0;
  for (const pi of p) {
    if (pi > EPS) h -= pi * Math.log(pi);
  }
  return h;
}

export function crossEntropy(p: Vec, q: Vec): number {
  let ce = 0;
  for (let i = 0; i < p.length; i++) {
    if (p[i] > EPS) {
      ce -= p[i] * Math.log(Math.max(q[i], 1e-15));
    }
  }
  return ce;
}

export function klDivergence(p: Vec, q: Vec): number {
  let kl = 0;
  for (let i = 0; i < p.length; i++) {
    if (p[i] > EPS) {
      kl += p[i] * Math.log(p[i] / Math.max(q[i], 1e-15));
    }
  }
  return Math.max(0, kl);
}

export function jsDivergence(p: Vec, q: Vec): number {
  const m = p.map((pi, i) => 0.5 * (pi + q[i]));
  return 0.5 * klDivergence(p, m) + 0.5 * klDivergence(q, m);
}

// ---------------------------------------------------------------------------
// Attention, B-Splines (Cox-de Boor) & Diffusion / Flow Schedules
// ---------------------------------------------------------------------------

export function scaledDotProductAttention(
  Q: Mat,
  K: Mat,
  V: Mat,
  mask?: Mat
): { output: Mat; weights: Mat } {
  const dK = Q[0]?.length ?? 1;
  const scale = 1 / Math.sqrt(dK);
  const scores = matMul(Q, transpose(K)).map((row, i) =>
    row.map((val, j) => val * scale + (mask ? mask[i][j] : 0))
  );
  const weights = scores.map((row) => softmax(row));
  const output = matMul(weights, V);
  return { output, weights };
}

export function uniformClampedKnots(numControlPoints: number, degree: number): number[] {
  const n = numControlPoints;
  const k = degree;
  const totalKnots = n + k + 1;
  const interiorCount = totalKnots - 2 * (k + 1);
  const knots: number[] = [];
  for (let i = 0; i <= k; i++) knots.push(0);
  for (let i = 1; i <= interiorCount; i++) knots.push(i / (interiorCount + 1));
  for (let i = 0; i <= k; i++) knots.push(1);
  return knots;
}

export function bsplineBasis(i: number, degree: number, t: number, knots: number[]): number {
  if (degree === 0) {
    const isLast = i === knots.length - 2 || knots[i + 1] === knots[knots.length - 1];
    if (t === knots[knots.length - 1] && isLast && knots[i] < knots[i + 1]) {
      return 1;
    }
    return t >= knots[i] && t < knots[i + 1] ? 1 : 0;
  }

  const d1 = knots[i + degree] - knots[i];
  const d2 = knots[i + degree + 1] - knots[i + 1];
  const term1 = d1 > 0 ? ((t - knots[i]) / d1) * bsplineBasis(i, degree - 1, t, knots) : 0;
  const term2 =
    d2 > 0 ? ((knots[i + degree + 1] - t) / d2) * bsplineBasis(i + 1, degree - 1, t, knots) : 0;
  return term1 + term2;
}

export function evaluateBSpline(
  controlPoints: Vec,
  degree: number,
  t: number,
  knots?: number[]
): number {
  const U = knots ?? uniformClampedKnots(controlPoints.length, degree);
  let sum = 0;
  for (let i = 0; i < controlPoints.length; i++) {
    sum += controlPoints[i] * bsplineBasis(i, degree, t, U);
  }
  return sum;
}

export function linearBetaSchedule(T: number, betaStart = 1e-4, betaEnd = 0.02): {
  betas: number[];
  alphas: number[];
  alphaBars: number[];
} {
  const betas = Array.from({ length: T }, (_, t) =>
    T === 1 ? betaStart : betaStart + ((betaEnd - betaStart) * t) / (T - 1)
  );
  const alphas = betas.map((b) => 1 - b);
  const alphaBars: number[] = [];
  let prod = 1;
  for (const a of alphas) {
    prod *= a;
    alphaBars.push(prod);
  }
  return { betas, alphas, alphaBars };
}

export function cosineAlphaBarSchedule(T: number, s = 0.008): {
  alphas: number[];
  alphaBars: number[];
} {
  const f = (t: number) => Math.pow(Math.cos(((t / T + s) / (1 + s)) * (Math.PI / 2)), 2);
  const f0 = f(0);
  const alphaBars = Array.from({ length: T }, (_, t) => Math.max(1e-5, f(t + 1) / f0));
  const alphas = alphaBars.map((ab, i) => (i === 0 ? ab : ab / alphaBars[i - 1]));
  return { alphas, alphaBars };
}

export function ddpmForwardSample(x0: Vec, eps: Vec, alphaBarT: number): Vec {
  const sqrtAb = Math.sqrt(alphaBarT);
  const sqrtOneMinusAb = Math.sqrt(Math.max(0, 1 - alphaBarT));
  return x0.map((val, i) => sqrtAb * val + sqrtOneMinusAb * eps[i]);
}

export function otFlowInterpolate(x0: Vec, x1: Vec, t: number): Vec {
  return x0.map((val, i) => (1 - t) * val + t * x1[i]);
}

export function otFlowVelocity(x0: Vec, x1: Vec): Vec {
  return x1.map((val, i) => val - x0[i]);
}
