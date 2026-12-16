import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { TABLEAUS, linearSolve, type RkId } from '../../core/math';
import {
  Canvas, KeyIdentity, Slider, Takeaway, Tex, dot, drawGridAxes, fmt, label, makeViewport, polyline, type DrawContext,
} from '../../core/ui';
import { Collocation } from './Collocation';
import {
  ButcherView, Choice, CurveToggle, FADED, GIVEN_Y0, MERKE, ProblemControls, clip, drawProblemFrame, exactRange, methodColor,
  methodCss, methodDash, pow10, toggle, useProblem,
} from './shared';

/** Stage equations for a general f(t, y), the one-step formula for y' = λy, and the closing sentence. */
const TEXT: Record<RkId, { stages: string; R: string; step: string; takeaway: ReactNode }> = {
  'euler-implizit': {
    stages: 'k_1=f\\big(t_n+h,\\;y_n+h\\,k_1\\big)',
    R: 'R(z)=\\dfrac{1}{1-z}',
    step: 'y_{n+1}=\\dfrac{y_n}{1-h\\lambda}',
    takeaway: <>k₁ steht auf beiden Seiten: die Steigung am <b>Ende</b> des Schritts, die man erst kennt, wenn man y_{'{n+1}'} kennt.</>,
  },
  'crank-nicolson': {
    stages: 'k_1=f(t_n,y_n),\\qquad k_2=f\\big(t_n+h,\\;y_n+\\tfrac h2(k_1+k_2)\\big)',
    R: 'R(z)=\\dfrac{1+z/2}{1-z/2}',
    step: 'y_{n+1}=y_n+\\tfrac h2\\,(k_1+k_2)\\quad(\\text{Trapezregel})',
    takeaway: <>Mittelwert aus Anfangs- und Endsteigung — nur k₂ ist implizit, k₁ ist direkt bekannt.</>,
  },
  gauss2: {
    stages:
      'k_1=f\\big(t_n+c_1h,\\;y_n+h(a_{11}k_1+a_{12}k_2)\\big)\\\\ k_2=f\\big(t_n+c_2h,\\;y_n+h(a_{21}k_1+a_{22}k_2)\\big)',
    R: 'R(z)=\\dfrac{1+z/2+z^2/12}{1-z/2+z^2/12}',
    step: 'y_{n+1}=y_n+\\tfrac h2\\,(k_1+k_2),\\qquad c_{1,2}=\\tfrac12\\mp\\tfrac{\\sqrt3}{6}',
    takeaway: <>c = Gauß-Legendre-Punkte, A und b = Integrale des Steigungspolynoms bis cᵢ bzw. bis 1 (Kollokation).</>,
  },
  'euler-explizit': {
    stages: 'k_1=f(t_n,y_n)',
    R: 'R(z)=1+z',
    step: 'y_{n+1}=y_n+h\\,k_1=(1+h\\lambda)\\,y_n',
    takeaway: <>Nur die Anfangssteigung — billig, aber Ordnung 1 und für |1 + hλ| &gt; 1 instabil.</>,
  },
  heun: {
    stages: 'k_1=f(t_n,y_n),\\qquad k_2=f(t_n+h,\\;y_n+h\\,k_1)',
    R: 'R(z)=1+z+\\tfrac{z^2}{2}',
    step: 'y_{n+1}=y_n+\\tfrac h2\\,(k_1+k_2)',
    takeaway: <>Wie Crank-Nicolson, aber die Endsteigung wird mit einem Euler-Schritt geschätzt — explizit.</>,
  },
  rk4: {
    stages:
      'k_1=f(t_n,y_n),\\quad k_2=f(t_n+\\tfrac h2,\\,y_n+\\tfrac h2k_1)\\\\ k_3=f(t_n+\\tfrac h2,\\,y_n+\\tfrac h2k_2),\\quad k_4=f(t_n+h,\\,y_n+h\\,k_3)',
    R: 'R(z)=1+z+\\tfrac{z^2}{2}+\\tfrac{z^3}{6}+\\tfrac{z^4}{24}',
    step: 'y_{n+1}=y_n+\\tfrac h6\\,(k_1+2k_2+2k_3+k_4)',
    takeaway: <>Vier explizite Stufen, Gewichte wie die Simpsonregel — Ordnung 4 ohne Gleichungssystem.</>,
  },
};

const NS = [1, 2, 4, 8, 16, 32] as const;
type Layer = 'exact' | 'approx' | 'stages';

export function MethodChapter({ id }: { id: RkId }) {
  const tab = TABLEAUS[id];
  const p = useProblem();
  const { lam, T, y0s, past } = p;
  const [N, setN] = useState<number>(4);
  const [j, setJ] = useState(0);
  const [layers, setLayers] = useState<Set<Layer>>(new Set(['exact', 'approx', 'stages']));
  const step = Math.min(j, N - 1);

  const runs = useMemo(() => [...y0s].map((y0) => ({ y0, sol: linearSolve(tab, lam, y0, T, N) })), [tab, lam, T, N, y0s]);
  const main = runs.find((r) => r.y0 === GIVEN_Y0) ?? runs[0];
  const st = main?.sol.steps[step];
  const h = T / N;
  const tn = step * h;
  const yn = main?.sol.ys[step] ?? 0;

  const draw = useCallback(({ ctx, width, height, palette: pal }: DrawContext) => {
    const t0 = past ? -0.4 * T : -0.05 * T, t1 = 1.08 * T;
    const vp = makeViewport(width, height, { x: [t0, t1], y: exactRange(lam, y0s, Math.max(t0, -0.4 * T), t1) }, { l: 44, r: 12, t: 12, b: 26 });
    drawGridAxes(ctx, vp, pal, { ticks: 8, xLabel: 't', yLabel: 'y' });
    const col = methodColor(id, pal);
    clip(ctx, vp, () => {
      drawProblemFrame(ctx, vp, pal, p, { exact: layers.has('exact') }, (pts, c, w, d) => polyline(ctx, vp, pts, c, w, d));
      if (layers.has('approx'))
        for (const r of runs) {
          const pts = r.sol.ts.map((t, i): [number, number] => [t, r.sol.ys[i]!]);
          ctx.save();
          ctx.globalAlpha = r.y0 === GIVEN_Y0 ? 1 : FADED;
          polyline(ctx, vp, pts, col, r.y0 === GIVEN_Y0 ? 2.2 : 1.4, methodDash(id));
          pts.forEach((q) => dot(ctx, vp, q, col, r.y0 === GIVEN_Y0 ? 4 : 3));
          ctx.restore();
        }
      if (layers.has('stages') && st && main) {
        // current step highlighted, stage points (t_n + c_i h, Y_i) with their slopes k_i
        ctx.save();
        ctx.globalAlpha = 0.1;
        ctx.fillStyle = col;
        ctx.fillRect(vp.x(tn), vp.top, vp.x(tn + h) - vp.x(tn), vp.bottom - vp.top);
        ctx.restore();
        tab.c.forEach((c, i) => {
          const ti = tn + c * h, Yi = st.Y[i]!, ki = st.k[i]!, d = h * 0.22;
          polyline(ctx, vp, [[ti, vp.y.invert(vp.bottom)], [ti, Yi]], pal.muted, 1, [2, 3]);
          polyline(ctx, vp, [[ti - d, Yi - d * ki], [ti + d, Yi + d * ki]], pal.fg, 2.2);
          ctx.save();
          ctx.strokeStyle = pal.fg;
          ctx.lineWidth = 1.6;
          ctx.strokeRect(vp.x(ti) - 4, vp.y(Yi) - 4, 8, 8);
          ctx.restore();
          label(ctx, vp, [ti, Yi], `k${sub(i + 1)}`, pal.fg, 6, -6);
        });
        dot(ctx, vp, [tn, yn], pal.fg, 5);
        dot(ctx, vp, [tn + h, st.yNext], col, 6);
      }
    });
  }, [id, tab, lam, T, y0s, past, p, runs, layers, st, main, tn, yn, h]);

  const exactT = GIVEN_Y0 * Math.exp(lam * T);
  const errT = main ? Math.abs(main.sol.ys[N]! - (main.y0 * Math.exp(lam * T))) : 0;
  const rowNote = (i: number) =>
    st ? (
      <Tex tex={`k_${i + 1}=\\lambda\\,\\big(y_n+h\\textstyle\\sum_m a_{${i + 1}m}k_m\\big)=${fmt(lam, 1)}\\cdot${fmt(st.Y[i]!, 4)}=${fmt(st.k[i]!, 4)}`} />
    ) : null;

  return (
    <>
      <KeyIdentity label="Stufengleichungen">
        <Tex block tex={`\\begin{gathered}${TEXT[id].stages}\\end{gathered}`} />
      </KeyIdentity>
      <KeyIdentity label="für y' = λy">
        <Tex block tex={`\\begin{gathered}${TEXT[id].step}\\\\ y_{n+1}=R(h\\lambda)\\,y_n,\\qquad ${TEXT[id].R}\\end{gathered}`} />
      </KeyIdentity>
      <div className="viz-grid">
        <div className="panel">
          <Canvas draw={draw} aspect={0.55} maxHeight={420} ariaLabel={`${tab.name}: Näherung und exakte Lösung`} />
          <div className="row" style={{ marginTop: 6 }}>
            <CurveToggle on={layers.has('exact')} onClick={() => setLayers(toggle(layers, 'exact'))} color="var(--c3)">exakt y₀·e^(λt)</CurveToggle>
            <CurveToggle on={layers.has('approx')} onClick={() => setLayers(toggle(layers, 'approx'))} color={methodCss(id)} dash={tab.implicit}>
              {tab.name}
            </CurveToggle>
            <CurveToggle on={layers.has('stages')} onClick={() => setLayers(toggle(layers, 'stages'))} color="var(--fg)">
              Stufen kᵢ im Schritt n
            </CurveToggle>
          </div>
          <p className="canvas-caption">
            Quadrate: Stufenpunkte (tₙ + cᵢh, Yᵢ) mit Steigung kᵢ = f(tₙ + cᵢh, Yᵢ). Schwarzer Punkt: yₙ, farbiger Punkt: yₙ₊₁.
          </p>
          <div className="controls">
            <Choice value={N} onChange={(v) => { setN(v); setJ(0); }} label="N" items={NS.map((n) => ({ id: n, label: `${n} (h = ${fmt(T / n, 3)})` }))} />
            <Slider label="Schritt n" value={step} min={0} max={N - 1} step={1} onChange={setJ} format={(v) => `${v} → ${v + 1}`} />
          </div>
        </div>
        <div className="panel readout">
          <b>Butcher-Tableau</b>
          <ButcherView id={id} rowNote={rowNote} />
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>Zeile von A antippen: zugehörige Stufe mit Zahlen (y₀ = 1).</span>
          {st && (
            <table className="num-table">
              <thead><tr><th>i</th><th>tₙ + cᵢh</th><th>Yᵢ</th><th>kᵢ</th></tr></thead>
              <tbody>
                {tab.c.map((c, i) => (
                  <tr key={i}><td>{i + 1}</td><td>{fmt(tn + c * h, 4)}</td><td>{fmt(st.Y[i]!, 5)}</td><td>{fmt(st.k[i]!, 5)}</td></tr>
                ))}
              </tbody>
            </table>
          )}
          {st && (
            <Tex block tex={`y_{${step}}=${fmt(yn, 5)}\\;\\to\\;y_{${step + 1}}=${fmt(st.yNext, 5)}\\quad(\\text{exakt }${fmt(GIVEN_Y0 * Math.exp(lam * (tn + h)), 5)})`} />
          )}
          <span>
            Fehler bei t = T: <b>{pow10(errT, 2)}</b> (exakt y(T) = {fmt(exactT, 5)})
          </span>
          <ProblemControls />
        </div>
      </div>
      {tab.implicit && main && st && <Collocation id={id} k={st.k} yn={yn} h={h} lam={lam} />}
      <Takeaway label={MERKE}>{TEXT[id].takeaway}</Takeaway>
    </>
  );
}

function sub(n: number): string {
  return String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]!);
}
