import { useEffect, useState, useRef } from 'react';

export default function ScoreGauge({ score, maxScore = 10, size = 160, label = 'Overall Score' }) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = animatedScore / maxScore;
  const dashOffset = circumference * (1 - percentage);
  const animRef = useRef(null);

  useEffect(() => {
    let start = 0;
    const duration = 1500;
    const startTime = performance.now();

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(eased * score);

      if (progress < 1) {
        animRef.current = requestAnimationFrame(animate);
      }
    };

    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [score]);

  const getColor = () => {
    if (score >= 8) return { stroke: 'url(#gauge-green)', text: '#10b981' };
    if (score >= 5) return { stroke: 'url(#gauge-amber)', text: '#f59e0b' };
    return { stroke: 'url(#gauge-red)', text: '#ef4444' };
  };

  const colors = getColor();

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="score-ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <defs>
            <linearGradient id="gauge-green" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
            <linearGradient id="gauge-amber" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#f43f5e" />
            </linearGradient>
            <linearGradient id="gauge-red" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
          </defs>
          <circle
            className="score-ring-bg"
            cx={size / 2} cy={size / 2} r={radius}
            strokeWidth="8"
          />
          <circle
            className="score-ring-fill"
            cx={size / 2} cy={size / 2} r={radius}
            strokeWidth="8"
            stroke={colors.stroke}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold font-mono" style={{ color: colors.text }}>
            {animatedScore.toFixed(1)}
          </span>
          <span className="text-xs text-white/30 mt-1">/ {maxScore}</span>
        </div>
      </div>
      <span className="text-sm text-white/50 font-medium">{label}</span>
    </div>
  );
}
