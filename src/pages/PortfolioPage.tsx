import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HeroSection } from '../components/HeroSection';
import { Navbar } from '../components/Navbar';
import { Project } from '../types/portfolio';
import { BootLoader } from '../components/motion/BootLoader';
import { LivingBackground } from '../components/motion/LivingBackground';
import { fallbackExperiences, fallbackProjects } from '../data/fallbackPortfolio';
import { fetchJson, trackEvent } from '../lib/api';

const CustomCursor = lazy(() =>
  import('../components/motion/CustomCursor').then((m) => ({ default: m.CustomCursor }))
);
const AboutJourneySection = lazy(() =>
  import('../components/AboutJourneySection').then((m) => ({ default: m.AboutJourneySection }))
);
const SkillsBentoSection = lazy(() =>
  import('../components/SkillsBentoSection').then((m) => ({ default: m.SkillsBentoSection }))
);
const ExperienceSection = lazy(() =>
  import('../components/ExperienceSection').then((m) => ({ default: m.ExperienceSection }))
);
const ProjectsSection = lazy(() =>
  import('../components/ProjectsSection').then((m) => ({ default: m.ProjectsSection }))
);
const GitHubSection = lazy(() =>
  import('../components/GitHubSection').then((m) => ({ default: m.GitHubSection }))
);
const ContactSection = lazy(() =>
  import('../components/ContactSection').then((m) => ({ default: m.ContactSection }))
);

gsap.registerPlugin(ScrollTrigger);

interface PortfolioPayload {
  projects: Project[];
  experiences: typeof fallbackExperiences;
}

export function PortfolioPage() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('akg-theme');
    return saved === 'light' ? 'light' : 'dark';
  });
  const [activeSection, setActiveSection] = useState('hero');
  const [projects, setProjects] = useState(fallbackProjects);
  const [experiences, setExperiences] = useState(fallbackExperiences);
  const [uniqueVisitors, setUniqueVisitors] = useState<number | null>(null);
  const [, setBooted] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('akg-theme', theme);
  }, [theme]);

  useEffect(() => {
    trackEvent('pageview', '/', 'portfolio_home');
    fetchJson<PortfolioPayload>('/api/portfolio')
      .then((res) => {
        if (res.projects?.length) setProjects(res.projects);
        if (res.experiences?.length) setExperiences(res.experiences);
      })
      .catch(() => {
        // Silently retain curated fallback data when running static-only
      });

    let visitorId = '';
    try {
      visitorId = localStorage.getItem('akg-visitor-id') || '';
      if (!visitorId) {
        visitorId =
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `v-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem('akg-visitor-id', visitorId);
      }
    } catch {
      // Fallback gracefully when storage is restricted
    }

    fetchJson<{ count: number }>('/api/visitors/visit', {
      method: 'POST',
      body: JSON.stringify(visitorId ? { visitorId } : {}),
    })
      .then((res) => {
        if (typeof res?.count === 'number') setUniqueVisitors(res.count);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 0.85,
      wheelMultiplier: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);
    const rafTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(rafTick);
    gsap.ticker.lagSmoothing(0);

    // Scroll progress telemetry bar
    if (progressBarRef.current) {
      gsap.to(progressBarRef.current, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
        },
      });
    }

    return () => {
      gsap.ticker.remove(rafTick);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const sectionIds = ['hero', 'about', 'skills', 'experience', 'projects', 'github', 'contact'];
    const observed = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-40% 0px -45% 0px' }
    );

    const bindSections = () => {
      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el && !observed.has(el)) {
          observed.add(el);
          observer.observe(el);
        }
      });
    };

    bindSections();
    const mut = new MutationObserver(bindSections);
    mut.observe(document.body, { childList: true, subtree: true });

    return () => {
      mut.disconnect();
      observer.disconnect();
    };
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -84 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleBootComplete = useCallback(() => {
    setBooted(true);
  }, []);

  return (
    <div className="relative min-h-screen">
      <BootLoader onComplete={handleBootComplete} />
      <Suspense fallback={null}>
        <CustomCursor />
      </Suspense>
      <LivingBackground />

      {/* Precision Scroll Progress Bar */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="fixed left-0 right-0 top-0 z-[60] h-[2px] origin-left scale-x-0 bg-[var(--accent-primary)]"
      />

      <Navbar
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        activeSection={activeSection}
        onNavigate={scrollToSection}
      />

      <main>
        <HeroSection
          onExploreProjects={() => scrollToSection('projects')}
          onContact={() => scrollToSection('contact')}
          uniqueVisitors={uniqueVisitors}
        />
        <Suspense fallback={null}>
          <AboutJourneySection />
          <SkillsBentoSection />
          <ExperienceSection experiences={experiences} />
          <ProjectsSection projects={projects} />
          <GitHubSection />
        </Suspense>
      </main>

      <Suspense fallback={null}>
        <ContactSection />
      </Suspense>
    </div>
  );
}
