import { useCallback, useMemo, useState } from 'react';
import { TABLEAUS, collocationTableau, lagrange, lagrangeIntegral, type RkId } from '../../core/math';
import { Canvas, KeyIdentity, Tex, dot, drawGridAxes, fmt, label, makeViewport, polyline, type DrawContext } from '../../core/ui';
import { CurveToggle, clip, toggle } from './shared';

type Layer = 'area-c' | 'area-1' | 'exact';

const taus = Array.from({ length: 101 }, (_, i) => i / 100);
function range(vals: number[]): [number, number] {
  let lo = Math.min(0, ...vals), hi = Math.max(0, ...vals);
  if (!(hi > lo)) [lo, hi] = [lo - 1, hi + 1];
  const m = 0.15 * (hi - lo);
  return [lo - m, hi + m];
}

/**
 * Collocation view of one step (implicit methods): the slope polynomial p(τ)
 * through (c_i, k_i), its integrals up to c_i (→ row i of A) and up to 1 (→ b),
 * and the resulting solution polynomial u(τ) = y_n + h ∫₀^τ p.
 */
export function Collocation({ id, k, yn, h, lam }: { id: RkId; k: number[]; yn: number; h: number; lam: number }) {
  const tab = TABLEAUS[id];
  const c = tab.c;
  const [layers, setLayers] = useState<Set<Layer>>(new Set(['area-c', 'area-1', 'exact']));
  const p = useCallback((tau: number) => k.reduce((s, kn, n) => s + kn * lagrange(c, n, tau), 0), [k, c]);
  const P = useCallback((x: number) => k.reduce((s, kn, n) => s + kn * lagrangeIntegral(c, n, x), 0), [k, c]);
  const exactY = useCallback((tau: number) => yn * Math.exp(lam * h * tau), [yn, lam, h]);
  const coll = useMemo(() => collocationTableau(c), [c]);


  const drawSlope = useCallback(({ ctx, width, height, palette: pal }: DrawContext) => {
    const vals = [...taus.map(p), ...taus.map((t) => lam * exactY(t))];
    const vp = makeViewport(width, height, { x: [-0.05, 1.05], y: range(vals) }, { l: 44, r: 10, t: 12, b: 26 });
    drawGridAxes(ctx, vp, pal, { ticks: 6, xLabel: 'τ = (t − tₙ)/h', yLabel: 'Steigung' });
    clip(ctx, vp, () => {
      const area = (x: number, col: string, alpha: number) => {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(vp.x(0), vp.y(0));
        for (let i = 0; i <= 100; i++) ctx.lineTo(vp.x((x * i) / 100), vp.y(p((x * i) / 100)));
        ctx.lineTo(vp.x(x), vp.y(0));
        ctx.closePath();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = col;
        ctx.fill();
        ctx.restore();
      };
      if (layers.has('area-1')) area(1, pal.c2, 0.12);
      if (layers.has('area-c')) c.forEach((ci, i) => area(ci, i === 0 ? pal.c1 : pal.c4, 0.22));
      if (layers.has('exact')) polyline(ctx, vp, taus.map((t): [number, number] => [t, lam * exactY(t)]), pal.c3, 1.5, [5, 4]);
      polyline(ctx, vp, taus.map((t): [number, number] => [t, p(t)]), pal.fg, 2.4);
      c.forEach((ci, i) => {
        dot(ctx, vp, [ci, k[i]!], pal.fg, 5);
        label(ctx, vp, [ci, k[i]!], `(c${i + 1}, k${i + 1})`, pal.fg, 6, -6);
      });
    });
  }, [p, lam, exactY, layers, c, k]);

  const drawSol = useCallback(({ ctx, width, height, palette: pal }: DrawContext) => {
    const vals = [...taus.map((t) => yn + h * P(t)), ...taus.map(exactY)];
    const vp = makeViewport(width, height, { x: [-0.05, 1.05], y: range(vals) }, { l: 44, r: 10, t: 12, b: 26 });
    drawGridAxes(ctx, vp, pal, { ticks: 6, xLabel: 'τ', yLabel: 'y' });
    clip(ctx, vp, () => {
      if (layers.has('exact')) polyline(ctx, vp, taus.map((t): [number, number] => [t, exactY(t)]), pal.c3, 1.5, [5, 4]);
      polyline(ctx, vp, taus.map((t): [number, number] => [t, yn + h * P(t)]), pal.fg, 2.4);
      dot(ctx, vp, [0, yn], pal.fg, 5);
      label(ctx, vp, [0, yn], 'yₙ', pal.fg, 6, -4);
      c.forEach((ci, i) => {
        const Yi = yn + h * P(ci);
        dot(ctx, vp, [ci, Yi], i === 0 ? pal.c1 : pal.c4, 5);
        label(ctx, vp, [ci, Yi], `Y${i + 1}`, i === 0 ? pal.c1 : pal.c4, 6, -4);
      });
      dot(ctx, vp, [1, yn + h * P(1)], pal.c2, 6);
      label(ctx, vp, [1, yn + h * P(1)], 'yₙ₊₁', pal.c2, -40, -6);
    });
  }, [P, yn, h, exactY, layers, c]);

  return (
    <>
      <KeyIdentity label="Kollokation: woher A und b kommen">
        <Tex
          block
          tex="\begin{gathered}p(\tau)=\sum_n k_n L_n(\tau)\\ Y_i=y_n+h\!\int_0^{c_i}\!p\,d\tau=y_n+h\sum_n \underbrace{\textstyle\int_0^{c_i}L_n}_{a_{in}}k_n\\ y_{n+1}=y_n+h\sum_n \underbrace{\textstyle\int_0^{1}L_n}_{b_n}k_n\end{gathered}"
        />
      </KeyIdentity>
      <div className="viz-grid">
        <div className="panel">
          <Canvas draw={drawSlope} aspect={0.6} maxHeight={320} ariaLabel="Steigungspolynom p und seine Integrale" />
          <p className="canvas-caption">Steigungspolynom p(τ) durch (cᵢ, kᵢ). Fläche 0 → cᵢ ergibt Yᵢ, Fläche 0 → 1 ergibt yₙ₊₁.</p>
        </div>
        <div className="panel">
          <Canvas draw={drawSol} aspect={0.6} maxHeight={320} ariaLabel="Lösungspolynom u im Schritt" />
          <p className="canvas-caption">u(τ) = yₙ + h∫₀^τ p: an jedem cᵢ ist u′ = f(u) — die Kollokationsbedingung.</p>
        </div>
      </div>
      <div className="row" style={{ marginTop: 6 }}>
        <CurveToggle on={layers.has('area-c')} onClick={() => setLayers(toggle(layers, 'area-c'))} color="var(--c1)">Flächen 0 → cᵢ (A)</CurveToggle>
        <CurveToggle on={layers.has('area-1')} onClick={() => setLayers(toggle(layers, 'area-1'))} color="var(--c2)">Fläche 0 → 1 (b)</CurveToggle>
        <CurveToggle on={layers.has('exact')} onClick={() => setLayers(toggle(layers, 'exact'))} color="var(--c3)" dash>exakt</CurveToggle>
      </div>
      <div className="scroll-x">
        <table className="num-table">
          <thead>
            <tr>
              <th>i</th><th>cᵢ</th>
              {c.map((_, n) => <th key={n}>∫₀^cᵢ L{n + 1}</th>)}
              {c.map((_, n) => <th key={`t${n}`}>a_i{n + 1} (Tableau)</th>)}
            </tr>
          </thead>
          <tbody>
            {c.map((ci, i) => (
              <tr key={i}>
                <td>{i + 1}</td><td>{fmt(ci, 4)}</td>
                {coll.A[i]!.map((a, n) => <td key={n}>{fmt(a, 4)}</td>)}
                {tab.A[i]!.map((a, n) => <td key={`t${n}`}>{fmt(a, 4)}</td>)}
              </tr>
            ))}
            <tr>
              <td>b</td><td>1</td>
              {coll.b.map((b, n) => <td key={n}>{fmt(b, 4)}</td>)}
              {tab.b.map((b, n) => <td key={`t${n}`}>{fmt(b, 4)}</td>)}
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}
