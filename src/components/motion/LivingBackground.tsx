import { useEffect, useRef } from 'react';

export function LivingBackground() {
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    let rafId = 0;
    let nextX = 0;
    let nextY = 0;

    const flush = () => {
      rafId = 0;
      if (!spotlightRef.current) return;
      spotlightRef.current.style.setProperty('--mx', `${nextX}px`);
      spotlightRef.current.style.setProperty('--my', `${nextY}px`);
    };

    const handleMove = (e: MouseEvent) => {
      nextX = e.clientX;
      nextY = e.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(flush);
      }
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Clean architectural dot matrix */}
      <div className="dot-grid absolute inset-0 opacity-60" />

      {/* Crisp single studio top radial light */}
      <div
        className="absolute inset-x-0 top-0 h-[560px]"
        style={{
          background:
            'radial-gradient(ellipse 75% 55% at 50% -5%, rgba(37,99,235,0.11), transparent 72%)',
        }}
      />

      {/* Interactive Mouse Spotlight */}
      <div
        ref={spotlightRef}
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(520px circle at var(--mx, 50%) var(--my, 35%), var(--glow-spotlight), transparent 72%)',
        }}
      />
    </div>
  );
}