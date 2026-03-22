export default function ChatMessage({ message }) {
  const { type, content, feedback, score, followUp, weakness, suggestion } = message;

  if (type === 'interviewer') {
    return (
      <div className="message-enter flex gap-3 max-w-[85%]">
        {/* Avatar */}
        <div className="flex-shrink-0 w-9 h-9 rounded-full bg-gradient-to-br from-amber-500/20 to-rose-500/20 border border-amber-500/20 flex items-center justify-center mt-1">
          <svg className="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
          </svg>
        </div>

        <div className="flex-1 space-y-2">
          <div className="glass-card-static p-4">
            <p className="text-sm leading-relaxed text-white/90 whitespace-pre-wrap">{content}</p>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'user') {
    return (
      <div className="message-enter flex justify-end">
        <div className="max-w-[80%] p-4 rounded-2xl rounded-br-sm bg-gradient-to-r from-violet-600/20 to-blue-600/20 border border-violet-500/15">
          <p className="text-sm leading-relaxed text-white/90 whitespace-pre-wrap">{content}</p>
        </div>
      </div>
    );
  }

  if (type === 'evaluation') {
    return (
      <div className="message-enter flex gap-3 max-w-[90%]">
        <div className="flex-shrink-0 w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-500/20 flex items-center justify-center mt-1">
          <svg className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 24 24">
            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 3c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm7 13H5v-.23c0-.62.28-1.2.76-1.58C7.47 15.82 9.64 15 12 15s4.53.82 6.24 2.19c.48.38.76.97.76 1.58V19z" />
          </svg>
        </div>

        <div className="flex-1 space-y-3">
          {/* Score Badge */}
          <div className="flex items-center gap-3">
            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono font-bold ${
              score >= 8 ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' :
              score >= 5 ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20' :
              'bg-red-500/15 text-red-400 border border-red-500/20'
            }`}>
              <span className="text-base">{score >= 8 ? '🎯' : score >= 5 ? '📝' : '⚠️'}</span>
              {score}/10
            </div>
            <span className="text-[11px] text-white/30 uppercase tracking-wider font-medium">Evaluation</span>
          </div>

          {/* Feedback Card */}
          <div className="glass-card-static p-4 space-y-3">
            {feedback && (
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <span className="text-emerald-400 text-xs mt-0.5">✓</span>
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-white/30 font-medium">Correctness</span>
                    <p className="text-xs text-white/70 mt-0.5">{feedback.correctness}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-blue-400 text-xs mt-0.5">◆</span>
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-white/30 font-medium">Depth</span>
                    <p className="text-xs text-white/70 mt-0.5">{feedback.depth}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-violet-400 text-xs mt-0.5">◉</span>
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-white/30 font-medium">Communication</span>
                    <p className="text-xs text-white/70 mt-0.5">{feedback.communication}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Weakness observation */}
          {weakness && (
            <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/10">
              <span className="text-[11px] uppercase tracking-wider text-amber-400/70 font-medium">⚡ Observed Weakness</span>
              <p className="text-xs text-amber-300/80 mt-1">{weakness}</p>
              {suggestion && (
                <p className="text-xs text-white/50 mt-1">💡 {suggestion}</p>
              )}
            </div>
          )}

          {/* Follow-up question */}
          {followUp && (
            <div className="glass-card-static p-4 border-l-2 border-amber-500/30">
              <span className="text-[11px] uppercase tracking-wider text-white/30 font-medium block mb-1">Next Question</span>
              <p className="text-sm text-white/90 leading-relaxed">{followUp}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (type === 'loading') {
    return (
      <div className="message-enter flex gap-3">
        <div className="flex-shrink-0 w-9 h-9 rounded-full bg-gradient-to-br from-amber-500/20 to-rose-500/20 border border-amber-500/20 flex items-center justify-center">
          <svg className="w-4 h-4 text-amber-400 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
        <div className="glass-card-static px-5 py-3 flex items-center gap-2">
          <div className="flex gap-1">
            <span className="w-2 h-2 bg-amber-400/50 rounded-full" style={{ animation: 'typing-dot 1.4s ease-in-out infinite' }} />
            <span className="w-2 h-2 bg-rose-400/50 rounded-full" style={{ animation: 'typing-dot 1.4s ease-in-out 0.2s infinite' }} />
            <span className="w-2 h-2 bg-violet-400/50 rounded-full" style={{ animation: 'typing-dot 1.4s ease-in-out 0.4s infinite' }} />
          </div>
          <span className="text-xs text-white/30 ml-1">Evaluating...</span>
        </div>
      </div>
    );
  }

  return null;
}
