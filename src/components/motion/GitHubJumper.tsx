import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

interface GitHubJumperProps {
  username?: string;
  href?: string;
}

interface Pad {
  id: number;
  xPct: number;
  // yPct from top (12 = top row, 48 = middle row, 84 = bottom row) for exact SVG line alignment
  yPct: number;
  tag: string;
  neighbors: number[];
}

// Logical Git workflow arranged across a symmetric 3x3 staggered 2D lattice
const pads: Pad[] = [
  { id: 0, xPct: 6, yPct: 84, tag: 'init', neighbors: [1, 3, 2] },
  { id: 1, xPct: 22, yPct: 48, tag: 'status', neighbors: [0, 2, 4, 3, 5] },
  { id: 2, xPct: 6, yPct: 12, tag: 'stage', neighbors: [1, 4, 0] },
  { id: 3, xPct: 40, yPct: 84, tag: 'commit', neighbors: [0, 1, 5, 6, 4] },
  { id: 4, xPct: 40, yPct: 12, tag: 'branch', neighbors: [2, 1, 5, 8, 3] },
  { id: 5, xPct: 56, yPct: 48, tag: 'merge', neighbors: [1, 3, 4, 8, 6, 7] },
  { id: 6, xPct: 74, yPct: 84, tag: 'pull', neighbors: [3, 5, 7, 8] },
  { id: 7, xPct: 90, yPct: 48, tag: 'push', neighbors: [6, 5, 8] },
  { id: 8, xPct: 74, yPct: 12, tag: 'main', neighbors: [4, 5, 7, 6] },
];

// Undirected edges matching the Git workflow lattice
const edges: Array<[number, number]> = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 2],
  [1, 4],
  [1, 5],
  [1, 3],
  [2, 4],
  [3, 5],
  [3, 6],
  [4, 5],
  [4, 8],
  [5, 8],
  [5, 6],
  [5, 7],
  [6, 7],
  [7, 8],
];

export function GitHubJumper({
  username = 'Aakash9236',
  href = 'https://github.com/Aakash9236',
}: GitHubJumperProps) {
  const [padIdx, setPadIdx] = useState(0);
  const [activeEdge, setActiveEdge] = useState<[number, number] | null>(null);
  const [facing, setFacing] = useState<1 | -1>(1);
  const [isJumping, setIsJumping] = useState(false);
  const [isPreparing, setIsPreparing] = useState(false);
  const [landedPad, setLandedPad] = useState<number | null>(0);
  const [landCount, setLandCount] = useState(0);
  const [hoveredMascot, setHoveredMascot] = useState(false);
  const [arcLift, setArcLift] = useState(-30);
  const [inView, setInView] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting && !document.hidden),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const prevPadRef = useRef<number>(-1);
  const padIdxRef = useRef<number>(0);
  const isBusyRef = useRef<boolean>(false);
  const stepCounterRef = useRef<number>(1);
  const lastVisitedRef = useRef<Record<number, number>>({ 0: 1 });

  const jumpToPad = useCallback((targetId: number) => {
    const fromId = padIdxRef.current;
    if (targetId === fromId || isBusyRef.current) return;

    const fromPad = pads[fromId];
    const target = pads[targetId];
    if (!fromPad || !target) return;

    isBusyRef.current = true;
    prevPadRef.current = fromId;

    const dx = target.xPct - fromPad.xPct;
    if (Math.abs(dx) > 3) {
      setFacing(dx > 0 ? 1 : -1);
    }

    // yPct is top-down: moving up means target.yPct < fromPad.yPct
    const movingUp = target.yPct < fromPad.yPct;
    const movingDown = target.yPct > fromPad.yPct;
    setArcLift(movingUp ? -36 : movingDown ? -22 : -30);

    setIsPreparing(true);
    window.setTimeout(() => {
      setIsPreparing(false);
      setActiveEdge([fromId, targetId]);
      setIsJumping(true);
      padIdxRef.current = targetId;
      setPadIdx(targetId);

      window.setTimeout(() => {
        stepCounterRef.current += 1;
        lastVisitedRef.current[targetId] = stepCounterRef.current;
        setIsJumping(false);
        setActiveEdge(null);
        setLandedPad(targetId);
        setLandCount((c) => c + 1);
        isBusyRef.current = false;
      }, 500);
    }, 105);
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || hoveredMascot || !inView) return;

    let cancelled = false;
    let timeoutId: number;

    const scheduleNextHop = (delayMs: number) => {
      timeoutId = window.setTimeout(() => {
        if (cancelled) return;

        if (!isBusyRef.current) {
          const current = pads[padIdxRef.current];
          const candidates = current.neighbors.filter((id) => id !== prevPadRef.current);
          const pool = candidates.length > 0 ? candidates : current.neighbors;

          // Smart selection: prioritize least-recently-visited neighboring surfaces
          // so stage, status, push, pull, main, etc. are all explored organically
          const ranked = [...pool].sort(
            (a, b) => (lastVisitedRef.current[a] ?? 0) - (lastVisitedRef.current[b] ?? 0)
          );
          const topChoices = ranked.slice(0, Math.min(2, ranked.length));
          const nextId = topChoices[Math.floor(Math.random() * topChoices.length)];
          jumpToPad(nextId);
        }

        scheduleNextHop(1300 + Math.random() * 950);
      }, delayMs);
    };

    scheduleNextHop(800);
    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [hoveredMascot, inView, jumpToPad]);

  const currentPad = pads[padIdx];

  return (
    <div ref={containerRef} className="relative h-40 w-full select-none overflow-visible sm:h-44">
      {/* Subtle Dotted Git Branch Graph Lines aligned pixel-exact to pad centers */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        {edges.map(([a, b]) => {
          const pa = pads[a];
          const pb = pads[b];
          const isActive =
            activeEdge &&
            ((activeEdge[0] === a && activeEdge[1] === b) ||
              (activeEdge[0] === b && activeEdge[1] === a));

          return (
            <line
              key={`${a}-${b}`}
              x1={pa.xPct}
              y1={pa.yPct}
              x2={pb.xPct}
              y2={pb.yPct}
              stroke="currentColor"
              strokeWidth={isActive ? '0.8' : '0.35'}
              strokeDasharray="1.4 1.8"
              className={`transition-all duration-300 ${
                isActive ? 'text-[var(--accent-primary)] opacity-85' : 'text-[var(--text-muted)] opacity-25'
              }`}
            />
          );
        })}
      </svg>

      {/* Floating Landing Surfaces (hover attracts mascot, click opens GitHub) */}
      {pads.map((pad) => {
        const isCurrent = pad.id === padIdx && !isJumping;
        const isTarget = activeEdge?.[1] === pad.id && isJumping;
        const justLanded = pad.id === landedPad && !isJumping;

        return (
          <a
            key={pad.id}
            href={href}
            target="_blank"
            rel="noreferrer"
            tabIndex={-1}
            aria-hidden="true"
            onMouseEnter={() => jumpToPad(pad.id)}
            style={{ left: `${pad.xPct}%`, top: `${pad.yPct}%` }}
            className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
          >
            <motion.div
              animate={
                justLanded
                  ? { y: [0, 3, 0], scaleX: [1, 1.08, 1] }
                  : isTarget
                  ? { scale: 1.08 }
                  : { y: 0, scaleX: 1, scale: 1 }
              }
              transition={{ duration: 0.24, ease: 'easeOut' }}
              className={`relative flex items-center justify-center rounded-full border px-2.5 py-0.5 font-mono text-[9px] font-medium tracking-wider transition-all ${
                isCurrent
                  ? 'border-transparent bg-[var(--btn-bg)] text-white shadow-md shadow-blue-600/25'
                  : isTarget
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] shadow-sm'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 text-[var(--text-muted)] hover:border-[var(--accent-primary-border)] hover:text-[var(--accent-primary)]'
              }`}
            >
              <span>{pad.tag}</span>
              {justLanded && (
                <motion.span
                  key={`ripple-${pad.id}-${landCount}`}
                  initial={{ opacity: 0.65, scale: 0.9 }}
                  animate={{ opacity: 0, scale: 1.65 }}
                  transition={{ duration: 0.5 }}
                  className="pointer-events-none absolute inset-0 rounded-full border border-[var(--accent-primary)]"
                />
              )}
            </motion.div>
          </a>
        );
      })}

      {/* Multi-Directional Jumping GitHub Octocat */}
      <motion.div
        animate={{
          left: `${currentPad.xPct}%`,
          top: `${currentPad.yPct}%`,
        }}
        transition={{
          left: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
          top: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
        }}
        className="absolute z-20 -translate-x-1/2 -translate-y-[calc(100%+7px)]"
      >
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${username} on GitHub`}
          onMouseEnter={() => setHoveredMascot(true)}
          onMouseLeave={() => setHoveredMascot(false)}
          className="group relative flex flex-col items-center focus-visible:rounded-2xl"
        >
          {/* Clear Official GitHub Badge directly above Mascot */}
          <motion.span
            animate={{
              y: isJumping ? -5 : isPreparing ? 2 : 0,
              scale: hoveredMascot ? 1.06 : 1,
            }}
            transition={{ duration: 0.2 }}
            className="mb-0.5 inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[9px] font-semibold text-[var(--text-primary)] shadow-sm transition-colors group-hover:border-[var(--accent-primary)] group-hover:text-[var(--accent-primary)]"
          >
            <svg viewBox="0 0 16 16" className="h-2.5 w-2.5 fill-current" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8" />
            </svg>
            <span>{hoveredMascot ? `@${username}` : `git · ${currentPad.tag}`}</span>
            {hoveredMascot && <ArrowUpRight className="h-2.5 w-2.5" />}
          </motion.span>

          {/* Parabolic Jump Arc + Anticipation Squat + Directional Flip */}
          <motion.div
            animate={
              isPreparing
                ? {
                    y: 3,
                    scaleX: facing * 1.12,
                    scaleY: 0.84,
                    rotate: 0,
                  }
                : isJumping
                ? {
                    y: [0, arcLift, 0],
                    scaleX: [facing * 1.08, facing * 0.9, facing * 1.1, facing * 1],
                    scaleY: [0.9, 1.14, 0.86, 1],
                    rotate: [0, facing * -12, facing * 8, 0],
                  }
                : hoveredMascot
                ? {
                    y: [0, -7, 0],
                    scaleX: facing,
                    scaleY: [1, 1.05, 0.94, 1],
                    rotate: 0,
                  }
                : {
                    y: [0, -1.5, 0],
                    scaleX: facing,
                    scaleY: [1, 0.98, 1],
                    rotate: 0,
                  }
            }
            transition={{
              duration: isPreparing ? 0.105 : isJumping ? 0.5 : hoveredMascot ? 0.58 : 1.5,
              repeat: isPreparing || isJumping ? 0 : Infinity,
              ease: 'easeInOut',
            }}
            className="relative z-10 cursor-pointer"
          >
            <svg
              width="38"
              height="40"
              viewBox="0 0 64 68"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="drop-shadow-sm"
            >
              {/* Left Small Leg */}
              <motion.g
                animate={
                  isJumping
                    ? { rotate: [-30, 26, -10] }
                    : hoveredMascot
                    ? { rotate: [-14, 14, -14] }
                    : { rotate: 0 }
                }
                transition={{ duration: isJumping ? 0.46 : 0.42, repeat: isJumping ? 0 : Infinity }}
                style={{ originX: '24px', originY: '48px' }}
              >
                <rect x="20" y="47" width="6.5" height="12" rx="3.25" className="fill-[var(--text-primary)]" />
                <ellipse cx="22.5" cy="59.5" rx="5" ry="2.8" className="fill-[var(--accent-primary)]" />
              </motion.g>

              {/* Right Small Leg */}
              <motion.g
                animate={
                  isJumping
                    ? { rotate: [28, -26, 10] }
                    : hoveredMascot
                    ? { rotate: [14, -14, 14] }
                    : { rotate: 0 }
                }
                transition={{ duration: isJumping ? 0.46 : 0.42, repeat: isJumping ? 0 : Infinity }}
                style={{ originX: '40px', originY: '48px' }}
              >
                <rect x="37.5" y="47" width="6.5" height="12" rx="3.25" className="fill-[var(--text-primary)]" />
                <ellipse cx="41.5" cy="59.5" rx="5" ry="2.8" className="fill-[var(--accent-primary)]" />
              </motion.g>

              {/* Tail */}
              <motion.path
                d="M16 42 C9 42, 7 36, 11 33"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
                className="text-[var(--text-primary)]"
                animate={{ rotate: isJumping ? [-18, 16, -8] : [-5, 7, -5] }}
                transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                style={{ originX: '16px', originY: '42px' }}
              />

              {/* Torso */}
              <rect x="19" y="34" width="26" height="16" rx="8" className="fill-[var(--text-primary)]" />

              {/* Iconic GitHub Octocat Head & Ears */}
              <path d="M16 20 L14 8 L25 14 Z" className="fill-[var(--text-primary)]" />
              <path d="M48 20 L50 8 L39 14 Z" className="fill-[var(--text-primary)]" />
              <ellipse cx="32" cy="24" rx="19" ry="15.5" className="fill-[var(--text-primary)]" />

              {/* Face Visor */}
              <ellipse cx="32" cy="26.5" rx="13" ry="9" className="fill-[var(--bg-surface)]" />

              {/* Blinking Eyes */}
              <motion.ellipse
                cx="26.5"
                cy="26"
                rx="2.3"
                ry="3.1"
                className="fill-[var(--accent-primary)]"
                animate={{ scaleY: [1, 1, 0.12, 1, 1] }}
                transition={{ duration: 3.2, repeat: Infinity, times: [0, 0.86, 0.9, 0.94, 1] }}
              />
              <motion.ellipse
                cx="37.5"
                cy="26"
                rx="2.3"
                ry="3.1"
                className="fill-[var(--accent-primary)]"
                animate={{ scaleY: [1, 1, 0.12, 1, 1] }}
                transition={{ duration: 3.2, repeat: Infinity, times: [0, 0.86, 0.9, 0.94, 1] }}
              />

              {/* Cute Smile */}
              <path
                d="M29 30.5 Q32 33 35 30.5"
                stroke="var(--text-primary)"
                strokeWidth="1.8"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </motion.div>

          {/* Ground Contact Shadow */}
          <motion.span
            aria-hidden="true"
            animate={
              isJumping
                ? { scaleX: [1, 0.4, 1], opacity: [0.3, 0.08, 0.3] }
                : isPreparing
                ? { scaleX: 1.15, opacity: 0.36 }
                : { scaleX: 1, opacity: 0.25 }
            }
            transition={{ duration: isPreparing ? 0.105 : 0.5 }}
            className="-mt-1 h-1 w-6 rounded-full bg-[var(--text-primary)]/35 blur-[1px]"
          />
        </a>
      </motion.div>
    </div>
  );
}
