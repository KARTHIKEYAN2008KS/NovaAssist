import { Bot, LayoutDashboard, BookOpen, Sun, Moon, Headphones, MessageSquareText } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useFaq } from '../context/FaqContext';

export function Navbar({ activeView, onNavigate }) {
  const { theme, toggleTheme } = useTheme();
  const { setIsChatOpen, openSupport, dataMode } = useFaq();

  return (
    <header className="sticky top-0 z-30 border-b border-sky-100/80 bg-white/85 backdrop-blur-lg transition-colors dark:border-slate-800 dark:bg-slate-950/85">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-md shadow-sky-500/25">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                NovaAssist
              </span>
              <span
                title={
                  dataMode === 'api'
                    ? 'Connected to Express API'
                    : 'Running with local browser storage'
                }
                className="hidden rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700 ring-1 ring-sky-200 sm:inline-block dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-800"
              >
                {dataMode === 'api' ? 'Live API' : 'Local Mode'}
              </span>
            </div>
            <p className="hidden text-xs text-slate-500 sm:block dark:text-slate-400">
              AI-Powered FAQ & Support Hub
            </p>
          </div>
        </button>

        {/* View Switcher */}
        <nav className="flex items-center gap-1 rounded-xl bg-sky-50/80 p-1 ring-1 ring-sky-100 dark:bg-slate-900 dark:ring-slate-800">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
              activeView === 'home'
                ? 'bg-white text-sky-700 shadow-sm dark:bg-slate-800 dark:text-sky-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span className="hidden sm:inline">Help Center</span>
            <span className="sm:hidden">FAQs</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
              activeView === 'admin'
                ? 'bg-white text-sky-700 shadow-sm dark:bg-slate-800 dark:text-sky-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span className="hidden sm:inline">Admin Dashboard</span>
            <span className="sm:hidden">Admin</span>
          </button>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openSupport()}
            className="hidden items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-50 md:inline-flex dark:border-slate-700 dark:bg-slate-900 dark:text-sky-300 dark:hover:bg-slate-800"
          >
            <Headphones className="h-4 w-4" />
            <span>Contact Support</span>
          </button>

          <button
            type="button"
            onClick={() => setIsChatOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm shadow-sky-500/25 transition hover:from-sky-600 hover:to-blue-700"
          >
            <MessageSquareText className="h-4 w-4" />
            <span className="hidden sm:inline">Ask AI</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
