import type { TopicMeta } from '../../core/topic';

export const meta: TopicMeta = {
  title: 'Runge-Kutta: altı yöntem ve Butcher tablosu',
  summary:
    'y\' = λy test denklemi üzerinde kapalı Euler, Crank-Nicolson, Gauß (s = 2), açık Euler, Heun ve RK4; Butcher tablosunu okuma ve herhangi bir f(t, y) için tabloyla adım adım hesaplayan çözücü; ölçülen mertebe (PP4 Aufgabe 2). İçerik Almanca.',
  tags: ['Runge-Kutta', 'Butcher', 'ODE', 'sayısal analiz', 'Almanca'],
  order: 30,
  layout: 'chapters',
  contentLang: 'de',
  de: {
    title: 'Runge-Kutta: sechs Verfahren und Butcher-Tableau',
    summary:
      'Implizites Euler-Verfahren, Crank-Nicolson, Gauß (s = 2), explizites Euler-Verfahren, Heun und RK4 an der Testgleichung y\' = λy; Butcher-Tableau lesen und mit einem Löser für beliebiges f(t, y) Schritt für Schritt anwenden; gemessene Ordnung (PP4 Aufgabe 2).',
    tags: ['Runge-Kutta', 'Butcher-Tableau', 'AWP', 'Numerik'],
  },
};
