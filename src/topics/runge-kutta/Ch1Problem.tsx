import { useCallback } from 'react';
import { Canvas, KeyIdentity, Takeaway, Tex, dot, drawGridAxes, fmt, label, makeViewport, polyline, type DrawContext } from '../../core/ui';
import { GIVEN_Y0, MERKE, ProblemControls, clip, drawProblemFrame, exactRange, useProblem } from './shared';

export function Ch1Problem() {
  const p = useProblem();
  const { lam, T, y0s, past } = p;

  const draw = useCallback(({ ctx, width, height, palette: pal }: DrawContext) => {
    const t0 = past ? -0.4 * T : -0.05 * T, t1 = 1.08 * T;
    const vp = makeViewport(width, height, { x: [t0, t1], y: exactRange(lam, y0s, Math.max(t0, -0.4 * T), t1) }, { l: 44, r: 12, t: 12, b: 26 });
    drawGridAxes(ctx, vp, pal, { ticks: 8, xLabel: 't', yLabel: 'y' });
    clip(ctx, vp, () => {
      drawProblemFrame(ctx, vp, pal, p, { exact: true }, (pts, c, w, d) => polyline(ctx, vp, pts, c, w, d));
      if (y0s.has(GIVEN_Y0)) {
        dot(ctx, vp, [0, GIVEN_Y0], pal.fg, 6);
        label(ctx, vp, [0, GIVEN_Y0], 'y(0) = 1', pal.fg, 8, -6);
        const yT = GIVEN_Y0 * Math.exp(lam * T);
        dot(ctx, vp, [T, yT], pal.c3, 6);
        label(ctx, vp, [T, yT], `y(T) = ${fmt(yT, 4)}`, pal.c3, -96, -8);
      }
      label(ctx, vp, [T / 2, vp.y.invert(vp.top + 4)], `[0, T]`, pal.c1, -14, 16);
    });
  }, [lam, T, y0s, past, p]);

  return (
    <>
      <KeyIdentity label="Testgleichung (Bsp. 4.11)">
        <Tex block tex="y'(t)=\lambda\,y(t),\quad y(0)=y_0,\quad t\in[0,T]\qquad\Longrightarrow\qquad y(t)=y_0\,e^{\lambda t}" />
      </KeyIdentity>
      <div className="viz-grid">
        <div className="panel">
          <Canvas draw={draw} aspect={0.55} maxHeight={420} ariaLabel="Exakte Lösungen der Testgleichung" />
          <p className="canvas-caption">Grün: exakte Lösungen für alle gewählten y₀ — kräftig die Aufgabe (y₀ = 1), die übrigen blass. Blau hinterlegt: das Intervall [0, T]. Gestrichelt: t &lt; 0.</p>
        </div>
        <div className="panel readout">
          <b>Aufgabe 1/2</b>
          <Tex block tex="\lambda=-4,\quad y_0=1,\quad T=1" />
          <Tex block tex={`y(T)=e^{${fmt(lam, 1)}\\cdot ${fmt(T, 1)}}=${fmt(Math.exp(lam * T), 6)}`} />
          <Tex block tex="h=\tfrac{T}{N},\qquad h=2^{-1},\dots,2^{-10}\;\Leftrightarrow\;N=2,\dots,1024" />
          <span>Fehler wird bei t = T gemessen: |y_N − y(T)|.</span>
          <ProblemControls />
        </div>
      </div>
      <Takeaway label={MERKE}>
        Die exakte Lösung ist bekannt — deshalb lässt sich der Fehler jedes Verfahrens genau messen.
      </Takeaway>
    </>
  );
}
