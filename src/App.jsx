import { useState } from 'react';
import { Headphones, MessageSquareText, AlertTriangle, Bot } from 'lucide-react';
import { ThemeProvider } from './context/ThemeContext';
import { FaqProvider, useFaq } from './context/FaqContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CategoryExplorer } from './components/CategoryExplorer';
import { FaqAccordion } from './components/FaqAccordion';
import { AdminDashboard } from './components/AdminDashboard';
import { ChatbotWidget } from './components/ChatbotWidget';
import { ContactSupportModal } from './components/ContactSupportModal';

function AppShell() {
  const {
    categories,
    faqs,
    loading,
    error,
    refreshPublic,
    setIsChatOpen,
    openSupport
  } = useFaq();

  const [activeView, setActiveView] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fbff] text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Navbar activeView={activeView} onNavigate={setActiveView} />

      {error && (
        <div className="mx-auto mt-4 flex w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex w-full items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={refreshPublic}
              className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {activeView === 'home' ? (
        <div className="flex-1">
          <HeroSection searchQuery={searchQuery} onSearchChange={setSearchQuery} />

          {loading ? (
            <div className="mx-auto max-w-7xl space-y-4 px-4 py-12 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="h-28 animate-pulse rounded-2xl border border-sky-100 bg-white dark:border-slate-800 dark:bg-slate-900"
                  />
                ))}
              </div>
            </div>
          ) : (
            <>
              <CategoryExplorer
                categories={categories}
                faqs={faqs}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
              />

              <FaqAccordion
                faqs={faqs}
                categories={categories}
                selectedCategory={selectedCategory}
                searchQuery={searchQuery}
                onResetFilters={handleResetFilters}
              />
            </>
          )}

          {/* Support CTA Banner */}
          <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-sky-200 bg-gradient-to-r from-sky-500 to-blue-600 p-7 text-white shadow-xl shadow-sky-500/15 sm:flex-row sm:items-center sm:p-10">
              <div className="max-w-xl">
                <h2 className="font-display text-2xl font-bold">
                  Still have questions?
                </h2>
                <p className="mt-1.5 text-sm text-sky-100 sm:text-base">
                  Chat with Nova AI for instant troubleshooting or send a direct message to our
                  customer support team.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setIsChatOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-sky-700 shadow-sm transition hover:bg-sky-50"
                >
                  <MessageSquareText className="h-4 w-4" />
                  <span>Open AI Chat</span>
                </button>
                <button
                  type="button"
                  onClick={() => openSupport()}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
                >
                  <Headphones className="h-4 w-4" />
                  <span>Contact Support</span>
                </button>
              </div>
            </div>
          </section>
        </div>
      ) : (
        <div className="flex-1">
          <AdminDashboard />
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-sky-100 bg-white py-6 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-sky-500" />
            <span className="font-semibold text-slate-700 dark:text-slate-200">NovaAssist</span>
            <span>• AI-Powered FAQ Knowledge Hub</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveView('home')}
              className="hover:text-sky-600 dark:hover:text-sky-400"
            >
              Knowledge Base
            </button>
            <button
              type="button"
              onClick={() => setActiveView('admin')}
              className="hover:text-sky-600 dark:hover:text-sky-400"
            >
              Admin Dashboard
            </button>
            <button
              type="button"
              onClick={() => openSupport()}
              className="hover:text-sky-600 dark:hover:text-sky-400"
            >
              Support
            </button>
          </div>
        </div>
      </footer>

      <ChatbotWidget />
      <ContactSupportModal />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <FaqProvider>
        <AppShell />
      </FaqProvider>
    </ThemeProvider>
  );
}
