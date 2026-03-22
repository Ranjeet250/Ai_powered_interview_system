import { useState, useRef, useEffect, useCallback } from 'react';
import { useInterview, useInterviewDispatch } from '../context/InterviewContext';
import { startInterview, evaluateAndContinue, generateFinalReport } from '../services/gemini';
import { speak, cancelSpeech } from '../services/voice';
import ChatMessage from '../components/ChatMessage';
import VoiceControls from '../components/VoiceControls';
import Timer from '../components/Timer';

export default function InterviewPage() {
  const state = useInterview();
  const dispatch = useInterviewDispatch();
  const { 
    apiKey, domain, personality, difficulty,
    messages, conversationHistory, questionNumber,
    isLoading, speakerEnabled, timerRemaining, status
  } = state;

  const [input, setInput] = useState('');
  const [started, setStarted] = useState(false);
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Start interview on mount
  useEffect(() => {
    if (!started) {
      setStarted(true);
      handleStartInterview();
    }
  }, []);

  // Auto-end interview when timer runs out
  useEffect(() => {
    if (timerRemaining <= 0 && status === 'interviewing' && !isLoading) {
      handleEndInterview();
    }
  }, [timerRemaining, status, isLoading]);

  const handleStartInterview = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      const result = await startInterview(apiKey, domain, personality, difficulty);
      const { greeting, question } = result.parsed;

      const fullMessage = greeting + '\n\n' + question;

      // Set up conversation history for Gemini
      const history = [
        { role: 'user', parts: [{ text: result.systemPrompt + '\n\nStart the interview now. Greet the candidate briefly in 1-2 sentences based on your personality mode, then ask the FIRST interview question.\n\nRespond in this JSON format:\n{\n  "greeting": "Your brief greeting",\n  "question": "Your first interview question",\n  "questionNumber": 1\n}\n\nIMPORTANT: Respond with valid JSON only. No markdown formatting.' }] },
        { role: 'model', parts: [{ text: result.raw }] },
      ];

      dispatch({
        type: 'START_INTERVIEW',
        payload: { conversationHistory: history, systemPrompt: result.systemPrompt },
      });

      dispatch({
        type: 'ADD_MESSAGE',
        payload: { type: 'interviewer', content: fullMessage },
      });

      dispatch({ type: 'SET_LOADING', payload: false });

      // Speak the greeting + question
      if (speakerEnabled) {
        dispatch({ type: 'SET_SPEAKING', payload: true });
        speak(fullMessage, () => dispatch({ type: 'SET_SPEAKING', payload: false }));
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const handleSubmit = async (userAnswer) => {
    if (!userAnswer?.trim() || isLoading) return;

    const answer = userAnswer.trim();
    setInput('');

    // Add user message
    dispatch({ type: 'ADD_MESSAGE', payload: { type: 'user', content: answer } });
    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      const result = await evaluateAndContinue(apiKey, conversationHistory, answer, questionNumber);
      const { feedback, score, followUp, weaknessObserved, suggestion } = result.parsed;

      // Update conversation history
      const updatedHistory = [
        ...conversationHistory,
        { role: 'user', parts: [{ text: answer }] },
        { role: 'model', parts: [{ text: result.raw }] },
      ];
      dispatch({ type: 'UPDATE_CONVERSATION_HISTORY', payload: updatedHistory });

      // Add evaluation message
      dispatch({
        type: 'ADD_MESSAGE',
        payload: {
          type: 'evaluation',
          feedback,
          score,
          followUp,
          weakness: weaknessObserved,
          suggestion,
        },
      });

      // Track score
      dispatch({ type: 'ADD_SCORE', payload: score });

      dispatch({ type: 'SET_LOADING', payload: false });

      // Speak the follow-up question
      if (speakerEnabled && followUp) {
        dispatch({ type: 'SET_SPEAKING', payload: true });
        speak(followUp, () => dispatch({ type: 'SET_SPEAKING', payload: false }));
      }

      // Check if we should auto-end (7 questions done)
      if (questionNumber >= 7) {
        setTimeout(() => handleEndInterview(), 2000);
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const handleEndInterview = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'STOP_TIMER' });
    cancelSpeech();

    try {
      const report = await generateFinalReport(apiKey, conversationHistory);
      dispatch({ type: 'COMPLETE_INTERVIEW', payload: report });
    } catch (error) {
      // Generate a basic report from collected scores if API fails
      const avgScore = state.scores.length > 0
        ? state.scores.reduce((a, b) => a + b, 0) / state.scores.length
        : 0;
      dispatch({
        type: 'COMPLETE_INTERVIEW',
        payload: {
          overallScore: Math.round(avgScore * 10) / 10,
          strengths: ['Completed the interview session'],
          weaknesses: ['Could not generate detailed report'],
          areasToImprove: ['Try again with a stable connection'],
          suggestedTopics: [],
          finalComments: 'The interview report could not be fully generated. Your average score was ' + avgScore.toFixed(1) + '/10.',
        },
      });
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(input);
    }
  };

  const handleVoiceTranscript = useCallback((text) => {
    if (text?.trim()) {
      setInput(text);
      // Auto-submit voice input after a brief delay
      setTimeout(() => handleSubmit(text), 300);
    }
  }, [conversationHistory, questionNumber, isLoading]);

  const domainLabels = { dsa: 'DSA', mern: 'MERN Stack', system_design: 'System Design', hr: 'HR/Behavioral' };
  const personalityLabels = { friendly: '😊 Friendly', strict: '🎯 Strict', hr: '💼 HR' };

  return (
    <div className="relative z-10 h-screen flex flex-col">
      {/* Top Bar */}
      <div className="flex-shrink-0 border-b border-white/[0.06] bg-surface-950/80 backdrop-blur-xl">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-bold gradient-text">InterviewAI</h1>
            <div className="hidden sm:flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/[0.04] text-white/40 border border-white/[0.06]">
                {domainLabels[domain] || domain}
              </span>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/[0.04] text-white/40 border border-white/[0.06]">
                {personalityLabels[personality] || personality}
              </span>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/[0.04] text-white/40 border border-white/[0.06]">
                Q{questionNumber}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Timer />

            {/* Speaker Toggle */}
            <button
              onClick={() => {
                if (speakerEnabled) cancelSpeech();
                dispatch({ type: 'TOGGLE_SPEAKER' });
              }}
              className={`p-2 rounded-lg transition-all ${
                speakerEnabled ? 'text-amber-400 bg-amber-400/10' : 'text-white/30 bg-white/[0.03]'
              }`}
              title={speakerEnabled ? 'Mute interviewer voice' : 'Enable interviewer voice'}
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                {speakerEnabled ? (
                  <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
                ) : (
                  <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
                )}
              </svg>
            </button>

            {/* End Interview Button */}
            <button
              onClick={handleEndInterview}
              disabled={isLoading}
              className="btn-secondary text-xs px-3 py-2 text-red-400/70 border-red-500/20 hover:bg-red-500/10 hover:border-red-500/30"
            >
              End Interview
            </button>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.map((msg, i) => (
            <ChatMessage key={i} message={msg} />
          ))}
          {isLoading && <ChatMessage message={{ type: 'loading' }} />}
          {state.error && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-300">
              <span className="font-medium">Error:</span> {state.error}
              <button
                onClick={() => dispatch({ type: 'SET_ERROR', payload: null })}
                className="ml-3 text-xs text-red-400 underline"
              >
                Dismiss
              </button>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="flex-shrink-0 border-t border-white/[0.06] bg-surface-950/80 backdrop-blur-xl">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex items-end gap-3">
            <VoiceControls onTranscript={handleVoiceTranscript} />

            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={timerRemaining <= 0 ? "Time's up! Interview ending..." : "Type your answer... (Enter to send)"}
                disabled={isLoading || timerRemaining <= 0}
                rows={1}
                className="input-glass resize-none min-h-[48px] max-h-32 pr-12"
                style={{ height: 'auto' }}
                onInput={e => {
                  e.target.style.height = 'auto';
                  e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px';
                }}
              />
              <button
                onClick={() => handleSubmit(input)}
                disabled={!input.trim() || isLoading}
                className="absolute right-2 bottom-2 p-2 rounded-lg bg-gradient-to-r from-amber-500 to-rose-500 text-white disabled:opacity-30 transition-opacity hover:opacity-90"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                </svg>
              </button>
            </div>
          </div>

          {/* Mobile info bar */}
          <div className="sm:hidden flex items-center justify-center gap-3 mt-2 text-[10px] text-white/25">
            <span>{domainLabels[domain]}</span>
            <span>•</span>
            <span>{personalityLabels[personality]}</span>
            <span>•</span>
            <span>Q{questionNumber}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
