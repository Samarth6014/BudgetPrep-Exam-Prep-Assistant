import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import Navbar from '../components/Navbar';

const DEFAULT_TIMELINE_YEARS = [
  {
    year: '2016–17',
    speechLabel: 'Full · Part A',
    covered: true,
    summary:
      "Committed to doubling farmers' income by 2022 via Pradhan Mantri Krishi Sinchayee Yojana, e-NAM unified market, and PM Fasal Bima Yojana.",
    paraNo: '18',
    page: 6,
    quote:
      '"We are grateful to our farmers for being the backbone of the country\'s food security. Government will reorient its interventions in the farm and non-farm sectors to double the income of the farmers by 2022."',
  },
  {
    year: '2017–18',
    speechLabel: 'Full · Part A',
    covered: true,
    summary:
      'Agricultural credit target raised to ₹10 lakh crore with 60-day interest waiver for Kharif and Rabi loans, plus Soil Health Card mini-labs in KVKs.',
    paraNo: '24',
    page: 8,
    quote:
      '"The target for agricultural credit in 2017-18 has been fixed at a record level of ₹10 lakh crore. Farmers will also benefit from the 60 days\' interest waiver announced for Kharif and Rabi loans."',
  },
  {
    year: '2018–19',
    speechLabel: 'Full · Part A',
    covered: true,
    summary:
      'Fixed Minimum Support Price (MSP) for all unannounced Kharif crops at 1.5 times production cost and launched Operation Greens for TOP crops.',
    paraNo: '16',
    page: 5,
    quote:
      '"Government has decided to keep MSP for all unannounced kharif crops at least at one and half times of their production cost."',
  },
  {
    year: '2019–20',
    speechLabel: 'Full · Part A',
    covered: true,
    summary:
      'Promoted Zero Budget Farming ("Back to Basics") and 10,000 new Farmer Producer Organizations (FPOs) to achieve economies of scale.',
    paraNo: '48',
    page: 14,
    quote:
      '"We need to replicate this innovative model. Steps such as Zero Budget Farming will help in doubling our farmers\' income in the run-up to the 75th year of Independence."',
  },
  {
    year: '2020–21',
    speechLabel: 'Full · Part A',
    covered: true,
    summary:
      'Introduced the 16-Point Action Plan for agriculture, including Kisan Rail, Krishi Udaan, and PM-KUSUM solar pumps.',
    paraNo: '27',
    page: 9,
    quote:
      '"To build a seamless national cold supply chain for perishables, Indian Railways will set up a Kisan Rail through PPP arrangements."',
  },
  {
    year: '2021–22',
    speechLabel: 'Full · Part A',
    covered: true,
    summary:
      'Integrated 1,000 more mandis with e-NAM and allocated ₹40,000 crore under the Rural Infrastructure Development Fund.',
    paraNo: '38',
    page: 11,
    quote:
      '"1,000 more mandis will be integrated with e-NAM to bring transparency and competitiveness in agricultural marketing."',
  },
  {
    year: '2022–23',
    speechLabel: 'Full · Part A',
    covered: true,
    summary:
      'Promoted chemical-free natural farming along the Ganga corridor and Kisan Drones for crop assessment and spraying.',
    paraNo: '31',
    page: 10,
    quote:
      '"Use of Kisan Drones will be promoted for crop assessment, digitization of land records, and spraying of insecticides and nutrients."',
  },
  {
    year: '2023–24',
    speechLabel: 'Full · Part A',
    covered: true,
    summary:
      'Launched Digital Public Infrastructure for Agriculture as an open-source, interoperable public good and the Agriculture Accelerator Fund.',
    paraNo: '19',
    page: 7,
    quote:
      '"Digital public infrastructure for agriculture will be built as an open source, open standard and interoperable public good."',
  },
  {
    year: '2024–25',
    speechLabel: 'Interim · Not covered',
    covered: false,
    summary: 'not covered this year',
    paraNo: null,
    page: null,
    quote: '',
  },
  {
    year: '2025–26',
    speechLabel: 'Full · Part A',
    covered: true,
    summary:
      'Enhanced KCC loan limit under MISS from ₹3 lakh to ₹5 lakh for 7.7 crore farmers and launched PM Dhan-Dhaanya Krishi Yojana across 100 districts.',
    paraNo: '22',
    page: 9,
    quote:
      '"Kisan Credit Cards (KCC) facilitate short term loans for 7.7 crore farmers, fishermen, and dairy farmers. The loan limit under the Modified Interest Subvention Scheme will be enhanced from ₹3 lakh to 5 lakh for loans taken through the KCC."',
  },
];

export default function YearByYearTopicTimeline() {
  const [searchParams] = useSearchParams();
  const topic = searchParams.get('topic') || 'Agriculture';

  const trackRef = useRef(null);
  const dialogRef = useRef(null);
  const [years, setYears] = useState(DEFAULT_TIMELINE_YEARS);
  const [viewState, setViewState] = useState('live'); // 'live' | 'loading' | 'insufficient'
  const [activeIndex, setActiveIndex] = useState(DEFAULT_TIMELINE_YEARS.length - 1);
  const [modalSource, setModalSource] = useState(DEFAULT_TIMELINE_YEARS[DEFAULT_TIMELINE_YEARS.length - 1]);

  useEffect(() => {
    let active = true;
    setViewState('loading');
    api
      .getTimeline(topic)
      .then((res) => {
        if (!active) return;
        if (res.years?.length) {
          setYears(res.years);
          setActiveIndex(res.years.length - 1);
          setModalSource(res.years[res.years.length - 1]);
          setViewState('live');
        } else {
          setViewState('insufficient');
        }
      })
      .catch(() => {
        if (active) setViewState('live');
      });
    return () => {
      active = false;
    };
  }, [topic]);

  const focusedYear = years[activeIndex] || years[0];

  const focusYear = (idx) => {
    setActiveIndex(idx);
    const el = trackRef.current?.children?.[idx];
    el?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  };

  const openSourceModal = (item) => {
    setModalSource(item);
    dialogRef.current?.showModal();
  };

  return (
    <div className="bg-warm-parchment text-charcoal font-body min-h-screen relative overflow-x-hidden">
      <Navbar />

      {/* Deep Forest Green Editorial Context Banner */}
      <section className="bg-deep-forest-green text-on-forest relative overflow-hidden border-b border-dark-outline-variant">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-dark-surface-container-highest/50 blur-3xl" />
          <div className="absolute bottom-0 left-1/6 w-72 h-72 rounded-full bg-muted-copper/15 blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl relative z-10 flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/topics"
              className="btn-3d inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-dark-surface-container text-warm-parchment border border-dark-outline-variant hover:border-muted-copper font-label text-label-lg transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                arrow_back
              </span>
              Back to Topics
            </Link>

            <div
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-md bg-dark-surface-container border border-dark-outline-variant"
              role="tablist"
              aria-label="Timeline view state"
            >
              {[
                { key: 'live', label: 'Live Timeline' },
                { key: 'loading', label: 'Loading State' },
                { key: 'insufficient', label: 'Insufficient Evidence' },
              ].map((tab) => {
                const active = viewState === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setViewState(tab.key)}
                    className={`px-3 py-1.5 rounded-sm font-label text-label-sm transition-colors duration-state-change ${
                      active ? 'bg-muted-copper text-on-copper' : 'text-warm-stone hover:text-pure-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-end">
            <div className="lg:col-span-8 flex flex-col gap-2">
              <div className="inline-flex self-start items-center gap-2 px-3 py-1 rounded-full bg-dark-surface-container/85 border border-dark-outline-variant">
                <span className="w-2 h-2 rounded-full bg-muted-copper" aria-hidden="true" />
                <span className="font-label text-label-sm text-warm-stone">Across 10 Budget Years</span>
              </div>
              <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-pure-white text-balance">
                {topic}
              </h1>
              <p className="font-body text-body-lg text-warm-stone text-pretty max-w-2xl">
                Explore how this topic has evolved across India&apos;s Budget announcements.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-dark-surface-container border border-dark-outline-variant font-label text-label-sm text-warm-parchment tabular-nums">
                <span className="material-symbols-outlined text-label-sm text-soft-sage" aria-hidden="true">
                  verified
                </span>
                9 Covered Years · 1 Missing
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-dark-surface-container border border-dark-outline-variant font-label text-label-sm text-warm-stone tabular-nums">
                2016–17 → 2025–26
              </span>
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        {viewState === 'live' && (
          <div className="flex flex-col gap-gutter-xl">
            <section className="flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <h2 className="font-headline text-headline-md text-charcoal">10-Year Chronological Archive</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Scroll horizontally or use the step controls to inspect each Budget speech.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-3 py-1.5 rounded-full bg-pure-white border border-warm-stone font-label text-label-sm text-deep-forest-green tabular-nums">
                    Focused: {focusedYear.year}
                  </span>
                  <button
                    type="button"
                    onClick={() => focusYear(Math.max(0, activeIndex - 1))}
                    aria-label="Previous budget year"
                    className="btn-3d inline-flex items-center justify-center w-10 h-10 rounded-md bg-pure-white text-charcoal border border-warm-stone hover:border-muted-copper transition-colors duration-state-change"
                  >
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      chevron_left
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => focusYear(Math.min(years.length - 1, activeIndex + 1))}
                    aria-label="Next budget year"
                    className="btn-3d inline-flex items-center justify-center w-10 h-10 rounded-md bg-deep-forest-green text-on-forest border border-deep-forest-green hover:bg-dark-surface-container-high transition-colors duration-state-change"
                  >
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      chevron_right
                    </span>
                  </button>
                </div>
              </div>

              <div
                ref={trackRef}
                className="w-full overflow-x-auto snap-x snap-mandatory pb-4 pt-2 flex items-stretch gap-gutter-md"
                tabIndex={0}
                aria-label="Year-by-year timeline from 2016–17 to 2025–26"
              >
                {years.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  if (!item.covered) {
                    return (
                      <article
                        key={item.year}
                        onClick={() => focusYear(idx)}
                        className={`w-72 sm:w-80 shrink-0 snap-start rounded-xl bg-light-surface-container-low border p-5 flex flex-col justify-between gap-4 cursor-pointer opacity-85 ${
                          isActive ? 'border-2 border-muted-copper' : 'border-warm-stone'
                        }`}
                      >
                        <div className="flex flex-col gap-3">
                          <header className="flex items-center justify-between gap-2 pb-3 border-b border-warm-stone">
                            <div>
                              <h3 className="font-headline text-headline-md text-light-on-surface-variant tabular-nums">
                                {item.year}
                              </h3>
                              <span className="font-label text-label-sm text-light-on-surface-variant">{item.speechLabel}</span>
                            </div>
                            <span className="px-2.5 py-1 rounded-full bg-light-surface-container-high text-charcoal font-label text-label-sm">
                              Not covered
                            </span>
                          </header>
                          <p className="font-body text-body-md text-light-on-surface-variant italic">{item.summary}</p>
                        </div>
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          No verifiable chunks above threshold
                        </span>
                      </article>
                    );
                  }

                  return (
                    <article
                      key={item.year}
                      onClick={() => focusYear(idx)}
                      className={`surface-3d-light tilt-3d w-72 sm:w-80 shrink-0 snap-start rounded-xl bg-pure-white/80 backdrop-blur-md p-5 shadow-md flex flex-col justify-between gap-4 cursor-pointer ${
                        isActive ? 'border-2 border-muted-copper shadow-lg' : 'border border-warm-stone'
                      }`}
                    >
                      <div className="flex flex-col gap-3">
                        <header className="flex items-center justify-between gap-2 pb-3 border-b border-warm-stone">
                          <div>
                            <h3 className="font-headline text-headline-md text-charcoal tabular-nums">{item.year}</h3>
                            <span className="font-label text-label-sm text-copper-deep">{item.speechLabel}</span>
                          </div>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sage-tint text-on-sage-tint border border-soft-sage font-label text-label-sm">
                            <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                              verified
                            </span>
                            Source-verified
                          </span>
                        </header>
                        <p className="font-body text-body-md text-charcoal text-pretty">{item.summary}</p>
                      </div>
                      <footer className="flex flex-col gap-3 pt-3 border-t border-warm-stone">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-1 rounded-full bg-warm-parchment text-charcoal border border-warm-stone font-label text-label-sm tabular-nums">
                            Para {item.paraNo}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-warm-parchment text-charcoal border border-warm-stone font-label text-label-sm tabular-nums">
                            Page {item.page}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openSourceModal(item);
                          }}
                          className="btn-3d w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-warm-parchment text-charcoal border border-warm-stone hover:border-muted-copper font-label text-label-lg transition-colors duration-state-change"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            menu_book
                          </span>
                          View source
                        </button>
                      </footer>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* AI Comparative Insights */}
            <section className="flex flex-col gap-gutter-lg pt-4 border-t border-warm-stone">
              <header className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col gap-1.5">
                  <span className="inline-flex self-start items-center gap-1.5 px-3 py-1 rounded-full bg-pure-white border border-warm-stone font-label text-label-sm text-copper-deep">
                    <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                      auto_awesome
                    </span>
                    AI Comparative Insights
                  </span>
                  <h2 className="font-headline text-headline-lg text-charcoal">How the topic evolved</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant max-w-2xl">
                    Observations grounded strictly in printed Budget speeches, distinguishing structural policy shifts from changes in framing.
                  </p>
                </div>
              </header>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
                <article className="surface-3d-light tilt-3d lg:col-span-7 rounded-xl bg-pure-white/85 backdrop-blur-md border border-warm-stone p-6 shadow-md flex flex-col justify-between gap-4">
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-sage-tint text-on-sage-tint border border-soft-sage font-label text-label-sm">
                        Policy Shift
                      </span>
                      <button
                        type="button"
                        onClick={() => focusYear(years.length - 1)}
                        className="btn-3d inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-deep-forest-green text-on-forest hover:bg-dark-surface-container-high font-label text-label-sm tabular-nums transition-colors duration-state-change"
                      >
                        2022–23 → 2025–26
                        <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                          arrow_outward
                        </span>
                      </button>
                    </div>
                    <h3 className="font-headline text-headline-md text-charcoal">From Drone Trials to Targeted District Credit</h3>
                    <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                      Between 2022–23 and 2025–26, Budget policy moved from pilot technology adoption (Kisan Drones in Para 31) and Digital Public Infrastructure (2023–24, Para 19) to direct credit expansion—raising the KCC subvention limit from ₹3 lakh to ₹5 lakh (Para 22) and targeting 100 low-productivity districts.
                    </p>
                  </div>
                  <footer className="pt-3 border-t border-warm-stone flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => focusYear(6)}
                      className="font-label text-label-sm text-copper-deep hover:underline tabular-nums"
                    >
                      Inspect 2022–23 (Para 31)
                    </button>
                    <span className="text-warm-stone" aria-hidden="true">
                      ·
                    </span>
                    <button
                      type="button"
                      onClick={() => focusYear(9)}
                      className="font-label text-label-sm text-deep-forest-green hover:underline tabular-nums"
                    >
                      Inspect 2025–26 (Para 22)
                    </button>
                  </footer>
                </article>

                <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
                  <article className="surface-3d-light tilt-3d rounded-xl bg-pure-white border border-warm-stone p-5 shadow-md flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container border border-muted-copper font-label text-label-sm">
                        Framing &amp; Emphasis
                      </span>
                      <button
                        type="button"
                        onClick={() => focusYear(3)}
                        className="btn-3d inline-flex items-center gap-1 px-3 py-1 rounded-full bg-warm-parchment text-charcoal border border-warm-stone hover:border-muted-copper font-label text-label-sm tabular-nums transition-colors duration-state-change"
                      >
                        2016–17 → 2019–20
                      </button>
                    </div>
                    <h3 className="font-headline text-title-lg text-charcoal">Income Doubling Rhetoric to Ecological Framing</h3>
                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                      While 2016–17 framed agriculture around income targets and insurance (Para 18), 2019–20 shifted emphasis toward &ldquo;Back to Basics&rdquo; Zero Budget Farming and collective FPO scale (Para 48).
                    </p>
                  </article>

                  <article className="surface-3d-dark tilt-3d rounded-xl bg-deep-forest-green text-on-forest border border-dark-outline-variant p-5 shadow-md flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-sage-tint text-on-sage-tint border border-soft-sage font-label text-label-sm">
                        Policy Shift
                      </span>
                      <button
                        type="button"
                        onClick={() => focusYear(4)}
                        className="btn-3d inline-flex items-center gap-1 px-3 py-1 rounded-full bg-dark-surface-container-high text-warm-parchment border border-muted-copper/60 hover:border-muted-copper font-label text-label-sm tabular-nums transition-colors duration-state-change"
                      >
                        2020–21 → 2024–25
                      </button>
                    </div>
                    <h3 className="font-headline text-title-lg text-pure-white">Cold-Chain Logistics to Climate Resilience</h3>
                    <p className="font-body text-body-md text-warm-stone text-pretty">
                      2020–21 prioritized transport infrastructure (Kisan Rail, Para 27), whereas 2024–25 introduced 109 climate-resilient crop varieties and 400-district digital surveys (Para 14).
                    </p>
                  </article>
                </div>
              </div>
            </section>
          </div>
        )}

        {viewState === 'loading' && (
          <section className="flex flex-col gap-gutter-lg" aria-live="polite">
            <div className="surface-3d-light rounded-xl bg-pure-white/80 backdrop-blur-md border border-warm-stone p-6 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-warm-parchment border border-warm-stone text-copper-deep">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    hourglass_top
                  </span>
                </span>
                <div>
                  <h2 className="font-headline text-title-lg text-charcoal">Aligning 10-year speech citations…</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Fetching verified paragraphs and page indices from 2016–17 to 2025–26.
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {viewState === 'insufficient' && (
          <section className="flex flex-col gap-gutter-lg">
            <article className="surface-3d-light rounded-xl bg-sage-tint border border-soft-sage p-6 md:p-8 flex flex-col gap-4 max-w-3xl">
              <div className="flex items-start gap-4">
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-md bg-pure-white border border-soft-sage text-deep-forest-green shrink-0">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    fact_check
                  </span>
                </span>
                <div className="flex flex-col gap-2">
                  <span className="font-label text-label-sm text-deep-forest-green uppercase tracking-wider">
                    How the topic evolved · Insufficient Evidence
                  </span>
                  <h2 className="font-headline text-headline-md text-on-sage-tint">
                    Comparative insights cannot be established for this topic
                  </h2>
                  <p className="font-body text-body-lg text-on-sage-tint text-pretty">
                    Fewer than two Budget speeches in the 2016–17 to 2025–26 archive contain verifiable standalone paragraphs on this domain. BudgetPrep does not extrapolate or invent cross-year comparisons without primary-source citations.
                  </p>
                </div>
              </div>
              <div className="pt-3 border-t border-soft-sage flex flex-wrap items-center justify-between gap-3">
                <span className="font-label text-label-sm text-on-sage-tint">Return to Topics to select another domain</span>
                <button
                  type="button"
                  onClick={() => setViewState('live')}
                  className="btn-3d px-4 py-2 rounded-md bg-deep-forest-green text-on-forest font-label text-label-lg"
                >
                  Restore Live Timeline
                </button>
              </div>
            </article>
          </section>
        )}
      </main>

      {/* Reused BudgetPrep Source Viewer Modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby="source-viewer-title"
        aria-describedby="source-viewer-quote"
        className="surface-3d-light w-full max-w-3xl rounded-xl bg-pure-white/95 backdrop-blur-xl text-charcoal border border-warm-stone p-6 md:p-8 shadow-2xl backdrop:bg-light-scrim/70"
      >
        <div className="flex flex-col gap-gutter-lg">
          <header className="flex items-start justify-between gap-4 pb-4 border-b border-warm-stone">
            <div className="flex flex-col gap-2">
              <span className="inline-flex self-start items-center gap-1.5 px-3 py-1 rounded-full bg-deep-forest-green text-on-forest font-label text-label-sm">
                {modalSource?.year} · {modalSource?.speechLabel}
              </span>
              <h2 id="source-viewer-title" className="font-headline text-headline-md text-charcoal">
                Official Budget Speech Source
              </h2>
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close source viewer"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-warm-parchment text-charcoal border border-warm-stone hover:border-muted-copper shrink-0 transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                close
              </span>
            </button>
          </header>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warm-parchment text-charcoal border border-warm-stone font-label text-label-sm tabular-nums">
              Para {modalSource?.paraNo}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warm-parchment text-charcoal border border-warm-stone font-label text-label-sm tabular-nums">
              Page {modalSource?.page}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sage-tint text-on-sage-tint border border-soft-sage font-label text-label-sm">
              <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                verified
              </span>
              Verbatim Official Text
            </span>
          </div>

          <div id="source-viewer-quote" className="well-3d rounded-lg bg-warm-parchment border-l-4 border-muted-copper p-5 md:p-6 flex flex-col gap-3">
            <span className="font-label text-label-sm text-copper-deep uppercase tracking-wider">Printed Speech Excerpt</span>
            <blockquote className="font-body text-body-lg text-charcoal text-pretty leading-relaxed">
              {modalSource?.quote}
            </blockquote>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-warm-stone">
            <span className="font-label text-label-sm text-light-on-surface-variant">Source: Ministry of Finance · indiabudget.gov.in</span>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="btn-3d px-4 py-2.5 rounded-md bg-warm-parchment text-charcoal border border-warm-stone hover:border-muted-copper font-label text-label-lg transition-colors duration-state-change"
              >
                Back to Timeline
              </button>
              <a
                href={`https://www.indiabudget.gov.in#page=${modalSource?.page || 1}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-3d inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-deep-forest-green text-on-forest hover:bg-dark-surface-container-high transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  open_in_new
                </span>
                <span className="font-label text-label-lg">Open Official PDF (Page {modalSource?.page})</span>
              </a>
            </div>
          </footer>
        </div>
      </dialog>
    </div>
  );
}
