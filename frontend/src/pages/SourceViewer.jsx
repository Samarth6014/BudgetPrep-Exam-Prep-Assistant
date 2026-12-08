import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';

const DEFAULT_SOURCE = {
  speechBadge: '2025–26 · Full · Part A · Enhanced Credit through KCC',
  paraNo: '22',
  page: '9',
  verbatimText:
    'Kisan Credit Cards (KCC) facilitate short term loans for 7.7 crore farmers, fishermen, and dairy farmers. The loan limit under the Modified Interest Subvention Scheme will be enhanced from ₹3 lakh to 5 lakh for loans taken through the KCC.',
  officialUrl: 'https://www.indiabudget.gov.in',
};

export default function SourceViewer({ onClose }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const year = searchParams.get('year') || '2025-26';
  const speech = searchParams.get('speech') || 'Full';
  const paraNo = searchParams.get('para') || DEFAULT_SOURCE.paraNo;
  const pageParam = searchParams.get('page') || DEFAULT_SOURCE.page;

  const [source, setSource] = useState(DEFAULT_SOURCE);

  useEffect(() => {
    let active = true;
    api
      .getSource(year, speech, paraNo)
      .then((res) => {
        if (active && res.verbatimText) setSource(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [year, speech, paraNo]);

  const page = source.page || pageParam;

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      navigate(-1);
    }
  };

  return (
    <div className="bg-deep-forest-green/90 text-charcoal font-body min-h-screen relative flex items-center justify-center p-gutter-md md:p-gutter-lg">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-16 left-1/4 w-96 h-96 rounded-full bg-dark-surface-container-highest/50 blur-3xl" />
        <div className="absolute bottom-16 right-1/4 w-80 h-80 rounded-full bg-muted-copper/15 blur-3xl" />
      </div>

      <main className="relative z-10 w-full max-w-3xl">
        <article
          role="dialog"
          aria-labelledby="source-viewer-title"
          aria-describedby="source-viewer-quote"
          className="surface-3d-light rounded-xl bg-pure-white/95 backdrop-blur-xl text-charcoal border border-warm-stone p-6 md:p-8 shadow-2xl flex flex-col gap-gutter-lg"
        >
          <header className="flex items-start justify-between gap-4 pb-4 border-b border-warm-stone">
            <div className="flex flex-col gap-2">
              <span className="inline-flex self-start items-center gap-1.5 px-3 py-1 rounded-full bg-deep-forest-green text-on-forest font-label text-label-sm">
                {source.speechBadge}
              </span>
              <h1 id="source-viewer-title" className="font-headline text-headline-md md:text-headline-lg text-charcoal">
                Official Budget Speech Source
              </h1>
            </div>
            <button
              type="button"
              onClick={handleClose}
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
              <span className="material-symbols-outlined text-label-sm text-copper-deep" aria-hidden="true">
                format_list_numbered
              </span>
              Para {paraNo}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warm-parchment text-charcoal border border-warm-stone font-label text-label-sm tabular-nums">
              <span className="material-symbols-outlined text-label-sm text-copper-deep" aria-hidden="true">
                description
              </span>
              Page {page}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sage-tint text-on-sage-tint border border-soft-sage font-label text-label-sm">
              <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                verified
              </span>
              Verbatim Official Text
            </span>
          </div>

          <div id="source-viewer-quote" className="well-3d rounded-lg bg-warm-parchment border-l-4 border-muted-copper p-5 md:p-6 flex flex-col gap-3">
            <span className="font-label text-label-sm text-copper-deep uppercase tracking-wider">
              Printed Speech Excerpt
            </span>
            <blockquote className="font-body text-body-lg text-charcoal text-pretty leading-relaxed">
              &ldquo;{source.verbatimText}&rdquo;
            </blockquote>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-warm-stone">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Source: Ministry of Finance · indiabudget.gov.in
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="btn-3d px-4 py-2.5 rounded-md bg-warm-parchment text-charcoal border border-warm-stone hover:border-muted-copper font-label text-label-lg transition-colors duration-state-change"
              >
                Back to Summary
              </button>
              <a
                href={`${source.officialUrl}#page=${page}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-3d inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-deep-forest-green text-on-forest hover:bg-dark-surface-container-high transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  open_in_new
                </span>
                <span className="font-label text-label-lg">Open Official PDF (Page {page})</span>
              </a>
            </div>
          </footer>
        </article>
      </main>
    </div>
  );
}
