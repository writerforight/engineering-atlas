import { describe, expect, it } from 'vitest';
import { RK_IDS, TABLEAUS, collocationTableau, linearSolve, linearStep, logSlope, stabilityR } from './rungeKutta';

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
