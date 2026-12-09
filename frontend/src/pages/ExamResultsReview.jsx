import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import Navbar from '../components/Navbar';

export default function ExamResultsReview() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [result, setResult] = useState(state?.results || null);
  const wasTerminated = Boolean(state?.terminated || result?.status === 'Ended: left exam window');

  useEffect(() => {
    if (!state?.results && state?.attempt_id) {
      api
        .getExamResults(state.attempt_id)
        .then((res) => setResult(res))
        .catch(() => {});
    }
  }, [state]);

  if (!result) {
    return (
      <div className="bg-warm-parchment text-charcoal font-body min-h-screen">
        <Navbar />
        <main className="max-w-xl mx-auto p-gutter-lg flex flex-col gap-4">
          <h1 className="font-headline text-headline-md text-charcoal">No results to show</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Results appear here after you submit an exam. If the server could not be reached when you submitted, please
            start a new exam.
          </p>
          <Link to="/exam/setup" className="btn-3d self-start px-4 py-2 rounded-md bg-deep-forest-green text-on-forest font-label text-label-lg">
            Go to exam setup
          </Link>
        </main>
      </div>
    );
  }

  const statusText = wasTerminated ? 'Ended: left exam window' : result.status;
  const integrityNote = wasTerminated ? 'Auto-submitted on tab switch / blur' : result.integrityNote;

  return (
    <div className="bg-warm-parchment text-charcoal font-body min-h-screen relative overflow-x-hidden">
      <Navbar />

      <section className="bg-deep-forest-green text-on-forest border-b border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span
                className={`px-3 py-1 rounded-full border font-label text-label-sm ${
                  wasTerminated
                    ? 'bg-light-secondary-container text-light-on-secondary-container border-muted-copper'
                    : 'bg-sage-tint text-on-sage-tint border-soft-sage'
                }`}
              >
                {statusText}
              </span>
              <span className="font-label text-label-sm text-warm-stone">{result.subtitle}</span>
            </div>
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-pure-white">
              Exam Results &amp; Review
            </h1>
          </div>
          <Link
            to="/exam/setup"
            className="btn-3d inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-muted-copper text-on-copper hover:bg-dark-secondary self-start md:self-auto font-label text-label-lg transition-colors duration-state-change"
          >
            Take Another Exam
          </Link>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        {/* Asymmetrical Bento Summary Row */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-gutter-md items-stretch">
          <article className="surface-3d-dark tilt-3d lg:col-span-4 rounded-xl bg-deep-forest-green text-on-forest border border-dark-outline-variant p-6 shadow-lg flex flex-col justify-between gap-2">
            <span className="font-label text-label-sm text-warm-stone">Total Score</span>
            <div className="flex items-center gap-2">
              <span className="font-headline text-headline-lg text-pure-white tabular-nums">{result.totalScore}</span>
              <span className="font-label text-label-sm text-warm-stone tabular-nums">/ {result.maxScore} max</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-dark-outline-variant">
              <span className="font-label text-label-sm text-soft-sage tabular-nums">Base Marks: {result.baseMarks}</span>
              <span className="text-warm-stone">·</span>
              <span className="font-label text-label-sm text-dark-secondary tabular-nums">Time Bonus: {result.timeBonus}</span>
            </div>
          </article>

          <article className="surface-3d-light tilt-3d lg:col-span-3 rounded-xl bg-pure-white border border-warm-stone p-6 shadow-md flex flex-col justify-between gap-2">
            <span className="font-label text-label-sm text-light-on-surface-variant">Accuracy</span>
            <span className="font-headline text-headline-lg text-deep-forest-green tabular-nums">{result.accuracy}</span>
            <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">{result.countsSummary}</span>
          </article>

          <article className="surface-3d-light tilt-3d lg:col-span-2 rounded-xl bg-pure-white border border-warm-stone p-6 shadow-md flex flex-col justify-between gap-2">
            <span className="font-label text-label-sm text-light-on-surface-variant">Time Taken</span>
            <span className="font-headline text-headline-lg text-charcoal tabular-nums">{result.timeTaken}</span>
            <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">of {result.totalDuration}</span>
          </article>

          <article
            className={`surface-3d-light tilt-3d lg:col-span-3 rounded-xl border p-6 shadow-sm flex flex-col justify-between gap-2 ${
              wasTerminated ? 'bg-light-secondary-container border-muted-copper' : 'bg-sage-tint border-soft-sage'
            }`}
          >
            <span className="font-label text-label-sm text-on-sage-tint">Termination Status</span>
            <span className="font-headline text-headline-md text-on-sage-tint">{statusText}</span>
            <span className="font-label text-label-sm text-on-sage-tint">{integrityNote}</span>
          </article>
        </section>

        {/* Question-by-Question Review List */}
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-charcoal">Question-by-Question Review</h2>

          {result.items.map((item) => (
            <article
              key={item.id}
              className="surface-3d-light rounded-xl bg-pure-white border border-warm-stone p-6 shadow-md flex flex-col gap-4"
            >
              <header className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full border font-label text-label-sm tabular-nums ${
                      item.correct
                        ? 'bg-sage-tint text-on-sage-tint border-soft-sage'
                        : 'bg-light-error-container text-light-on-error-container border-light-error/40'
                    }`}
                  >
                    {item.label}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-warm-parchment text-charcoal border border-warm-stone font-label text-label-sm">
                    {item.complexity}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/source?para=${item.paraNo}&page=${item.page}`)}
                  className="btn-3d inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-deep-forest-green text-on-forest hover:bg-dark-surface-container-high font-label text-label-sm transition-colors duration-state-change"
                >
                  View source (Para {item.paraNo}, Page {item.page})
                </button>
              </header>

              <p className="font-body text-body-lg text-charcoal">{item.question}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-body-md">
                <div
                  className={`well-3d p-3.5 rounded-md border ${
                    item.correct
                      ? 'bg-sage-tint border-soft-sage'
                      : 'bg-light-error-container border-light-error/40'
                  }`}
                >
                  <span
                    className={`font-label text-label-sm block mb-1 ${
                      item.correct ? 'text-on-sage-tint' : 'text-light-on-error-container'
                    }`}
                  >
                    {item.correct ? 'Your Answer (Correct)' : 'Your Answer'}
                  </span>
                  <span className={`font-body text-body-md ${item.correct ? 'text-on-sage-tint' : 'text-light-on-error-container'}`}>
                    {item.userAnswer}
                  </span>
                </div>

                {item.correct ? (
                  <div className="well-3d p-3.5 rounded-md bg-warm-parchment border border-warm-stone">
                    <span className="font-label text-label-sm text-copper-deep block mb-1">Explanation</span>
                    <span className="font-body text-body-md text-light-on-surface-variant">{item.explanation}</span>
                  </div>
                ) : (
                  <div className="well-3d p-3.5 rounded-md bg-sage-tint border border-soft-sage">
                    <span className="font-label text-label-sm text-on-sage-tint block mb-1">Correct Answer</span>
                    <span className="font-body text-body-md text-on-sage-tint">{item.correctAnswer}</span>
                  </div>
                )}
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
