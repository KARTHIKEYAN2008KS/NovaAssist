import { Bot, User, ThumbsUp, ThumbsDown, Headphones, Sparkles } from 'lucide-react';

function formatTime(isoString) {
  try {
    return new Date(isoString).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return '';
  }
}

export function ChatMessage({
  message,
  onQuickReply,
  onFeedback,
  onContactSupport
}) {
  const isUser = message.sender === 'user';

  return (
    <div
      className={`animate-message-pop flex gap-2.5 ${
        isUser ? 'flex-row-reverse' : 'flex-row'
      }`}
    >
      {/* Avatar */}
      <div
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-xs ${
          isUser
            ? 'bg-sky-600 text-white'
            : 'bg-gradient-to-br from-sky-400 to-blue-600 text-white'
        }`}
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>

      {/* Bubble */}
      <div className={`flex max-w-[82%] flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-xs ${
            isUser
              ? 'rounded-tr-sm bg-gradient-to-br from-sky-500 to-blue-600 text-white'
              : 'rounded-tl-sm border border-sky-100 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
          }`}
        >
          {message.categoryName && (
            <div className="mb-1.5 inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700 dark:bg-sky-950/70 dark:text-sky-300">
              <Sparkles className="h-3 w-3" />
              <span>{message.categoryName}</span>
            </div>
          )}

          {message.matchedQuestion && (
            <p className="mb-1 text-xs font-semibold text-slate-900 dark:text-white">
              {message.matchedQuestion}
            </p>
          )}

          <p className="whitespace-pre-line">{message.text}</p>

          {/* Unanswered CTA */}
          {message.isUnanswered && (
            <div className="mt-3 border-t border-slate-100 pt-2.5 dark:border-slate-700">
              <button
                type="button"
                onClick={() => onContactSupport(message.originalQuery || '')}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-sky-700"
              >
                <Headphones className="h-3.5 w-3.5" />
                <span>Contact Customer Support</span>
              </button>
            </div>
          )}

          {/* Feedback on matched FAQ answers */}
          {message.faqId && (
            <div className="mt-2.5 flex items-center gap-2 border-t border-slate-100 pt-2 text-[11px] text-slate-500 dark:border-slate-700 dark:text-slate-400">
              <span>Helpful?</span>
              <button
                type="button"
                disabled={Boolean(message.feedback)}
                onClick={() => onFeedback(message.id, message.faqId, true)}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-medium transition ${
                  message.feedback === 'helpful'
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-slate-100 text-slate-600 hover:bg-sky-50 hover:text-sky-700 disabled:opacity-50 dark:bg-slate-700 dark:text-slate-300'
                }`}
              >
                <ThumbsUp className="h-3 w-3" />
                <span>Yes</span>
              </button>
              <button
                type="button"
                disabled={Boolean(message.feedback)}
                onClick={() => onFeedback(message.id, message.faqId, false)}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-medium transition ${
                  message.feedback === 'not-helpful'
                    ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-950/60 dark:text-rose-300'
                    : 'bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50 dark:bg-slate-700 dark:text-slate-300'
                }`}
              >
                <ThumbsDown className="h-3 w-3" />
                <span>No</span>
              </button>
            </div>
          )}
        </div>

        {/* Related / Quick-Reply Suggestions */}
        {message.suggestions?.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {message.suggestions.map((q) => (
              <button
                key={q.id || q}
                type="button"
                onClick={() => onQuickReply(q.question || q)}
                className="rounded-xl border border-sky-200 bg-sky-50/80 px-2.5 py-1 text-left text-xs font-medium text-sky-700 transition hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-300 dark:hover:bg-sky-900/60"
              >
                {q.question || q}
              </button>
            ))}
          </div>
        )}

        {/* Timestamp */}
        <span className="mt-1 px-1 text-[10px] text-slate-400 dark:text-slate-500">
          {formatTime(message.timestamp)}
        </span>
      </div>
    </div>
  );
}
