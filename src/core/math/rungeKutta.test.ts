import { describe, expect, it } from 'vitest';
import { RK_IDS, TABLEAUS, collocationTableau, generalSolve, generalStep, linearSolve, linearStep, logSlope, stabilityR } from './rungeKutta';

describe('Runge-Kutta on y\' = λy', () => {
  it('one step with h = 0.5, λ = −4 matches the hand calculation', () => {
    expect(linearStep(TABLEAUS['euler-explizit'], -4, 1, 0.5).yNext).toBeCloseTo(-1, 14);
    expect(linearStep(TABLEAUS['euler-implizit'], -4, 1, 0.5).yNext).toBeCloseTo(1 / 3, 14);
    expect(linearStep(TABLEAUS.gauss2, -4, 1, 0.5).yNext).toBeCloseTo(1 / 7, 14);
  });

  it('stability functions: 1+z, 1/(1−z), (1+z/2)/(1−z/2)', () => {
    const z = -0.7;
    expect(stabilityR(TABLEAUS['euler-explizit'], z)).toBeCloseTo(1 + z, 14);
    expect(stabilityR(TABLEAUS['euler-implizit'], z)).toBeCloseTo(1 / (1 - z), 14);
    expect(stabilityR(TABLEAUS['crank-nicolson'], z)).toBeCloseTo((1 + z / 2) / (1 - z / 2), 14);
  });

  it('measured order equals the consistency order (h ≤ 1/16)', () => {
    const Ns = [16, 32, 64, 128, 256, 512, 1024];
    for (const id of RK_IDS) {
      const tab = TABLEAUS[id];
      const errs = Ns.map((N) => Math.abs(linearSolve(tab, -4, 1, 1, N).ys[N]! - Math.exp(-4)));
      const good = errs.map((e, i) => [Ns[i]!, e] as const).filter(([, e]) => e > 1e-12);
      const q = logSlope(good.map(([N]) => 1 / N), good.map(([, e]) => e));
      expect(Math.abs(q - tab.order), id).toBeLessThan(0.1);
    }
  });

  it('collocation reproduces the implicit tableaus: a_in = ∫₀^{c_i} L_n, b_n = ∫₀¹ L_n', () => {
    for (const id of ['euler-implizit', 'crank-nicolson', 'gauss2'] as const) {
      const tab = TABLEAUS[id];
      const { A, b } = collocationTableau(tab.c);
      A.forEach((row, i) => row.forEach((a, n) => expect(a, `${id} a${i}${n}`).toBeCloseTo(tab.A[i]![n]!, 12)));
      b.forEach((bn, n) => expect(bn).toBeCloseTo(tab.b[n]!, 12));
    }
  });
});

describe('Runge-Kutta for a general f(t, y)', () => {
  const sq = (_t: number, y: number) => y * y;
  it("y' = y², y0 = 1, h = 0.1: hand calculation", () => {
    expect(generalStep(TABLEAUS.heun, sq, 0, 1, 0.1).yNext).toBeCloseTo(1.1105, 13);
    expect(generalStep(TABLEAUS.rk4, sq, 0, 1, 0.1).yNext).toBeCloseTo(1.11111049, 7);
    // implicit Euler: 0.1 y² − y + 1 = 0, root next to y0
    expect(generalStep(TABLEAUS['euler-implizit'], sq, 0, 1, 0.1).yNext).toBeCloseTo((1 - Math.sqrt(0.6)) / 0.2, 12);
  });
  it('stops at a rejected implicit step without accepting its trial value', () => {
    // At h = 0.3 the first implicit Euler equation has discriminant 1 - 4h < 0.
    const sol = generalSolve(TABLEAUS['euler-implizit'], sq, 0, 1, 0.3, 3);
    expect(sol.steps).toHaveLength(1);
    expect(sol.steps[0]!.ok).toBe(false);
    expect(sol.ts).toEqual([0]);
    expect(sol.ys).toEqual([1]);
  });
  it('preserves accepted samples before a later rejection', () => {
    // At h = 0.2 the first step exists; the second has no real root.
    const sol = generalSolve(TABLEAUS['euler-implizit'], sq, 0, 1, 0.2, 3);
    expect(sol.steps.map((st) => st.ok)).toEqual([true, false]);
    expect(sol.ts).toEqual([0, 0.2]);
    expect(sol.ys[1]).toBeCloseTo((1 - Math.sqrt(0.2)) / 0.4, 12);
    expect(sol.ys).toHaveLength(2);
  });
  it('retains all samples for successful implicit steps', () => {
    const sol = generalSolve(TABLEAUS['euler-implizit'], sq, 0, 1, 0.1, 3);
    expect(sol.steps.map((st) => st.ok)).toEqual([true, true, true]);
    expect(sol.ts).toHaveLength(4);
    expect(sol.ys).toHaveLength(4);
    expect(sol.ys[1]).toBeCloseTo((1 - Math.sqrt(0.6)) / 0.2, 12);
  });
  it('stops an explicit solve when a stage is non-finite', () => {
    const sol = generalSolve(TABLEAUS['euler-explizit'], () => Infinity, 0, 1, 0.1, 3);
    expect(sol.steps.map((st) => st.ok)).toEqual([false]);
    expect(sol.ts).toEqual([0]);
    expect(sol.ys).toEqual([1]);
  });
  it('equals the linear solver on f = λy', () => {
    for (const id of RK_IDS) {
      const g = generalStep(TABLEAUS[id], (_t, y) => -4 * y, 0, 1, 0.3);
      expect(g.ok, id).toBe(true);
      expect(g.yNext, id).toBeCloseTo(linearStep(TABLEAUS[id], -4, 1, 0.3).yNext, 12);
    }
  });
  it("measured order on y' = t − y² stays the consistency order", () => {
    const f = (t: number, y: number) => t - y * y;
    const ref = generalSolve(TABLEAUS.gauss2, f, 0, 1, 1 / 4096, 4096).ys[4096]!;
    for (const id of RK_IDS) {
      const Ns = [8, 16, 32, 64];
      const errs = Ns.map((N) => Math.abs(generalSolve(TABLEAUS[id], f, 0, 1, 1 / N, N).ys[N]! - ref));
      const q = logSlope(Ns.map((N) => 1 / N), errs);
      expect(Math.abs(q - TABLEAUS[id].order), id).toBeLessThan(0.25);
    }
  });
});
