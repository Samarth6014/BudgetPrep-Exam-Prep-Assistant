import React, { useState } from 'react';
import { ArrowLeftRight, FileSearch } from 'lucide-react';
import { ALL_STANDARD_TOPICS, BUDGET_YEARS, getTopicContent } from '../data/budgetData';

export default function CompareYears({ onOpenSource }) {
  const readySpeeches = BUDGET_YEARS.flatMap((y) =>
    y.speeches.filter((s) => s.status === 'ready')
  );

  const [leftSpeechId, setLeftSpeechId] = useState('2024-25-interim');
  const [rightSpeechId, setRightSpeechId] = useState('2025-26-full');
  const [topic, setTopic] = useState('Direct Tax & Income Tax');

  const leftSpeech = readySpeeches.find((s) => s.id === leftSpeechId);
  const rightSpeech = readySpeeches.find((s) => s.id === rightSpeechId);

  const renderColumn = (speech) => {
    if (!speech) return null;
    const available = speech.topics.includes(topic);
    if (!available) {
      return (
        <div className="alert alert-warning">
          “{topic}” is not available in {speech.label}.
        </div>
      );
    }
    const content = getTopicContent(speech.id, topic);
    if (content.status === 'insufficient_evidence') {
      return <div className="alert alert-info">{content.reason}</div>;
    }
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {content.summaryPoints.map((pt) => (
          <div key={pt.id} className="summary-point">
            <strong>{pt.title}</strong>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              {pt.text}
            </p>
            <div className="summary-point-footer">
              <span>
                Para {pt.paragraphNumber} • Page {pt.pageNumber}
              </span>
              <button className="btn btn-sm" onClick={() => onOpenSource(pt)}>
                <FileSearch size={14} /> View source
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <span className="badge badge-blue">
            <ArrowLeftRight size={13} /> Cross-Year Policy Tracker
          </span>
          <h2 style={{ margin: '0.4rem 0 0', fontSize: '1.4rem' }}>
            Side-by-Side Speech Comparison
          </h2>
          <p style={{ margin: '0.2rem 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Compare how a topic evolved between Interim and Full budgets without mixing sources.
          </p>
        </div>
      </div>

      <div className="grid-3" style={{ marginBottom: '1.25rem' }}>
        <div>
          <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
            Left Speech
          </label>
          <select
            value={leftSpeechId}
            onChange={(e) => setLeftSpeechId(e.target.value)}
            style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-strong)' }}
          >
            {readySpeeches.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
            Topic
          </label>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-strong)' }}
          >
            {ALL_STANDARD_TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
            Right Speech
          </label>
          <select
            value={rightSpeechId}
            onChange={(e) => setRightSpeechId(e.target.value)}
            style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-strong)' }}
          >
            {readySpeeches.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid-2">
        <div>
          <h3 style={{ marginTop: 0 }}>{leftSpeech?.label}</h3>
          {renderColumn(leftSpeech)}
        </div>
        <div>
          <h3 style={{ marginTop: 0 }}>{rightSpeech?.label}</h3>
          {renderColumn(rightSpeech)}
        </div>
      </div>
    </div>
  );
}
