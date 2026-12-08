import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Navbar from '../components/Navbar';

const DEFAULT_STRENGTHS = [
  { topic: 'Agriculture', accuracy: 88, barClass: 'bg-deep-forest-green', textClass: 'text-deep-forest-green' },
  { topic: 'Banking & Financial Sector', accuracy: 81, barClass: 'bg-soft-sage', textClass: 'text-deep-forest-green' },
  { topic: 'Income Tax', accuracy: 74, barClass: 'bg-muted-copper', textClass: 'text-copper-deep' },
  { topic: 'MSME & Industry', accuracy: 54, barClass: 'bg-light-error', textClass: 'text-light-error' },
];

const DEFAULT_HISTORY = [
  {
    id: 'h1',
    date: '07 Dec 2026',
    label: '2025–26 Full · Agriculture & Banking (10 MCQs)',
    score: '8.0 + 2.35 = 10.35',
    status: 'Completed',
    terminated: false,
  },
  {
    id: 'h2',
    date: '05 Dec 2026',
    label: '2024–25 Full · Income Tax & MSME (15 MCQs)',
    score: '11.0 + 2.80 = 13.80',
    status: 'Completed',
    terminated: false,
  },
  {
    id: 'h3',
    date: '02 Dec 2026',
    label: '2024–25 Interim · Infrastructure (5 MCQs)',
    score: '2.0 + 0.45 = 2.45',
    status: 'Ended: left exam window',
    terminated: true,
  },
];

export default function DashboardAnalytics() {
  const [data, setData] = useState({
    streakDays: 14,
    level: 7,
    levelTitle: 'Fiscal Analyst',
    xp: 2480,
    xpTarget: 3000,
    strengths: DEFAULT_STRENGTHS,
    history: DEFAULT_HISTORY,
  });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    api
      .getDashboard()
      .then((res) => {
        if (!active) return;
        setData({
          streakDays: res.streakDays ?? 14,
          level: res.level ?? 7,
          levelTitle: res.levelTitle ?? 'Fiscal Analyst',
          xp: res.xp ?? 2480,
          xpTarget: res.xpTarget ?? 3000,
          strengths: res.strengths?.length ? res.strengths : DEFAULT_STRENGTHS,
          history: res.history?.length ? res.history : DEFAULT_HISTORY,
        });
      })
      .catch((err) => {
        if (active) setErrorMsg(err.message || 'Unable to reach dashboard API.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const { streakDays, level, levelTitle, xp, xpTarget, strengths, history } = data;
  const pct = Math.round((xp / xpTarget) * 100);
  const weekDays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <div className="bg-warm-parchment text-charcoal font-body min-h-screen relative overflow-x-hidden">
      <Navbar />

      {/* SIGNATURE HERO EXPERIENCE */}
      <section className="bg-deep-forest-green text-on-forest relative overflow-hidden border-b border-dark-outline-variant">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-32 left-1/3 w-96 h-96 rounded-full bg-dark-surface-container-highest/55 blur-3xl" />
          <div className="absolute bottom-0 right-1/6 w-80 h-80 rounded-full bg-muted-copper/15 blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center relative z-10">
          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            <div className="inline-flex self-start items-center gap-2 px-3 py-1 rounded-full bg-dark-surface-container/85 border border-dark-outline-variant">
              <span className="w-2 h-2 rounded-full bg-muted-copper" aria-hidden="true" />
              <span className="font-label text-label-sm text-warm-stone">Union Budget 2025–26 Edition · Verified Archive</span>
            </div>

            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-pure-white text-balance">
              Prepare smarter. Understand deeper. Achieve more.
            </h1>

            <p className="font-body text-body-lg text-warm-stone text-pretty max-w-2xl">
              Your structured companion for mastering India&apos;s Union Budget through verified study material and timed practice.
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md pt-2">
              <Link
                to="/study"
                className="btn-3d inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-muted-copper text-on-copper border border-muted-copper hover:bg-dark-secondary transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  menu_book
                </span>
                <span className="font-label text-label-lg">Study a Budget Speech</span>
              </Link>
              <Link
                to="/exam/setup"
                className="btn-3d inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-dark-surface-container/80 backdrop-blur-md text-warm-parchment border border-dark-outline-variant hover:border-muted-copper transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  timer
                </span>
                <span className="font-label text-label-lg">Take Timed Exam</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-md">
              <div
                className="hidden sm:block absolute -top-4 -right-3 w-full h-full rounded-xl bg-warm-parchment/15 backdrop-blur-sm border border-warm-stone/25 transform rotate-3"
                aria-hidden="true"
              />
              <div
                className="hidden sm:block absolute -bottom-3 -left-3 w-full h-full rounded-xl bg-dark-surface-container/70 backdrop-blur-md border border-muted-copper/35 -rotate-2"
                aria-hidden="true"
              />

              <article className="relative rounded-xl bg-warm-parchment text-charcoal border border-warm-stone p-6 shadow-2xl flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-warm-stone">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-copper-deep" aria-hidden="true" />
                    <span className="font-label text-label-sm text-copper-deep uppercase tracking-wider">
                      Ministry of Finance · Part A
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-sage-tint text-on-sage-tint border border-soft-sage font-label text-label-sm tabular-nums">
                    Para 22 · p. 9
                  </span>
                </div>

                <div>
                  <h2 className="font-headline text-headline-md text-deep-forest-green">Union Budget 2025–26</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-1.5">
                    &ldquo;The loan limit under the Modified Interest Subvention Scheme will be enhanced from ₹3 lakh to ₹5 lakh for KCC.&rdquo;
                  </p>
                </div>

                <div className="h-px bg-muted-copper/40" />

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-md bg-pure-white p-2.5 border border-warm-stone">
                    <span className="font-headline text-title-lg text-deep-forest-green tabular-nums block">10</span>
                    <span className="font-label text-label-sm text-light-on-surface-variant">Speeches</span>
                  </div>
                  <div className="rounded-md bg-pure-white p-2.5 border border-warm-stone">
                    <span className="font-headline text-title-lg text-copper-deep tabular-nums block">92</span>
                    <span className="font-label text-label-sm text-light-on-surface-variant">Citations</span>
                  </div>
                  <div className="rounded-md bg-pure-white p-2.5 border border-warm-stone">
                    <span className="font-headline text-title-lg text-deep-forest-green tabular-nums block">84%</span>
                    <span className="font-label text-label-sm text-light-on-surface-variant">Accuracy</span>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Sticky Learning-Progress Anchor */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-gutter-lg">
            {/* Tile 1: Daily Learning Streak */}
            <article className="surface-3d-dark tilt-3d rounded-xl bg-deep-forest-green text-warm-parchment border border-dark-outline-variant p-6 shadow-xl flex flex-col gap-gutter-md">
              <header className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-headline text-headline-md text-pure-white">Daily Learning Streak</h2>
                  <p className="font-label text-label-sm text-warm-stone">Consecutive active study days</p>
                </div>
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-dark-surface-container-high border border-muted-copper/60 text-dark-secondary">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    local_fire_department
                  </span>
                </span>
              </header>

              <div className="flex items-center gap-2.5">
                <span className="font-headline text-headline-lg text-pure-white tabular-nums">{streakDays}</span>
                <span className="font-label text-label-lg text-soft-sage">Days Running</span>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center pt-2 border-t border-dark-outline-variant">
                {weekDays.map((day, idx) => (
                  <div key={`${day}-${idx}`} className="flex flex-col items-center gap-1.5">
                    {idx < 6 ? (
                      <span className="w-8 h-8 rounded-full bg-sage-container text-on-sage-container border border-soft-sage/50 inline-flex items-center justify-center">
                        <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                          check
                        </span>
                      </span>
                    ) : (
                      <span className="w-8 h-8 rounded-full bg-dark-surface-container-highest border border-muted-copper inline-flex items-center justify-center">
                        <span className="w-2.5 h-2.5 rounded-full bg-muted-copper" />
                      </span>
                    )}
                    <span className={`font-label text-label-sm ${idx === 6 ? 'text-dark-secondary' : 'text-warm-stone'}`}>
                      {day}
                    </span>
                  </div>
                ))}
              </div>
            </article>

            {/* Tile 2: Level & Badges */}
            <article className="surface-3d-light tilt-3d rounded-xl bg-pure-white border border-warm-stone p-6 shadow-md flex flex-col gap-gutter-md">
              <header className="flex items-center justify-between gap-3">
                <div>
                  <span className="font-label text-label-sm text-copper-deep">
                    Level {level} · {levelTitle}
                  </span>
                  <h2 className="font-headline text-headline-md text-charcoal mt-0.5">Level &amp; Badges</h2>
                </div>
                <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 44 44" className="w-14 h-14 -rotate-90" aria-hidden="true">
                    <circle cx="22" cy="22" r="18" fill="none" stroke="#EAE4D6" strokeWidth="4" />
                    <circle
                      cx="22"
                      cy="22"
                      r="18"
                      fill="none"
                      stroke="#B47752"
                      strokeWidth="4"
                      strokeDasharray="113"
                      strokeDashoffset={Math.round(113 * (1 - pct / 100))}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="absolute font-label text-label-sm text-charcoal tabular-nums">{pct}%</span>
                </div>
              </header>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Progress to Level {level + 1}</span>
                  <span className="font-label text-label-sm text-deep-forest-green tabular-nums">
                    {xp.toLocaleString()} / {xpTarget.toLocaleString()} XP
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-light-surface-container-low overflow-hidden border border-warm-stone">
                  <div className="h-full rounded-full bg-deep-forest-green" style={{ width: `${pct}%` }} />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sage-tint text-on-sage-tint border border-soft-sage font-label text-label-sm">
                  <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                    military_tech
                  </span>
                  KCC &amp; Agri Master
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container border border-muted-copper font-label text-label-sm">
                  <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                    bolt
                  </span>
                  Speed Bonus 3x
                </span>
              </div>
            </article>
          </aside>

          {/* Right Progressive Bento Analytics Column */}
          <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
            {/* Tile 3: Recent Scores & Performance Graph */}
            <article className="surface-3d-light tilt-3d rounded-xl bg-pure-white border border-warm-stone p-6 shadow-md flex flex-col gap-gutter-md">
              <header className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-headline text-headline-md text-charcoal">Recent Scores &amp; Performance</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Accuracy % &amp; Base + Time-Bonus trend across last 6 timed exams
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-deep-forest-green">
                    <span className="w-2.5 h-2.5 rounded-full bg-deep-forest-green" /> Accuracy %
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-copper-deep">
                    <span className="w-2.5 h-2.5 rounded-full bg-muted-copper" /> Time Bonus
                  </span>
                </div>
              </header>

              <div className="w-full rounded-lg bg-warm-parchment border border-warm-stone p-4">
                <svg
                  viewBox="0 0 560 195"
                  className="w-full h-52"
                  role="img"
                  aria-label="Performance trend across last 6 exams showing accuracy rising from 60% to 85%"
                >
                  <defs>
                    <linearGradient id="forestArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#183C32" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#183C32" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>
                  <line x1="44" y1="30" x2="540" y2="30" stroke="#D8CDBB" strokeDasharray="4 4" strokeWidth="1" />
                  <line x1="44" y1="75" x2="540" y2="75" stroke="#D8CDBB" strokeDasharray="4 4" strokeWidth="1" />
                  <line x1="44" y1="120" x2="540" y2="120" stroke="#D8CDBB" strokeDasharray="4 4" strokeWidth="1" />
                  <line x1="44" y1="160" x2="540" y2="160" stroke="#D8CDBB" strokeWidth="1" />

                  <text x="8" y="34" fill="#404944" fontSize="11" fontFamily="Manrope">100%</text>
                  <text x="14" y="79" fill="#404944" fontSize="11" fontFamily="Manrope">75%</text>
                  <text x="14" y="124" fill="#404944" fontSize="11" fontFamily="Manrope">50%</text>

                  <path d="M58,105 L152,90 L246,98 L340,68 L434,58 L526,44 L526,160 L58,160 Z" fill="url(#forestArea)" />
                  <polyline fill="none" stroke="#183C32" strokeWidth="2.5" points="58,105 152,90 246,98 340,68 434,58 526,44" />
                  <polyline fill="none" stroke="#B47752" strokeWidth="2" strokeDasharray="5 3" points="58,132 152,122 246,126 340,104 434,96 526,82" />

                  <circle cx="58" cy="105" r="4" fill="#183C32" />
                  <circle cx="152" cy="90" r="4" fill="#183C32" />
                  <circle cx="246" cy="98" r="4" fill="#183C32" />
                  <circle cx="340" cy="68" r="4" fill="#183C32" />
                  <circle cx="434" cy="58" r="4" fill="#183C32" />
                  <circle cx="526" cy="44" r="5" fill="#B47752" stroke="#FFFFFF" strokeWidth="2" />

                  <text x="46" y="180" fill="#404944" fontSize="11" fontFamily="Manrope">Ex 1</text>
                  <text x="140" y="180" fill="#404944" fontSize="11" fontFamily="Manrope">Ex 2</text>
                  <text x="234" y="180" fill="#404944" fontSize="11" fontFamily="Manrope">Ex 3</text>
                  <text x="328" y="180" fill="#404944" fontSize="11" fontFamily="Manrope">Ex 4</text>
                  <text x="422" y="180" fill="#404944" fontSize="11" fontFamily="Manrope">Ex 5</text>
                  <text x="514" y="180" fill="#183C32" fontSize="11" fontWeight="600" fontFamily="Manrope">Ex 6</text>
                </svg>
              </div>
            </article>

            {/* Asymmetric Split Row */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-stretch">
              <article className="md:col-span-7 surface-3d-light tilt-3d rounded-xl bg-pure-white border border-warm-stone p-6 shadow-md flex flex-col justify-between gap-gutter-md">
                <header>
                  <h2 className="font-headline text-headline-md text-charcoal">Topic Strengths &amp; Weaknesses</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">Accuracy across Union Budget domains</p>
                </header>

                <div className="flex flex-col gap-3.5">
                  {strengths.map((item) => (
                    <div key={item.topic}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-body text-body-md text-charcoal">{item.topic}</span>
                        <span className={`font-label text-label-sm tabular-nums ${item.textClass}`}>
                          {item.accuracy}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-light-surface-container-low overflow-hidden">
                        <div className={`h-full rounded-full ${item.barClass}`} style={{ width: `${item.accuracy}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </article>

              <article className="md:col-span-5 surface-3d-light tilt-3d rounded-xl bg-pure-white/75 backdrop-blur-md border border-warm-stone p-6 shadow-md flex flex-col justify-between gap-gutter-md">
                <header className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-label text-label-sm text-copper-deep">2025–26 Full</span>
                    <h2 className="font-headline text-headline-md text-charcoal mt-0.5">Active Study Target</h2>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-sage-tint text-on-sage-tint border border-soft-sage font-label text-label-sm">
                    5 / 7 Read
                  </span>
                </header>

                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Continue Agriculture (Para 22 · KCC Enhancement) or launch a 10-question timed exam across 2024–25 and 2025–26 speeches.
                </p>

                <footer className="pt-3 border-t border-warm-stone flex items-center justify-between gap-2">
                  <Link
                    to="/summary?topic=Agriculture"
                    className="inline-flex items-center gap-1.5 font-label text-label-lg text-deep-forest-green hover:text-copper-deep transition-colors duration-state-change"
                  >
                    Resume Agriculture
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      arrow_forward
                    </span>
                  </Link>
                </footer>
              </article>
            </div>

            {/* Tile 6: Exam History Table */}
            <article className="surface-3d-light rounded-xl bg-pure-white border border-warm-stone p-6 shadow-md flex flex-col gap-gutter-md">
              <header className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-headline text-headline-md text-charcoal">Exam History</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Recent timed attempts with base marks, time bonus, and window status
                  </p>
                </div>
              </header>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-warm-stone text-light-on-surface-variant">
                      <th className="py-3 pr-4 font-label text-label-sm">Date</th>
                      <th className="py-3 px-4 font-label text-label-sm">Speech &amp; Topics</th>
                      <th className="py-3 px-4 font-label text-label-sm">Base + Bonus</th>
                      <th className="py-3 pl-4 font-label text-label-sm">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-warm-stone">
                    {history.map((row) => (
                      <tr key={row.id}>
                        <td className="py-3.5 pr-4 font-label text-label-sm text-light-on-surface-variant tabular-nums">
                          {row.date}
                        </td>
                        <td className="py-3.5 px-4 font-body text-body-md text-charcoal">{row.label}</td>
                        <td
                          className={`py-3.5 px-4 font-label text-label-sm tabular-nums ${
                            row.terminated ? 'text-light-on-surface-variant' : 'text-deep-forest-green'
                          }`}
                        >
                          {row.score}
                        </td>
                        <td className="py-3.5 pl-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full border font-label text-label-sm ${
                              row.terminated
                                ? 'bg-light-secondary-container text-light-on-secondary-container border-muted-copper'
                                : 'bg-sage-tint text-on-sage-tint border-soft-sage'
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}
