import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  BookOpen,
  Flame,
  ShieldCheck,
} from 'lucide-react';
import StudyFlow from './components/StudyFlow';
import ExamMode from './components/ExamMode';
import CompareYears from './components/CompareYears';
import Dashboard from './components/Dashboard';
import SourceModal from './components/SourceModal';

export default function App() {
  const [activeTab, setActiveTab] = useState('study'); // 'study' | 'exam' | 'compare' | 'dashboard'
  const [activeSource, setActiveSource] = useState(null);

  const [bookmarks, setBookmarks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bp_bookmarks') || '[]');
    } catch {
      return [];
    }
  });

  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bp_history') || '[]');
    } catch {
      return [];
    }
  });

  const [streak, setStreak] = useState(3);

  useEffect(() => {
    localStorage.setItem('bp_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem('bp_history', JSON.stringify(history));
  }, [history]);

  const handleToggleBookmark = (item) => {
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.id === item.id);
      if (exists) return prev.filter((b) => b.id !== item.id);
      return [item, ...prev];
    });
  };

  const handleRecordQuizResult = (entry) => {
    setHistory((prev) => [
      { ...entry, date: new Date().toLocaleDateString() },
      ...prev,
    ]);
    setStreak((s) => s + 1);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark">BP</div>
            <div>
              <h1 className="brand-title">BudgetPrep</h1>
              <div className="brand-sub">Official Union Budget Exam Assistant</div>
            </div>
          </div>

          <nav className="nav-tabs" aria-label="Main navigation">
            <button
              className={`nav-tab ${activeTab === 'study' ? 'active' : ''}`}
              onClick={() => setActiveTab('study')}
            >
              <BookOpen size={16} /> Study & Quiz
            </button>
            <button
              className={`nav-tab ${activeTab === 'exam' ? 'active' : ''}`}
              onClick={() => setActiveTab('exam')}
            >
              <ShieldCheck size={16} /> Timed Exam
            </button>
            <button
              className={`nav-tab ${activeTab === 'compare' ? 'active' : ''}`}
              onClick={() => setActiveTab('compare')}
            >
              <ArrowLeftRight size={16} /> Compare Years
            </button>
            <button
              className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <BarChart3 size={16} /> Dashboard
            </button>
          </nav>

          <div className="streak-pill" title="Daily study streak">
            <Flame size={15} /> {streak} Day Streak
          </div>
        </div>
      </header>

      <main className="main-container">
        {activeTab === 'study' && (
          <StudyFlow
            onOpenSource={setActiveSource}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            onRecordQuizResult={handleRecordQuizResult}
          />
        )}
        {activeTab === 'exam' && (
          <ExamMode
            onOpenSource={setActiveSource}
            onRecordQuizResult={handleRecordQuizResult}
          />
        )}
        {activeTab === 'compare' && (
          <CompareYears onOpenSource={setActiveSource} />
        )}
        {activeTab === 'dashboard' && (
          <Dashboard
            streak={streak}
            history={history}
            bookmarks={bookmarks}
            onRemoveBookmark={(id) =>
              setBookmarks((prev) => prev.filter((b) => b.id !== id))
            }
            onOpenSource={setActiveSource}
          />
        )}
      </main>

      <SourceModal source={activeSource} onClose={() => setActiveSource(null)} />
    </div>
  );
}
