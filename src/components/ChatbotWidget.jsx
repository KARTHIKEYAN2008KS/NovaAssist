import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  X,
  Send,
  Trash2,
  Maximize2,
  Minimize2,
  Sparkles,
  MessageCircle,
  Headphones
} from 'lucide-react';
import { useFaq } from '../context/FaqContext';
import { faqApi } from '../services/api';
import { ChatMessage } from './ChatMessage';

const SESSION_KEY = 'novaassist_chat_session_v1';

function readSessionMessages() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function ChatbotWidget() {
  const {
    categories,
    faqs,
    isChatOpen,
    setIsChatOpen,
    queuedChatQuestion,
    clearQueuedQuestion,
    openSupport,
    refreshPublic
  } = useFaq();

  const [messages, setMessages] = useState(readSessionMessages);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedChatCategory, setSelectedChatCategory] = useState('all');

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Persist session chat history
  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(messages));
    } catch {
      // ignore
    }
  }, [messages]);

  // Scroll to bottom when messages or typing state changes
  useEffect(() => {
    if (isChatOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isChatOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isChatOpen) {
      setTimeout(() => inputRef.current?.focus(), 180);
    }
  }, [isChatOpen]);

  const sendMessage = async (text) => {
    const clean = String(text || '').trim();
    if (!clean || isTyping) return;

    const userMsg = {
      id: `msg-${Date.now()}-u`,
      sender: 'user',
      text: clean,
      timestamp: new Date().toISOString()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const [{ data }] = await Promise.all([
        faqApi.askChatbot(clean),
        new Promise((resolve) => setTimeout(resolve, 420))
      ]);

      const botMsg = {
        id: `msg-${Date.now()}-b`,
        sender: 'bot',
        text: data.reply,
        timestamp: new Date().toISOString(),
        faqId: data.faq?.id || null,
        matchedQuestion: data.faq?.question || null,
        categoryName: data.categoryName || null,
        isUnanswered: data.type === 'unanswered',
        originalQuery: data.type === 'unanswered' ? clean : null,
        suggestions: data.related || [],
        feedback: null
      };

      setMessages((prev) => [...prev, botMsg]);
      refreshPublic();
    } catch (err) {
      const errorMsg = {
        id: `msg-${Date.now()}-err`,
        sender: 'bot',
        text:
          err.message ||
          'Sorry, something went wrong while looking up that answer. Please try again or contact support.',
        timestamp: new Date().toISOString(),
        isUnanswered: true,
        originalQuery: clean
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  // Process external prompts (e.g. from Hero search or FAQ card)
  useEffect(() => {
    if (queuedChatQuestion?.text) {
      const q = queuedChatQuestion.text;
      clearQueuedQuestion();
      sendMessage(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queuedChatQuestion]);

  const handleClearChat = () => {
    setMessages([]);
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const handleFeedback = async (msgId, faqId, helpful) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId ? { ...m, feedback: helpful ? 'helpful' : 'not-helpful' } : m
      )
    );
    try {
      await faqApi.sendFeedback(faqId, helpful);
      refreshPublic();
    } catch {
      // ignore
    }
  };

  // Dynamically selected starter suggestions filtered by chat category pill
  const suggestedFaqs = (
    selectedChatCategory === 'all'
      ? [...faqs].sort((a, b) => (b.askCount || 0) - (a.askCount || 0))
      : faqs.filter((f) => f.categoryId === selectedChatCategory)
  ).slice(0, 4);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      {/* Floating Chat Panel */}
      {isChatOpen && (
        <div
          role="dialog"
          aria-label="Nova AI FAQ Chatbot"
          className={`animate-float-in fixed z-40 flex flex-col overflow-hidden border border-sky-200/90 bg-slate-50 shadow-2xl shadow-sky-900/15 transition-all dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/50 ${
            isExpanded
              ? 'inset-3 rounded-3xl sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[640px] sm:w-[500px]'
              : 'inset-x-3 bottom-3 top-16 rounded-3xl sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[580px] sm:w-[400px]'
          }`}
        >
          {/* Chatbot Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-3.5 text-white">
            <div className="flex items-center gap-3">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-xs">
                <Bot className="h-5 w-5 text-white" />
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-blue-600 bg-emerald-400" />
              </div>
              <div>
                <h2 className="font-display text-sm font-bold tracking-wide">
                  Nova AI Assistant
                </h2>
                <p className="text-[11px] text-sky-100">
                  Online • Instant FAQ Answers
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearChat}
                  title="Clear chat history"
                  aria-label="Clear chat"
                  className="rounded-xl p-2 text-white/85 transition hover:bg-white/15 hover:text-white"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsExpanded((v) => !v)}
                title={isExpanded ? 'Compact size' : 'Expand chat'}
                aria-label={isExpanded ? 'Compact chat' : 'Expand chat'}
                className="hidden rounded-xl p-2 text-white/85 transition hover:bg-white/15 hover:text-white sm:inline-flex"
              >
                {isExpanded ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setIsChatOpen(false)}
                title="Close chat"
                aria-label="Close chat"
                className="rounded-xl p-2 text-white/85 transition hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Chat Body */}
          <div className="flex-1 overflow-y-auto px-4 py-4">
            {/* Welcome Screen Card (always at top when empty, or compact welcome) */}
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-800/80">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-sky-600 dark:bg-sky-950 dark:text-sky-400">
                      <Sparkles className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        Welcome to NovaAssist! 👋
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Ask any question below or choose a topic.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Predefined Category Pills inside Chatbot */}
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    FAQ Categories
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedChatCategory('all')}
                      className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                        selectedChatCategory === 'all'
                          ? 'bg-sky-600 text-white'
                          : 'bg-white text-slate-600 ring-1 ring-sky-100 hover:bg-sky-50 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700'
                      }`}
                    >
                      Popular
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedChatCategory(cat.id)}
                        className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                          selectedChatCategory === cat.id
                            ? 'bg-sky-600 text-white'
                            : 'bg-white text-slate-600 ring-1 ring-sky-100 hover:bg-sky-50 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dynamic Suggested Questions */}
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Suggested Questions
                  </p>
                  <div className="space-y-2">
                    {suggestedFaqs.map((faq) => (
                      <button
                        key={faq.id}
                        type="button"
                        onClick={() => sendMessage(faq.question)}
                        className="flex w-full items-center justify-between rounded-xl border border-sky-100 bg-white px-3.5 py-2.5 text-left text-xs font-medium text-slate-700 shadow-2xs transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-600 dark:hover:bg-slate-800/70"
                      >
                        <span className="pr-2">{faq.question}</span>
                        <span className="shrink-0 text-sky-500">→</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg) => (
                  <ChatMessage
                    key={msg.id}
                    message={msg}
                    onQuickReply={(q) => sendMessage(q)}
                    onFeedback={handleFeedback}
                    onContactSupport={(queryText) => {
                      openSupport(queryText);
                    }}
                  />
                ))}

                {/* Typing Indicator */}
                {isTyping && (
                  <div className="animate-message-pop flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-blue-600 text-white">
                      <Bot className="h-4 w-4" />
                    </div>
                    <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-sky-100 bg-white px-4 py-3 shadow-xs dark:border-slate-700 dark:bg-slate-800">
                      <span className="typing-dot h-2 w-2 rounded-full bg-sky-500" />
                      <span className="typing-dot h-2 w-2 rounded-full bg-sky-500" />
                      <span className="typing-dot h-2 w-2 rounded-full bg-sky-500" />
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Quick Action Strip when chatting */}
          {messages.length > 0 && (
            <div className="flex items-center justify-between border-t border-sky-100 bg-white/80 px-3 py-1.5 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              <button
                type="button"
                onClick={handleClearChat}
                className="hover:text-sky-600 dark:hover:text-sky-400"
              >
                ← Back to topics
              </button>
              <button
                type="button"
                onClick={() => openSupport()}
                className="inline-flex items-center gap-1 font-medium text-sky-600 hover:text-sky-700 dark:text-sky-400"
              >
                <Headphones className="h-3 w-3" />
                <span>Need human help?</span>
              </button>
            </div>
          )}

          {/* Input Box */}
          <form
            onSubmit={handleFormSubmit}
            className="border-t border-sky-100 bg-white p-3 dark:border-slate-800 dark:bg-slate-950"
          >
            <div className="flex items-center gap-2 rounded-2xl border border-sky-200 bg-slate-50 px-3 py-1.5 focus-within:border-sky-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-sky-100 dark:border-slate-700 dark:bg-slate-900 dark:focus-within:border-sky-500 dark:focus-within:ring-sky-950">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your question..."
                aria-label="Chat message input"
                className="flex-1 bg-transparent py-1.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none dark:text-white dark:placeholder-slate-500"
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                aria-label="Send message"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-xs transition hover:from-sky-600 hover:to-blue-700 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Floating Launcher Button */}
      {!isChatOpen && (
        <button
          type="button"
          onClick={() => setIsChatOpen(true)}
          aria-label="Open AI FAQ Chatbot"
          className="group fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-3.5 text-white shadow-xl shadow-sky-500/35 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-sky-500/40 sm:px-5"
        >
          <span className="relative flex h-6 w-6 items-center justify-center">
            <MessageCircle className="h-6 w-6" />
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-blue-600 bg-emerald-400" />
          </span>
          <span className="font-display text-sm font-semibold">Chat with Nova AI</span>
        </button>
      )}
    </>
  );
}
