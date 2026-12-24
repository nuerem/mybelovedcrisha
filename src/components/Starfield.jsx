import { SparkleIcon } from './Icons.jsx';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261223);

const STARS = Array.from({ length: 78 }, (_, i) => {
  const big = i < 12;
  return {
    id: i,
    left: +(rand() * 100).toFixed(2),
    top: +(rand() * 100).toFixed(2),
    size: big ? +(9 + rand() * 10).toFixed(1) : +(1.2 + rand() * 2.3).toFixed(1),
    opacity: +(0.32 + rand() * 0.55).toFixed(2),
    delay: +(-rand() * 6).toFixed(2),
    duration: +(3.2 + rand() * 4.6).toFixed(2),
    big,
    tone: i % 5 === 0 ? 'pink' : i % 3 === 0 ? 'lilac' : 'ice',
    rotate: Math.round(rand() * 40 - 20),
  };
});

export default function Starfield() {
  return (
    <div className="starfield" aria-hidden="true">
      <div className="starfield__glow starfield__glow--one" />
      <div className="starfield__glow starfield__glow--two" />
      <div className="starfield__glow starfield__glow--three" />

      <div className="starfield__snow starfield__snow--far" />
      <div className="starfield__snow starfield__snow--near" />

      <span className="shooting-star shooting-star--a" />
      <span className="shooting-star shooting-star--b" />
      <span className="shooting-star shooting-star--c" />

      {STARS.map((s) =>
        s.big ? (
          <SparkleIcon
            key={s.id}
            className={`starfield__sparkle starfield__sparkle--${s.tone}`}
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: `${s.size}px`,
              height: `${s.size}px`,
              opacity: s.opacity,
              animationDelay: `${s.delay}s`,
              animationDuration: `${s.duration}s`,
              '--tw-rot': `${s.rotate}deg`,
            }}
          />
        ) : (
          <span
            key={s.id}
            className="starfield__dot"
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: `${s.size}px`,
              height: `${s.size}px`,
              opacity: s.opacity,
              animationDelay: `${s.delay}s`,
              animationDuration: `${s.duration}s`,
            }}
          />
        ),
      )}

      <svg className="night-cloud night-cloud--left" viewBox="0 0 420 150" preserveAspectRatio="xMinYMax slice">
        <path
          d="M-20 150V112c0-20 16-34 38-34 6 0 12 1 17 4 8-22 30-36 56-34 22 2 40 16 47 36 9-6 20-9 32-8 24 2 40 18 44 40 12-8 26-10 40-6 17 5 28 20 28 40H-20z"
          fill="currentColor"
        />
      </svg>
      <svg className="night-cloud night-cloud--right" viewBox="0 0 460 160" preserveAspectRatio="xMaxYMax slice">
        <path
          d="M480 160H20c0-22 14-38 34-42 13-3 26 0 37 8 4-24 22-42 48-45 12-1 24 2 34 9 9-20 28-33 52-34 28-1 51 15 60 38 5-3 12-4 18-4 22 0 40 14 42 34 16-10 36-12 54-4 22 9 36 28 40 52 14-3 28-2 41 5v3z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}
