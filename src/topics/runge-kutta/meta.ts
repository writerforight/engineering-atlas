import type { TopicMeta } from '../../core/topic';

export const meta: TopicMeta = {
  title: 'Runge-Kutta: altı yöntem, Butcher tablosu ve kollokasyon',
  summary:
    'y\' = λy test denklemi üzerinde kapalı Euler, Crank-Nicolson, Gauß (s = 2), açık Euler, Heun ve RK4: adımlar, aşama noktaları, Gauß tablosunun kollokasyondan çıkışı ve ölçülen mertebe (PP4 Aufgabe 2). İçerik Almanca.',
  tags: ['Runge-Kutta', 'Butcher', 'ODE', 'kollokasyon', 'sayısal analiz', 'Almanca'],
  order: 30,
  layout: 'chapters',
  contentLang: 'de',
  de: {
    title: 'Runge-Kutta: sechs Verfahren, Butcher-Tableau und Kollokation',
    summary:
      'Implizites Euler-Verfahren, Crank-Nicolson, Gauß (s = 2), explizites Euler-Verfahren, Heun und RK4 an der Testgleichung y\' = λy: Schritte, Stufenpunkte, das Gauß-Tableau aus der Kollokation und die gemessene Ordnung (PP4 Aufgabe 2).',
    tags: ['Runge-Kutta', 'Butcher-Tableau', 'AWP', 'Kollokation', 'Numerik'],
  },
};
