import { fallbackCategories, fallbackFaqs, fallbackUnanswered, fallbackSupportTickets } from '../data/fallbackSeed';
import { matchFaqQuery } from '../utils/faqMatcher';

const API_BASE = '/api';
const LOCAL_STORAGE_KEY = 'novaassist_local_store_v1';

function readLocalStore() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const defaultOverview = fallbackFaqs.find((f) => f.id === 'faq-gen-1');
      if (defaultOverview && Array.isArray(parsed.faqs)) {
        const existing = parsed.faqs.find(
          (f) =>
            f.id === 'faq-gen-1' ||
            /what (?:is|does) nova\s?assist/i.test(f.question || '')
        );
        if (!existing) {
          parsed.faqs.unshift(structuredClone(defaultOverview));
          writeLocalStore(parsed);
        } else if (existing.id === 'faq-gen-1') {
          const merged = Array.from(
            new Set([...(existing.keywords || []), ...defaultOverview.keywords])
          );
          if (merged.length !== (existing.keywords || []).length) {
            existing.keywords = merged;
            writeLocalStore(parsed);
          }
        }
      }
      return parsed;
    }
  } catch {
    // ignore storage parse failure
  }
  const initial = {
    categories: structuredClone(fallbackCategories),
    faqs: structuredClone(fallbackFaqs),
    unanswered: structuredClone(fallbackUnanswered),
    supportTickets: structuredClone(fallbackSupportTickets)
  };
  writeLocalStore(initial);
  return initial;
}

function writeLocalStore(data) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}

function slugify(val) {
  return String(val)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `cat-${Date.now()}`;
}

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('Non-JSON response from API');
  }
  const payload = await res.json();
  if (!res.ok) {
    const err = new Error(payload.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.isApiValidationError = res.status >= 400 && res.status < 500;
    throw err;
  }
  return payload;
}

async function withFallback(apiFn, localFn) {
  try {
    const data = await apiFn();
    return { data, mode: 'api' };
  } catch (err) {
    if (err.isApiValidationError) {
      throw err;
    }
    const data = await localFn();
    return { data, mode: 'local' };
  }
}

export const faqApi = {
  async fetchAll() {
    return withFallback(
      async () => {
        const [cats, faqs] = await Promise.all([
          request('/categories'),
          request('/faqs')
        ]);
        return { categories: cats.categories, faqs: faqs.faqs };
      },
      async () => {
        const store = readLocalStore();
        return { categories: store.categories, faqs: store.faqs };
      }
    );
  },

  async fetchAdminData() {
    return withFallback(
      async () => {
        const [unans, tickets, stats] = await Promise.all([
          request('/unanswered'),
          request('/support'),
          request('/stats')
        ]);
        return {
          unanswered: unans.unanswered,
          tickets: tickets.tickets,
          stats: stats.stats
        };
      },
      async () => {
        const store = readLocalStore();
        const totalAsked = store.faqs.reduce((s, f) => s + (f.askCount || 0), 0);
        const totalHelpful = store.faqs.reduce((s, f) => s + (f.helpfulCount || 0), 0);
        const totalNotHelpful = store.faqs.reduce((s, f) => s + (f.notHelpfulCount || 0), 0);
        const totalFb = totalHelpful + totalNotHelpful;
        return {
          unanswered: [...store.unanswered].sort(
            (a, b) => new Date(b.lastAskedAt) - new Date(a.lastAskedAt)
          ),
          tickets: [...store.supportTickets].sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
          ),
          stats: {
            totalFaqs: store.faqs.length,
            totalCategories: store.categories.length,
            totalAsked,
            totalHelpful,
            totalNotHelpful,
            helpfulRate: totalFb > 0 ? Math.round((totalHelpful / totalFb) * 100) : 100,
            openUnanswered: store.unanswered.filter((u) => !u.resolved).length,
            openTickets: store.supportTickets.filter((t) => t.status === 'open').length,
            topFaqs: [...store.faqs].sort((a, b) => (b.askCount || 0) - (a.askCount || 0)).slice(0, 8)
          }
        };
      }
    );
  },

  async askChatbot(message) {
    return withFallback(
      () => request('/chat', { method: 'POST', body: JSON.stringify({ message }) }),
      async () => {
        const store = readLocalStore();
        const result = matchFaqQuery(message, store.faqs, store.categories);
        if (result.type === 'faq' && result.faq) {
          const item = store.faqs.find((f) => f.id === result.faq.id);
          if (item) item.askCount = (item.askCount || 0) + 1;
          writeLocalStore(store);
        } else if (result.type === 'unanswered') {
          const clean = String(message).trim();
          const existing = store.unanswered.find(
            (u) => !u.resolved && u.question.toLowerCase() === clean.toLowerCase()
          );
          if (existing) {
            existing.askedCount += 1;
            existing.lastAskedAt = new Date().toISOString();
          } else {
            store.unanswered.unshift({
              id: `unans-${Date.now()}`,
              question: clean,
              askedCount: 1,
              lastAskedAt: new Date().toISOString(),
              resolved: false
            });
          }
          writeLocalStore(store);
        }
        return result;
      }
    );
  },

  async sendFeedback(faqId, helpful) {
    return withFallback(
      () => request(`/faqs/${faqId}/feedback`, { method: 'POST', body: JSON.stringify({ helpful }) }),
      async () => {
        const store = readLocalStore();
        const faq = store.faqs.find((f) => f.id === faqId);
        if (!faq) throw new Error('FAQ not found');
        if (helpful) faq.helpfulCount = (faq.helpfulCount || 0) + 1;
        else faq.notHelpfulCount = (faq.notHelpfulCount || 0) + 1;
        writeLocalStore(store);
        return { faq };
      }
    );
  },

  async createFaq(payload) {
    return withFallback(
      () => request('/faqs', { method: 'POST', body: JSON.stringify(payload) }),
      async () => {
        const store = readLocalStore();
        const now = new Date().toISOString();
        const keywords = Array.isArray(payload.keywords)
          ? payload.keywords
          : String(payload.keywords || '').split(',').map((s) => s.trim()).filter(Boolean);
        const faq = {
          id: `faq-${Date.now()}`,
          categoryId: payload.categoryId,
          question: payload.question.trim(),
          answer: payload.answer.trim(),
          keywords,
          askCount: 0,
          helpfulCount: 0,
          notHelpfulCount: 0,
          createdAt: now,
          updatedAt: now
        };
        store.faqs.unshift(faq);
        if (payload.unansweredId) {
          const u = store.unanswered.find((x) => x.id === payload.unansweredId);
          if (u) u.resolved = true;
        }
        writeLocalStore(store);
        return { faq };
      }
    );
  },

  async updateFaq(id, payload) {
    return withFallback(
      () => request(`/faqs/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
      async () => {
        const store = readLocalStore();
        const idx = store.faqs.findIndex((f) => f.id === id);
        if (idx === -1) throw new Error('FAQ not found');
        const keywords = Array.isArray(payload.keywords)
          ? payload.keywords
          : String(payload.keywords || '').split(',').map((s) => s.trim()).filter(Boolean);
        store.faqs[idx] = {
          ...store.faqs[idx],
          ...payload,
          keywords,
          updatedAt: new Date().toISOString()
        };
        writeLocalStore(store);
        return { faq: store.faqs[idx] };
      }
    );
  },

  async deleteFaq(id) {
    return withFallback(
      () => request(`/faqs/${id}`, { method: 'DELETE' }),
      async () => {
        const store = readLocalStore();
        store.faqs = store.faqs.filter((f) => f.id !== id);
        writeLocalStore(store);
        return { deleted: true, id };
      }
    );
  },

  async createCategory(payload) {
    return withFallback(
      () => request('/categories', { method: 'POST', body: JSON.stringify(payload) }),
      async () => {
        const store = readLocalStore();
        const category = {
          id: slugify(payload.name),
          name: payload.name.trim(),
          description: (payload.description || '').trim(),
          icon: payload.icon || 'Folder',
          color: payload.color || 'sky'
        };
        store.categories.push(category);
        writeLocalStore(store);
        return { category };
      }
    );
  },

  async updateCategory(id, payload) {
    return withFallback(
      () => request(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
      async () => {
        const store = readLocalStore();
        const idx = store.categories.findIndex((c) => c.id === id);
        if (idx === -1) throw new Error('Category not found');
        store.categories[idx] = { ...store.categories[idx], ...payload };
        writeLocalStore(store);
        return { category: store.categories[idx] };
      }
    );
  },

  async deleteCategory(id) {
    return withFallback(
      () => request(`/categories/${id}`, { method: 'DELETE' }),
      async () => {
        const store = readLocalStore();
        if (store.faqs.some((f) => f.categoryId === id)) {
          throw new Error('Cannot delete category while it still contains FAQs.');
        }
        store.categories = store.categories.filter((c) => c.id !== id);
        writeLocalStore(store);
        return { deleted: true, id };
      }
    );
  },

  async deleteUnanswered(id) {
    return withFallback(
      () => request(`/unanswered/${id}`, { method: 'DELETE' }),
      async () => {
        const store = readLocalStore();
        store.unanswered = store.unanswered.filter((u) => u.id !== id);
        writeLocalStore(store);
        return { deleted: true, id };
      }
    );
  },

  async submitSupportTicket(payload) {
    return withFallback(
      () => request('/support', { method: 'POST', body: JSON.stringify(payload) }),
      async () => {
        const store = readLocalStore();
        const ticket = {
          id: `ticket-${Date.now()}`,
          name: payload.name.trim(),
          email: payload.email.trim(),
          topic: payload.topic || 'General Inquiry',
          message: payload.message.trim(),
          status: 'open',
          createdAt: new Date().toISOString()
        };
        store.supportTickets.unshift(ticket);
        writeLocalStore(store);
        return { ticket };
      }
    );
  },

  async updateTicketStatus(id, status) {
    return withFallback(
      () => request(`/support/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
      async () => {
        const store = readLocalStore();
        const ticket = store.supportTickets.find((t) => t.id === id);
        if (ticket) ticket.status = status;
        writeLocalStore(store);
        return { ticket };
      }
    );
  }
};
