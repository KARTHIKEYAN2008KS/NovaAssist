import { Search, Sparkles, X, ArrowRight } from 'lucide-react';
import { useFaq } from '../context/FaqContext';

export function HeroSection({ searchQuery, onSearchChange }) {
  const { faqs, askInChat } = useFaq();

  // Dynamically derive top popular quick-prompt questions from loaded FAQs
  const popularPrompts = [...faqs]
    .sort((a, b) => (b.askCount || 0) - (a.askCount || 0))
    .slice(0, 3);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      askInChat(searchQuery);
    } else {
      askInChat();
    }
  };

  return (
    <section className="relative overflow-hidden border-b border-sky-100 bg-gradient-to-b from-sky-50/90 via-white to-white py-12 sm:py-16 dark:border-slate-800/80 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
      {/* Subtle decorative light-blue glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-sky-200/40 blur-3xl dark:bg-sky-900/20"
      />

      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-sky-700 shadow-xs dark:border-sky-800/70 dark:bg-slate-900/80 dark:text-sky-300">
          <Sparkles className="h-3.5 w-3.5 text-sky-500" />
          <span>Instant AI Answers • 24/7 Self-Service Knowledge Hub</span>
        </div>

        <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
          How can we{' '}
          <span className="bg-gradient-to-r from-sky-500 to-blue-600 bg-clip-text text-transparent">
            help you today?
          </span>
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 sm:text-lg dark:text-slate-300">
          Search our curated knowledge base below or chat directly with Nova, our intelligent FAQ
          assistant, for real-time answers.
        </p>

        {/* Search + Ask AI Bar */}
        <form onSubmit={handleSubmit} className="mx-auto mt-8 max-w-2xl">
          <div className="flex flex-col gap-2 rounded-2xl border border-sky-200 bg-white p-2 shadow-lg shadow-sky-500/10 transition focus-within:border-sky-400 focus-within:ring-4 focus-within:ring-sky-100 sm:flex-row sm:items-center dark:border-slate-700 dark:bg-slate-900 dark:shadow-none dark:focus-within:border-sky-500 dark:focus-within:ring-sky-950">
            <div className="flex flex-1 items-center gap-3 px-3">
              <Search className="h-5 w-5 shrink-0 text-sky-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search FAQs or type a question (e.g. pricing, reset password, API)..."
                aria-label="Search FAQs"
                className="w-full bg-transparent py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none sm:text-base dark:text-white dark:placeholder-slate-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-sky-600 hover:to-blue-700"
            >
              <span>Ask Chatbot</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>

        {/* Dynamic Popular Quick Prompts */}
        {popularPrompts.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="font-medium text-slate-500 dark:text-slate-400">Popular:</span>
            {popularPrompts.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => askInChat(item.question)}
                className="rounded-full border border-sky-200/80 bg-white px-3 py-1.5 text-slate-700 shadow-2xs transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-sky-700 dark:hover:bg-slate-800 dark:hover:text-sky-300"
              >
                {item.question}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
