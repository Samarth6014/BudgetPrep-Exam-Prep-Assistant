import React from 'react';
import { Award, Bookmark, Flame, FileSearch, Trash2, TrendingUp } from 'lucide-react';

export default function Dashboard({
  streak,
  history,
  bookmarks,
  onRemoveBookmark,
  onOpenSource,
}) {
  const totalAttempts = history.length;
  const avgAccuracy =
    totalAttempts > 0
      ? Math.round(
          history.reduce((acc, h) => acc + (h.score / h.total) * 100, 0) /
            totalAttempts
        )
      : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="grid-3">
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent)', fontWeight: 600 }}>
            <Flame size={18} /> Daily Streak
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 700, marginTop: '0.35rem' }}>
            {streak} Days
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-subtle)' }}>
            Keep studying daily to unlock Scholar Badge
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', fontWeight: 600 }}>
            <TrendingUp size={18} /> Average Accuracy
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 700, marginTop: '0.35rem' }}>
            {avgAccuracy}%
          </div>
          <div className="progress-bar" style={{ marginTop: '0.5rem' }}>
            <div className="progress-fill" style={{ width: `${avgAccuracy}%` }} />
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)', fontWeight: 600 }}>
            <Award size={18} /> Completed Sessions
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 700, marginTop: '0.35rem' }}>
            {totalAttempts}
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-subtle)' }}>
            Level: {totalAttempts >= 5 ? 'Budget Analyst' : 'Aspirant'}
          </div>
        </div>
      </div>

      {/* Bookmarked Revision Flashcards */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Bookmark size={18} /> Saved Revision Flashcards ({bookmarks.length})
            </h3>
          </div>
        </div>

        {bookmarks.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            No bookmarks yet. Click “Save” on any summary point while studying to build your revision deck.
          </p>
        ) : (
          <div className="grid-2">
            {bookmarks.map((b) => (
              <div key={b.id} className="summary-point">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <span className="badge badge-blue">
                    {b.speechLabel} • {b.topic}
                  </span>
                  <button
                    className="btn btn-sm"
                    onClick={() => onRemoveBookmark(b.id)}
                    title="Remove bookmark"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <strong>{b.title}</strong>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  {b.text}
                </p>
                <div className="summary-point-footer">
                  <span>
                    Para {b.paragraphNumber} • Page {b.pageNumber}
                  </span>
                  <button className="btn btn-sm" onClick={() => onOpenSource(b)}>
                    <FileSearch size={14} /> View source
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent History */}
      <div className="card">
        <h3 style={{ marginTop: 0, fontSize: '1.25rem' }}>Recent Quiz & Exam History</h3>
        {history.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            Complete a Study Quiz or Timed Exam to see your performance history here.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {history.map((h, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.7rem 0.9rem',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                <div>
                  <strong>{h.topic}</strong>{' '}
                  <span className="badge">{h.mode}</span>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)' }}>
                    {h.speechId} • {h.date}
                  </div>
                </div>
                <span className="badge badge-green">
                  {h.score}/{h.total} ({Math.round((h.score / h.total) * 100)}%)
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
