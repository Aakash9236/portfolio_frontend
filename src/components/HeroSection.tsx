import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Download,
  Github,
  Linkedin,
  MapPin,
  Maximize2,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { apiUrl, trackEvent } from '../lib/api';
import { MagneticButton } from './motion/MagneticButton';
import { TextReveal } from './motion/TextReveal';
import { GitHubJumper } from './motion/GitHubJumper';
import { PixelPortraitMosaic } from './motion/PixelPortraitMosaic';
import { SolarSystemBackdrop } from './motion/SolarSystemBackdrop';

const HeroScene3D = lazy(() =>
  import('./motion/HeroScene3D').then((m) => ({ default: m.HeroScene3D }))
);

interface HeroSectionProps {
  onExploreProjects: () => void;
  onContact: () => void;
  uniqueVisitors?: number | null;
}

const roles = [
  'Software Development Engineer (SDE-1)',
  'Flutter & React Native Developer',
  'React.js, Go & PostgreSQL Engineer',
  'Production Mobile & Web Builder',
];

const sportsArenas = [
  {
    id: 'cricket',
    label: 'Cricket',
    distance: '2.1 km • Noida Sports Hub',
    venue: 'Box Cricket Turf & Bowling Nets',
    price: '₹1,200/hr',
    tags: ['Astro Turf', 'Floodlights', 'UPI / Cards'],
  },
  {
    id: 'football',
    label: 'Football',
    distance: '2.4 km • Turf Arena Alpha',
    venue: '7-a-Side FIFA Pro Turf',
    price: '₹1,400/hr',
    tags: ['Shock-Pad', 'Floodlights', 'Instant FCM'],
  },
  {
    id: 'badminton',
    label: 'Badminton',
    distance: '1.8 km • Smash Zone Indoor',
    venue: 'BWF Wooden Pro Court #3',
    price: '₹650/hr',
    tags: ['AC Indoor', 'Non-Marking', 'UPI / Cards'],
  },
  {
    id: 'tennis',
    label: 'More Sports',
    distance: '3.0 km • Ace Multi-Sport Club',
    venue: 'Tennis, Pickleball & Basketball',
    price: '₹900/hr',
    tags: ['Multi-Court', 'Gear Rental', 'Instant FCM'],
  },
];

const demoSlots = [
  { id: '18:00', label: '06:00 PM', status: 'booked' },
  { id: '19:00', label: '07:00 PM', status: 'available' },
  { id: '20:00', label: '08:00 PM', status: 'available' },
];

const proofMetrics = [
  { value: '5+', label: 'Projects' },
  { value: '1+ Yr', label: 'Production SDE' },
  { value: '4 Domains', label: 'Sports · EdTech · HR · PropTech' },
];

export function HeroSection({ onExploreProjects, onContact, uniqueVisitors }: HeroSectionProps) {
  const [roleIndex, setRoleIndex] = useState(0);
  const [selectedSport, setSelectedSport] = useState(sportsArenas[0]);
  const [selectedSlot, setSelectedSlot] = useState('19:00');
  const [locked, setLocked] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);
  const [mount3D, setMount3D] = useState(false);

  useEffect(() => {
    const isDesktop = window.matchMedia('(min-width: 768px)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isDesktop || reduced) return;

    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const idleId = w.requestIdleCallback(() => setMount3D(true), { timeout: 900 });
      return () => w.cancelIdleCallback?.(idleId);
    }
    const timer = window.setTimeout(() => setMount3D(true), 450);
    return () => window.clearTimeout(timer);
  }, []);

  const portraitRef = useRef<HTMLButtonElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]), { stiffness: 260, damping: 22 });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-10, 10]), { stiffness: 260, damping: 22 });

  const handlePortraitMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = portraitRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const resetPortraitTilt = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  useEffect(() => {
    if (!photoOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPhotoOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [photoOpen]);

  useEffect(() => {
    const timer = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % roles.length);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  return (
    <section
      id="hero"
      className="relative flex items-start pb-8 pt-20 sm:pb-10 sm:pt-24 lg:pb-12 lg:pt-24"
    >
      {mount3D && (
        <Suspense fallback={null}>
          <HeroScene3D />
        </Suspense>
      )}

      <SolarSystemBackdrop />

      <div className="section-container relative z-10 grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left Column: Engineering Identity & CTAs */}
        <div className="min-w-0 space-y-5 sm:space-y-6 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2.5">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="sage-badge inline-flex max-w-full flex-wrap items-center gap-2.5 rounded-full px-3.5 py-1.5 sm:px-4"
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent-emerald)] opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent-emerald)]" />
              </span>
              <span className="font-mono text-[10px] font-medium tracking-wide sm:text-xs">
                1+ YRS PRODUCTION SDE • AVAILABLE FOR HIGH-IMPACT ROLES
              </span>
            </motion.div>

            {typeof uniqueVisitors === 'number' && uniqueVisitors > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.06 }}
                title="Unique portfolio visitors"
                className="pill-tag inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[11px] shadow-sm sm:text-xs"
              >
                <Users className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span className="font-semibold text-[var(--text-primary)]">
                  {uniqueVisitors.toLocaleString()}
                </span>
                <span className="text-[var(--text-muted)]">
                  {uniqueVisitors === 1 ? 'Unique Visitor' : 'Unique Visitors'}
                </span>
              </motion.div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-6">
              {/* Interactive 3D-Tilt & Expandable Portrait Frame */}
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                style={{ perspective: 900 }}
                className="relative shrink-0"
              >
                <motion.button
                  ref={portraitRef}
                  type="button"
                  onClick={() => setPhotoOpen(true)}
                  onMouseMove={handlePortraitMove}
                  onMouseLeave={resetPortraitTilt}
                  aria-label="Open full-size portrait of Aakash Kumar Gupta"
                  style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="group relative block cursor-pointer focus-visible:rounded-[28px]"
                >
                  {/* Subtle ambient halo on hover */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-1.5 rounded-[30px] bg-gradient-to-tr from-[var(--accent-primary)]/30 via-transparent to-[var(--accent-secondary)]/30 opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-100"
                  />

                  <motion.div
                    layoutId="hero-portrait-frame"
                    transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                    className="relative h-28 w-24 overflow-hidden rounded-[26px] border-2 border-[var(--accent-primary-border)] bg-[var(--bg-surface)] p-1 shadow-[var(--shadow-card)] transition-colors duration-300 group-hover:border-[var(--accent-primary)] sm:h-36 sm:w-32 lg:h-40 lg:w-36"
                  >
                    <motion.img
                      layoutId="hero-portrait-img"
                      src="/MyPhoto.jpg"
                      alt="Aakash Kumar Gupta"
                      decoding="async"
                      fetchPriority="high"
                      className="h-full w-full rounded-[20px] object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.07]"
                    />

                    {/* Diagonal specular sheen on hover */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
                    />

                    {/* Expand indicator pill on hover */}
                    <span className="pointer-events-none absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur-md transition-all duration-200 group-hover:scale-100 group-hover:opacity-100 scale-75">
                      <Maximize2 className="h-3 w-3" />
                    </span>
                  </motion.div>

                  <span
                    title="Production SDE"
                    className="absolute -bottom-1.5 -right-1.5 flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[9px] font-semibold tracking-wider text-[var(--text-primary)] shadow-sm transition-transform duration-200 group-hover:scale-105"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-emerald)]" />
                    SDE
                  </span>
                </motion.button>
              </motion.div>

              <h1 className="font-display text-3xl font-bold leading-[1.08] tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-[3.35rem] xl:text-[3.9rem]">
                <TextReveal immediate text="Engineering" />{' '}
                <TextReveal immediate text="Production" delay={0.12} className="text-aurora-gradient" />{' '}
                <br className="hidden xl:block" />
                <TextReveal immediate text="Mobile & Cloud Systems." delay={0.22} />
              </h1>
            </div>

            {/* Identity & Dynamic Role Switcher */}
            <div className="flex min-h-[2.25rem] flex-wrap items-center gap-2.5 pt-1">
              <span className="accent-badge inline-flex items-center rounded-lg px-2.5 py-1 font-mono text-xs font-semibold tracking-wide">
                ~/aakash-kumar-gupta $
              </span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={roles[roleIndex]}
                  initial={{ y: 12, opacity: 0, filter: 'blur(4px)' }}
                  animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                  exit={{ y: -12, opacity: 0, filter: 'blur(4px)' }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="font-mono text-sm font-semibold text-[var(--text-primary)] sm:text-base"
                >
                  {roles[roleIndex]}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.22 }}
            className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base"
          >
            Software Development Engineer (SDE-1) at{' '}
            <a
              href="https://www.kaynex.com/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[var(--accent-primary)] underline decoration-[var(--accent-primary-border)] underline-offset-4 transition hover:decoration-[var(--accent-primary)]"
            >
              Kaynex Technologies
            </a>{' '}
            with 1+ year
            of experience building scalable mobile and web applications. Proficient in{' '}
            <span className="font-semibold text-[var(--accent-primary)]">Flutter</span>,{' '}
            <span className="font-semibold text-[var(--accent-secondary)]">React Native</span>,{' '}
            <span className="font-semibold text-[var(--text-primary)]">
              React.js, Go, PostgreSQL, Firebase, and REST APIs
            </span>
            . Experienced in developing production-ready solutions, integrating payment gateways, Google Maps,
            and push notifications, and working across projects in sports management, HRMS, and community
            platforms. Skilled in collaborating directly with clients, delivering features, and supporting
            production applications.
          </motion.p>

          {/* CTA Row */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.32 }}
            className="flex flex-wrap items-center gap-3"
          >
            <MagneticButton
              onClick={onExploreProjects}
              className="btn-primary group inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold sm:px-6 sm:py-3.5"
            >
              <span>Inspect Case Studies</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </MagneticButton>

            <MagneticButton
              onClick={onContact}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-primary)] sm:py-3.5"
            >
              <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
              <span>Start a Conversation</span>
            </MagneticButton>

            <MagneticButton
              href={apiUrl('/api/resume/download')}
              onClick={() => trackEvent('resume_download', '/hero', 'resume_pdf')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-4 py-3 font-mono text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] sm:py-3.5"
            >
              <Download className="h-4 w-4 text-[var(--accent-secondary)]" />
              <span>Resume.pdf</span>
            </MagneticButton>
          </motion.div>

          {/* Organized Social & Quick Proof Strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45 }}
            className="flex flex-wrap items-center gap-3 pt-1 sm:gap-4"
          >
            <div className="flex items-center gap-2">
              <a
                href="https://github.com/Aakash9236"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub Profile"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com/in/aakash-kumar-gupta-720090230"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn Profile"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--accent-secondary)]"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            </div>

            <div className="hidden h-5 w-px bg-[var(--border-subtle)] sm:block" />

            <div className="flex flex-wrap items-center gap-2">
              {proofMetrics.map((m) => (
                <div
                  key={m.label}
                  className="pill-tag inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 font-mono text-[11px]"
                >
                  <span className="font-semibold text-[var(--accent-primary)]">{m.value}</span>
                  <span className="text-[var(--text-muted)]">{m.label}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right Column: Jumping GitHub Playground + Interactive ArenaBook Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative min-w-0 space-y-3 lg:col-span-5"
        >
          {/* Box-free 2D Multi-Directional Jumping GitHub Mascot */}
          <div className="lg:-ml-20 lg:pr-2 xl:-ml-28">
            <GitHubJumper username="Aakash9236" href="https://github.com/Aakash9236" />
          </div>

          {/* Interactive ArenaBook Multi-Sport Flagship Card */}
          <div className="surface-card relative mx-auto w-full max-w-[410px] overflow-hidden rounded-3xl p-4 sm:p-5">
            <div className="mb-3.5 flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
              <div className="flex items-center gap-2">
                <CalendarCheck className="h-4 w-4 text-[var(--accent-primary)]" />
                <div>
                  <span className="font-display text-sm font-semibold text-[var(--text-primary)]">
                    ArenaBook
                  </span>
                  <div className="font-mono text-[10px] text-[var(--text-muted)]">
                    React Native • Go • PostgreSQL
                  </div>
                </div>
              </div>
              <span className="sage-badge rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold">
                FLAGSHIP LIVE
              </span>
            </div>

            {/* Interactive Sport Filter Pills */}
            <div className="mb-3 grid grid-cols-4 gap-1.5">
              {sportsArenas.map((sport) => {
                const active = selectedSport.id === sport.id;
                return (
                  <button
                    key={sport.id}
                    type="button"
                    onClick={() => {
                      setSelectedSport(sport);
                      setLocked(false);
                    }}
                    className={`rounded-xl border px-1.5 py-1.5 font-mono text-[10px] font-medium transition ${active
                      ? 'accent-badge font-semibold'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                      }`}
                  >
                    {sport.label}
                  </button>
                );
              })}
            </div>

            {/* Interactive Map Venue Header */}
            <div className="code-surface relative mb-4 overflow-hidden rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] text-blue-400">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">{selectedSport.distance}</span>
                  </div>
                  <div className="mt-1 font-display text-base font-bold text-white">
                    {selectedSport.venue}
                  </div>
                </div>
                <span className="shrink-0 rounded-lg bg-white/10 px-2 py-1 font-mono text-xs font-semibold text-amber-300">
                  {selectedSport.price}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-slate-300">
                {selectedSport.tags.map((tag) => (
                  <span key={tag} className="rounded bg-white/10 px-2 py-0.5">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Interactive Slot Selector */}
            <div className="mb-4 space-y-2">
              <div className="flex items-center justify-between font-mono text-[11px] text-[var(--text-muted)]">
                <span>SELECT {selectedSport.label.toUpperCase()} SLOT</span>
                <span>TXN LOCK: 05:00</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {demoSlots.map((slot) => {
                  const isBooked = slot.status === 'booked';
                  const isSelected = selectedSlot === slot.id;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      disabled={isBooked}
                      onClick={() => {
                        setSelectedSlot(slot.id);
                        setLocked(false);
                      }}
                      className={`min-h-[40px] rounded-xl border px-1.5 py-2 font-mono text-[11px] transition sm:px-2 sm:text-xs ${isBooked
                        ? 'cursor-not-allowed border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--text-muted)] line-through opacity-55'
                        : isSelected
                          ? 'accent-badge font-semibold shadow-sm'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                        }`}
                    >
                      {slot.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLocked((prev) => !prev)}
              className="btn-primary flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold"
            >
              {locked ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{selectedSport.label} Slot {selectedSlot} Locked!</span>
                </>
              ) : (
                <span>Book {selectedSport.label} Slot ({selectedSlot})</span>
              )}
            </button>
          </div>

          {/* Interactive Pixel-Sliced Animated Portrait Mosaic below ArenaBook */}
          <PixelPortraitMosaic />
        </motion.div>
      </div>

      {/* Shared-Element Morph Portrait Lightbox */}
      <AnimatePresence>
        {photoOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setPhotoOpen(false)}
            data-lenis-prevent
            className="fixed inset-0 z-[95] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xl sm:p-6"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Aakash Kumar Gupta portrait preview"
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md"
            >
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                onClick={() => setPhotoOpen(false)}
                aria-label="Close portrait preview"
                className="absolute -right-2 -top-2 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/75 text-white shadow-xl backdrop-blur-md transition hover:scale-105 hover:bg-black"
              >
                <X className="h-4 w-4" />
              </motion.button>

              <motion.div
                layoutId="hero-portrait-frame"
                transition={{ type: 'spring', stiffness: 280, damping: 26 }}
                className="overflow-hidden rounded-[32px] border-2 border-[var(--accent-primary-border)] bg-[var(--bg-surface)] p-2 shadow-2xl"
              >
                <motion.img
                  layoutId="hero-portrait-img"
                  src="/MyPhoto.jpg"
                  alt="Aakash Kumar Gupta"
                  className="max-h-[70vh] w-full rounded-[24px] object-cover object-top"
                />

                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: 0.12, duration: 0.25 }}
                  className="flex items-center justify-between gap-3 px-3 pb-2 pt-3"
                >
                  <div>
                    <div className="font-display text-base font-bold text-[var(--text-primary)]">
                      Aakash Kumar Gupta
                    </div>
                    <div className="font-mono text-[11px] text-[var(--accent-primary)]">
                      SDE-1 at{' '}
                      <a
                        href="https://www.kaynex.com/"
                        target="_blank"
                        rel="noreferrer"
                        className="underline underline-offset-2 hover:opacity-80"
                      >
                        @KaynextTechnologies
                      </a>
                    </div>
                  </div>
                  <span className="sage-badge inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-emerald)]" />
                    Ahmedabad, Gujarat
                  </span>
                </motion.div>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
