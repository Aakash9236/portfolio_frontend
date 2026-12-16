import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';

// Each column defines custom varied-height rectangular slices summing to 100%
const COLUMN_SLICES: number[][] = [
  [14, 24, 12, 28, 22],
  [24, 12, 26, 16, 22],
  [16, 28, 14, 22, 20],
  [22, 14, 24, 14, 26],
  [12, 26, 18, 24, 20],
];

const COLS = COLUMN_SLICES.length;

type Phase = 'assembled' | 'breaking' | 'vanishing';

interface Tile {
  id: number;
  col: number;
  row: number;
  topPct: number;
  heightPct: number;
  centerYNorm: number;
  breakX: number;
  breakY: number;
  driftX: number;
  driftY: number;
  peelDelay: number;
}

export function PixelPortraitMosaic() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [phase, setPhase] = useState<Phase>('assembled');
  const [cursorActive, setCursorActive] = useState(false);
  const [hoveredTile, setHoveredTile] = useState<Tile | null>(null);
  const [rippleOrigin, setRippleOrigin] = useState<{ x: number; y: number; key: number } | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting && !document.hidden),
      { threshold: 0.05 }
    );
    observer.observe(el);

    const onVisibility = () => {
      if (document.hidden) setInView(false);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const tiles = useMemo<Tile[]>(() => {
    const centerCol = (COLS - 1) / 2;
    const list: Tile[] = [];
    let idCounter = 0;

    COLUMN_SLICES.forEach((heights, c) => {
      let accTop = 0;
      heights.forEach((h, r) => {
        const id = idCounter++;
        const centerYNorm = (accTop + h / 2) / 100; // 0..1
        const dx = c - centerCol;
        const dy = centerYNorm - 0.5;

        list.push({
          id,
          col: c,
          row: r,
          topPct: accTop,
          heightPct: h,
          centerYNorm,
          breakX: dx * 3.4,
          breakY: dy * 14,
          driftX: -115 - (COLS - 1 - c) * 15 - (r % 2) * 14,
          driftY: dy * 24 + ((id % 3) - 1) * 5,
          peelDelay: c * 0.14 + r * 0.04,
        });

        accTop += h;
      });
    });

    return list;
  }, []);

  // Choreographed sequence (pauses automatically when scrolled offscreen)
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || cursorActive || !inView) return;

    let cancelled = false;
    const timers: number[] = [];

    const runCycle = () => {
      if (cancelled) return;
      setPhase('assembled');

      timers.push(
        window.setTimeout(() => {
          if (!cancelled) setPhase('breaking');
        }, 1250)
      );

      timers.push(
        window.setTimeout(() => {
          if (!cancelled) setPhase('vanishing');
        }, 2300)
      );

      timers.push(
        window.setTimeout(() => {
          if (!cancelled) runCycle();
        }, 4600)
      );
    };

    runCycle();
    return () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [cursorActive, inView]);

  const triggerClickRipple = (tile: Tile) => {
    const key = Date.now();
    setRippleOrigin({ x: tile.col / (COLS - 1), y: tile.centerYNorm, key });
    window.setTimeout(() => {
      setRippleOrigin((curr) => (curr?.key === key ? null : curr));
    }, 900);
  };

  const isSeparated = cursorActive || phase !== 'assembled';

  return (
    <div ref={containerRef} className="mx-auto w-full max-w-[360px] select-none" style={{ perspective: '1000px' }}>
      <div
        role="group"
        aria-label="Interactive animated varied-rectangle pixel portrait of Aakash Kumar Gupta"
        onMouseEnter={() => {
          setCursorActive(true);
          setPhase('breaking');
        }}
        onMouseLeave={() => {
          setCursorActive(false);
          setHoveredTile(null);
        }}
        className={`relative h-[196px] w-full overflow-visible transition-[border-radius] duration-500 ${
          isSeparated
            ? 'rounded-2xl'
            : 'overflow-hidden rounded-2xl border border-[var(--border-subtle)] shadow-md'
        }`}
      >
        {tiles.map((tile) => {
          const isHovered = hoveredTile?.id === tile.id;
          const hoverDist = hoveredTile
            ? Math.hypot(
                (tile.col - hoveredTile.col) * 0.9,
                (tile.centerYNorm - hoveredTile.centerYNorm) * 4.2
              )
            : null;
          const isNear = hoverDist !== null && hoverDist > 0 && hoverDist <= 1.5;

          const awayX =
            hoveredTile && !isHovered && hoverDist
              ? ((tile.col - hoveredTile.col) / hoverDist) * (isNear ? 7 : 3)
              : 0;
          const awayY =
            hoveredTile && !isHovered && hoverDist
              ? (((tile.centerYNorm - hoveredTile.centerYNorm) * 4.2) / hoverDist) * (isNear ? 6 : 2.5)
              : 0;

          const tiltX = hoveredTile ? (hoveredTile.centerYNorm - tile.centerYNorm) * 18 : 0;
          const tiltY = hoveredTile ? (tile.col - hoveredTile.col) * 5 : 0;

          const rippleDist = rippleOrigin
            ? Math.hypot(
                (tile.col / (COLS - 1) - rippleOrigin.x) * 4,
                (tile.centerYNorm - rippleOrigin.y) * 4
              )
            : 0;

          const targetAnimate = rippleOrigin
            ? {
                opacity: [1, 0.85, 1],
                scale: [0.9, 1.07, 0.9],
                x: tile.breakX + awayX,
                y: [tile.breakY, tile.breakY - 8, tile.breakY],
                rotateX: 0,
                rotateY: 0,
                borderRadius: '6px',
              }
            : cursorActive
            ? isHovered
              ? {
                  opacity: 1,
                  scale: 1.14,
                  x: tile.breakX,
                  y: tile.breakY - 6,
                  rotateX: 0,
                  rotateY: 0,
                  borderRadius: '7px',
                }
              : {
                  opacity: 1,
                  scale: isNear ? 0.93 : 0.89,
                  x: tile.breakX + awayX,
                  y: tile.breakY + awayY,
                  rotateX: tiltX,
                  rotateY: tiltY,
                  borderRadius: '6px',
                }
            : phase === 'vanishing'
            ? {
                opacity: 0,
                scale: 0.72,
                x: tile.driftX,
                y: tile.driftY,
                rotateX: 0,
                rotateY: -18,
                borderRadius: '6px',
              }
            : phase === 'breaking'
            ? {
                opacity: 1,
                scale: 0.9,
                x: tile.breakX,
                y: tile.breakY,
                rotateX: 0,
                rotateY: 0,
                borderRadius: '6px',
              }
            : {
                opacity: 1,
                scale: 1.008,
                x: 0,
                y: 0,
                rotateX: 0,
                rotateY: 0,
                borderRadius: '0px',
              };

          return (
            <motion.button
              key={tile.id}
              type="button"
              onClick={() => triggerClickRipple(tile)}
              onMouseEnter={() => setHoveredTile(tile)}
              aria-label={`Portrait block ${tile.id + 1}`}
              animate={targetAnimate}
              transition={
                rippleOrigin
                  ? {
                      duration: 0.6,
                      delay: rippleDist * 0.055,
                      ease: [0.22, 1, 0.36, 1],
                    }
                  : cursorActive
                  ? {
                      type: 'spring',
                      stiffness: 320,
                      damping: 22,
                      mass: 0.7,
                    }
                  : phase === 'vanishing'
                  ? {
                      duration: 1.15,
                      delay: tile.peelDelay,
                      ease: [0.4, 0, 0.2, 1],
                    }
                  : phase === 'breaking'
                  ? {
                      duration: 0.75,
                      delay: tile.peelDelay * 0.65,
                      ease: [0.22, 1, 0.36, 1],
                    }
                  : {
                      duration: 0.8,
                      delay: (COLS - 1 - tile.col) * 0.04,
                      ease: [0.22, 1, 0.36, 1],
                    }
              }
              style={{
                position: 'absolute',
                left: `${(tile.col / COLS) * 100}%`,
                width: `${100 / COLS}%`,
                top: `${tile.topPct}%`,
                height: `${tile.heightPct}%`,
                zIndex: isHovered ? 30 : isNear ? 15 : 1,
                transformStyle: 'preserve-3d',
              }}
              className={`group cursor-pointer overflow-hidden bg-[var(--bg-surface)] transition-shadow duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
                isHovered
                  ? 'border border-[var(--accent-primary)] shadow-xl'
                  : isSeparated
                  ? 'border border-[var(--border-subtle)] shadow-sm'
                  : 'border-0'
              }`}
            >
              <img
                src="/MyPhoto.jpg"
                alt=""
                aria-hidden="true"
                decoding="async"
                draggable={false}
                style={{
                  position: 'absolute',
                  width: `${COLS * 100}%`,
                  height: `${(100 / tile.heightPct) * 100}%`,
                  maxWidth: 'none',
                  left: `-${tile.col * 100}%`,
                  top: `-${(tile.topPct / tile.heightPct) * 100}%`,
                  objectFit: 'cover',
                  objectPosition: 'center 18%',
                }}
              />

              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
              />
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
