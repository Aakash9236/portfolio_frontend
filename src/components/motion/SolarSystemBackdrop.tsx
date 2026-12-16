import { useEffect, useMemo, useRef } from 'react';

interface PlanetSpec {
  name: string;
  rx: number;
  ry: number;
  radius: number;
  speed: number;
  startAngle: number;
  gradId: string;
  glowColor: string;
  hasRings?: boolean;
  hasMoon?: boolean;
  hasBands?: boolean;
}

const CX = 310;
const CY = 148;
const ELLIPSE_RATIO = 0.42;

const planets: PlanetSpec[] = [
  { name: 'Mercury', rx: 40, ry: 40 * ELLIPSE_RATIO, radius: 3.1, speed: 0.78, startAngle: 0.5, gradId: 'pl-mercury', glowColor: 'rgba(203,213,225,0.35)' },
  { name: 'Venus', rx: 58, ry: 58 * ELLIPSE_RATIO, radius: 4.8, speed: 0.56, startAngle: 2.2, gradId: 'pl-venus', glowColor: 'rgba(251,191,36,0.35)' },
  { name: 'Earth', rx: 82, ry: 82 * ELLIPSE_RATIO, radius: 5.6, speed: 0.42, startAngle: 4.1, gradId: 'pl-earth', glowColor: 'rgba(56,189,248,0.45)', hasMoon: true },
  { name: 'Mars', rx: 108, ry: 108 * ELLIPSE_RATIO, radius: 4.4, speed: 0.31, startAngle: 1.3, gradId: 'pl-mars', glowColor: 'rgba(248,113,113,0.4)' },
  { name: 'Jupiter', rx: 150, ry: 150 * ELLIPSE_RATIO, radius: 9.6, speed: 0.2, startAngle: 5.2, gradId: 'pl-jupiter', glowColor: 'rgba(251,146,60,0.4)', hasBands: true },
  { name: 'Saturn', rx: 192, ry: 192 * ELLIPSE_RATIO, radius: 8.0, speed: 0.145, startAngle: 2.8, gradId: 'pl-saturn', glowColor: 'rgba(234,179,8,0.38)', hasRings: true },
  { name: 'Uranus', rx: 230, ry: 230 * ELLIPSE_RATIO, radius: 6.2, speed: 0.1, startAngle: 0.85, gradId: 'pl-uranus', glowColor: 'rgba(34,211,238,0.38)' },
  { name: 'Neptune', rx: 266, ry: 266 * ELLIPSE_RATIO, radius: 6.0, speed: 0.075, startAngle: 3.75, gradId: 'pl-neptune', glowColor: 'rgba(96,165,250,0.45)' },
];

export function SolarSystemBackdrop() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const systemPlaneRef = useRef<SVGGElement | null>(null);
  const planetRefs = useRef<Array<SVGGElement | null>>([]);
  const wakeRefs = useRef<Array<SVGPathElement | null>>([]);
  const moonRef = useRef<SVGCircleElement | null>(null);

  const stars = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        cx: ((i * 139.7) % 596) + 12,
        cy: ((i * 71.3) % 270) + 12,
        r: i % 5 === 0 ? 1.55 : i % 2 === 0 ? 1.05 : 0.75,
        cls: i % 3 === 0 ? 'star-twinkle-a' : i % 3 === 1 ? 'star-twinkle-b' : 'star-twinkle-c',
      })),
    []
  );

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const container = containerRef.current;

    const updateFrame = (elapsedSec: number) => {
      if (systemPlaneRef.current) {
        const swimX = Math.sin(elapsedSec * 0.22) * 8;
        const swimY = Math.cos(elapsedSec * 0.3) * 5;
        const tilt = -6.5 + Math.sin(elapsedSec * 0.18) * 1.8;
        systemPlaneRef.current.setAttribute(
          'transform',
          `translate(${swimX.toFixed(2)}, ${swimY.toFixed(2)}) rotate(${tilt.toFixed(2)} ${CX} ${CY})`
        );
      }

      planets.forEach((p, idx) => {
        const el = planetRefs.current[idx];
        const angle = p.startAngle + elapsedSec * p.speed;
        const sinA = Math.sin(angle);
        const cosA = Math.cos(angle);
        const x = CX + cosA * p.rx;
        const y = CY + sinA * p.ry;

        const depthScale = 0.8 + ((sinA + 1) / 2) * 0.36;
        const depthOpacity = 0.68 + ((sinA + 1) / 2) * 0.32;

        if (el) {
          el.setAttribute(
            'transform',
            `translate(${x.toFixed(2)}, ${y.toFixed(2)}) scale(${depthScale.toFixed(3)})`
          );
          el.setAttribute('opacity', depthOpacity.toFixed(2));
        }

        const wakeEl = wakeRefs.current[idx];
        if (wakeEl) {
          const tailSpan = 0.42;
          const tailAngle = angle - tailSpan;
          const tx = CX + Math.cos(tailAngle) * p.rx;
          const ty = CY + Math.sin(tailAngle) * p.ry;
          wakeEl.setAttribute(
            'd',
            `M ${tx.toFixed(2)} ${ty.toFixed(2)} A ${p.rx} ${p.ry} 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)}`
          );
        }
      });

      if (moonRef.current) {
        const mAngle = elapsedSec * 2.2;
        moonRef.current.setAttribute('cx', (Math.cos(mAngle) * 11).toFixed(2));
        moonRef.current.setAttribute('cy', (Math.sin(mAngle) * 5.2).toFixed(2));
      }
    };

    if (reduced) {
      updateFrame(0);
      return;
    }

    let rafId = 0;
    let inView = true;
    let lastDraw = 0;
    const start = performance.now();

    const tick = (now: number) => {
      if (!inView || document.hidden) {
        rafId = 0;
        return;
      }
      // Cap SVG orbital updates cleanly at ~30 FPS to preserve main-thread & GPU headroom
      if (now - lastDraw >= 32) {
        lastDraw = now;
        updateFrame((now - start) / 1000);
      }
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId && inView && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const observer = container
      ? new IntersectionObserver(
          ([entry]) => {
            inView = entry.isIntersecting;
            if (inView) {
              startLoop();
            } else if (rafId) {
              cancelAnimationFrame(rafId);
              rafId = 0;
            }
          },
          { threshold: 0.02 }
        )
      : null;

    if (container && observer) observer.observe(container);
    const onVisibility = () => {
      if (!document.hidden && inView) startLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    startLoop();
    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-9 left-0 z-0 w-full max-w-[620px] select-none overflow-visible opacity-55 sm:-bottom-10 sm:opacity-75 lg:-bottom-10 lg:left-[12%] lg:opacity-95 xl:left-[16%]"
    >
      {/* Static Soft Nebula Radial Wash (no expensive blur-3xl layer) */}
      <div
        className="absolute inset-4 rounded-full opacity-45 dark:opacity-65"
        style={{
          background:
            'radial-gradient(ellipse at 48% 52%, rgba(245,158,11,0.18) 0%, rgba(59,130,246,0.14) 44%, rgba(99,102,241,0.08) 65%, transparent 78%)',
        }}
      />

      <svg
        viewBox="0 0 620 296"
        className="relative h-auto w-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Sun & Multi-layer Corona */}
          <radialGradient id="solar-sun" cx="40%" cy="36%" r="60%">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="32%" stopColor="#fde047" />
            <stop offset="72%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#ea580c" />
          </radialGradient>
          <radialGradient id="solar-corona" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.62" />
            <stop offset="48%" stopColor="#f59e0b" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>

          {/* Planet Shaded Spheres */}
          <radialGradient id="pl-mercury" cx="34%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#475569" />
          </radialGradient>
          <radialGradient id="pl-venus" cx="34%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#fef3c7" />
            <stop offset="60%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </radialGradient>
          <radialGradient id="pl-earth" cx="34%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#7dd3fc" />
            <stop offset="52%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </radialGradient>
          <radialGradient id="pl-mars" cx="34%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#fda4af" />
            <stop offset="58%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </radialGradient>
          <radialGradient id="pl-jupiter" cx="34%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#ffedd5" />
            <stop offset="48%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#7c2d12" />
          </radialGradient>
          <radialGradient id="pl-saturn" cx="34%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="58%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#713f12" />
          </radialGradient>
          <radialGradient id="pl-uranus" cx="34%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#cffafe" />
            <stop offset="65%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#164e63" />
          </radialGradient>
          <radialGradient id="pl-neptune" cx="34%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#93c5fd" />
            <stop offset="58%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </radialGradient>
        </defs>

        {/* Twinkling Cosmic Starfield (GPU CSS-animated) */}
        <g>
          {stars.map((s) => (
            <circle
              key={s.id}
              cx={s.cx}
              cy={s.cy}
              r={s.r}
              className={`fill-blue-500/45 dark:fill-slate-100 ${s.cls}`}
            />
          ))}
        </g>

        {/* Swimming Solar System Plane */}
        <g ref={systemPlaneRef} transform={`rotate(-6.5 ${CX} ${CY})`}>
          {/* Soft Orbital Ellipses */}
          {planets.map((p) => (
            <ellipse
              key={p.name}
              cx={CX}
              cy={CY}
              rx={p.rx}
              ry={p.ry}
              stroke="currentColor"
              strokeWidth="0.85"
              className="text-slate-400/30 dark:text-slate-300/15"
            />
          ))}

          {/* Asteroid Belt Dust Ring */}
          <ellipse
            cx={CX}
            cy={CY}
            rx={127}
            ry={127 * ELLIPSE_RATIO}
            stroke="currentColor"
            strokeWidth="1.25"
            strokeDasharray="1.4 5.8"
            className="text-amber-600/30 dark:text-amber-300/25"
          />

          {/* Trailing Orbital Wakes behind each swimming planet */}
          {planets.map((p, idx) => (
            <path
              key={`${p.name}-wake`}
              ref={(el) => {
                wakeRefs.current[idx] = el;
              }}
              stroke={p.glowColor}
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
            />
          ))}

          {/* Living Sun Corona Glow */}
          <circle cx={CX} cy={CY} r={38} fill="url(#solar-corona)" opacity={0.9} />
          <circle cx={CX} cy={CY} r={17} fill="url(#solar-sun)" />

          {/* Swimming Planets with 3D Depth Scaling */}
          {planets.map((p, idx) => (
            <g
              key={p.name}
              ref={(el) => {
                planetRefs.current[idx] = el;
              }}
              transform={`translate(${CX + Math.cos(p.startAngle) * p.rx}, ${
                CY + Math.sin(p.startAngle) * p.ry
              })`}
            >
              {/* Soft Atmospheric Halo */}
              <circle cx={0} cy={0} r={p.radius * 1.65} fill={p.glowColor} opacity={0.45} />

              {/* Saturn's Tilted Rings */}
              {p.hasRings && (
                <ellipse
                  cx={0}
                  cy={0}
                  rx={p.radius * 2.2}
                  ry={p.radius * 0.68}
                  transform="rotate(-18)"
                  stroke="#eab308"
                  strokeOpacity="0.72"
                  strokeWidth="2.1"
                  fill="none"
                />
              )}

              {/* Planet Sphere */}
              <circle cx={0} cy={0} r={p.radius} fill={`url(#${p.gradId})`} />

              {/* Jupiter Cloud Band Detail */}
              {p.hasBands && (
                <g opacity="0.45">
                  <line
                    x1={-p.radius * 0.78}
                    y1={-2}
                    x2={p.radius * 0.78}
                    y2={-2}
                    stroke="#fff7ed"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                  <line
                    x1={-p.radius * 0.65}
                    y1={2.5}
                    x2={p.radius * 0.65}
                    y2={2.5}
                    stroke="#7c2d12"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />
                </g>
              )}

              {/* Earth's Orbiting Moon */}
              {p.hasMoon && (
                <circle
                  ref={moonRef}
                  cx={11}
                  cy={0}
                  r={1.7}
                  className="fill-slate-400 dark:fill-slate-200"
                />
              )}
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
