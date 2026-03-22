import { useInterview } from './context/InterviewContext';
import SetupPage from './pages/SetupPage';
import InterviewPage from './pages/InterviewPage';
import ReportPage from './pages/ReportPage';
import ParticleBackground from './components/ParticleBackground';

function AppContent() {
  const { status, apiKey, domain, personality } = useInterview();

  // Determine which page to show
  const showSetup = status === 'setup' || !apiKey || !domain || !personality;
  const showInterview = status === 'interviewing';
  const showReport = status === 'complete';

  return (
    <>
      <div className="aurora-bg" />
      <ParticleBackground />

      {showSetup && !showInterview && !showReport && <SetupPage />}
      {showInterview && <InterviewPage />}
      {showReport && <ReportPage />}
    </>
  );
}

export default function App() {
  return <AppContent />;
}
