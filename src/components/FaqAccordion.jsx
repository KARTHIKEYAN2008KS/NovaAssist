import { useState } from 'react';
import {
  ChevronDown,
  ThumbsUp,
  ThumbsDown,
  MessageSquareText,
  SearchX,
  Headphones
} from 'lucide-react';
import { useFaq } from '../context/FaqContext';
import { faqApi } from '../services/api';

export function FaqAccordion({ faqs, categories, selectedCategory, searchQuery, onResetFilters }) {
  const { askInChat, openSupport, refreshPublic } = useFaq();
  const [openId, setOpenId] = useState(null);
  const [feedbackMap, setFeedbackMap] = useState({});

  const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));

  const filteredFaqs = faqs.filter((faq) => {
    if (selectedCategory !== 'all' && faq.categoryId !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchQ = faq.question.toLowerCase().includes(q);
      const matchA = faq.answer.toLowerCase().includes(q);
      const matchK = (faq.keywords || []).some((k) => k.toLowerCase().includes(q));
      return matchQ || matchA || matchK;
    }
    return true;
  });

  const handleFeedback = async (faqId, helpful) => {
    if (feedbackMap[faqId]) return;
    setFeedbackMap((prev) => ({ ...prev, [faqId]: helpful ? 'helpful' : 'not-helpful' }));
    try {
      await faqApi.sendFeedback(faqId, helpful);
      refreshPublic();
    } catch {
      // optimistic UI preserved
    }
  };

  const activeCategoryName =
    selectedCategory === 'all'
      ? 'All Categories'
      : categoryNameById.get(selectedCategory) || 'Selected Category';

  return (
    <section aria-labelledby="faqs-heading" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="faqs-heading"
            className="font-display text-xl font-bold text-slate-900 sm:text-2xl dark:text-white"
          >
            {activeCategoryName}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Showing {filteredFaqs.length} {filteredFaqs.length === 1 ? 'question' : 'questions'}
            {searchQuery.trim() ? ` matching "${searchQuery.trim()}"` : ''}
          </p>
        </div>
        {(selectedCategory !== 'all' || searchQuery.trim()) && (
          <button
            type="button"
            onClick={onResetFilters}
            className="text-sm font-medium text-sky-600 hover:text-sky-700 dark:text-sky-400"
          >
            Reset filters
          </button>
        )}
      </div>

      {filteredFaqs.length === 0 ? (
        <div className="rounded-3xl border border-sky-100 bg-white p-10 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 dark:bg-sky-950 dark:text-sky-400">
            <SearchX className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            No matching FAQs found
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
            Try asking our AI Chatbot directly or reach out to our human support team for assistance.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => askInChat(searchQuery)}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700"
            >
              <MessageSquareText className="h-4 w-4" />
              <span>Ask Nova AI</span>
            </button>
            <button
              type="button"
              onClick={() => openSupport(searchQuery)}
              className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-white px-4 py-2 text-sm font-semibold text-sky-700 transition hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-800 dark:text-sky-300"
            >
              <Headphones className="h-4 w-4" />
              <span>Contact Support</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredFaqs.map((faq) => {
            const isOpen = openId === faq.id;
            const voted = feedbackMap[faq.id];
            return (
              <div
                key={faq.id}
                className={`overflow-hidden rounded-2xl border transition-all ${
                  isOpen
                    ? 'border-sky-300 bg-white shadow-md shadow-sky-500/5 dark:border-sky-700 dark:bg-slate-900'
                    : 'border-sky-100 bg-white hover:border-sky-200 dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-slate-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <div className="space-y-1">
                    <span className="inline-block rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700 dark:bg-sky-950/70 dark:text-sky-300">
                      {categoryNameById.get(faq.categoryId) || 'General'}
                    </span>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                      {faq.question}
                    </h3>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-sky-600' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="border-t border-sky-50 px-5 pb-5 pt-4 dark:border-slate-800">
                    <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                      {faq.answer}
                    </p>

                    {faq.keywords?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {faq.keywords.map((kw) => (
                          <span
                            key={kw}
                            className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                          >
                            #{kw}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>Was this helpful?</span>
                        <button
                          type="button"
                          disabled={Boolean(voted)}
                          onClick={() => handleFeedback(faq.id, true)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium transition ${
                            voted === 'helpful'
                              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-slate-100 text-slate-600 hover:bg-sky-50 hover:text-sky-700 disabled:opacity-50 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          <ThumbsUp className="h-3.5 w-3.5" />
                          <span>Helpful ({faq.helpfulCount || 0})</span>
                        </button>
                        <button
                          type="button"
                          disabled={Boolean(voted)}
                          onClick={() => handleFeedback(faq.id, false)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium transition ${
                            voted === 'not-helpful'
                              ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-950/60 dark:text-rose-300'
                              : 'bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          <ThumbsDown className="h-3.5 w-3.5" />
                          <span>Not Helpful</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => askInChat(faq.question)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:text-sky-700 dark:text-sky-400"
                      >
                        <MessageSquareText className="h-3.5 w-3.5" />
                        <span>Discuss in Chatbot</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
