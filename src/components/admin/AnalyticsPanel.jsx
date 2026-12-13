import { TrendingUp, CheckCircle2, Clock, Mail } from 'lucide-react';
import { faqApi } from '../../services/api';

export function AnalyticsPanel({ stats, categories, tickets, onRefresh }) {
  const catMap = new Map(categories.map((c) => [c.id, c.name]));
  const topFaqs = stats?.topFaqs || [];

  const handleToggleTicket = async (ticket) => {
    const nextStatus = ticket.status === 'open' ? 'resolved' : 'open';
    try {
      await faqApi.updateTicketStatus(ticket.id, nextStatus);
      await onRefresh();
    } catch {
      // ignore
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Frequently Asked Questions Leaderboard */}
      <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-sky-600" />
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h3>
        </div>
        <div className="space-y-3">
          {topFaqs.map((faq, idx) => {
            const totalFb = (faq.helpfulCount || 0) + (faq.notHelpfulCount || 0);
            const rate = totalFb > 0 ? Math.round(((faq.helpfulCount || 0) / totalFb) * 100) : 100;
            return (
              <div
                key={faq.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-800"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-xs font-bold text-sky-700 dark:bg-sky-950 dark:text-sky-300">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      {faq.question}
                    </p>
                    <p className="text-xs text-slate-400">
                      {catMap.get(faq.categoryId) || faq.categoryId} • {rate}% helpful
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-700 dark:bg-slate-800 dark:text-sky-300">
                  {faq.askCount || 0} asks
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Customer Support Tickets */}
      <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center gap-2">
          <Mail className="h-5 w-5 text-sky-600" />
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Customer Support Tickets ({tickets.length})
          </h3>
        </div>
        {tickets.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No support tickets submitted yet.
          </p>
        ) : (
          <div className="space-y-3">
            {tickets.map((t) => (
              <div
                key={t.id}
                className="rounded-xl border border-slate-100 p-3.5 dark:border-slate-800"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {t.name}
                    </span>
                    <span className="ml-2 text-xs text-slate-400">{t.email}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleTicket(t)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                      t.status === 'resolved'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300'
                    }`}
                  >
                    {t.status === 'resolved' ? (
                      <>
                        <CheckCircle2 className="h-3 w-3" />
                        Resolved
                      </>
                    ) : (
                      <>
                        <Clock className="h-3 w-3" />
                        Open
                      </>
                    )}
                  </button>
                </div>
                <p className="mt-1 text-xs font-medium text-sky-600 dark:text-sky-400">{t.topic}</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{t.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
