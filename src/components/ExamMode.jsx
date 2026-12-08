import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  Clock,
  FileSearch,
  Play,
  ShieldAlert,
  Trophy,
} from 'lucide-react';
import { TOPIC_CONTENT } from '../data/budgetData';

export default function ExamMode({ onOpenSource, onRecordQuizResult }) {
  const allVerifiedQuestions = useMemo(() => {
    const list = [];
    Object.entries(TOPIC_CONTENT).forEach(([key, val]) => {
      if (val.status === 'ready' && val.questions) {
        const [speechId, topic] = key.split('::');
        val.questions.forEach((q) => list.push({ ...q, speechId, topic }));
      }
    });
    return list;
  }, []);

  const [questionCount, setQuestionCount] = useState(5);
  const [acceptedRules, setAcceptedRules] = useState(false);
  const [phase, setPhase] = useState('setup'); // 'setup' | 'running' | 'finished'
  const [terminatedReason, setTerminatedReason] = useState('');

  const examQuestions = useMemo(
    () => allVerifiedQuestions.slice(0, questionCount),
    [allVerifiedQuestions, questionCount]
  );

  const totalDuration = questionCount * 30; // 30s per question
  const [timeLeft, setTimeLeft] = useState(totalDuration);
  const [answers, setAnswers] = useState({});

  const finishExam = (reason = '') => {
    setTerminatedReason(reason);
    setPhase('finished');
    const baseScore = examQuestions.reduce(
      (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    onRecordQuizResult?.({
      speechId: 'Mixed Verified Bank',
      topic: `${questionCount}-Q Timed Exam`,
      score: baseScore,
      total: examQuestions.length,
      mode: 'Timed Exam',
    });
  };

  useEffect(() => {
    if (phase !== 'running') return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          finishExam('Time expired — answers submitted automatically.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  // Anti-cheating: Page Visibility & window blur
  useEffect(() => {
    if (phase !== 'running') return;
    const handleVisibility = () => {
      if (document.hidden) {
        finishExam('Exam auto-submitted: tab switch or window minimization detected.');
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [phase, answers]);

  const startExam = () => {
    setAnswers({});
    setTimeLeft(questionCount * 30);
    setTerminatedReason('');
    setPhase('running');
  };

  const baseMarks = examQuestions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const unusedRatio = totalDuration > 0 ? timeLeft / totalDuration : 0;
  const timeBonus = Number((baseMarks * 0.5 * unusedRatio).toFixed(2));
  const totalScore = Number((baseMarks + timeBonus).toFixed(2));

  if (phase === 'setup') {
    return (
      <div className="card">
        <div className="card-header">
          <div>
            <span className="badge badge-amber">Proctored Timed Mode</span>
            <h2 style={{ margin: '0.4rem 0 0', fontSize: '1.45rem' }}>
              Timed Examination Simulator
            </h2>
          </div>
        </div>

        <div className="alert alert-warning" style={{ marginBottom: '1.25rem' }}>
          <ShieldAlert size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Anti-Cheating & Scoring Rules:</strong>
            <ul style={{ margin: '0.4rem 0 0', paddingLeft: '1.2rem' }}>
              <li>Switching browser tabs or minimizing the window ends the exam immediately and auto-submits recorded answers.</li>
              <li>Base mark: +1 for each correct answer; 0 for wrong/unanswered.</li>
              <li>Time bonus: up to +0.5x per correct answer based on unused time.</li>
            </ul>
          </div>
        </div>

        <div style={{ marginBottom: '1.25rem' }}>
          <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>
            Select Question Count:
          </div>
          <div className="pill-group">
            {[5, 10].map((cnt) => (
              <button
                key={cnt}
                className={`pill-btn ${questionCount === cnt ? 'selected' : ''}`}
                onClick={() => setQuestionCount(cnt)}
              >
                {cnt} Questions ({cnt * 30}s)
              </button>
            ))}
          </div>
        </div>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            marginBottom: '1.25rem',
            cursor: 'pointer',
            fontSize: '0.92rem',
          }}
        >
          <input
            type="checkbox"
            checked={acceptedRules}
            onChange={(e) => setAcceptedRules(e.target.checked)}
          />
          I understand the tab-switch termination rule and marking scheme.
        </label>

        <button
          className="btn btn-primary"
          disabled={!acceptedRules}
          onClick={startExam}
        >
          <Play size={16} /> Start Timed Exam
        </button>
      </div>
    );
  }

  if (phase === 'running') {
    const mins = Math.floor(timeLeft / 60);
    const secs = String(timeLeft % 60).padStart(2, '0');
    return (
      <div className="card">
        <div className="card-header">
          <div>
            <span className="badge badge-red">Live Exam • Do Not Switch Tabs</span>
            <h2 style={{ margin: '0.35rem 0 0', fontSize: '1.35rem' }}>
              {examQuestions.length} Verified Questions
            </h2>
          </div>
          <div
            className="badge badge-blue"
            style={{ fontSize: '1rem', padding: '0.45rem 0.9rem' }}
          >
            <Clock size={16} /> {mins}:{secs}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          {examQuestions.map((q, idx) => (
            <div
              key={q.id}
              style={{
                padding: '1rem',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              <div style={{ fontWeight: 600, marginBottom: '0.65rem' }}>
                Q{idx + 1}. {q.question}{' '}
                <span className="badge" style={{ marginLeft: '0.4rem' }}>
                  {q.speechId}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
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

        <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" onClick={() => finishExam('')}>
            Submit Exam Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      {terminatedReason && (
        <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
          <AlertOctagon size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>{terminatedReason}</div>
        </div>
      )}

      <div className="card-header">
        <div>
          <span className="badge badge-green">
            <Trophy size={13} /> Exam Results
          </span>
          <h2 style={{ margin: '0.4rem 0 0', fontSize: '1.5rem' }}>
            Total Score: {totalScore} (Base: {baseMarks}/{examQuestions.length} + Time Bonus: +{timeBonus})
          </h2>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setPhase('setup')}>
          New Exam
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
        {examQuestions.map((q, idx) => {
          const userAns = answers[q.id];
          const isCorrect = userAns === q.correctIndex;
          return (
            <div
              key={q.id}
              style={{
                padding: '0.9rem 1rem',
                border: `1px solid ${isCorrect ? '#a7f3d0' : '#fecaca'}`,
                background: isCorrect ? '#f0fdf4' : '#fef2f2',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                <strong>
                  Q{idx + 1}. {q.question}
                </strong>
                {isCorrect ? (
                  <span className="badge badge-green">
                    <CheckCircle2 size={13} /> +1
                  </span>
                ) : (
                  <span className="badge badge-red">0</span>
                )}
              </div>
              <div style={{ fontSize: '0.88rem', marginTop: '0.4rem' }}>
                Correct Answer: <strong>{q.options[q.correctIndex]}</strong> —{' '}
                {q.explanation}
              </div>
              <button
                className="btn btn-sm"
                style={{ marginTop: '0.55rem' }}
                onClick={() => onOpenSource(q)}
              >
                <FileSearch size={14} /> View source
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
