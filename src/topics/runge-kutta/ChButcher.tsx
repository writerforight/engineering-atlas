import { useState, type CSSProperties } from 'react';
import { RK_IDS, TABLEAUS, type RkId } from '../../core/math';
import { KeyIdentity, Takeaway, Tex, fmt } from '../../core/ui';
import { Choice, MERKE } from './shared';

/* ---------- numbers as TeX: rationals (denominator | 12) and r ± q·√3 ---------- */

function ratTex(v: number): string | null {
  const n = Math.round(v * 12);
  if (Math.abs(v - n / 12) > 1e-12) return null;
  if (n === 0) return '0';
  const g = gcd(Math.abs(n), 12);
  const [p, q] = [n / g, 12 / g];
  if (q === 1) return String(p);
  return `${p < 0 ? '-' : ''}\\tfrac{${Math.abs(p)}}{${q}}`;
}
function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

/** Exact TeX for the tableau entries used here; `compound` = needs brackets before a factor. */
function numTex(v: number): { tex: string; compound: boolean } {
  const r = ratTex(v);
  if (r !== null) return { tex: r, compound: false };
  for (const d of [6, 3, 2, 4]) {
    for (const s of [1, -1]) {
      const rest = ratTex(v - (s * Math.sqrt(3)) / d);
      if (rest === null) continue;
      const root = `\\tfrac{\\sqrt3}{${d}}`;
      if (rest === '0') return { tex: `${s < 0 ? '-' : ''}${root}`, compound: false };
      return { tex: `${rest}${s < 0 ? '-' : '+'}${root}`, compound: true };
    }
  }
  return { tex: fmt(v, 4), compound: false };
}

/** "a·x" in TeX, with 1 and −1 folded into the sign. */
function term(a: number, x: string): string {
  if (Math.abs(a - 1) < 1e-12) return x;
  if (Math.abs(a + 1) < 1e-12) return `-${x}`;
  const { tex, compound } = numTex(a);
  return compound ? `\\big(${tex}\\big)${x}` : `${tex}\\,${x}`;
}
function sum(terms: string[]): string {
  return terms.length ? terms.join('+').replace(/\+-/g, '-') : '0';
}

/* ---------- the chapter ---------- */

type Row = number | 'b';
type Mode = 'sym' | 'num';

export function ChButcher() {
  const [id, setId] = useState<RkId>('heun');
  const [mode, setMode] = useState<Mode>('sym');
  const [row, setRow] = useState<Row>(0);
  const t = TABLEAUS[id];
  const s = t.b.length;
  const sel: Row = row === 'b' || row < s ? row : 0;
  const pick = (v: RkId) => {
    setId(v);
    setRow(0);
  };

  // formulas for the selected row
  let symTex: string;
  let numTexStr: string;
  if (sel === 'b') {
    symTex = `y_{n+1}=y_n+h\\big(${sum(t.b.map((_, j) => `b_{${j + 1}}k_{${j + 1}}`))}\\big)`;
    const bs = t.b.map((b, j) => (b === 0 ? '' : term(b, `k_{${j + 1}}`))).filter(Boolean);
    numTexStr = `y_{n+1}=y_n+h\\big(${sum(bs)}\\big)`;
  } else {
    const i = sel;
    symTex = `k_{${i + 1}}=f\\Big(t_n+c_{${i + 1}}h,\\;y_n+h\\big(${sum(t.A[i]!.map((_, j) => `a_{${i + 1}${j + 1}}k_{${j + 1}}`))}\\big)\\Big)`;
    const c = t.c[i]!;
    const tPart = c === 0 ? 't_n' : `t_n+${term(c, 'h')}`;
    const mix = t.A[i]!.map((a, j) => (a === 0 ? '' : term(a, `k_{${j + 1}}`))).filter(Boolean);
    const yPart = mix.length ? `y_n+h\\big(${sum(mix)}\\big)` : 'y_n';
    numTexStr = `k_{${i + 1}}=f\\big(${tPart},\\;${yPart}\\big)`;
  }

  // reading checks
  const rowSums = t.A.map((r) => r.reduce((x, y) => x + y, 0));
  const sumsOk = rowSums.every((v, i) => Math.abs(v - t.c[i]!) < 1e-12);
  const bSum = t.b.reduce((x, y) => x + y, 0);
  const implicitCells = t.A.flatMap((r, i) => r.map((a, j) => (j >= i && a !== 0 ? `a_{${i + 1}${j + 1}}` : ''))).filter(Boolean);

  const cell = (i: Row, extra?: CSSProperties): CSSProperties => ({
    padding: '6px 12px',
    textAlign: 'center',
    cursor: 'pointer',
    background: i === sel ? 'color-mix(in srgb, var(--c2) 18%, transparent)' : undefined,
    ...extra,
  });
  const show = (sym: string, v: number, blankZero = false) =>
    mode === 'sym' ? sym : blankZero && v === 0 ? '' : numTex(v).tex;

  return (
    <>
      <KeyIdentity label="So liest man ein Butcher-Tableau">
        <Tex
          block
          tex="\begin{array}{c|c} c & A \\ \hline & b^{\top} \end{array}\qquad k_i=f\Big(t_n+c_i h,\; y_n+h\sum_{j=1}^{s} a_{ij}k_j\Big),\qquad y_{n+1}=y_n+h\sum_{j=1}^{s} b_j k_j"
        />
      </KeyIdentity>
      <div className="viz-grid">
        <div className="panel">
          <Choice label="Verfahren" value={id} onChange={pick} items={RK_IDS.map((v) => ({ id: v, label: TABLEAUS[v].name }))} />
          <Choice
            label="Einträge"
            value={mode}
            onChange={setMode}
            items={[
              { id: 'sym', label: 'Symbole' },
              { id: 'num', label: 'Zahlen' },
            ]}
          />
          <table style={{ borderCollapse: 'collapse', margin: '16px auto', fontSize: 18 }} aria-label="Butcher-Tableau">
            <tbody>
              {t.A.map((r, i) => (
                <tr key={i} onClick={() => setRow(i)}>
                  <td style={cell(i, { borderRight: '2px solid var(--fg)' })}>
                    <Tex tex={show(`c_{${i + 1}}`, t.c[i]!)} />
                  </td>
                  {r.map((a, j) => (
                    <td
                      key={j}
                      style={cell(i, j >= i && a !== 0 ? { outline: '2px dashed var(--c1)', outlineOffset: -4 } : undefined)}
                    >
                      <Tex tex={show(`a_{${i + 1}${j + 1}}`, a, j >= i)} />
                    </td>
                  ))}
                </tr>
              ))}
              <tr onClick={() => setRow('b')}>
                <td style={cell('b', { borderRight: '2px solid var(--fg)', borderTop: '2px solid var(--fg)' })} />
                {t.b.map((b, j) => (
                  <td key={j} style={cell('b', { borderTop: '2px solid var(--fg)' })}>
                    <Tex tex={show(`b_{${j + 1}}`, b)} />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
          <p className="canvas-caption">
            Zeile anklicken. Zeile i = Rezept für k_i, unterste Zeile = Gewichte für den Schritt. Leere Felder = 0. Gestrichelt umrandet: Einträge auf
            oder über der Diagonale ≠ 0 → k_i hängt von sich selbst / späteren Stufen ab.
          </p>
        </div>
        <div className="panel readout">
          <b>{sel === 'b' ? 'Schritt (Zeile bᵀ)' : `Stufe ${sel + 1} (Zeile ${sel + 1})`}</b>
          <Tex block tex={symTex} />
          <Tex block tex={numTexStr} />
          {sel !== 'b' && (
            <span>
              Zeitpunkt: <Tex tex={`c_{${sel + 1}}=${numTex(t.c[sel]!).tex}`} /> → {Math.round(t.c[sel]! * 100)} % des Schritts.
            </span>
          )}
          <b>Ablesen</b>
          <Tex block tex={`\\textstyle\\sum_j a_{ij}=c_i:\\ ${sumsOk ? '\\checkmark' : '\\times'}\\qquad \\sum_j b_j=${numTex(bSum).tex}`} />
          <span>
            {t.implicit ? (
              <>
                <b>implizit</b> — <Tex tex={implicitCells.join(',\\;')} /> ≠ 0: Gleichungssystem für k lösen.
              </>
            ) : (
              <>
                <b>explizit</b> — A strikt untere Dreiecksmatrix: k₁, k₂, … der Reihe nach einsetzen.
              </>
            )}
          </span>
          <span>
            s = {s} Stufe{s > 1 ? 'n' : ''}, Ordnung {t.order}.
          </span>
        </div>
      </div>
      <Takeaway label={MERKE}>
        c sagt <b>wo</b> die Steigung gemessen wird, die Zeile von A <b>wie man dorthin kommt</b>, bᵀ <b>wie gemittelt</b> wird.
      </Takeaway>
    </>
  );
}
