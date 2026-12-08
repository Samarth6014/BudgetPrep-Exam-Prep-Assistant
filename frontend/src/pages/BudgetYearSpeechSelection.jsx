import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Navbar from '../components/Navbar';

const DEFAULT_YEARS = [
  { year: '2026–27', hasInterim: false, pending: true },
  { year: '2025–26', hasInterim: false, pending: false },
  { year: '2024–25', hasInterim: true, pending: false },
  { year: '2023–24', hasInterim: false, pending: false },
  { year: '2022–23', hasInterim: false, pending: false },
  { year: '2021–22', hasInterim: false, pending: false },
  { year: '2020–21', hasInterim: false, pending: false },
  { year: '2019–20', hasInterim: true, pending: false },
  { year: '2018–19', hasInterim: false, pending: false },
  { year: '2017–18', hasInterim: false, pending: false },
  { year: '2016–17', hasInterim: false, pending: false },
];

export default function BudgetYearSpeechSelection({ onSelectionChange }) {
  const [years, setYears] = useState(DEFAULT_YEARS);
  const [selectedYear, setSelectedYear] = useState('2024–25');
  const [speechType, setSpeechType] = useState('Full');

  useEffect(() => {
    let active = true;
    api
      .getSpeeches()
      .then((res) => {
        if (active && res.years?.length) setYears(res.years);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const selectedMeta = years.find((y) => y.year === selectedYear) || { hasInterim: false };

  const handleSelectYear = (yearObj) => {
    if (yearObj.pending) return;
    const nextSpeech = yearObj.hasInterim ? speechType : 'Full';
    setSelectedYear(yearObj.year);
    setSpeechType(nextSpeech);
    onSelectionChange?.({ budget_year: yearObj.year, speech_type: nextSpeech });
  };

  const handleSelectSpeech = (type) => {
    setSpeechType(type);
    onSelectionChange?.({ budget_year: selectedYear, speech_type: type });
  };

  return (
    <div className="bg-warm-parchment text-charcoal font-body min-h-screen relative overflow-x-hidden">
      <Navbar />

      <section className="bg-deep-forest-green text-on-forest border-b border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-2">
          <p className="font-label text-label-sm text-dark-secondary">Fixed Selector Flow · Year → Speech Type → Topic</p>
          <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-pure-white text-balance">
            Select Budget Year &amp; Speech
          </h1>
          <p className="font-body text-body-lg text-warm-stone max-w-2xl">
            Choose an official Union Budget year from 2016–17 to 2025–26. Election years (2019–20 &amp; 2024–25) unlock Step 2 for Interim vs. Full speech selection.
          </p>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        {/* Step 1: Budget Year Grid */}
        <section className="flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-headline-md text-charcoal">Step 1 · Budget Year</h2>
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-deep-forest-green text-on-forest font-label text-label-sm tabular-nums">
              Selected: {selectedYear}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-gutter-md">
            {years.map((y) => {
              if (y.pending) {
                return (
                  <div
                    key={y.year}
                    aria-disabled="true"
                    className="rounded-lg bg-light-surface-container-low border border-warm-stone p-4 cursor-not-allowed flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-headline text-title-lg text-light-on-surface-variant tabular-nums">{y.year}</span>
                      <span className="material-symbols-outlined text-title-lg text-light-on-surface-variant" aria-hidden="true">
                        schedule
                      </span>
                    </div>
                    <span className="inline-flex self-start px-2.5 py-0.5 rounded-full bg-light-surface-container-high text-charcoal font-label text-label-sm">
                      Pending
                    </span>
                  </div>
                );
              }

              const active = selectedYear === y.year;
              return (
                <button
                  key={y.year}
                  type="button"
                  onClick={() => handleSelectYear(y)}
                  className={`tilt-3d text-left rounded-lg p-4 flex flex-col justify-between gap-2 transition-colors duration-state-change ${
                    active
                      ? 'surface-3d-dark bg-deep-forest-green text-on-forest border-2 border-muted-copper shadow-md'
                      : 'surface-3d-light bg-pure-white border border-warm-stone hover:border-muted-copper'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-headline text-title-lg tabular-nums ${
                        active ? 'text-pure-white' : 'text-charcoal'
                      }`}
                    >
                      {y.year}
                    </span>
                    <span
                      className={`material-symbols-outlined text-title-lg ${
                        active
                          ? 'text-dark-secondary'
                          : y.hasInterim
                            ? 'text-copper-deep'
                            : 'text-deep-forest-green'
                      }`}
                      aria-hidden="true"
                    >
                      {y.hasInterim ? 'splitscreen' : 'verified'}
                    </span>
                  </div>
                  <span
                    className={`font-label text-label-sm ${
                      active
                        ? 'text-dark-secondary'
                        : y.hasInterim
                          ? 'text-copper-deep'
                          : 'text-light-on-surface-variant'
                    }`}
                  >
                    {y.hasInterim ? 'Interim & Full' : 'Full Speech'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 2: Interim vs Full (shown ONLY for 2019-20 and 2024-25) */}
        {selectedMeta.hasInterim && (
          <section className="flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-headline text-headline-md text-charcoal">Step 2 · Speech Type ({selectedYear})</h2>
              <span className="font-label text-label-sm text-copper-deep">
                Shown only for election years 2019–20 &amp; 2024–25
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
              <button
                type="button"
                onClick={() => handleSelectSpeech('Interim')}
                className={`tilt-3d text-left rounded-xl p-6 flex flex-col gap-3 transition-colors duration-state-change ${
                  speechType === 'Interim'
                    ? 'surface-3d-dark bg-deep-forest-green text-on-forest border-2 border-muted-copper shadow-lg'
                    : 'surface-3d-light bg-pure-white border border-warm-stone hover:border-muted-copper shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className={`font-headline text-headline-md ${speechType === 'Interim' ? 'text-pure-white' : 'text-charcoal'}`}>
                    Interim Budget (Feb)
                  </h3>
                  <span className="px-3 py-1 rounded-full bg-light-surface-container-low text-charcoal border border-warm-stone font-label text-label-sm">
                    5 Topics
                  </span>
                </div>
                <p className={`font-body text-body-md ${speechType === 'Interim' ? 'text-warm-stone' : 'text-light-on-surface-variant'}`}>
                  Vote-on-account speech presented prior to the General Elections, covering continuity allocations and fiscal glide path.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleSelectSpeech('Full')}
                className={`tilt-3d text-left rounded-xl p-6 flex flex-col gap-3 transition-colors duration-state-change ${
                  speechType === 'Full'
                    ? 'surface-3d-dark bg-deep-forest-green text-on-forest border-2 border-muted-copper shadow-lg'
                    : 'surface-3d-light bg-pure-white border border-warm-stone hover:border-muted-copper shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className={`font-headline text-headline-md ${speechType === 'Full' ? 'text-pure-white' : 'text-charcoal'}`}>
                    Full Budget (Jul)
                  </h3>
                  <span className="px-3 py-1 rounded-full bg-sage-tint text-on-sage-tint border border-soft-sage font-label text-label-sm">
                    7 Topics
                  </span>
                </div>
                <p className={`font-body text-body-md ${speechType === 'Full' ? 'text-warm-stone' : 'text-light-on-surface-variant'}`}>
                  Complete Union Budget speech detailing nine priorities, tax regime revisions, and capital expenditure outlays.
                </p>
              </button>
            </div>
          </section>
        )}

        {/* Action Bar */}
        <div className="surface-3d-light rounded-xl bg-pure-white/85 backdrop-blur-md border border-warm-stone p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <p className="font-body text-body-lg text-charcoal">
            Ready: <strong className="text-deep-forest-green">{selectedYear} {speechType}</strong>
          </p>
          <Link
            to={`/topics?year=${encodeURIComponent(selectedYear)}&speech=${encodeURIComponent(speechType)}`}
            className="btn-3d inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-deep-forest-green text-on-forest border border-deep-forest-green hover:bg-dark-surface-container-high transition-colors duration-state-change"
          >
            <span className="font-label text-label-lg">Continue to Topics</span>
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_forward
            </span>
          </Link>
        </div>
      </main>
    </div>
  );
}
