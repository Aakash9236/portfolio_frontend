import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Award, Code2, Cpu, GraduationCap, Layers, MapPin, Rocket } from 'lucide-react';

const milestones = [
  {
    year: '2021 — 2025',
    phase: 'CS Core & Native Android',
    title: 'Systems Thinking & Mobile Foundations',
    icon: Code2,
    highlights: [
      'Completed B.Tech in Computer Science Engineering at Dronacharya Group Of Institutions, Greater Noida (CGPA 7.78/10.0)',
      'Solved 200+ Data Structures & Algorithms (DSA) problems using Java, sharpening analytical and coding speed',
      'Built strong practical skills in Java, JavaScript, SQL, Firebase, and Android development through hands-on mobile and web apps',
    ],
    stack: ['Java', 'JavaScript', 'SQL', 'Firebase', 'Android'],
  },
  {
    year: '2025 — Present',
    phase: 'Cross-Platform & Full-Stack Expansion',
    title: 'Flutter, React Native, React.js & Go APIs',
    icon: Layers,
    highlights: [
      'Engineered cross-platform mobile apps in Flutter & React Native with React.js web dashboards',
      'Built scalable REST APIs using Go, Node.js, Express.js & PostgreSQL relational schemas',
      'Implemented JWT authentication, RBAC permissions & Firebase push notifications',
    ],
    stack: ['Flutter', 'React Native', 'React.js', 'Go', 'PostgreSQL'],
  },
  {
    year: 'June 2026 — Present',
    phase: 'Production Software Development Engineer',
    title: 'SDE-1 at Kaynex Technologies',
    icon: Rocket,
    highlights: [
      'Working at Kaynex Technologies since June 2026, building 5+ projects including ArenaBook, KNPIS, HRMS, Rotary Club & HomeHive',
      'Added Payment Gateways, Google Maps, camera Face Verification & Firebase push notifications',
      'Talking directly with clients, building new features, fixing bugs & supporting live apps',
    ],
    stack: ['Flutter', 'React Native', 'Go', 'PostgreSQL', 'Google Maps', 'Payments'],
  },
];

const stats = [
  { label: 'Production Exp', value: '1+ Years' },
  { label: 'Projects Built', value: '5+ Projects' },
  { label: 'Core Focus', value: 'Full Stack' },
  { label: 'Location', value: 'Ahmedabad' },
];

export function AboutJourneySection() {
  const [activeIdx, setActiveIdx] = useState(2);

  return (
    <section id="about" className="section-shell pt-3 sm:pt-4 lg:pt-4">
      <div className="section-container">
        {/* Section Header */}
        <div className="section-header">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent-primary)]">
              01 // ENGINEERING JOURNEY
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)] sm:text-4xl lg:text-[2.75rem]">
              From CS Foundations to <span className="text-aurora-gradient">Production Scale</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
            A simple timeline of how I grew from building Android basics to shipping full-stack mobile and web apps for real users.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Identity Card with Photo, Organized Stats & Academic Pedigree */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="surface-card flex flex-col justify-between rounded-3xl p-5 sm:p-6 lg:col-span-4"
          >
            <div>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-[var(--border-strong)] shadow-md sm:h-24 sm:w-24">
                  <img
                    src="/MyPhoto.jpg"
                    alt="Aakash Kumar Gupta"
                    loading="lazy"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)] sm:text-xl">
                    Aakash Kumar Gupta
                  </h3>
                  <p className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-xs font-medium text-[var(--accent-primary)]">
                    <span>SDE-1</span>
                    <a
                      href="https://www.kaynex.com/"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-0.5 rounded-md bg-[var(--accent-primary-soft)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--accent-primary)] underline-offset-2 transition hover:underline"
                    >
                      <span>@KaynextTechnologies</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </p>
                  <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--accent-secondary)]" />
                    <span>Ahmedabad</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {stats.map((s) => (
                  <div key={s.label} className="card-inset flex min-w-0 flex-col justify-between rounded-2xl px-3 py-2.5">
                    <div className="font-display text-sm font-bold leading-snug text-[var(--text-primary)] sm:text-[15px]">
                      {s.value}
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Structured Academic Pedigree */}
            <div className="card-inset mt-4 rounded-2xl p-3.5">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--accent-primary)]">
                <GraduationCap className="h-4 w-4" />
                <span>ACADEMIC CREDENTIALS</span>
              </div>
              <div className="mt-3 space-y-2.5 text-xs">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-semibold text-[var(--text-primary)]">B.Tech Computer Science</span>
                  <span className="shrink-0 font-mono font-semibold text-[var(--accent-secondary)]">
                    7.78 CGPA
                  </span>
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Dronacharya Group Of Institutions • 2021–2025
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5 font-mono text-[11px] text-[var(--text-secondary)]">
                  <span>Class XII: 76.8% (2019)</span>
                  <span>Class X: 84.83% (2017)</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Interactive Evolution Milestones */}
          <div className="flex min-w-0 flex-col gap-4 lg:col-span-8">
            <div className="grid gap-3 sm:grid-cols-3">
              {milestones.map((m, idx) => {
                const Icon = m.icon;
                const active = activeIdx === idx;
                return (
                  <button
                    key={m.year}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`rounded-2xl border p-4 text-left transition ${
                      active
                        ? 'accent-badge shadow-sm'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Icon
                        className={`h-5 w-5 ${
                          active ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
                        }`}
                      />
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">{m.year}</span>
                    </div>
                    <div className="mt-3 font-display text-sm font-bold text-[var(--text-primary)]">
                      {m.phase}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Milestone Detail Canvas */}
            <motion.div
              key={activeIdx}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="surface-card flex flex-1 flex-col justify-between rounded-3xl p-5 sm:p-7 lg:p-8"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                  <div>
                    <span className="font-mono text-xs font-medium text-[var(--accent-primary)]">
                      {milestones[activeIdx].year}
                    </span>
                    <h3 className="mt-1 font-display text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                      {milestones[activeIdx].title}
                    </h3>
                  </div>
                  <span className="sage-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-medium">
                    <Award className="h-3.5 w-3.5" />
                    Milestone {activeIdx + 1} / {milestones.length}
                  </span>
                </div>

                <ul className="mt-5 space-y-3.5">
                  {milestones[activeIdx].highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm leading-relaxed text-[var(--text-secondary)]"
                    >
                      <Cpu className="mt-1 h-4 w-4 shrink-0 text-[var(--accent-secondary)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-5">
                {milestones[activeIdx].stack.map((tech) => (
                  <span
                    key={tech}
                    className="pill-tag rounded-xl px-3 py-1 font-mono text-xs font-medium"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
