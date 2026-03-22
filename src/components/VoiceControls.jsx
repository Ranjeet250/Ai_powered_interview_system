import { useState, useRef, useEffect, useCallback } from 'react';
import { useInterview, useInterviewDispatch } from '../context/InterviewContext';
import { startListening, stopListening, isSpeechRecognitionSupported } from '../services/voice';

export default function VoiceControls({ onTranscript }) {
  const { isListening } = useInterview();
  const dispatch = useInterviewDispatch();
  const [transcript, setTranscript] = useState('');
  const [bars, setBars] = useState(Array(12).fill(4));
  const animFrameRef = useRef(null);
  const supported = isSpeechRecognitionSupported();

  // Animate voice bars when listening
  useEffect(() => {
    if (isListening) {
      const animate = () => {
        setBars(prev => prev.map(() => Math.random() * 28 + 4));
        animFrameRef.current = requestAnimationFrame(animate);
      };
      // Slow down to ~15fps
      const interval = setInterval(() => {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = requestAnimationFrame(animate);
      }, 70);
      return () => {
        clearInterval(interval);
        cancelAnimationFrame(animFrameRef.current);
        setBars(Array(12).fill(4));
      };
    }
  }, [isListening]);

  const handleToggle = useCallback(() => {
    if (isListening) {
      stopListening();
      dispatch({ type: 'SET_LISTENING', payload: false });
      if (transcript) {
        onTranscript?.(transcript);
      }
    } else {
      setTranscript('');
      dispatch({ type: 'SET_LISTENING', payload: true });
      startListening(
        (text, isFinal) => {
          setTranscript(text);
          if (isFinal) {
            onTranscript?.(text);
          }
        },
        (finalText) => {
          dispatch({ type: 'SET_LISTENING', payload: false });
          if (finalText) {
            onTranscript?.(finalText);
          }
        },
        (error) => {
          dispatch({ type: 'SET_LISTENING', payload: false });
          console.error('Speech recognition error:', error);
        }
      );
    }
  }, [isListening, transcript, onTranscript, dispatch]);

  if (!supported) return null;

  return (
    <div className="flex items-center gap-3">
      {/* Voice visualizer bars */}
      {isListening && (
        <div className="flex items-center gap-0.5 h-8">
          {bars.map((height, i) => (
            <div
              key={i}
              className="voice-bar"
              style={{ height: `${height}px` }}
            />
          ))}
        </div>
      )}

      {/* Mic button */}
      <button
        onClick={handleToggle}
        className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
          isListening 
            ? 'bg-red-500/20 text-red-400 scale-110' 
            : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white'
        }`}
        title={isListening ? 'Stop recording' : 'Start recording'}
      >
        {isListening && (
          <>
            <span className="absolute inset-0 rounded-full border-2 border-red-400/50 animate-ping" />
            <span className="absolute inset-0 rounded-full border border-red-400/30" />
          </>
        )}
        <svg className="w-5 h-5 relative z-10" fill="currentColor" viewBox="0 0 24 24">
          {isListening ? (
            <rect x="6" y="6" width="12" height="12" rx="2" />
          ) : (
            <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm-1-9c0-.55.45-1 1-1s1 .45 1 1v6c0 .55-.45 1-1 1s-1-.45-1-1V5zm6 6c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
          )}
        </svg>
      </button>

      {/* Listening indicator */}
      {isListening && transcript && (
        <div className="max-w-48 text-xs text-white/50 truncate italic">
          "{transcript}"
        </div>
      )}
    </div>
  );
}
