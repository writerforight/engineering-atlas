import { useCallback, useMemo, useState } from 'react';
import { RK_IDS, TABLEAUS, linearSolve, logSlope, type RkId } from '../../core/math';
import { Canvas, KeyIdentity, Takeaway, Tex, dot, drawGridAxes, fmt, makeViewport, polyline, type DrawContext } from '../../core/ui';
import { CurveToggle, GIVEN_Y0, MERKE, ProblemControls, clip, methodColor, methodCss, methodDash, pow10, toggle, useProblem } from './shared';

const NS = Array.from({ length: 10 }, (_, i) => 2 ** (i + 1)); // h = 2^-1 … 2^-10 (for T = 1)
const FIT_FROM = 3; // fit only h ≤ T/16

export function Ch8Order() {
  const { lam, T } = useProblem();
  const [shown, setShown] = useState<Set<RkId>>(new Set(RK_IDS));

  const data = useMemo(() => {
    const exact = GIVEN_Y0 * Math.exp(lam * T);
    const hs = NS.map((N) => T / N);
    return RK_IDS.map((id) => {
      const err = NS.map((N) => Math.abs(linearSolve(TABLEAUS[id], lam, GIVEN_Y0, T, N).ys[N]! - exact));
      const fit = err.map((e, i) => [hs[i]!, e] as const).slice(FIT_FROM).filter(([, e]) => e > 1e-13 && Number.isFinite(e));
      const q = fit.length >= 2 ? logSlope(fit.map(([hh]) => hh), fit.map(([, e]) => e)) : NaN;
      const local = err.slice(1).map((e, i) => Math.log(err[i]! / e) / Math.log(2));
      return { id, err, q, local };
    });
  }, [lam, T]);
  const hs = NS.map((N) => T / N);

  const draw = useCallback(({ ctx, width, height, palette: pal }: DrawContext) => {
    const all = data.filter((d) => shown.has(d.id)).flatMap((d) => d.err).filter((e) => e > 0 && Number.isFinite(e));
    const lo = Math.log10(Math.max(1e-16, Math.min(...all, 1))) - 0.5, hi = Math.min(6, Math.log10(Math.max(...all, 1e-15))) + 0.5;
    const vp = makeViewport(width, height, { x: [Math.log10(hs[hs.length - 1]!) - 0.1, Math.log10(hs[0]!) + 0.1], y: [lo, hi] }, { l: 48, r: 12, t: 12, b: 28 });
    drawGridAxes(ctx, vp, pal, { ticks: 8, xLabel: 'log₁₀ h', yLabel: 'log₁₀ Fehler' });
    clip(ctx, vp, () => {
      for (const d of data) {
        if (!shown.has(d.id)) continue;
        const col = methodColor(d.id, pal);
        const pts = d.err.map((e, i): [number, number] => [Math.log10(hs[i]!), Math.log10(Math.max(e, 1e-300))]);
        polyline(ctx, vp, pts, col, 2, methodDash(d.id));
        pts.forEach((q) => dot(ctx, vp, q, col, 3.5));
      }
    });
  }, [data, shown, hs]);

  return (
    <>
      <KeyIdentity label="Ordnung = Steigung im doppelt-logarithmischen Plot">
        <Tex block tex="|y_N-y(T)|\approx C\,h^{q}\;\Longrightarrow\;\log|e|\approx\log C+q\,\log h,\qquad q_\text{lokal}=\log_2\frac{e(h)}{e(h/2)}" />
      </KeyIdentity>
      <div className="viz-grid">
        <div className="panel">
          <Canvas draw={draw} aspect={0.62} maxHeight={440} ariaLabel="Fehler über h, alle sechs Verfahren" />
          <div className="row" style={{ marginTop: 6 }}>
            {RK_IDS.map((id) => (
              <CurveToggle key={id} on={shown.has(id)} onClick={() => setShown(toggle(shown, id))} color={methodCss(id)} dash={TABLEAUS[id].implicit}>
                {TABLEAUS[id].name}
              </CurveToggle>
            ))}
          </div>
          <p className="canvas-caption">Farbe = Konsistenzordnung (1, 2, 4), gestrichelt = implizit. h = T/N, N = 2 … 1024, y₀ = 1.</p>
        </div>
        <div className="panel readout">
          <div className="scroll-x">
            <table className="num-table">
              <thead><tr><th style={{ textAlign: 'left' }}>Verfahren</th><th>q (h ≤ T/16)</th><th>Soll</th><th>Fehler N = 1024</th></tr></thead>
              <tbody>
                {data.map((d) => (
                  <tr key={d.id}>
                    <td style={{ textAlign: 'left', color: methodCss(d.id) }}>{TABLEAUS[d.id].name}</td>
                    <td>{Number.isFinite(d.q) ? fmt(d.q, 2) : '–'}</td>
                    <td>{TABLEAUS[d.id].order}</td>
                    <td>{pow10(d.err[d.err.length - 1]!)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ProblemControls />
        </div>
      </div>
      <div className="scroll-x">
        <table className="num-table">
          <thead>
            <tr><th style={{ textAlign: 'left' }}>q lokal</th>{NS.slice(1).map((N) => <th key={N}>{`N ${N / 2}→${N}`}</th>)}</tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.id}>
                <td style={{ textAlign: 'left', color: methodCss(d.id) }}>{TABLEAUS[d.id].name}</td>
                {d.local.map((v, i) => <td key={i}>{Number.isFinite(v) ? fmt(v, 2) : '–'}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Takeaway label={MERKE}>
        Die gemessene Ordnung stimmt erst für kleine h. Bei λ = −4, h = 1/2 ist hλ = −2: explizites Euler liegt mit |R| = 1 genau am
        Stabilitätsrand, die impliziten Verfahren bleiben ruhig.
      </Takeaway>
    </>
  );
}
