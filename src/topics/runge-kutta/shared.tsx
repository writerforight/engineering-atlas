import { createContext, useContext, type ReactNode } from 'react';
import { TABLEAUS, type RkId } from '../../core/math';
import { MatrixView, Slider, fmt, type MatrixCell, type Palette, type Viewport } from '../../core/ui';
import { CurveToggle, toggle } from '../gauss-legendre/shared';

export { Choice, CurveToggle, MERKE, clip, pow10, toggle } from '../gauss-legendre/shared';

/* ---------- problem state shared by all chapters ---------- */

/** Start values offered in the plots; y0 = 1 is the one of the task. */
export const Y0S = [2, 1, 0.5, -1] as const;
export const GIVEN_Y0 = 1;
/** Opacity of the curves for the other start values. */
export const FADED = 0.28;

export interface Problem {
  lam: number;
  T: number;
  y0s: Set<number>;
  past: boolean;
  set: (p: Partial<Omit<Problem, 'set'>>) => void;
}
export const ProblemCtx = createContext<Problem | null>(null);
export function useProblem(): Problem {
  const p = useContext(ProblemCtx);
  if (!p) throw new Error('ProblemCtx missing');
  return p;
}

/** λ, T, start values and the "t < 0" switch — the same in every chapter. */
export function ProblemControls() {
  const { lam, T, y0s, past, set } = useProblem();
  return (
    <div className="controls">
      <Slider label="λ" value={lam} min={-10} max={2} step={0.5} onChange={(v) => set({ lam: v })} format={(v) => fmt(v, 1)} />
      <Slider label="T (Endzeit)" value={T} min={0.5} max={3} step={0.5} onChange={(v) => set({ T: v })} format={(v) => fmt(v, 1)} />
      <div className="row" role="group">
        <span style={{ fontSize: 14, color: 'var(--muted)' }}>Startwerte y₀</span>
        {Y0S.map((y0) => (
          <CurveToggle key={y0} on={y0s.has(y0)} onClick={() => set({ y0s: toggle(y0s, y0) })} color="var(--c3)">
            {fmt(y0, 1)}{y0 === GIVEN_Y0 ? ' (Aufgabe)' : ''}
          </CurveToggle>
        ))}
        <CurveToggle on={past} onClick={() => set({ past: !past })} color="var(--c3)" dash>
          t &lt; 0
        </CurveToggle>
      </div>
    </div>
  );
}

/* ---------- method look: colour = order, dashes = implicit ---------- */

export function methodColor(id: RkId, pal: Palette): string {
  const q = TABLEAUS[id].order;
  return q === 1 ? pal.c1 : q === 2 ? pal.c2 : pal.c4;
}
export function methodCss(id: RkId): string {
  const q = TABLEAUS[id].order;
  return q === 1 ? 'var(--c1)' : q === 2 ? 'var(--c2)' : 'var(--c4)';
}
export const methodDash = (id: RkId): number[] => (TABLEAUS[id].implicit ? [7, 5] : []);

/* ---------- plot frame of the t-y charts ---------- */

/** Shaded interval [0, T], the exact solutions (t < 0 dashed) and the task's point. */
export function drawProblemFrame(
  ctx: CanvasRenderingContext2D,
  vp: Viewport,
  pal: Palette,
  p: { lam: number; T: number; y0s: ReadonlySet<number>; past: boolean },
  show: { exact: boolean },
  poly: (pts: Array<[number, number]>, color: string, w: number, dash?: number[]) => void,
) {
  const tl = vp.x.invert(vp.left), tr = vp.x.invert(vp.right);
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = pal.c1;
  ctx.fillRect(vp.x(0), vp.top, vp.x(p.T) - vp.x(0), vp.bottom - vp.top);
  ctx.restore();
  poly([[p.T, vp.y.invert(vp.bottom)], [p.T, vp.y.invert(vp.top)]], pal.muted, 1, [4, 4]);
  if (!show.exact) return;
  for (const y0 of p.y0s) {
    const curve = (a: number, b: number) =>
      Array.from({ length: 201 }, (_, i): [number, number] => {
        const t = a + ((b - a) * i) / 200;
        return [t, y0 * Math.exp(p.lam * t)];
      });
    // the task's start value is drawn strong, all others faded
    ctx.save();
    ctx.globalAlpha = y0 === GIVEN_Y0 ? 1 : FADED;
    if (p.past && tl < 0) poly(curve(tl, 0), pal.c3, 1.5, [5, 4]);
    poly(curve(0, tr), pal.c3, y0 === GIVEN_Y0 ? 2.5 : 1.5);
    ctx.restore();
  }
}

/** y-range of the exact curves on [t0, t1] (blow-ups of a method are clipped). */
export function exactRange(lam: number, y0s: ReadonlySet<number>, t0: number, t1: number): [number, number] {
  let lo = 0, hi = 0;
  for (const y0 of y0s)
    for (let i = 0; i <= 100; i++) {
      const v = y0 * Math.exp(lam * (t0 + ((t1 - t0) * i) / 100));
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
  if (!(hi > lo)) [lo, hi] = [-1, 1];
  const m = 0.12 * (hi - lo);
  return [lo - m, hi + m];
}

/* ---------- Butcher tableau as live matrices ---------- */

export function ButcherView({ id, rowNote }: { id: RkId; rowNote?: (i: number) => ReactNode }) {
  const t = TABLEAUS[id];
  const num = (v: number) => (Math.abs(v - Math.round(v * 12) / 12) < 1e-12 ? frac(v) : fmt(v, 4));
  const cCells: MatrixCell[][] = t.c.map((c) => [{ v: num(c), role: 'extra' }]);
  const aCells: MatrixCell[][] = t.A.map((row, i) =>
    row.map((a, n) => ({ v: num(a), role: a === 0 ? 'zero' : n === i ? 'diag' : n > i ? 'up' : 'low' })),
  );
  const bCells: MatrixCell[][] = [t.b.map((b) => ({ v: num(b) }))];
  return (
    <div className="row" style={{ alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
      <MatrixView cells={cCells} label="c" />
      <MatrixView cells={aCells} label={t.implicit ? 'A (Diagonale/oben ≠ 0 → implizit)' : 'A (strikt unten → explizit)'} rowNote={rowNote} />
      <MatrixView cells={bCells} label="bᵀ" />
    </div>
  );
}

function frac(v: number): string {
  const n = Math.round(v * 12);
  if (n === 0) return '0';
  const g = gcd(Math.abs(n), 12);
  const [p, q] = [n / g, 12 / g];
  return q === 1 ? String(p) : `${p}/${q}`;
}
function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}
