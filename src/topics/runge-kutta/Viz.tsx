import { useMemo, useState } from 'react';
import type { RkId } from '../../core/math';
import { CHAPTER_LABELS_DE, Chapters, type Chapter } from '../../core/ui';
import { Ch1Problem } from './Ch1Problem';
import { ChButcher } from './ChButcher';
import { ChSolver } from './ChSolver';
import { MethodChapter } from './MethodChapter';
import { ChapterCode, CodeCtx, CodeDrawer } from './PyCode';
import { ProblemCtx, Y0S, type Problem } from './shared';

const method = (id: RkId, title: string, lead: string): Chapter => ({ id, title, lead, render: () => <MethodChapter key={id} id={id} /> });

const CHAPTERS: Chapter[] = [
  { id: 'problem', title: 'Testgleichung', lead: "y' = λy: exakte Lösungen, Startwerte, Intervall [0, T].", render: () => <Ch1Problem /> },
  method('euler-implizit', 'Euler implizit', 'Steigung am Ende des Schritts: yₙ₊₁ = yₙ / (1 − hλ).'),
  method('crank-nicolson', 'Crank-Nicolson', 'Mittel aus Anfangs- und Endsteigung (Trapezregel).'),
  { id: 'butcher', title: 'Butcher-Tableau lesen', lead: 'c, A und bᵀ: wo gemessen, wie dorthin, wie gemittelt.', render: () => <ChButcher /> },
  { id: 'anwenden', title: 'Butcher-Tableau anwenden', lead: "Ein Schritt für beliebiges y' = f(t, y): Zeile für Zeile einsetzen.", render: () => <ChSolver /> },
  method('gauss2', 'Gauß (s = 2)', 'Zwei implizite Stufen an den Gauß-Legendre-Punkten.'),
  method('euler-explizit', 'Euler explizit', 'Nur die Anfangssteigung.'),
  method('heun', 'Heun', 'Endsteigung per Euler-Schritt geschätzt.'),
  method('rk4', 'RK4', 'Vier explizite Stufen, Ordnung 4.'),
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
