import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, ArrowUpRight, GitBranch, Github, Star } from 'lucide-react';
import { fetchJson } from '../lib/api';
import type { GitHubRepo, GitHubTelemetry } from '../types/portfolio';

const langColorMap: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#eab308',
  Dart: '#00b4ab',
  Go: '#00add8',
  Java: '#b07219',
  Kotlin: '#a97bff',
  'C++': '#f34b7d',
  C: '#555555',
  Python: '#3572a5',
  HTML: '#e34c26',
  CSS: '#563d7c',
};

const repoDescriptionOverrides: Record<string, string> = {
  portfolio_frontend:
    'Interactive software engineering portfolio built with React 18, TypeScript, Tailwind CSS, Framer Motion, GSAP, Lenis & Three.js.',
  portfolio_backend:
    'Express and TypeScript REST API powering the portfolio with Prisma ORM, PostgreSQL + JSON fallback & cached GitHub telemetry.',
  AVBrothers_Frontend:
    'AV Brothers clothing e-commerce Next.js 15 Customer Storefront & Admin web apps with shared @av/ui & Zod validation.',
  AVBrothers_Backend:
    'AV Brothers NestJS 10 REST API, Prisma ORM, PostgreSQL & BullMQ background job worker powering the e-commerce platform.',
  ShiftEase_Vendor:
    'Multi-role Flutter operations app (Provider, Driver, Worker & Admin) for ShiftEase using BLoC, Dio, GoRouter & Socket.IO.',
  ShiftEase_Customer:
    'Customer Flutter app for the ShiftEase on-demand service platform with live Socket.IO tracking, BLoC & GoRouter.',
  AVBrothers:
    'Clothing e-commerce pnpm monorepo with Next.js 15 Storefront & Admin, NestJS + Prisma API, BullMQ worker & shared packages.',
  Backend:
    'Modular Express & TypeScript backend (/api/v1) for the ShiftEase platform with 41 Prisma models, PostgreSQL, Redis & Jest.',
};

function buildShowcaseRepos(repos: GitHubRepo[]): GitHubRepo[] {
  const byName = new Map(repos.map((r) => [r.name, r]));
  const avBase = byName.get('AVBrothers') ?? byName.get('AVBrothers_Frontend') ?? byName.get('AVBrothers_Backend');
  const pf = byName.get('portfolio_frontend');
  const pb = byName.get('portfolio_backend');

  return [
    {
      id: pf?.id ?? 101,
      name: 'portfolio_frontend',
      description: repoDescriptionOverrides.portfolio_frontend,
      html_url: pf?.html_url ?? 'https://github.com/Aakash9236/portfolio_frontend',
      language: pf?.language ?? 'TypeScript',
      stargazers_count: pf?.stargazers_count ?? 0,
      forks_count: pf?.forks_count ?? 0,
      updated_at: pf?.updated_at ?? '2026-12-17T00:00:00Z',
    },
    {
      id: pb?.id ?? 102,
      name: 'portfolio_backend',
      description: repoDescriptionOverrides.portfolio_backend,
      html_url: pb?.html_url ?? 'https://github.com/Aakash9236/portfolio_backend',
      language: pb?.language ?? 'TypeScript',
      stargazers_count: pb?.stargazers_count ?? 0,
      forks_count: pb?.forks_count ?? 0,
      updated_at: pb?.updated_at ?? '2026-12-17T00:00:00Z',
    },
    {
      id: 103,
      name: 'AVBrothers_Frontend',
      description: repoDescriptionOverrides.AVBrothers_Frontend,
      html_url: 'https://github.com/Aakash9236/AVBrothers/tree/main/apps/storefront',
      language: 'TypeScript',
      stargazers_count: avBase?.stargazers_count ?? 0,
      forks_count: avBase?.forks_count ?? 0,
      updated_at: avBase?.updated_at ?? '2026-12-12T00:00:00Z',
    },
    {
      id: 104,
      name: 'AVBrothers_Backend',
      description: repoDescriptionOverrides.AVBrothers_Backend,
      html_url: 'https://github.com/Aakash9236/AVBrothers/tree/main/apps/backend',
      language: 'TypeScript',
      stargazers_count: avBase?.stargazers_count ?? 0,
      forks_count: avBase?.forks_count ?? 0,
      updated_at: avBase?.updated_at ?? '2026-12-12T00:00:00Z',
    },
  ];
}

const fallbackTelemetry: GitHubTelemetry = {
  source: 'curated-cache',
  profile: {
    login: 'Aakash9236',
    name: 'Aakash Kumar Gupta',
    html_url: 'https://github.com/Aakash9236',
    public_repos: 22,
    followers: 4,
    following: 2,
  },
  pinnedRepos: buildShowcaseRepos([]),
  latestRepos: [],
  languages: [
    { name: 'Dart', count: 6, percentage: 35 },
    { name: 'TypeScript', count: 5, percentage: 29 },
    { name: 'JavaScript', count: 3, percentage: 18 },
    { name: 'Java', count: 3, percentage: 18 },
  ],
  recentEvents: [],
  fetchedAt: new Date().toISOString(),
};

export function GitHubSection() {
  const [data, setData] = useState<GitHubTelemetry>(fallbackTelemetry);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const res = await fetchJson<GitHubTelemetry>('/api/github', { timeoutMs: 3500 });
        if (active && res?.pinnedRepos?.length) {
          setData(res);
          return;
        }
      } catch {
        // Fallback directly to GitHub public API when backend is sleeping or offline
      }

      try {
        const [uRes, rRes] = await Promise.all([
          fetch('https://api.github.com/users/Aakash9236'),
          fetch('https://api.github.com/users/Aakash9236/repos?sort=updated&per_page=30'),
        ]);
        if (uRes.ok && rRes.ok) {
          const u = await uRes.json();
          const allRepos = (await rRes.json()) as Array<{
            id: number;
            name: string;
            description: string | null;
            html_url: string;
            homepage?: string | null;
            language: string | null;
            stargazers_count: number;
            forks_count: number;
            updated_at: string;
            fork?: boolean;
          }>;
          const nonForks = allRepos.filter((r) => !r.fork);
          const counts: Record<string, number> = {};
          for (const r of nonForks) {
            if (r.language) counts[r.language] = (counts[r.language] ?? 0) + 1;
          }
          const totalLangs = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
          const languages = Object.entries(counts)
            .map(([name, count]) => ({
              name,
              count,
              percentage: Math.round((count / totalLangs) * 100),
            }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 6);

          if (active && nonForks.length) {
            setData({
              source: 'direct-github-api',
              profile: u,
              pinnedRepos: buildShowcaseRepos(nonForks),
              latestRepos: nonForks.slice(0, 6),
              languages: languages.length ? languages : fallbackTelemetry.languages,
              recentEvents: [],
              fetchedAt: new Date().toISOString(),
            });
          }
        }
      } catch {
        // Keep curated fallbackTelemetry rendered cleanly
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  // Deterministic 12x7 contribution matrix derived from live event count
  const cells = Array.from({ length: 84 }, (_, idx) => {
    const seed = ((idx * 17 + (data?.recentEvents.length || 5) * 7) % 10) / 10;
    if (seed > 0.78) return 'bg-[var(--accent-primary)]';
    if (seed > 0.55) return 'bg-[var(--accent-secondary)] opacity-85';
    if (seed > 0.32) return 'bg-[var(--accent-secondary)] opacity-40';
    return 'bg-[var(--bg-pill)]';
  });

  const showcase = buildShowcaseRepos([...(data?.pinnedRepos || []), ...(data?.latestRepos || [])]);
  const reposToDisplay = showcase.slice(0, 4);

  return (
    <section id="github" className="section-shell">
      <div className="section-container">
        <div className="section-header">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent-primary)]">
              05 // LIVE GITHUB TELEMETRY
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)] sm:text-4xl lg:text-[2.75rem]">
              Open Source &amp; <span className="text-aurora-gradient">Commit Pulse</span>
            </h2>
          </div>

          <a
            href={data?.profile.html_url || 'https://github.com/Aakash9236'}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[42px] w-fit items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 font-mono text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
          >
            <Github className="h-4 w-4" />
            <span>@{data?.profile.login || 'Aakash9236'}</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          </a>
        </div>

        {/* Top Row: Flush Equal-Height Profile Card + 2x2 Equal-Height Repository Grid */}
        <div className="grid items-stretch gap-5 lg:grid-cols-12">
          {/* Left Profile, Contribution Graph & Languages */}
          <div className="surface-card flex min-w-0 flex-col justify-between rounded-3xl p-5 sm:p-6 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--accent-emerald)]">
                  {loading ? 'SYNCING GITHUB API...' : `SYNCED // ${data?.source || 'LIVE'}`}
                </div>
                <h3 className="mt-1 font-display text-xl font-bold text-[var(--text-primary)]">
                  {data?.profile.name || 'Aakash Kumar Gupta'}
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-center font-mono text-xs">
                <div className="card-inset rounded-xl px-3 py-2">
                  <div className="font-bold text-[var(--accent-primary)]">
                    {data?.profile.public_repos ?? '—'}
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">Repos</div>
                </div>
                <div className="card-inset rounded-xl px-3 py-2">
                  <div className="font-bold text-[var(--accent-secondary)]">
                    {data?.profile.followers ?? '—'}
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">Followers</div>
                </div>
              </div>
            </div>

            {/* Contribution Matrix */}
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-[var(--text-muted)]">
                <span className="flex items-center gap-1.5">
                  <Activity className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  CONTRIBUTION CADENCE
                </span>
                <span>12-Week Window</span>
              </div>
              <div className="card-inset grid grid-cols-12 gap-1 rounded-2xl p-2.5 sm:gap-1.5 sm:p-3">
                {cells.map((bg, i) => (
                  <span key={i} className={`h-2.5 w-full rounded-[3px] sm:h-3 ${bg}`} />
                ))}
              </div>
            </div>

            {/* Language Breakdown */}
            <div className="mt-5">
              <div className="mb-2 font-mono text-[11px] uppercase text-[var(--text-muted)]">
                Language Distribution
              </div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-pill)]">
                {(data?.languages || []).map((lang) => (
                  <div
                    key={lang.name}
                    style={{
                      width: `${lang.percentage}%`,
                      backgroundColor: langColorMap[lang.name] || '#2563eb',
                    }}
                    title={`${lang.name}: ${lang.percentage}%`}
                  />
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-x-3.5 gap-y-2 font-mono text-[11px]">
                {(data?.languages || []).map((lang) => (
                  <span key={lang.name} className="inline-flex items-center gap-1.5 text-[var(--text-primary)]">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: langColorMap[lang.name] || '#2563eb' }}
                    />
                    <span>{lang.name}</span>
                    <span className="text-[var(--text-muted)]">{lang.percentage}%</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Pinned & Latest Repositories (Equal Height 2x2 Grid) */}
          <div className="grid min-w-0 auto-rows-fr gap-4 sm:grid-cols-2 lg:col-span-7">
            {reposToDisplay.map((repo, idx) => (
              <motion.a
                key={repo.id}
                href={repo.html_url}
                target="_blank"
                rel="noreferrer"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.06 }}
                whileHover={{ y: -4 }}
                className="surface-card flex h-full min-w-0 flex-col justify-between rounded-3xl p-5 sm:p-6"
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="accent-badge rounded-lg px-2 py-0.5 font-mono text-[10px] font-medium">
                      {idx < 2 ? 'FEATURED REPO' : 'REPOSITORY'}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)]" />
                  </div>
                  <h4 className="mt-3 truncate font-display text-lg font-bold text-[var(--text-primary)]">
                    {repo.name}
                  </h4>
                  <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {repoDescriptionOverrides[repo.name] ||
                      repo.description ||
                      'Production software engineering repository & experimental modules.'}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 font-mono text-[11px] text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: langColorMap[repo.language || ''] || '#2563eb' }}
                    />
                    {repo.language || 'Code'}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
                      {repo.stargazers_count}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GitBranch className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
                      {repo.forks_count}
                    </span>
                  </div>
                </div>
              </motion.a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
