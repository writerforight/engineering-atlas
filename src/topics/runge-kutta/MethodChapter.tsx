import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { TABLEAUS, linearSolve, type RkId } from '../../core/math';
import { Canvas, KeyIdentity, Takeaway, Tex, dot, drawGridAxes, fmt, makeViewport, polyline, type DrawContext } from '../../core/ui';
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
    takeaway: <>c = Gauß-Legendre-Punkte, zwei gekoppelte Stufen — Ordnung 4 mit nur s = 2.</>,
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
type Layer = 'exact' | 'approx';

export function MethodChapter({ id }: { id: RkId }) {
  const tab = TABLEAUS[id];
  const p = useProblem();
  const { lam, T, y0s, past } = p;
  const [N, setN] = useState<number>(4);
  const [layers, setLayers] = useState<Set<Layer>>(new Set(['exact', 'approx']));

  const runs = useMemo(() => [...y0s].map((y0) => ({ y0, sol: linearSolve(tab, lam, y0, T, N) })), [tab, lam, T, N, y0s]);
  const main = runs.find((r) => r.y0 === GIVEN_Y0) ?? runs[0];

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
    });
  }, [id, lam, T, y0s, past, p, runs, layers]);

  const exactT = GIVEN_Y0 * Math.exp(lam * T);
  const errT = main ? Math.abs(main.sol.ys[N]! - (main.y0 * Math.exp(lam * T))) : 0;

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
          </div>
          <div className="controls">
            <Choice value={N} onChange={setN} label="N" items={NS.map((n) => ({ id: n, label: `${n} (h = ${fmt(T / n, 3)})` }))} />
          </div>
        </div>
        <div className="panel readout">
          <b>Butcher-Tableau</b>
          <ButcherView id={id} />
          <span>
            Fehler bei t = T: <b>{pow10(errT, 2)}</b> (exakt y(T) = {fmt(exactT, 5)})
          </span>
          <ProblemControls />
        </div>
      </div>
      <Takeaway label={MERKE}>{TEXT[id].takeaway}</Takeaway>
    </>
  );
}
