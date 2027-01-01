/**
 * Runge-Kutta methods given by their Butcher tableau (A, b, c), applied to the
 * linear test equation y' = λ y. For this equation the stage equations
 *   k_i = λ (y_n + h Σ_n a_in k_n)
 * are linear, (I − hλA) k = λ y_n 𝟙, so explicit and implicit methods are
 * solved the same way (the Python code uses fsolve for general f instead).
 */

export interface Tableau {
  id: RkId;
  name: string;
  A: number[][];
  b: number[];
  c: number[];
  implicit: boolean;
  order: number;
}

export type RkId = 'euler-explizit' | 'heun' | 'rk4' | 'euler-implizit' | 'crank-nicolson' | 'gauss2';

const r = Math.sqrt(3) / 6;

export const TABLEAUS: Record<RkId, Tableau> = {
  'euler-explizit': { id: 'euler-explizit', name: 'Euler explizit', A: [[0]], b: [1], c: [0], implicit: false, order: 1 },
  heun: { id: 'heun', name: 'Heun', A: [[0, 0], [1, 0]], b: [1 / 2, 1 / 2], c: [0, 1], implicit: false, order: 2 },
  rk4: {
    id: 'rk4',
    name: 'RK4',
    A: [[0, 0, 0, 0], [1 / 2, 0, 0, 0], [0, 1 / 2, 0, 0], [0, 0, 1, 0]],
    b: [1 / 6, 1 / 3, 1 / 3, 1 / 6],
    c: [0, 1 / 2, 1 / 2, 1],
    implicit: false,
    order: 4,
  },
  'euler-implizit': { id: 'euler-implizit', name: 'Euler implizit', A: [[1]], b: [1], c: [1], implicit: true, order: 1 },
  'crank-nicolson': {
    id: 'crank-nicolson', name: 'Crank-Nicolson', A: [[0, 0], [1 / 2, 1 / 2]], b: [1 / 2, 1 / 2], c: [0, 1], implicit: true, order: 2,
  },
  gauss2: {
    id: 'gauss2',
    name: 'Gauß (s = 2)',
    A: [[1 / 4, 1 / 4 - r], [1 / 4 + r, 1 / 4]],
    b: [1 / 2, 1 / 2],
    c: [1 / 2 - r, 1 / 2 + r],
    implicit: true,
    order: 4,
  },
};

export const RK_IDS: RkId[] = ['euler-explizit', 'heun', 'rk4', 'euler-implizit', 'crank-nicolson', 'gauss2'];

/** Solve M x = rhs (small dense system, Gaussian elimination with partial pivoting). */
export function solveSmall(M: number[][], rhs: number[]): number[] {
  const n = rhs.length;
  const a = M.map((row, i) => [...row, rhs[i]!]);
  for (let col = 0; col < n; col++) {
    let p = col;
    for (let i = col + 1; i < n; i++) if (Math.abs(a[i]![col]!) > Math.abs(a[p]![col]!)) p = i;
    [a[col], a[p]] = [a[p]!, a[col]!];
    const piv = a[col]![col]!;
    for (let i = col + 1; i < n; i++) {
      const f = a[i]![col]! / piv;
      for (let j = col; j <= n; j++) a[i]![j]! -= f * a[col]![j]!;
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = a[i]![n]!;
    for (let j = i + 1; j < n; j++) s -= a[i]![j]! * x[j]!;
    x[i] = s / a[i]![i]!;
  }
  return x;
}

export interface LinearStep {
  /** Stages k_i. */
  k: number[];
  /** Stage values Y_i = y_n + h Σ a_in k_n (where f is evaluated). */
  Y: number[];
  yNext: number;
}

/** One step of the method for y' = λ y. */
export function linearStep(tab: Tableau, lambda: number, y: number, h: number): LinearStep {
  const s = tab.b.length;
  const M = tab.A.map((row, i) => row.map((a, n) => (i === n ? 1 : 0) - h * lambda * a));
  const k = solveSmall(M, new Array<number>(s).fill(lambda * y));
  const Y = tab.A.map((row) => y + h * row.reduce((acc, a, n) => acc + a * k[n]!, 0));
  const yNext = y + h * tab.b.reduce((acc, b, i) => acc + b * k[i]!, 0);
  return { k, Y, yNext };
}

/** N steps from 0 to T; returns the grid and every step's stages. */
export function linearSolve(tab: Tableau, lambda: number, y0: number, T: number, N: number) {
  const h = T / N;
  const ts = [0];
  const ys = [y0];
  const steps: LinearStep[] = [];
  for (let j = 0; j < N; j++) {
    const st = linearStep(tab, lambda, ys[j]!, h);
    steps.push(st);
    ts.push((j + 1) * h);
    ys.push(st.yNext);
  }
  return { h, ts, ys, steps };
}

/** Stability function R(z) = y_1 for y' = λ y, y_0 = 1, z = hλ. */
export function stabilityR(tab: Tableau, z: number): number {
  return linearStep(tab, z, 1, 1).yNext;
}

/** Lagrange basis polynomial L_n on the nodes c, evaluated at τ. */
export function lagrange(c: readonly number[], n: number, tau: number): number {
  let p = 1;
  c.forEach((cm, m) => {
    if (m !== n) p *= (tau - cm) / (c[n]! - cm);
  });
  return p;
}

/** ∫_0^x L_n(τ) dτ (Gauss-Legendre with 4 points: exact for the degree ≤ 3 used here). */
export function lagrangeIntegral(c: readonly number[], n: number, x: number): number {
  const g = [-0.8611363115940526, -0.3399810435848563, 0.3399810435848563, 0.8611363115940526];
  const w = [0.3478548451374538, 0.6521451548625461, 0.6521451548625461, 0.3478548451374538];
  return g.reduce((s, gi, i) => s + w[i]! * lagrange(c, n, (x / 2) * (gi + 1)), 0) * (x / 2);
}

/** Collocation coefficients: a_in = ∫_0^{c_i} L_n, b_n = ∫_0^1 L_n. */
export function collocationTableau(c: readonly number[]) {
  const s = c.length;
  const A = c.map((ci) => Array.from({ length: s }, (_, n) => lagrangeIntegral(c, n, ci)));
  const b = Array.from({ length: s }, (_, n) => lagrangeIntegral(c, n, 1));
  return { A, b };
}

/** Least-squares slope of log(err) over log(h). */
export function logSlope(hs: readonly number[], errs: readonly number[]): number {
  const X = hs.map(Math.log), Y = errs.map(Math.log);
  const n = X.length;
  const mx = X.reduce((a, v) => a + v, 0) / n, my = Y.reduce((a, v) => a + v, 0) / n;
  let sxy = 0, sxx = 0;
  for (let i = 0; i < n; i++) {
    sxy += (X[i]! - mx) * (Y[i]! - my);
    sxx += (X[i]! - mx) ** 2;
  }
  return sxy / sxx;
}

/* ---------- general right-hand side f(t, y) ---------- */

export interface GeneralStep {
  /** Stages k_i = f(t_n + c_i h, Y_i). */
  k: number[];
  /** Stage values Y_i = y_n + h Σ_j a_ij k_j. */
  Y: number[];
  yNext: number;
  /** Newton iterations for the stage equations (0 for explicit methods). */
  iters: number;
  /** False when Newton did not converge or a stage/result is non-finite. */
  ok: boolean;
}

/**
 * One step for y' = f(t, y). Explicit tableaus (A strictly lower): stages one after another.
 * Implicit: solve G(k) = k − f(t_n + c h, y_n + h A k) = 0 with Newton (finite-difference Jacobian),
 * starting from k_i = f(t_n, y_n).
 */
export function generalStep(tab: Tableau, f: (t: number, y: number) => number, t: number, y: number, h: number): GeneralStep {
  const s = tab.b.length;
  const Yof = (k: number[]) => tab.A.map((row) => y + h * row.reduce((acc, a, j) => acc + a * k[j]!, 0));
  let k: number[];
  let iters = 0;
  let ok = true;
  if (!tab.implicit) {
    k = new Array<number>(s).fill(0);
    for (let i = 0; i < s; i++) {
      const Yi = y + h * tab.A[i]!.reduce((acc, a, j) => acc + (j < i ? a * k[j]! : 0), 0);
      k[i] = f(t + tab.c[i]! * h, Yi);
    }
  } else {
    const G = (kk: number[]) => {
      const Y = Yof(kk);
      return kk.map((ki, i) => ki - f(t + tab.c[i]! * h, Y[i]!));
    };
    k = new Array<number>(s).fill(f(t, y));
    ok = false;
    for (iters = 1; iters <= 50; iters++) {
      const g = G(k);
      const J = Array.from({ length: s }, () => new Array<number>(s).fill(0));
      for (let j = 0; j < s; j++) {
        const d = 1e-7 * Math.max(1, Math.abs(k[j]!));
        const kp = [...k];
        kp[j] = k[j]! + d;
        const gp = G(kp);
        for (let i = 0; i < s; i++) J[i]![j] = (gp[i]! - g[i]!) / d;
      }
      const dk = solveSmall(J, g.map((v) => -v));
      k = k.map((v, i) => v + dk[i]!);
      const size = Math.max(...dk.map(Math.abs));
      if (!Number.isFinite(size)) break;
      if (size <= 1e-13 * Math.max(1, ...k.map(Math.abs))) {
        ok = true;
        break;
      }
    }
    iters = Math.min(iters, 50);
  }
  const Y = Yof(k);
  const yNext = y + h * tab.b.reduce((acc, b, i) => acc + b * k[i]!, 0);
  return { k, Y, yNext, iters, ok: ok && k.every(Number.isFinite) && Y.every(Number.isFinite) && Number.isFinite(yNext) };
}

/** Up to N steps of size h from (t0, y0).
 * ts and ys contain only accepted samples; steps also retains the first rejected
 * attempt, if any, for diagnostics at the last accepted sample.
 */
export function generalSolve(tab: Tableau, f: (t: number, y: number) => number, t0: number, y0: number, h: number, N: number) {
  const ts = [t0];
  const ys = [y0];
  const steps: GeneralStep[] = [];
  for (let j = 0; j < N; j++) {
    const st = generalStep(tab, f, ts[j]!, ys[j]!, h);
    steps.push(st);
    if (!st.ok) break;
    ts.push(t0 + (j + 1) * h);
    ys.push(st.yNext);
  }
  return { ts, ys, steps };
}
