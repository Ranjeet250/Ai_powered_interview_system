import { useState, useEffect } from 'react';
import { useInterview, useInterviewDispatch } from '../context/InterviewContext';
import { getConfig, saveConfig, getApiKey } from '../services/api';

const DOMAINS = [
  {
    id: 'dsa',
    name: 'DSA',
    description: 'Data Structures & Algorithms',
    icon: '🧮',
    gradient: 'from-cyan-500/10 to-blue-500/10',
    border: 'border-cyan-500/20',
    activeBorder: 'border-cyan-400',
    activeGlow: 'shadow-[0_0_30px_rgba(6,182,212,0.15)]',
  },
  {
    id: 'mern',
    name: 'MERN Stack',
    description: 'React, Node, MongoDB, Express',
    icon: '⚛️',
    gradient: 'from-emerald-500/10 to-teal-500/10',
    border: 'border-emerald-500/20',
    activeBorder: 'border-emerald-400',
    activeGlow: 'shadow-[0_0_30px_rgba(16,185,129,0.15)]',
  },
  {
    id: 'system_design',
    name: 'System Design',
    description: 'Architecture & Scalability',
    icon: '🏗️',
    gradient: 'from-violet-500/10 to-purple-500/10',
    border: 'border-violet-500/20',
    activeBorder: 'border-violet-400',
    activeGlow: 'shadow-[0_0_30px_rgba(139,92,246,0.15)]',
  },
  {
    id: 'hr',
    name: 'HR / Behavioral',
    description: 'Situational & Behavioral Questions',
    icon: '🎭',
    gradient: 'from-rose-500/10 to-pink-500/10',
    border: 'border-rose-500/20',
    activeBorder: 'border-rose-400',
    activeGlow: 'shadow-[0_0_30px_rgba(244,63,94,0.15)]',
  },
];

const PERSONALITIES = [
  {
    id: 'friendly',
    name: 'Friendly',
    description: 'Supportive, hints provided, focus on learning',
    emoji: '😊',
    color: 'text-emerald-400',
    activeBg: 'bg-emerald-500/10',
    activeBorder: 'border-emerald-500/40',
  },
  {
    id: 'strict',
    name: 'Strict (FAANG)',
    description: 'No hints, deep follow-ups, high standards',
    emoji: '🎯',
    color: 'text-rose-400',
    activeBg: 'bg-rose-500/10',
    activeBorder: 'border-rose-500/40',
  },
  {
    id: 'hr',
    name: 'HR Interviewer',
    description: 'Behavioral focus, STAR method, communication skills',
    emoji: '💼',
    color: 'text-violet-400',
    activeBg: 'bg-violet-500/10',
    activeBorder: 'border-violet-500/40',
  },
];

const DIFFICULTIES = [
  { id: 'easy', name: 'Easy', duration: 180, durationLabel: '3 min', color: 'text-emerald-400', desc: 'Relaxed pace, fundamental questions' },
  { id: 'moderate', name: 'Moderate', duration: 300, durationLabel: '5 min', color: 'text-amber-400', desc: 'Balanced pace, intermediate depth' },
  { id: 'professional', name: 'Professional', duration: 600, durationLabel: '10 min', color: 'text-rose-400', desc: 'Intense, expert-level questions' },
];

export default function SetupPage() {
  const state = useInterview();
  const dispatch = useInterviewDispatch();

  const [domain, setDomain] = useState('');
  const [personality, setPersonality] = useState('');
  const [difficulty, setDifficulty] = useState('moderate');
  const [apiKey, setApiKey] = useState('');
  const [isLoadingConfig, setIsLoadingConfig] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Load saved config and API key from backend
  useEffect(() => {
    (async () => {
      try {
        // Fetch API key from backend .env
        const key = await getApiKey();
        if (key) setApiKey(key);
      } catch {
        console.warn('Could not fetch API key from backend');
      }
      try {
        const config = await getConfig();
        if (config) {
          if (config.domain) setDomain(config.domain);
          if (config.personality) setPersonality(config.personality);
          if (config.difficulty) setDifficulty(config.difficulty);
        }
      } catch {
        // Backend not available
      }
      setIsLoadingConfig(false);
    })();
  }, []);

  const canStart = domain && personality && apiKey;

  const handleStart = async () => {
    if (!canStart) return;

    setIsSaving(true);

    // Save config to backend (or localStorage fallback)
    try {
      await saveConfig({ apiKey, domain, personality, difficulty });
    } catch {
      localStorage.setItem('interview_api_key', apiKey);
    }

    const selectedDifficulty = DIFFICULTIES.find(d => d.id === difficulty);
    dispatch({
      type: 'SET_CONFIG',
      payload: {
        apiKey,
        domain,
        personality,
        difficulty,
        status: 'interviewing',
        timerDuration: selectedDifficulty?.duration || 300,
        timerRemaining: selectedDifficulty?.duration || 300,
      },
    });

    setIsSaving(false);
  };

  return (
    <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-3xl space-y-10">
        {/* Hero */}
        <div className="text-center space-y-4 animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.06] text-xs text-white/40 font-medium tracking-wider uppercase mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            AI-Powered Interview Simulator
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight">
            <span className="gradient-text">Interview</span>
            <span className="text-white">AI</span>
          </h1>
          <p className="text-white/40 text-lg max-w-md mx-auto leading-relaxed">
            Practice with an AI interviewer that adapts to your skill level, 
            evaluates in real-time, and helps you improve.
          </p>
        </div>

        {/* Domain Selection */}
        <div className="space-y-4 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <label className="text-sm text-white/50 font-medium uppercase tracking-wider">
            Select Domain
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {DOMAINS.map(d => (
              <button
                key={d.id}
                onClick={() => setDomain(d.id)}
                className={`group relative p-4 rounded-2xl border text-left transition-all duration-300 cursor-pointer bg-gradient-to-br ${d.gradient} ${
                  domain === d.id 
                    ? `${d.activeBorder} ${d.activeGlow} scale-[1.02]` 
                    : `${d.border} hover:border-white/20 hover:scale-[1.01]`
                }`}
              >
                <div className="text-2xl mb-2">{d.icon}</div>
                <div className="text-sm font-semibold text-white/90">{d.name}</div>
                <div className="text-[11px] text-white/35 mt-0.5 leading-snug">{d.description}</div>
                {domain === d.id && (
                  <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-400" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Personality Selection */}
        <div className="space-y-4 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <label className="text-sm text-white/50 font-medium uppercase tracking-wider">
            Interviewer Style
          </label>
          <div className="grid grid-cols-3 gap-3">
            {PERSONALITIES.map(p => (
              <button
                key={p.id}
                onClick={() => setPersonality(p.id)}
                className={`group p-4 rounded-2xl border text-left transition-all duration-300 cursor-pointer ${
                  personality === p.id
                    ? `${p.activeBg} ${p.activeBorder}`
                    : 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.04] hover:border-white/10'
                }`}
              >
                <div className="text-2xl mb-2">{p.emoji}</div>
                <div className={`text-sm font-semibold ${personality === p.id ? p.color : 'text-white/80'}`}>
                  {p.name}
                </div>
                <div className="text-[11px] text-white/35 mt-0.5 leading-snug">{p.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Difficulty & Timer */}
        <div className="space-y-4 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <label className="text-sm text-white/50 font-medium uppercase tracking-wider">
            Difficulty & Duration
          </label>
          <div className="grid grid-cols-3 gap-3">
            {DIFFICULTIES.map(d => (
              <button
                key={d.id}
                onClick={() => setDifficulty(d.id)}
                className={`p-4 rounded-2xl border text-left transition-all duration-300 cursor-pointer ${
                  difficulty === d.id
                    ? 'bg-white/[0.06] border-white/20 shadow-lg'
                    : 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.04]'
                }`}
              >
                <div className={`text-sm font-bold ${d.color}`}>{d.name}</div>
                <div className="text-xs text-white/30 mt-0.5">{d.desc}</div>
                <div className="mt-2 flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 text-white/25" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" />
                  </svg>
                  <span className="text-xs font-mono text-white/40">{d.durationLabel}</span>
                </div>
              </button>
            ))}
          </div>
        </div>



        {/* Start Button */}
        <div className="flex justify-center pt-2 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
          <button
            onClick={handleStart}
            disabled={!canStart || isSaving}
            className="btn-primary text-lg px-10 py-4"
          >
            <span className="flex items-center gap-3">
              {isSaving ? (
                <>
                  <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Preparing...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  Start Interview
                </>
              )}
            </span>
          </button>
        </div>

        {/* Footer hint */}
        <div className="text-center text-[11px] text-white/15 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
          Supports voice input & output • Powered by Google Gemini
        </div>
      </div>
    </div>
  );
}
