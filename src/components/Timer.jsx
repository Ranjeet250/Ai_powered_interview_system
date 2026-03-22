import { useEffect, useRef } from 'react';
import { useInterview, useInterviewDispatch } from '../context/InterviewContext';

export default function Timer() {
  const { timerRemaining, timerRunning, status } = useInterview();
  const dispatch = useInterviewDispatch();
  const intervalRef = useRef(null);

  useEffect(() => {
    if (timerRunning && status === 'interviewing') {
      intervalRef.current = setInterval(() => {
        dispatch({ type: 'TICK_TIMER' });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [timerRunning, status, dispatch]);

  useEffect(() => {
    if (timerRemaining <= 0 && timerRunning) {
      dispatch({ type: 'STOP_TIMER' });
    }
  }, [timerRemaining, timerRunning, dispatch]);

  const minutes = Math.floor(timerRemaining / 60);
  const seconds = timerRemaining % 60;
  const totalDuration = useInterview().timerDuration;
  const percentage = (timerRemaining / totalDuration) * 100;

  let timerClass = 'timer-safe';
  if (percentage <= 20) timerClass = 'timer-danger';
  else if (percentage <= 50) timerClass = 'timer-warning';

  const circumference = 2 * Math.PI * 20;
  const dashOffset = circumference * (1 - timerRemaining / totalDuration);

  return (
    <div className="flex items-center gap-3">
      <div className="relative w-12 h-12">
        <svg className="w-12 h-12 score-ring" viewBox="0 0 44 44">
          <circle className="score-ring-bg" cx="22" cy="22" r="20" strokeWidth="2.5" />
          <circle
            className="score-ring-fill"
            cx="22" cy="22" r="20"
            strokeWidth="2.5"
            stroke={percentage > 50 ? '#10b981' : percentage > 20 ? '#f59e0b' : '#ef4444'}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-[10px] font-mono font-semibold" style={{ color: percentage > 50 ? '#10b981' : percentage > 20 ? '#f59e0b' : '#ef4444' }}>
            {minutes}:{seconds.toString().padStart(2, '0')}
          </span>
        </div>
      </div>
      {timerRemaining <= 0 && (
        <span className="text-xs text-red-400 font-medium animate-pulse">Time's up!</span>
      )}
    </div>
  );
}
