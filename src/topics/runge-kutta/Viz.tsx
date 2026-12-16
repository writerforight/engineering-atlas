import { useMemo, useState } from 'react';
import type { RkId } from '../../core/math';
import { CHAPTER_LABELS_DE, Chapters, type Chapter } from '../../core/ui';
import { Ch1Problem } from './Ch1Problem';
import { Ch8Order } from './Ch8Order';
import { ChButcher } from './ChButcher';
import { MethodChapter } from './MethodChapter';
import { ChapterCode, CodeCtx, CodeDrawer } from './PyCode';
import { ProblemCtx, Y0S, type Problem } from './shared';

const method = (id: RkId, title: string, lead: string): Chapter => ({ id, title, lead, render: () => <MethodChapter key={id} id={id} /> });

const CHAPTERS: Chapter[] = [
  { id: 'problem', title: 'Testgleichung', lead: "y' = λy: exakte Lösungen, Startwerte, Intervall [0, T].", render: () => <Ch1Problem /> },
  method('euler-implizit', 'Euler implizit', 'Steigung am Ende des Schritts: yₙ₊₁ = yₙ / (1 − hλ).'),
  method('crank-nicolson', 'Crank-Nicolson', 'Mittel aus Anfangs- und Endsteigung (Trapezregel).'),
  { id: 'butcher', title: 'Butcher-Tableau lesen', lead: 'c, A und bᵀ: wo gemessen, wie dorthin, wie gemittelt.', render: () => <ChButcher /> },
  method('gauss2', 'Gauß (s = 2)', 'Stufen an den Gauß-Legendre-Punkten — und warum A so aussieht.'),
  method('euler-explizit', 'Euler explizit', 'Nur die Anfangssteigung.'),
  method('heun', 'Heun', 'Endsteigung per Euler-Schritt geschätzt.'),
  method('rk4', 'RK4', 'Vier explizite Stufen, Ordnung 4.'),
  { id: 'ordnung', title: 'Ordnung', lead: 'Aufgabe 2: Fehler über h für alle sechs Verfahren.', render: () => <Ch8Order /> },
];

const WITH_CODE: Chapter[] = CHAPTERS.map((c) => ({ ...c, render: () => <ChapterCode id={c.id}>{c.render()}</ChapterCode> }));

export default function Viz() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(CHAPTERS[0]!.id);
  const code = useMemo(() => ({ open, setOpen, active, setActive }), [open, active]);
  const [prob, setProb] = useState<Omit<Problem, 'set'>>({ lam: -4, T: 1, y0s: new Set(Y0S), past: false });
  const problem = useMemo<Problem>(() => ({ ...prob, set: (p) => setProb((s) => ({ ...s, ...p })) }), [prob]);
  return (
    <ProblemCtx.Provider value={problem}>
      <CodeCtx.Provider value={code}>
        <Chapters items={WITH_CODE} labels={CHAPTER_LABELS_DE} />
        <CodeDrawer />
      </CodeCtx.Provider>
    </ProblemCtx.Provider>
  );
}
