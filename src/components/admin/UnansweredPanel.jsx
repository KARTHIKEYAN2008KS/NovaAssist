import { PlusCircle, Trash2, CheckCircle2, HelpCircle } from 'lucide-react';
import { faqApi } from '../../services/api';

export function UnansweredPanel({ unanswered, onConvertToFaq, onRefresh }) {
  const handleDelete = async (id) => {
    try {
      await faqApi.deleteUnanswered(id);
      await onRefresh();
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Questions asked in the chatbot that did not match an existing FAQ. Convert them into
        published FAQs to teach Nova new answers.
      </p>

      <div className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        {unanswered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No unanswered questions logged yet. Great job!
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {unanswered.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.resolved ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" />
                        Resolved
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                        <HelpCircle className="h-3 w-3" />
                        Needs Answer
                      </span>
                    )}
                    <span className="text-xs text-slate-400">
                      Asked {item.askedCount}× • Last asked{' '}
                      {new Date(item.lastAskedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="font-medium text-slate-900 dark:text-white">{item.question}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {!item.resolved && (
                    <button
                      type="button"
                      onClick={() => onConvertToFaq(item)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700"
                    >
                      <PlusCircle className="h-3.5 w-3.5" />
                      <span>Convert to FAQ</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    aria-label="Delete unanswered entry"
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:text-slate-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
