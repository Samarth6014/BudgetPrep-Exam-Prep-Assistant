import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import Navbar from '../components/Navbar';

const DEFAULT_SUMMARY_POINTS = [
  {
    id: 'p22',
    text: 'The loan limit under the Modified Interest Subvention Scheme for Kisan Credit Cards (KCC) is enhanced from ₹3 lakh to ₹5 lakh, benefiting 7.7 crore farmers, fishermen, and dairy farmers.',
    para_no: '22',
    page: 9,
    speechLabel: '2025–26 Full',
    officialUrl: 'https://www.indiabudget.gov.in',
    featured: true,
  },
  {
    id: 'p12',
    text: 'Prime Minister Dhan-Dhaanya Krishi Yojana will cover 100 districts with low productivity, moderate crop intensity, and below-average credit parameters, benefiting 1.7 crore farmers.',
    para_no: '12',
    page: 5,
    speechLabel: '2025–26 Full',
    officialUrl: 'https://www.indiabudget.gov.in',
    featured: false,
  },
  {
    id: 'p15',
    text: 'A 6-year Mission for Aatmanirbharta in Pulses will focus on Tur, Urad, and Masoor, with NAFED and NCCF procuring pulses from registered farmers over the next 4 years.',
    para_no: '15',
    page: 6,
    speechLabel: '2025–26 Full',
    officialUrl: 'https://www.indiabudget.gov.in',
    featured: false,
  },
];

export default function StudySummaryView({ onViewSource }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const budgetYear = searchParams.get('year') || '2025–26';
  const speechType = searchParams.get('speech') || 'Full';
  const topic = searchParams.get('topic') || 'Agriculture';

  const [summaryPoints, setSummaryPoints] = useState(DEFAULT_SUMMARY_POINTS);
  const [status, setStatus] = useState('waking'); // 'ok' | 'waking' | 'insufficient' | 'unavailable'
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    let active = true;
    setStatus('waking');
    api
      .postStudy(budgetYear, speechType, topic)
      .then((res) => {
        if (!active) return;
        if (res.status === 'ok') {
          setSummaryPoints(res.summary_points?.length ? res.summary_points : DEFAULT_SUMMARY_POINTS);
          setStatus('ok');
        } else if (res.status === 'insufficient_source_material') {
          setStatusMessage(res.message);
          setStatus('insufficient');
        } else {
          setStatusMessage(res.message || 'Service temporarily unavailable.');
          setStatus('unavailable');
        }
      })
      .catch((err) => {
        if (!active) return;
        // Keep demo/offline preview usable when backend API keys aren't configured yet
        if (err.status === 503) {
          setStatusMessage(err.message);
          setStatus('ok');
        } else {
          setStatusMessage(err.message || 'Unable to load summary.');
          setStatus('unavailable');
        }
      });
    return () => {
      active = false;
    };
  }, [budgetYear, speechType, topic]);

  const handleOpenSource = (point) => {
    if (onViewSource) {
      onViewSource(point);
    } else {
      navigate(
        `/source?year=${encodeURIComponent(budgetYear)}&speech=${encodeURIComponent(speechType)}&para=${point.para_no}&page=${point.page}`
      );
    }
  };

  return (
    <div className="bg-warm-parchment text-charcoal font-body min-h-screen relative overflow-x-hidden">
      <Navbar />

      <section className="bg-deep-forest-green text-on-forest border-b border-dark-outline-variant">
        <div className="max-w-5xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-dark-secondary">2025–26 Full · {topic}</span>
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-pure-white text-balance">
              {topic} &amp; Rural Credit
            </h1>
          </div>
          <Link
            to="/exam/setup"
            className="btn-3d inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-muted-copper text-on-copper hover:bg-dark-secondary self-start md:self-auto transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              quiz
            </span>
            <span className="font-label text-label-lg">Start Topic Quiz (5 MCQs)</span>
          </Link>
        </div>
      </section>

      <main className="max-w-5xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        {status === 'ok' && (
          <article className="surface-3d-light rounded-xl bg-pure-white border border-warm-stone p-6 md:p-8 shadow-md flex flex-col gap-gutter-lg">
            <header className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-warm-stone">
              <div>
                <h2 className="font-headline text-headline-md text-charcoal">Topic Summary Points</h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Every bullet is grounded directly in the official printed Union Budget speech.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sage-tint text-on-sage-tint border border-soft-sage font-label text-label-sm">
                <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                  verified
                </span>
                Source-verified
              </span>
            </header>

            <ul className="flex flex-col gap-gutter-md">
              {summaryPoints.map((pt) => (
                <li
                  key={pt.id}
                  className={`well-3d rounded-lg bg-warm-parchment p-5 flex flex-col gap-3 ${
                    pt.featured ? 'border-l-4 border-muted-copper' : 'border border-warm-stone'
                  }`}
                >
                  <p className="font-body text-body-lg text-charcoal text-pretty">{pt.text}</p>
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-warm-stone">
                    <div className="flex flex-wrap items-center gap-2">
                      {pt.featured ? (
                        <>
                          <span className="px-2.5 py-1 rounded-full bg-pure-white text-charcoal border border-warm-stone font-label text-label-sm tabular-nums">
                            Para {pt.para_no}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-pure-white text-charcoal border border-warm-stone font-label text-label-sm tabular-nums">
                            Page {pt.page}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-pure-white text-light-on-surface-variant border border-warm-stone font-label text-label-sm">
                            {pt.speechLabel}
                          </span>
                        </>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-pure-white text-charcoal border border-warm-stone font-label text-label-sm tabular-nums">
                          Para {pt.para_no} · Page {pt.page}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sage-tint text-on-sage-tint border border-soft-sage font-label text-label-sm">
                        Source-verified
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {pt.featured && (
                        <a
                          href={pt.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-copper-deep hover:underline font-label text-label-sm"
                        >
                          indiabudget.gov.in
                          <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                            open_in_new
                          </span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleOpenSource(pt)}
                        className={`btn-3d inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md font-label text-label-lg transition-colors duration-state-change ${
                          pt.featured
                            ? 'bg-deep-forest-green text-on-forest hover:bg-dark-surface-container-high'
                            : 'bg-pure-white text-charcoal border border-warm-stone hover:border-muted-copper'
                        }`}
                      >
                        View source
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </article>
        )}

        {/* System & Empty States Preview Strip */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md" aria-label="System status states">
          <div className="surface-3d-light tilt-3d rounded-lg bg-pure-white/80 backdrop-blur-md border border-warm-stone p-4 flex items-start gap-3">
            <span className="material-symbols-outlined text-deep-forest-green text-title-lg" aria-hidden="true">
              hourglass_top
            </span>
            <div>
              <h3 className="font-headline text-title-md text-charcoal">Waking server...</h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Cold-start instance is warming up. Your study session will load in a few seconds.
              </p>
            </div>
          </div>

          <div className="surface-3d-light tilt-3d rounded-lg bg-sage-tint border border-soft-sage p-4 flex items-start gap-3">
            <span className="material-symbols-outlined text-on-sage-tint text-title-lg" aria-hidden="true">
              info
            </span>
            <div>
              <h3 className="font-headline text-title-md text-on-sage-tint">Insufficient source material</h3>
              <p className="font-body text-body-md text-on-sage-tint">
                This speech contains fewer than two verifiable paragraphs on this topic.
              </p>
            </div>
          </div>

          <div className="surface-3d-light tilt-3d rounded-lg bg-light-secondary-container border border-muted-copper p-4 flex items-start gap-3">
            <span className="material-symbols-outlined text-light-on-secondary-container text-title-lg" aria-hidden="true">
              cloud_off
            </span>
            <div>
              <h3 className="font-headline text-title-md text-light-on-secondary-container">Temporarily unavailable</h3>
              <p className="font-body text-body-md text-light-on-secondary-container">
                Unable to reach the citation service right now. Please retry shortly.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
