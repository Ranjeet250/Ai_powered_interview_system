import { useInterview, useInterviewDispatch } from '../context/InterviewContext';
import { saveInterview } from '../services/api';
import ScoreGauge from '../components/ScoreGauge';
import { useEffect, useState } from 'react';

export default function ReportPage() {
  const state = useInterview();
  const dispatch = useInterviewDispatch();
  const { report, scores, domain, personality, difficulty } = state;
  const [saved, setSaved] = useState(false);

  // Save interview to backend
  useEffect(() => {
    if (report && !saved) {
      const interview = {
        domain,
        personality,
        difficulty,
        scores,
        report,
        timestamp: new Date().toISOString(),
      };
      saveInterview(interview)
        .then(() => setSaved(true))
        .catch(() => {
          // Silently fail — localStorage fallback
          try {
            const history = JSON.parse(localStorage.getItem('interview_history') || '[]');
            history.push(interview);
            localStorage.setItem('interview_history', JSON.stringify(history));
          } catch {}
          setSaved(true);
        });
    }
  }, [report, saved]);

  if (!report) return null;

  const handleNewInterview = () => {
    dispatch({ type: 'RESET' });
  };

  const domainLabels = { dsa: 'DSA', mern: 'MERN Stack', system_design: 'System Design', hr: 'HR/Behavioral' };
  const difficultyLabels = { easy: 'Easy', moderate: 'Moderate', professional: 'Professional' };

  return (
    <div className="relative z-10 min-h-screen py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3 animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.06] text-xs text-white/40 font-medium tracking-wider uppercase">
            Interview Complete
          </div>
          <h1 className="text-3xl font-bold">
            <span className="gradient-text">Final Report</span>
          </h1>
          <p className="text-sm text-white/30">
            {domainLabels[domain]} • {difficultyLabels[difficulty]} • {scores.length} questions answered
          </p>
        </div>

        {/* Score Gauge */}
        <div className="flex justify-center animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <div className="glass-card-static p-8">
            <ScoreGauge score={report.overallScore} />
          </div>
        </div>

        {/* Per-Question Scores */}
        {scores.length > 0 && (
          <div className="animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <h3 className="text-sm text-white/50 font-medium uppercase tracking-wider mb-3">Per-Question Scores</h3>
            <div className="glass-card-static p-4">
              <div className="flex items-end justify-center gap-2 h-24">
                {scores.map((s, i) => (
                  <div key={i} className="flex flex-col items-center gap-1">
                    <span className="text-[10px] font-mono text-white/40">{s}</span>
                    <div
                      className="w-8 rounded-t-md transition-all duration-500"
                      style={{
                        height: `${(s / 10) * 64}px`,
                        background: s >= 8 ? 'linear-gradient(to top, #10b981, #06b6d4)' :
                                   s >= 5 ? 'linear-gradient(to top, #f59e0b, #f97316)' :
                                   'linear-gradient(to top, #ef4444, #f97316)',
                        animationDelay: `${i * 0.1}s`,
                      }}
                    />
                    <span className="text-[10px] text-white/25">Q{i + 1}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Strengths */}
        {report.strengths?.length > 0 && (
          <div className="animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            <h3 className="text-sm text-white/50 font-medium uppercase tracking-wider mb-3 flex items-center gap-2">
              <span className="text-emerald-400">✦</span> Strengths
            </h3>
            <div className="glass-card-static p-4 space-y-2">
              {report.strengths.map((s, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="text-emerald-400 text-xs mt-0.5">●</span>
                  <span className="text-sm text-white/70">{s}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Weaknesses */}
        {report.weaknesses?.length > 0 && (
          <div className="animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
            <h3 className="text-sm text-white/50 font-medium uppercase tracking-wider mb-3 flex items-center gap-2">
              <span className="text-amber-400">⚡</span> Weaknesses
            </h3>
            <div className="glass-card-static p-4 space-y-2">
              {report.weaknesses.map((w, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="text-amber-400 text-xs mt-0.5">●</span>
                  <span className="text-sm text-white/70">{w}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Areas to Improve */}
        {report.areasToImprove?.length > 0 && (
          <div className="animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
            <h3 className="text-sm text-white/50 font-medium uppercase tracking-wider mb-3 flex items-center gap-2">
              <span className="text-blue-400">📚</span> Areas to Improve
            </h3>
            <div className="glass-card-static p-4 space-y-2">
              {report.areasToImprove.map((a, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="text-blue-400 text-xs mt-0.5">▸</span>
                  <span className="text-sm text-white/70">{a}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Suggested Topics */}
        {report.suggestedTopics?.length > 0 && (
          <div className="animate-fade-in-up" style={{ animationDelay: '0.7s' }}>
            <h3 className="text-sm text-white/50 font-medium uppercase tracking-wider mb-3 flex items-center gap-2">
              <span className="text-violet-400">🎯</span> Suggested Topics to Study
            </h3>
            <div className="flex flex-wrap gap-2">
              {report.suggestedTopics.map((t, i) => (
                <span key={i} className="px-3 py-1.5 rounded-full text-xs font-medium bg-violet-500/10 text-violet-300 border border-violet-500/20">
                  {t}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Final Comments */}
        {report.finalComments && (
          <div className="animate-fade-in-up" style={{ animationDelay: '0.8s' }}>
            <div className="glass-card-static p-5 border-l-2 border-amber-500/30">
              <span className="text-[11px] uppercase tracking-wider text-white/30 font-medium block mb-2">Interviewer's Final Note</span>
              <p className="text-sm text-white/70 leading-relaxed italic">"{report.finalComments}"</p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-center gap-4 pt-4 animate-fade-in-up" style={{ animationDelay: '0.9s' }}>
          <button onClick={handleNewInterview} className="btn-primary">
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z" />
              </svg>
              Start New Interview
            </span>
          </button>
        </div>

        <div className="text-center text-[11px] text-white/15 pb-8">
          Report saved automatically • Powered by InterviewAI
        </div>
      </div>
    </div>
  );
}
