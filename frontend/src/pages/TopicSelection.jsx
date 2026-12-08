import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import Navbar from '../components/Navbar';

const DEFAULT_TOPICS = [
  {
    id: 'agriculture',
    name: 'Agriculture',
    icon: 'agriculture',
    paraCount: 18,
    featured: true,
    subtitle: 'Primary Priority',
    description:
      'KCC loan limit enhancement to ₹5 lakh, PM Dhan-Dhaanya Krishi Yojana across 100 districts, and the 6-year Mission for Aatmanirbharta in Pulses.',
    available: true,
  },
  {
    id: 'income-tax',
    name: 'Income Tax',
    icon: 'receipt_long',
    paraCount: 14,
    description: 'Revised New Tax Regime slabs, ₹12 lakh rebate threshold, TDS rationalization, and senior citizen exemptions.',
    available: true,
  },
  {
    id: 'banking',
    name: 'Banking & Financial Sector',
    icon: 'savings',
    paraCount: 12,
    description: 'FDI limit in insurance raised to 100%, NaBFID partial credit enhancement, and Grameen Credit Score.',
    available: true,
  },
  {
    id: 'msme',
    name: 'MSME & Industry',
    icon: 'factory',
    paraCount: 15,
    description: 'Revised MSME investment and turnover limits, customized credit cards for micro enterprises, and Fund of Funds.',
    available: true,
  },
  {
    id: 'infrastructure',
    name: 'Infrastructure',
    icon: 'engineering',
    paraCount: 11,
    description: '₹1.5 lakh crore interest-free capex loans to states, Asset Monetization Plan 2025–30, and UDAN regional expansion.',
    available: true,
  },
  {
    id: 'defence',
    name: 'Defence Capital',
    icon: 'shield',
    paraCount: 1,
    description: 'Fewer than 2 verifiable paragraphs in this speech.',
    available: false,
  },
];

export default function TopicSelection() {
  const [searchParams] = useSearchParams();
  const budgetYear = searchParams.get('year') || '2025–26';
  const speechType = searchParams.get('speech') || 'Full';
  const [topics, setTopics] = useState(DEFAULT_TOPICS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getTopics(budgetYear, speechType)
      .then((res) => {
        if (active && res.topics?.length) setTopics(res.topics);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [budgetYear, speechType]);

  const featuredTopic = topics.find((t) => t.featured) || topics[0];
  const secondTopic = topics[1];
  const restTopics = topics.slice(2);

  return (
    <div className="bg-warm-parchment text-charcoal font-body min-h-screen relative overflow-x-hidden">
      <Navbar />

      <main className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2.5">
              <span className="px-3 py-1 rounded-full bg-deep-forest-green text-on-forest font-label text-label-sm tabular-nums">
                {budgetYear} {speechType}
              </span>
              <span className="font-label text-label-sm text-copper-deep">Step 3 · Topic Selection</span>
            </div>
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-charcoal text-balance">
              Budget Topics
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant text-balance">
              Select a topic to read paragraph-cited summaries or launch a 5-MCQ topic practice quiz.
            </p>
          </div>
          <Link
            to="/study"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-pure-white text-charcoal border border-warm-stone hover:border-muted-copper font-label text-label-lg self-start md:self-auto transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              swap_horiz
            </span>
            Change Year
          </Link>
        </div>

        {/* Asymmetrical Bento Grid of Topics */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-stretch">
          {featuredTopic && (
            <article className="surface-3d-dark tilt-3d md:col-span-12 lg:col-span-7 rounded-xl bg-deep-forest-green text-on-forest border border-dark-outline-variant p-6 md:p-8 shadow-xl flex flex-col justify-between gap-5">
              <header className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <span className="inline-flex items-center justify-center w-11 h-11 rounded-md bg-dark-surface-container-high border border-muted-copper/60 text-dark-secondary">
                    <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                      {featuredTopic.icon}
                    </span>
                  </span>
                  <div>
                    <h2 className="font-headline text-headline-md text-pure-white">{featuredTopic.name}</h2>
                    <p className="font-label text-label-sm text-warm-stone tabular-nums">
                      {featuredTopic.paraCount} Paragraphs Cited · {featuredTopic.subtitle || 'Primary Priority'}
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-sage-tint text-on-sage-tint border border-soft-sage font-label text-label-sm">
                  5 Verified MCQs
                </span>
              </header>
              <p className="font-body text-body-lg text-warm-stone">{featuredTopic.description}</p>
              <footer className="flex flex-wrap items-center gap-3 pt-4 border-t border-dark-outline-variant">
                <Link
                  to={`/summary?topic=${encodeURIComponent(featuredTopic.name)}`}
                  className="btn-3d inline-flex items-center justify-center px-4 py-2.5 rounded-md bg-dark-surface-container-high text-warm-parchment border border-dark-outline-variant hover:border-muted-copper font-label text-label-lg"
                >
                  Study Summary
                </Link>
                <Link
                  to="/exam/setup"
                  className="btn-3d inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-muted-copper text-on-copper hover:bg-dark-secondary font-label text-label-lg"
                >
                  5-MCQ Quiz
                </Link>
                <Link
                  to={`/timeline?topic=${encodeURIComponent(featuredTopic.name)}`}
                  className="btn-3d inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-dark-surface-container text-warm-parchment border border-muted-copper/60 hover:border-muted-copper font-label text-label-lg transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md text-dark-secondary" aria-hidden="true">
                    timeline
                  </span>
                  Compare across years
                </Link>
              </footer>
            </article>
          )}

          {secondTopic && (
            <article className="surface-3d-light tilt-3d md:col-span-6 lg:col-span-5 rounded-xl bg-pure-white border border-warm-stone p-6 shadow-md flex flex-col justify-between gap-4 hover:border-muted-copper transition-colors duration-state-change">
              <header className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-warm-parchment border border-warm-stone text-deep-forest-green">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      {secondTopic.icon}
                    </span>
                  </span>
                  <div>
                    <h2 className="font-headline text-headline-md text-charcoal">{secondTopic.name}</h2>
                    <p className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                      {secondTopic.paraCount} Paragraphs Cited
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-sage-tint text-on-sage-tint border border-soft-sage font-label text-label-sm">
                  5 Verified MCQs
                </span>
              </header>
              <p className="font-body text-body-md text-light-on-surface-variant">{secondTopic.description}</p>
              <footer className="flex flex-col gap-2 pt-3 border-t border-warm-stone">
                <div className="flex items-center gap-2">
                  <Link
                    to={`/summary?topic=${encodeURIComponent(secondTopic.name)}`}
                    className="flex-1 text-center px-3.5 py-2 rounded-md bg-warm-parchment text-charcoal border border-warm-stone hover:border-muted-copper font-label text-label-lg"
                  >
                    Study Summary
                  </Link>
                  <Link
                    to="/exam/setup"
                    className="flex-1 text-center px-3.5 py-2 rounded-md bg-deep-forest-green text-on-forest font-label text-label-lg"
                  >
                    5-MCQ Quiz
                  </Link>
                </div>
                <Link
                  to={`/timeline?topic=${encodeURIComponent(secondTopic.name)}`}
                  className="inline-flex items-center justify-center gap-1.5 w-full px-3.5 py-2 rounded-md bg-pure-white text-copper-deep border border-warm-stone hover:border-muted-copper font-label text-label-sm transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    timeline
                  </span>
                  Compare across years
                </Link>
              </footer>
            </article>
          )}

          {restTopics.map((topic) =>
            topic.available ? (
              <article
                key={topic.id}
                className="surface-3d-light tilt-3d md:col-span-6 lg:col-span-4 rounded-xl bg-pure-white border border-warm-stone p-6 shadow-md flex flex-col justify-between gap-4 hover:border-muted-copper transition-colors duration-state-change"
              >
                <header className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-warm-parchment border border-warm-stone text-copper-deep shrink-0">
                      <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                        {topic.icon}
                      </span>
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-sage-tint text-on-sage-tint border border-soft-sage font-label text-label-sm shrink-0">
                      5 Verified MCQs
                    </span>
                  </div>
                  <div>
                    <h2 className="font-headline text-title-lg text-charcoal">{topic.name}</h2>
                    <p className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                      {topic.paraCount} Paragraphs Cited
                    </p>
                  </div>
                </header>
                <p className="font-body text-body-md text-light-on-surface-variant">{topic.description}</p>
                <footer className="flex flex-col gap-2 pt-3 border-t border-warm-stone">
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/summary?topic=${encodeURIComponent(topic.name)}`}
                      className="flex-1 text-center px-3 py-2 rounded-md bg-warm-parchment text-charcoal border border-warm-stone font-label text-label-lg"
                    >
                      Study
                    </Link>
                    <Link
                      to="/exam/setup"
                      className="flex-1 text-center px-3 py-2 rounded-md bg-deep-forest-green text-on-forest font-label text-label-lg"
                    >
                      5-MCQ Quiz
                    </Link>
                  </div>
                  <Link
                    to={`/timeline?topic=${encodeURIComponent(topic.name)}`}
                    className="inline-flex items-center justify-center gap-1.5 w-full px-3 py-2 rounded-md bg-pure-white text-copper-deep border border-warm-stone hover:border-muted-copper font-label text-label-sm transition-colors duration-state-change"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      timeline
                    </span>
                    Compare across years
                  </Link>
                </footer>
              </article>
            ) : (
              <article
                key={topic.id}
                aria-disabled="true"
                className="md:col-span-6 lg:col-span-4 rounded-xl bg-light-surface-container-low border border-warm-stone p-6 flex flex-col justify-between gap-4 opacity-75 cursor-not-allowed"
              >
                <header className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-surface-container border border-warm-stone text-light-on-surface-variant">
                      <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                        {topic.icon}
                      </span>
                    </span>
                    <div>
                      <h2 className="font-headline text-title-lg text-light-on-surface-variant">{topic.name}</h2>
                      <p className="font-label text-label-sm text-light-on-surface-variant">{topic.description}</p>
                    </div>
                  </div>
                </header>
                <span className="inline-flex self-start px-3 py-1 rounded-full bg-light-surface-container-high text-charcoal font-label text-label-sm">
                  Unavailable for this speech
                </span>
              </article>
            )
          )}
        </section>
      </main>
    </div>
  );
}
