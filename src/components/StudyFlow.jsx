import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  FileSearch,
  HelpCircle,
  Loader2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  ALL_STANDARD_TOPICS,
  BUDGET_YEARS,
  getTopicContent,
} from '../data/budgetData';

export default function StudyFlow({
  onOpenSource,
  bookmarks,
  onToggleBookmark,
  onRecordQuizResult,
}) {
  const [selectedYear, setSelectedYear] = useState('2025-26');
  const yearObj = BUDGET_YEARS.find((y) => y.year === selectedYear);
  const [selectedSpeechId, setSelectedSpeechId] = useState('2025-26-full');
  const speechObj =
    yearObj?.speeches.find((s) => s.id === selectedSpeechId) || yearObj?.speeches[0];

  const [selectedTopic, setSelectedTopic] = useState('Direct Tax & Income Tax');
  const [screen, setScreen] = useState('summary'); // 'summary' | 'quiz' | 'results'
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Quiz state
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const handleSelectYear = (year) => {
    setSelectedYear(year);
    const nextYear = BUDGET_YEARS.find((y) => y.year === year);
    const firstSpeech = nextYear?.speeches[0];
    setSelectedSpeechId(firstSpeech?.id || '');
    setSelectedTopic(firstSpeech?.topics[0] || '');
    setScreen('summary');
    setAnswers({});
    setSubmitted(false);
    setErrorMsg('');
  };

  const handleSelectSpeech = (speechId) => {
    setSelectedSpeechId(speechId);
    const sp = yearObj?.speeches.find((s) => s.id === speechId);
    setSelectedTopic(sp?.topics[0] || '');
    setScreen('summary');
    setAnswers({});
    setSubmitted(false);
    setErrorMsg('');
  };

  const handleSelectTopic = (topic) => {
    setErrorMsg('');
    setIsLoading(true);
    setSelectedTopic(topic);
    setScreen('summary');
    setAnswers({});
    setSubmitted(false);
    setTimeout(() => {
      setIsLoading(false);
    }, 280);
  };

  const isTopicAvailable = speechObj?.topics.includes(selectedTopic);
  const content =
    speechObj && isTopicAvailable
      ? getTopicContent(speechObj.id, selectedTopic)
      : null;

  const questions = content?.questions || [];
  const allAnswered =
    questions.length > 0 && questions.every((q) => answers[q.id] !== undefined);

  const handleSubmitQuiz = () => {
    setSubmitted(true);
    setScreen('results');
    const correctCount = questions.reduce(
      (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    onRecordQuizResult?.({
      speechId: speechObj.id,
      topic: selectedTopic,
      score: correctCount,
      total: questions.length,
      mode: 'Study Quiz',
    });
  };

  const correctCount = questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Step 1 & 2: Year, Speech (Interim/Full), and Topic Selector */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 style={{ margin: 0, fontSize: '1.35rem' }}>
              1. Select Budget Year & Speech
            </h2>
            <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Grounded strictly in official Union Budget speeches (2016–17 to 2026–27).
            </p>
          </div>
          <button
            className="btn btn-sm"
            onClick={() =>
              setErrorMsg(
                errorMsg
                  ? ''
                  : 'Unable to reach the retrieval service. Please retry or check your connection.'
              )
            }
          >
            {errorMsg ? 'Clear Error' : 'Test Error State'}
          </button>
        </div>

        <div className="pill-group" style={{ marginBottom: '1rem' }}>
          {BUDGET_YEARS.map((y) => (
            <button
              key={y.year}
              className={`pill-btn ${selectedYear === y.year ? 'selected' : ''}`}
              onClick={() => handleSelectYear(y.year)}
            >
              {y.year}
              {y.speeches.length > 1 ? ' (2 speeches)' : ''}
              {y.speeches[0]?.status === 'pending' ? ' • Pending' : ''}
            </button>
          ))}
        </div>

        {yearObj && yearObj.speeches.length > 1 && (
          <div
            style={{
              padding: '0.85rem 1rem',
              background: 'var(--surface-alt)',
              borderRadius: 'var(--radius-sm)',
              marginBottom: '1rem',
            }}
          >
            <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-muted)' }}>
              This year has two speeches — choose Interim or Full:
            </div>
            <div className="pill-group">
              {yearObj.speeches.map((sp) => (
                <button
                  key={sp.id}
                  className={`pill-btn ${speechObj?.id === sp.id ? 'selected' : ''}`}
                  onClick={() => handleSelectSpeech(sp.id)}
                >
                  {sp.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <h3 style={{ margin: '0.5rem 0 0.6rem', fontSize: '1.1rem' }}>
            2. Choose a Topic for {speechObj?.label}
          </h3>
          {speechObj?.status === 'pending' ? (
            <div className="alert alert-warning">
              <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Speech Pending:</strong> The {speechObj.label} PDF has not been
                released or ingested yet. Please select another Budget year.
              </div>
            </div>
          ) : (
            <div className="pill-group">
              {ALL_STANDARD_TOPICS.map((topic) => {
                const available = speechObj?.topics.includes(topic);
                return (
                  <button
                    key={topic}
                    className={`pill-btn ${selectedTopic === topic ? 'selected' : ''} ${
                      !available ? 'unavailable' : ''
                    }`}
                    onClick={() => handleSelectTopic(topic)}
                  >
                    {topic} {!available && '(Unavailable)'}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Error State */}
      {errorMsg && (
        <div className="alert alert-danger">
          <XCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ flex: 1 }}>
            <strong>Service Error:</strong> {errorMsg}
          </div>
          <button className="btn btn-sm" onClick={() => setErrorMsg('')}>
            Retry
          </button>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
            <Loader2 size={18} className="spin" />
            <strong>Retrieving verified paragraphs from {speechObj?.label}...</strong>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <div className="skeleton" style={{ width: '65%' }} />
            <div className="skeleton" style={{ width: '92%' }} />
            <div className="skeleton" style={{ width: '80%' }} />
          </div>
        </div>
      )}

      {/* Unavailable Topic State */}
      {!isLoading && !errorMsg && speechObj?.status === 'ready' && !isTopicAvailable && (
        <div className="alert alert-warning">
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Topic Unavailable for {speechObj.label}:</strong> “{selectedTopic}”
            does not have enough dedicated coverage in this speech. Please choose one of
            the available topics above.
          </div>
        </div>
      )}

      {/* Insufficient Evidence State */}
      {!isLoading &&
        !errorMsg &&
        content?.status === 'insufficient_evidence' && (
          <div className="alert alert-info">
            <HelpCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Insufficient Evidence:</strong> {content.reason}
            </div>
          </div>
        )}

      {/* Step 3: Summary Screen */}
      {!isLoading &&
        !errorMsg &&
        content?.status === 'ready' &&
        screen === 'summary' && (
          <div className="card">
            <div className="card-header">
              <div>
                <span className="badge badge-blue">{speechObj.label}</span>
                <h2 style={{ margin: '0.4rem 0 0', fontSize: '1.4rem' }}>
                  {selectedTopic} — Verified Summary
                </h2>
              </div>
              <button
                className="btn btn-primary"
                onClick={() => setScreen('quiz')}
              >
                Start {questions.length}-Question Quiz <ArrowRight size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              {content.summaryPoints.map((pt) => {
                const isBookmarked = bookmarks.some((b) => b.id === pt.id);
                return (
                  <div key={pt.id} className="summary-point">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem' }}>
                      <strong style={{ fontSize: '1.02rem' }}>{pt.title}</strong>
                      <button
                        className="btn btn-sm"
                        onClick={() =>
                          onToggleBookmark({
                            ...pt,
                            speechLabel: speechObj.label,
                            topic: selectedTopic,
                          })
                        }
                        title="Bookmark for revision"
                      >
                        {isBookmarked ? (
                          <>
                            <BookmarkCheck size={14} color="var(--primary)" /> Saved
                          </>
                        ) : (
                          <>
                            <Bookmark size={14} /> Save
                          </>
                        )}
                      </button>
                    </div>
                    <p style={{ margin: 0, color: 'var(--text-muted)' }}>{pt.text}</p>
                    <div className="summary-point-footer">
                      <span>
                        Citation: Paragraph {pt.paragraphNumber} • Page {pt.pageNumber}
                      </span>
                      <button
                        className="btn btn-sm"
                        onClick={() => onOpenSource(pt)}
                      >
                        <FileSearch size={14} /> View source
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      {/* Step 4: Quiz Screen */}
      {!isLoading &&
        !errorMsg &&
        content?.status === 'ready' &&
        screen === 'quiz' && (
          <div className="card">
            <div className="card-header">
              <div>
                <span className="badge badge-blue">
                  {speechObj.label} • {selectedTopic}
                </span>
                <h2 style={{ margin: '0.4rem 0 0', fontSize: '1.4rem' }}>
                  Practice Quiz ({questions.length} Questions)
                </h2>
              </div>
              <button className="btn btn-sm" onClick={() => setScreen('summary')}>
                <BookOpen size={14} /> Back to Summary
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {questions.map((q, idx) => (
                <div
                  key={q.id}
                  style={{
                    padding: '1rem',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <div style={{ fontWeight: 600, marginBottom: '0.75rem' }}>
                    Q{idx + 1}. {q.question}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {q.options.map((opt, optIdx) => (
                      <button
                        key={optIdx}
                        className={`option-btn ${
                          answers[q.id] === optIdx ? 'selected' : ''
                        }`}
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                      >
                        <span className="badge">
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                marginTop: '1.25rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.75rem',
              }}
            >
              <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                Answered {Object.keys(answers).length} of {questions.length} questions
              </span>
              <button
                className="btn btn-primary"
                disabled={!allAnswered}
                onClick={handleSubmitQuiz}
              >
                Submit Answers
              </button>
            </div>
          </div>
        )}

      {/* Step 5: Results Screen */}
      {!isLoading &&
        !errorMsg &&
        content?.status === 'ready' &&
        screen === 'results' &&
        submitted && (
          <div className="card">
            <div className="card-header">
              <div>
                <span className="badge badge-green">Quiz Completed</span>
                <h2 style={{ margin: '0.4rem 0 0', fontSize: '1.5rem' }}>
                  Score: {correctCount} / {questions.length} (
                  {Math.round((correctCount / questions.length) * 100)}%)
                </h2>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  className="btn btn-sm"
                  onClick={() => {
                    setAnswers({});
                    setSubmitted(false);
                    setScreen('quiz');
                  }}
                >
                  <RotateCcw size={14} /> Retake Quiz
                </button>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => setScreen('summary')}
                >
                  Review Summary
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {questions.map((q, idx) => {
                const userAns = answers[q.id];
                const isCorrect = userAns === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    style={{
                      padding: '1rem 1.15rem',
                      border: `1px solid ${isCorrect ? '#a7f3d0' : '#fecaca'}`,
                      background: isCorrect ? '#f0fdf4' : '#fef2f2',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        alignItems: 'flex-start',
                      }}
                    >
                      <strong>
                        Q{idx + 1}. {q.question}
                      </strong>
                      {isCorrect ? (
                        <span className="badge badge-green">
                          <CheckCircle2 size={13} /> Correct
                        </span>
                      ) : (
                        <span className="badge badge-red">
                          <XCircle size={13} /> Incorrect
                        </span>
                      )}
                    </div>

                    <div style={{ marginTop: '0.6rem', fontSize: '0.9rem' }}>
                      <div>
                        <strong>Your answer:</strong> {q.options[userAns]}
                      </div>
                      {!isCorrect && (
                        <div>
                          <strong>Correct answer:</strong> {q.options[q.correctIndex]}
                        </div>
                      )}
                      <p style={{ margin: '0.5rem 0 0', color: 'var(--text-muted)' }}>
                        <strong>Explanation:</strong> {q.explanation}
                      </p>
                    </div>

                    <div style={{ marginTop: '0.75rem' }}>
                      <button
                        className="btn btn-sm"
                        onClick={() => onOpenSource(q)}
                      >
                        <FileSearch size={14} /> View source (Para {q.paragraphNumber},
                        Page {q.pageNumber})
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
    </div>
  );
}
