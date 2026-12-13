import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  FolderKanban,
  HelpCircle,
  BarChart3,
  ThumbsUp,
  MessageSquareWarning
} from 'lucide-react';
import { useFaq } from '../context/FaqContext';
import { FaqManager } from './admin/FaqManager';
import { CategoryManager } from './admin/CategoryManager';
import { UnansweredPanel } from './admin/UnansweredPanel';
import { AnalyticsPanel } from './admin/AnalyticsPanel';

export function AdminDashboard() {
  const { categories, faqs, adminData, refreshPublic, refreshAdmin } = useFaq();
  const [activeTab, setActiveTab] = useState('faqs');
  const [prefillFaq, setPrefillFaq] = useState(null);

  const refreshAll = useCallback(async () => {
    await Promise.all([refreshPublic(), refreshAdmin()]);
  }, [refreshPublic, refreshAdmin]);

  useEffect(() => {
    refreshAdmin();
  }, [refreshAdmin]);

  const handleConvertToFaq = (unansweredItem) => {
    setPrefillFaq({
      question: unansweredItem.question,
      unansweredId: unansweredItem.id
    });
    setActiveTab('faqs');
  };

  const stats = adminData.stats || {
    totalFaqs: faqs.length,
    totalCategories: categories.length,
    totalAsked: faqs.reduce((s, f) => s + (f.askCount || 0), 0),
    helpfulRate: 100,
    openUnanswered: (adminData.unanswered || []).filter((u) => !u.resolved).length
  };

  const tabs = [
    { id: 'faqs', label: 'Manage FAQs', icon: BookOpen, count: faqs.length },
    { id: 'categories', label: 'Categories', icon: FolderKanban, count: categories.length },
    {
      id: 'unanswered',
      label: 'Unanswered',
      icon: HelpCircle,
      count: (adminData.unanswered || []).filter((u) => !u.resolved).length
    },
    { id: 'analytics', label: 'Popular & Support', icon: BarChart3 }
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
          Admin Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage FAQ articles, categories, unanswered user queries, and support insights.
        </p>
      </div>

      {/* Summary KPI Cards */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Total FAQs</span>
            <BookOpen className="h-4 w-4 text-sky-500" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {stats.totalFaqs}
          </p>
          <p className="mt-0.5 text-xs text-slate-400">Across {stats.totalCategories} categories</p>
        </div>

        <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Total Queries Answered</span>
            <BarChart3 className="h-4 w-4 text-blue-500" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {stats.totalAsked}
          </p>
          <p className="mt-0.5 text-xs text-slate-400">Matched by AI assistant</p>
        </div>

        <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Helpful Rating</span>
            <ThumbsUp className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {stats.helpfulRate}%
          </p>
          <p className="mt-0.5 text-xs text-slate-400">User satisfaction score</p>
        </div>

        <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Unanswered Queue</span>
            <MessageSquareWarning className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {stats.openUnanswered}
          </p>
          <p className="mt-0.5 text-xs text-slate-400">Pending admin review</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-sky-100 pb-3 dark:border-slate-800">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                isActive
                  ? 'bg-sky-600 text-white shadow-sm shadow-sky-500/20'
                  : 'bg-white text-slate-600 ring-1 ring-sky-100 hover:bg-sky-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-sky-50 text-sky-700 dark:bg-slate-800 dark:text-sky-300'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Tab Panel */}
      {activeTab === 'faqs' && (
        <FaqManager
          faqs={faqs}
          categories={categories}
          prefillFaq={prefillFaq}
          onClearPrefill={() => setPrefillFaq(null)}
          onRefresh={refreshAll}
        />
      )}

      {activeTab === 'categories' && (
        <CategoryManager categories={categories} faqs={faqs} onRefresh={refreshAll} />
      )}

      {activeTab === 'unanswered' && (
        <UnansweredPanel
          unanswered={adminData.unanswered || []}
          onConvertToFaq={handleConvertToFaq}
          onRefresh={refreshAll}
        />
      )}

      {activeTab === 'analytics' && (
        <AnalyticsPanel
          stats={adminData.stats}
          categories={categories}
          tickets={adminData.tickets || []}
          onRefresh={refreshAll}
        />
      )}
    </main>
  );
}
