import { useCallback, useMemo, useState } from 'react';
import { ExprError, RK_IDS, TABLEAUS, compile, generalSolve, type RkId } from '../../core/math';
import { Canvas, KeyIdentity, Slider, Takeaway, Tex, dot, drawGridAxes, makeViewport, polyline, type DrawContext } from '../../core/ui';
import { ButcherView, Choice, CurveToggle, MERKE, clip, methodColor, methodCss, methodDash, toggle } from './shared';

/** Short number for the hand-calculation lines (6 significant digits, no exponent for normal sizes). */
function n6(v: number): string {
  if (!Number.isFinite(v)) return '\\text{—}';
  if (v !== 0 && (Math.abs(v) >= 1e6 || Math.abs(v) < 1e-4)) {
    const [m, e] = v.toExponential(4).split('e');
    return `${Number(m)}\\cdot 10^{${Number(e)}}`;
  }
  return String(Number(v.toPrecision(6)));
}
/** a·x for a tableau entry a (1 folded, fractions kept short). */
function coef(a: number): string {
  if (Math.abs(a - 1) < 1e-12) return '';
  const q = Math.round(a * 12);
  if (Math.abs(a - q / 12) < 1e-12) {
    const g = gcd(Math.abs(q), 12);
    return 12 / g === 1 ? `${q / g}\\cdot ` : `\\tfrac{${q / g}}{${12 / g}}\\cdot `;
  }
  return `${Number(a.toPrecision(4))}\\cdot `;
}
function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}
const paren = (v: number) => (v < 0 ? `(${n6(v)})` : n6(v));

const inputStyle = {
  font: 'inherit',
  fontFamily: 'ui-monospace, monospace',
  fontSize: 15,
  padding: '4px 8px',
  borderRadius: 8,
  border: '1px solid var(--border)',
  background: 'var(--bg-elev)',
  color: 'var(--fg)',
} as const;

type Layer = 'ref' | 'approx';

export function ChSolver() {
  const [id, setId] = useState<RkId>('heun');
  const [src, setSrc] = useState('y^2');
  const [y0, setY0] = useState(1);
  const [h, setH] = useState(0.1);
  const [N, setN] = useState(1);
  const [j, setJ] = useState(0);
  const [layers, setLayers] = useState<Set<Layer>>(new Set(['ref', 'approx']));
  const tab = TABLEAUS[id];

  const parsed = useMemo(() => {
    try {
      const c = compile(src, ['t', 'y']);
      const f = (t: number, y: number) => c.fn([t, y]);
      return { f, error: '' };
    } catch (e) {
      return { f: null, error: e instanceof ExprError ? e.message : String(e) };
    }
  }, [src]);

  const sol = useMemo(() => (parsed.f ? generalSolve(tab, parsed.f, 0, y0, h, N) : null), [parsed, tab, y0, h, N]);
  // reference: RK4 with 100 sub-steps per step
  const ref = useMemo(() => (parsed.f ? generalSolve(TABLEAUS.rk4, parsed.f, 0, y0, h / 100, 100 * N) : null), [parsed, y0, h, N]);
  // The rejected attempt can be inspected, but there are no later attempts.
  const lastAttempt = Math.max(0, (sol?.steps.length ?? 0) - 1);
  const step = Math.min(j, lastAttempt);
  const rejected = sol?.steps.some((st) => !st.ok) ?? false;
  const refTruncated = ref !== null && ref.ys.length < 100 * N + 1;

  const draw = useCallback(({ ctx, width, height, palette: pal }: DrawContext) => {
    const T = N * h;
    const ys = [...(sol?.ys ?? []), ...(ref?.ys ?? [])].filter(Number.isFinite);
    let lo = Math.min(...ys, y0), hi = Math.max(...ys, y0);
    if (!(hi > lo)) [lo, hi] = [lo - 1, hi + 1];
    const m = 0.12 * (hi - lo);
    const vp = makeViewport(width, height, { x: [-0.05 * T, 1.08 * T], y: [lo - m, hi + m] }, { l: 52, r: 12, t: 12, b: 26 });
    drawGridAxes(ctx, vp, pal, { ticks: 8, xLabel: 't', yLabel: 'y' });
    const col = methodColor(id, pal);
    clip(ctx, vp, () => {
      if (sol) {
        const tn = sol.ts[step]!;
        ctx.save();
        ctx.globalAlpha = 0.1;
        ctx.fillStyle = col;
        ctx.fillRect(vp.x(tn), vp.top, vp.x(tn + h) - vp.x(tn), vp.bottom - vp.top);
        ctx.restore();
      }
      if (layers.has('ref') && ref) polyline(ctx, vp, ref.ts.map((t, i): [number, number] => [t, ref.ys[i]!]), pal.c3, 2);
      if (layers.has('approx') && sol) {
        const pts = sol.ts.map((t, i): [number, number] => [t, sol.ys[i]!]);
        polyline(ctx, vp, pts, col, 2.2, methodDash(id));
        pts.forEach((q) => dot(ctx, vp, q, col, 4));
      }
    });
  }, [id, sol, ref, layers, N, h, y0, step]);

  const st = sol?.steps[step];
  const tn = sol?.ts[step] ?? 0;
  const yn = sol?.ys[step] ?? y0;
  const s = tab.b.length;

  const lines: string[] = [];
  if (st?.ok) {
    for (let i = 0; i < s; i++) {
      const terms = tab.A[i]!.map((a, m) => (a === 0 ? '' : `${coef(a)}${paren(st.k[m]!)}`)).filter(Boolean);
      const Yline = terms.length ? `${n6(yn)}+${n6(h)}\\cdot\\big(${terms.join('+').replace(/\+-/g, '-')}\\big)` : n6(yn);
      const tTex = tab.c[i] === 0 ? 't_n' : tab.c[i] === 1 ? 't_n+h' : `t_n+c_{${i + 1}}h`;
      lines.push(terms.length ? `Y_{${i + 1}}&=${Yline}=${n6(st.Y[i]!)}` : `Y_{${i + 1}}&=y_n=${n6(yn)}`);
      lines.push(`k_{${i + 1}}&=f\\big(${tTex},\\;Y_{${i + 1}}\\big)=f\\big(${n6(tn + tab.c[i]! * h)},\\;${n6(st.Y[i]!)}\\big)=${n6(st.k[i]!)}`);
    }
    const bterms = tab.b.map((b, m) => (b === 0 ? '' : `${coef(b)}${paren(st.k[m]!)}`)).filter(Boolean);
    lines.push(`y_{${step + 1}}&=${n6(yn)}+${n6(h)}\\cdot\\big(${bterms.join('+').replace(/\+-/g, '-')}\\big)=${n6(st.yNext)}`);
  }
  const refNext = st?.ok ? ref?.ys[100 * (step + 1)] : undefined;

  return (
    <>
      <KeyIdentity label="Rezept für einen Schritt">
        <Tex
          block
          tex="\begin{aligned}&\textbf{1. Zeile } i \text{ von } (c\,|\,A):&& k_i=f\Big(t_n+c_i h,\; y_n+h\textstyle\sum_j a_{ij}k_j\Big)\\ &\textbf{2. explizit:}&& k_1,k_2,\dots \text{ nacheinander einsetzen}\\ &\textbf{\phantom{2.} implizit:}&& k \text{ auf beiden Seiten} \to \text{Gleichung lösen} \\ &\textbf{3. Zeile } b^{\top}:&& y_{n+1}=y_n+h\textstyle\sum_i b_i k_i\end{aligned}"
        />
      </KeyIdentity>
      <div className="viz-grid">
        <div className="panel">
          <Choice label="Verfahren" value={id} onChange={setId} items={RK_IDS.map((v) => ({ id: v, label: TABLEAUS[v].name }))} />
          <div style={{ display: 'grid', gap: 2, margin: '10px 0' }}>
            <label className="row" style={{ gap: 8, alignItems: 'center', flexWrap: 'nowrap' }}>
              <span style={{ whiteSpace: 'nowrap' }}>y′ = f(t, y) =</span>
              <input
                type="text"
                spellCheck={false}
                value={src}
                onChange={(e) => setSrc(e.target.value)}
                style={{ ...inputStyle, flex: 1, minWidth: 0, borderColor: parsed.error ? 'var(--c2)' : 'var(--border)' }}
              />
            </label>
            <span style={{ fontSize: 12, color: parsed.error ? 'var(--c2)' : 'var(--muted)' }}>
              {parsed.error || 'Variablen t, y; z. B. y^2, t - y^2, -2*t*y, sin(t)*y'}
            </span>
          </div>
          <Canvas draw={draw} aspect={0.55} maxHeight={380} ariaLabel={`${tab.name} für y' = ${src}`} />
          <div className="row" style={{ marginTop: 6 }}>
            <CurveToggle on={layers.has('ref')} onClick={() => setLayers(toggle(layers, 'ref'))} color="var(--c3)">
              Referenz (RK4, h/100)
            </CurveToggle>
            <CurveToggle on={layers.has('approx')} onClick={() => setLayers(toggle(layers, 'approx'))} color={methodCss(id)} dash={tab.implicit}>
              {tab.name}
            </CurveToggle>
          </div>
          {rejected && (
            <p role="status" style={{ color: 'var(--c2)' }}>
              Abbruch bei Schritt {lastAttempt} → {lastAttempt + 1}: nur gültige Schritte werden gezeichnet. h kleiner wählen.
            </p>
          )}
          {refTruncated && (
            <p role="status" style={{ color: 'var(--c2)' }}>Auch die Referenz wurde vorzeitig abgebrochen.</p>
          )}
          <div className="controls">
            <Slider label="y₀" value={y0} min={-2} max={2} step={0.25} onChange={setY0} format={(v) => String(v)} />
            <Slider label="h" value={h} min={0.05} max={0.5} step={0.05} onChange={setH} format={(v) => v.toFixed(2)} />
            <Slider label="Schritte N" value={N} min={1} max={20} step={1} onChange={(v) => { setN(v); setJ(Math.min(j, v - 1)); }} />
            {lastAttempt > 0 && <Slider label="Schritt n" value={step} min={0} max={lastAttempt} step={1} onChange={setJ} format={(v) => `${v} → ${v + 1}`} />}
          </div>
        </div>
        <div className="panel readout">
          <b>Butcher-Tableau</b>
          <ButcherView id={id} />
          <b>
            Schritt {step} → {step + 1} (t = {n6(tn)}, y = {n6(yn)})
          </b>
          {st ? (
            <>
              {st.ok ? (
                <>
                  <Tex block tex={`\\begin{aligned}${lines.join('\\\\')}\\end{aligned}`} />
                  {tab.implicit && (
                    <span>implizit: k steht auf beiden Seiten → Newton, {st.iters} Iteration{st.iters === 1 ? '' : 'en'}.</span>
                  )}
                </>
              ) : (
                <div style={{ color: 'var(--c2)' }}>
                  <b>{tab.implicit ? 'Newton liefert keine gültige Lösung' : 'Nicht endliche Stufe oder Ergebnis'} — Schritt verworfen.</b>
                  <p>Letzter Versuch: {Number.isFinite(st.yNext) ? st.yNext.toPrecision(6) : 'nicht endlich'} (nicht akzeptiert).</p>
                  <p>h kleiner wählen oder die Formel prüfen. Der letzte gültige Wert bleibt unverändert.</p>
                </div>
              )}
              {refNext !== undefined && (
                <span>
                  Referenz y({n6(tn + h)}) ≈ {n6(refNext)}, Fehler {Math.abs(st.yNext - refNext).toExponential(2)}
                </span>
              )}
            </>
          ) : (
            <span>Formel prüfen.</span>
          )}
        </div>
      </div>
      <Takeaway label={MERKE}>
        Man braucht keine Formel für y<sub>n+1</sub>: jede Zeile des Tableaus ist eine Zahl, die man ausrechnet und in die nächste einsetzt.
      </Takeaway>
    </>
  );
}
