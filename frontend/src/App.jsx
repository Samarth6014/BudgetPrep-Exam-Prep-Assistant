import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import BudgetYearSpeechSelection from './pages/BudgetYearSpeechSelection';
import DashboardAnalytics from './pages/DashboardAnalytics';
import ExamResultsReview from './pages/ExamResultsReview';
import ExamSetupRules from './pages/ExamSetupRules';
import ExaminationScreen from './pages/ExaminationScreen';
import LoginSignUp from './pages/LoginSignUp';
import SourceViewer from './pages/SourceViewer';
import StudySummaryView from './pages/StudySummaryView';
import TopicSelection from './pages/TopicSelection';
import YearByYearTopicTimeline from './pages/YearByYearTopicTimeline';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<LoginSignUp />} />
        <Route path="/dashboard" element={<DashboardAnalytics />} />
        <Route path="/study" element={<BudgetYearSpeechSelection />} />
        <Route path="/topics" element={<TopicSelection />} />
        <Route path="/summary" element={<StudySummaryView />} />
        <Route path="/source" element={<SourceViewer />} />
        <Route path="/exam/setup" element={<ExamSetupRules />} />
        <Route path="/exam" element={<ExaminationScreen />} />
        <Route path="/results" element={<ExamResultsReview />} />
        <Route path="/timeline" element={<YearByYearTopicTimeline />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
