import { useEffect, useRef } from 'react';
import './desert.css';

/**
 * Light-weight layered desert backdrop (flat SVG layers + mouse parallax + a few
 * sand particles). Deliberately no WebGL: a full-screen ray-marched scene
 * stalled the integrated GPU. Colours follow html[data-desert=day|night].
 */
export function DesertScene() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const sandRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<HTMLDivElement>(null);

  // stars, created once
  useEffect(() => {
    const st = starsRef.current;
    if (!st || st.childElementCount) return;
    for (let i = 0; i < 90; i++) {
      const s = document.createElement('div');
      s.className = 'ds-star';
      s.style.left = `${Math.random() * 100}%`;
      s.style.top = `${Math.random() * 55}%`;
      s.style.animationDelay = `${(Math.random() * 3).toFixed(2)}s`;
      st.appendChild(s);
    }
  }, []);

  // parallax: runs only while the pointer/scroll target is moving, then stops
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const layers = [...scene.querySelectorAll<HTMLElement>('.ds-layer')].map((el) => ({ el, d: Number(el.dataset.d) }));
    let tx = 0,
      ty = 0,
      cx = 0,
      cy = 0,
      raf = 0;
    const tick = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      for (const l of layers)
        l.el.style.transform = `translate3d(${(-cx * l.d * innerWidth).toFixed(1)}px,${(-cy * l.d * innerHeight * 0.5).toFixed(1)}px,0)`;
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.0005 ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      tx = e.clientX / innerWidth - 0.5;
      ty = e.clientY / innerHeight - 0.5;
      kick();
    };
    addEventListener('pointermove', onMove, { passive: true });
    return () => {
      removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  // drifting sand: 70 particles, capped at ~30 fps, paused by the browser in hidden tabs
  useEffect(() => {
    const c = sandRef.current;
    const x = c?.getContext('2d');
    if (!c || !x || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let W = 0,
      H = 0;
    const rs = () => {
      W = c.width = innerWidth;
      H = c.height = innerHeight;
    };
    rs();
    addEventListener('resize', rs);
    const P = Array.from({ length: 70 }, () => ({
      x: Math.random() * W,
      y: H * (0.55 + Math.random() * 0.45),
      v: 0.6 + Math.random() * 2,
      a: Math.random() * 0.45 + 0.1,
      r: Math.random() * 1.3 + 0.4,
      p: Math.random() * 6,
    }));
    let last = 0,
      raf = 0;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (t - last < 33) return;
      last = t;
      x.clearRect(0, 0, W, H);
      const night = document.documentElement.dataset.desert === 'night';
      const gust = 1 + 0.8 * Math.max(0, Math.sin(t / 2600));
      x.fillStyle = night ? 'rgb(190,190,220)' : 'rgb(120,70,30)';
      for (const p of P) {
        p.x += p.v * gust * 2;
        p.y += Math.sin(t / 700 + p.p) * 0.4;
        if (p.x > W + 10) {
          p.x = -10;
          p.y = H * (0.55 + Math.random() * 0.45);
        }
        x.globalAlpha = p.a * (night ? 0.5 : 1);
        x.fillRect(p.x, p.y, p.r * 4 * gust, p.r);
      }
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', rs);
    };
  }, []);

  return (
    <div className="desert-scene" aria-hidden="true">
      <div className="ds-sky ds-day" />
      <div className="ds-sky ds-nightsky" />
      <div className="ds-stars" ref={starsRef} />
      <div className="ds-orbit">
        <div className="ds-sun" />
        <div className="ds-moon" />
      </div>
      <div className="ds-layers" ref={sceneRef}>
        <div className="ds-layer ds-far" data-d=".015">
          <svg viewBox="0 0 1600 400" preserveAspectRatio="none">
            <defs>
              <linearGradient id="ds-hz" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--ds-haze)" stopOpacity="0" />
                <stop offset=".55" stopColor="var(--ds-haze)" stopOpacity=".55" />
              </linearGradient>
            </defs>
            <path fill="var(--ds-far2)" d="M0 150 C 120 120 210 95 330 118 S 520 70 690 105 S 930 60 1080 98 S 1330 80 1460 110 S 1560 104 1600 112 V400 H0Z" />
            <path fill="var(--ds-far)" d="M0 190 C 160 150 300 160 450 178 S 760 130 960 165 S 1250 140 1420 160 S 1560 158 1600 162 V400 H0Z" />
            <rect width="1600" height="400" fill="url(#ds-hz)" />
          </svg>
        </div>
        <div className="ds-layer ds-mid" data-d=".035">
          <svg viewBox="0 0 1600 400" preserveAspectRatio="none">
            <path fill="var(--ds-shade)" d="M0 200 C 140 150 260 120 380 112 C 470 150 560 200 700 230 L 0 400Z" />
            <path fill="var(--ds-lit)" d="M380 112 C 520 140 650 190 760 220 C 860 175 960 130 1080 122 C 1180 160 1260 200 1300 260 L 1600 400 H 0 L 0 230 C 120 220 260 180 380 112Z" />
            <path fill="var(--ds-shade)" d="M1080 122 C 1230 110 1380 150 1600 140 V 400 L 1300 260 C 1260 200 1180 160 1080 122Z" />
            <path fill="none" stroke="var(--ds-haze)" strokeOpacity=".5" strokeWidth="2" d="M0 200 C 140 150 260 120 380 112 M1080 122 C 1230 110 1380 150 1600 140" />
            <path fill="var(--ds-lit2)" d="M0 300 C 200 250 380 240 560 270 S 900 250 1100 285 S 1450 260 1600 275 V400 H0Z" />
          </svg>
        </div>
        <div className="ds-layer ds-oasis" data-d=".06">
          <svg viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice">
            <defs>
              <linearGradient id="ds-wg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--ds-wsky)" />
                <stop offset="1" stopColor="var(--ds-wdeep)" />
              </linearGradient>
              <g id="ds-palm">
                <path d="M0 0 C 4 -60 -10 -120 18 -190" stroke="var(--ds-trunk)" strokeWidth="11" fill="none" strokeLinecap="round" />
                <path d="M0 0 C 4 -60 -10 -120 18 -190" stroke="#000" strokeOpacity=".18" strokeWidth="11" fill="none" strokeDasharray="2 9" />
                <g transform="translate(18 -190)">
                  <path className="ds-frond" fill="var(--ds-palm)" d="M0 0 q55 -22 105 18 q-55 -10 -105 -6z" />
                  <path className="ds-frond" fill="var(--ds-palm2)" d="M0 0 q48 6 76 58 q-40 -34 -76 -46z" style={{ animationDelay: '.6s' }} />
                  <path className="ds-frond ds-r" fill="var(--ds-palm)" d="M0 0 q-58 -18 -102 16 q54 -6 102 -4z" style={{ animationDelay: '1.1s' }} />
                  <path className="ds-frond ds-r" fill="var(--ds-palm2)" d="M0 0 q-44 8 -66 60 q30 -38 66 -50z" style={{ animationDelay: '.3s' }} />
                  <path className="ds-frond" fill="var(--ds-palm2)" d="M0 0 q12 -44 -14 -70 q30 22 26 68z" style={{ animationDelay: '1.6s' }} />
                  <circle r="7" fill="var(--ds-trunk)" />
                </g>
              </g>
            </defs>
            <path fill="var(--ds-shore)" d="M520 330 C 640 290 960 288 1120 318 C 1200 334 1220 360 1180 400 H 470 C 450 370 470 345 520 330Z" />
            <ellipse cx="830" cy="338" rx="250" ry="30" fill="url(#ds-wg)" />
            <ellipse cx="830" cy="331" rx="230" ry="18" fill="#fff" opacity=".12" />
            <g stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".55">
              <line className="ds-ripple" x1="680" y1="336" x2="730" y2="336" />
              <line className="ds-ripple" x1="850" y1="346" x2="915" y2="346" style={{ animationDelay: '1.3s' }} />
              <line className="ds-ripple" x1="780" y1="328" x2="810" y2="328" style={{ animationDelay: '2.4s' }} />
            </g>
            <ellipse className="ds-moonrefl" cx="880" cy="338" rx="30" ry="5" fill="#e8e4d4" />
            <g opacity=".18" transform="translate(0 676) scale(1 -1)">
              <use href="#ds-palm" transform="translate(700 338) scale(.9)" />
              <use href="#ds-palm" transform="translate(960 338) scale(-.75 .75)" />
            </g>
            <g fill="var(--ds-grass)">
              <path d="M560 336 q5 -26 10 0 q4 -20 9 0 q6 -30 11 0z" />
              <path d="M1080 330 q5 -22 9 0 q5 -30 10 0 q4 -18 8 0z" />
              <path d="M640 318 q4 -18 8 0 q4 -22 8 0z" />
              <path d="M990 318 q4 -20 8 0 q4 -14 8 0z" />
            </g>
            <use href="#ds-palm" transform="translate(700 330) scale(.9)" />
            <use href="#ds-palm" transform="translate(960 326) scale(-.75 .75)" />
            <use href="#ds-palm" transform="translate(1040 318) scale(.5)" />
          </svg>
        </div>
        <div className="ds-layer ds-front" data-d=".11">
          <svg viewBox="0 0 1600 200" preserveAspectRatio="none">
            <path fill="var(--ds-front)" d="M0 70 C 260 30 520 40 800 70 S 1340 40 1600 60 V200 H0Z" />
            <path fill="var(--ds-front2)" d="M0 70 C 260 30 520 40 800 70 C 600 70 300 80 0 110Z" opacity=".7" />
            <g fill="none" stroke="var(--ds-front2)" strokeWidth="2" strokeLinecap="round" opacity=".55">
              <path d="M80 120 q60 -12 120 0 t120 0 t120 0" />
              <path d="M520 140 q70 -12 140 0 t140 0 t140 0" />
              <path d="M1040 112 q60 -10 120 0 t120 0 t120 0" />
              <path d="M200 170 q80 -14 160 0 t160 0 t160 0" />
              <path d="M900 175 q70 -12 140 0 t140 0 t140 0" />
            </g>
            <g className="ds-glint" fill="#fff" opacity=".7">
              <circle cx="310" cy="96" r="1.4" />
              <circle cx="760" cy="128" r="1.2" />
              <circle cx="1220" cy="104" r="1.4" />
              <circle cx="980" cy="150" r="1" />
            </g>
          </svg>
        </div>
      </div>
      <canvas className="ds-sand" ref={sandRef} />
    </div>
  );
}
