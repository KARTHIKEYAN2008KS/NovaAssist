import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  initialCategories,
  initialFaqs,
  initialUnanswered,
  initialSupportTickets
} from '../data/seed.js';

const DEFAULT_STORE_PATH = path.resolve(process.cwd(), 'data', 'store.json');

function slugify(value) {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `cat-${crypto.randomUUID().slice(0, 6)}`;
}

export class FaqStore {
  constructor(filePath = DEFAULT_STORE_PATH) {
    this.filePath = filePath;
    this.data = null;
    this.writeQueue = Promise.resolve();
  }

  async init() {
    try {
      const raw = await fs.readFile(this.filePath, 'utf-8');
      this.data = JSON.parse(raw);
      // Ensure all expected collections exist
      this.data.categories = this.data.categories || [...initialCategories];
      this.data.faqs = this.data.faqs || [...initialFaqs];
      this.data.unanswered = this.data.unanswered || [];
      this.data.supportTickets = this.data.supportTickets || [];

      const defaultOverview = initialFaqs.find((f) => f.id === 'faq-gen-1');
      if (defaultOverview) {
        let changed = false;
        if (!this.data.categories.some((c) => c.id === defaultOverview.categoryId)) {
          const defaultCat = initialCategories.find((c) => c.id === defaultOverview.categoryId);
          if (defaultCat) {
            this.data.categories.unshift(structuredClone(defaultCat));
            changed = true;
          }
        }
        const existingOverview = this.data.faqs.find(
          (f) =>
            f.id === 'faq-gen-1' ||
            /what (?:is|does) nova\s?assist/i.test(f.question || '')
        );
        if (!existingOverview) {
          this.data.faqs.unshift(structuredClone(defaultOverview));
          changed = true;
        } else if (existingOverview.id === 'faq-gen-1') {
          const mergedKeywords = Array.from(
            new Set([...(existingOverview.keywords || []), ...defaultOverview.keywords])
          );
          if (mergedKeywords.length !== (existingOverview.keywords || []).length) {
            existingOverview.keywords = mergedKeywords;
            changed = true;
          }
        }
        if (changed) {
          await this.persist();
        }
      }
    } catch (err) {
      if (err.code !== 'ENOENT') {
        throw err;
      }
      this.data = {
        categories: structuredClone(initialCategories),
        faqs: structuredClone(initialFaqs),
        unanswered: structuredClone(initialUnanswered),
        supportTickets: structuredClone(initialSupportTickets)
      };
      await this.persist();
    }
    return this.data;
  }

  async ensureLoaded() {
    if (!this.data) {
      await this.init();
    }
  }

  async persist() {
    this.writeQueue = this.writeQueue.then(async () => {
      await fs.mkdir(path.dirname(this.filePath), { recursive: true });
      const serialized = JSON.stringify(this.data, null, 2);
      const tmpPath = `${this.filePath}.tmp`;
      await fs.writeFile(tmpPath, serialized, 'utf-8');
      try {
        await fs.rename(tmpPath, this.filePath);
      } catch (err) {
        if (err.code === 'EPERM' || err.code === 'EBUSY' || err.code === 'EACCES') {
          await fs.writeFile(this.filePath, serialized, 'utf-8');
          await fs.rm(tmpPath, { force: true }).catch(() => {});
        } else {
          throw err;
        }
      }
    });
    return this.writeQueue;
  }

  // Categories
  async getCategories() {
    await this.ensureLoaded();
    return this.data.categories;
  }

  async createCategory({ name, description = '', icon = 'Folder', color = 'sky' }) {
    await this.ensureLoaded();
    const trimmed = String(name || '').trim();
    if (!trimmed) {
      throw Object.assign(new Error('Category name is required.'), { status: 400 });
    }
    const baseId = slugify(trimmed);
    let id = baseId;
    let counter = 1;
    while (this.data.categories.some((c) => c.id === id)) {
      id = `${baseId}-${counter++}`;
    }
    const category = {
      id,
      name: trimmed,
      description: String(description).trim(),
      icon,
      color
    };
    this.data.categories.push(category);
    await this.persist();
    return category;
  }

  async updateCategory(id, updates) {
    await this.ensureLoaded();
    const index = this.data.categories.findIndex((c) => c.id === id);
    if (index === -1) {
      throw Object.assign(new Error('Category not found.'), { status: 404 });
    }
    const current = this.data.categories[index];
    const nextName = updates.name !== undefined ? String(updates.name).trim() : current.name;
    if (!nextName) {
      throw Object.assign(new Error('Category name cannot be empty.'), { status: 400 });
    }
    const updated = {
      ...current,
      name: nextName,
      description:
        updates.description !== undefined ? String(updates.description).trim() : current.description,
      icon: updates.icon ?? current.icon,
      color: updates.color ?? current.color
    };
    this.data.categories[index] = updated;
    await this.persist();
    return updated;
  }

  async deleteCategory(id) {
    await this.ensureLoaded();
    const exists = this.data.categories.some((c) => c.id === id);
    if (!exists) {
      throw Object.assign(new Error('Category not found.'), { status: 404 });
    }
    const linkedFaqs = this.data.faqs.filter((f) => f.categoryId === id);
    if (linkedFaqs.length > 0) {
      throw Object.assign(
        new Error(
          `Cannot delete category with ${linkedFaqs.length} FAQ(s). Move or delete those FAQs first.`
        ),
        { status: 409 }
      );
    }
    this.data.categories = this.data.categories.filter((c) => c.id !== id);
    await this.persist();
    return { deleted: true, id };
  }

  // FAQs
  async getFaqs({ categoryId, search } = {}) {
    await this.ensureLoaded();
    let list = [...this.data.faqs];
    if (categoryId && categoryId !== 'all') {
      list = list.filter((f) => f.categoryId === categoryId);
    }
    if (search) {
      const q = String(search).toLowerCase().trim();
      list = list.filter(
        (f) =>
          f.question.toLowerCase().includes(q) ||
          f.answer.toLowerCase().includes(q) ||
          (f.keywords || []).some((k) => k.toLowerCase().includes(q))
      );
    }
    return list;
  }

  async createFaq({ categoryId, question, answer, keywords = [], unansweredId }) {
    await this.ensureLoaded();
    const q = String(question || '').trim();
    const a = String(answer || '').trim();
    if (!q || !a) {
      throw Object.assign(new Error('Both question and answer are required.'), { status: 400 });
    }
    if (!this.data.categories.some((c) => c.id === categoryId)) {
      throw Object.assign(new Error('Selected category does not exist.'), { status: 400 });
    }
    const normalizedKeywords = Array.isArray(keywords)
      ? keywords.map((k) => String(k).trim()).filter(Boolean)
      : String(keywords || '')
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean);

    const now = new Date().toISOString();
    const faq = {
      id: `faq-${crypto.randomUUID().slice(0, 8)}`,
      categoryId,
      question: q,
      answer: a,
      keywords: normalizedKeywords,
      askCount: 0,
      helpfulCount: 0,
      notHelpfulCount: 0,
      createdAt: now,
      updatedAt: now
    };
    this.data.faqs.unshift(faq);

    if (unansweredId) {
      const unans = this.data.unanswered.find((u) => u.id === unansweredId);
      if (unans) {
        unans.resolved = true;
      }
    }

    await this.persist();
    return faq;
  }

  async updateFaq(id, updates) {
    await this.ensureLoaded();
    const index = this.data.faqs.findIndex((f) => f.id === id);
    if (index === -1) {
      throw Object.assign(new Error('FAQ not found.'), { status: 404 });
    }
    const current = this.data.faqs[index];
    const nextQuestion =
      updates.question !== undefined ? String(updates.question).trim() : current.question;
    const nextAnswer =
      updates.answer !== undefined ? String(updates.answer).trim() : current.answer;
    const nextCategory = updates.categoryId ?? current.categoryId;

    if (!nextQuestion || !nextAnswer) {
      throw Object.assign(new Error('Question and answer cannot be empty.'), { status: 400 });
    }
    if (!this.data.categories.some((c) => c.id === nextCategory)) {
      throw Object.assign(new Error('Selected category does not exist.'), { status: 400 });
    }

    let nextKeywords = current.keywords;
    if (updates.keywords !== undefined) {
      nextKeywords = Array.isArray(updates.keywords)
        ? updates.keywords.map((k) => String(k).trim()).filter(Boolean)
        : String(updates.keywords || '')
            .split(',')
            .map((k) => k.trim())
            .filter(Boolean);
    }

    const updated = {
      ...current,
      categoryId: nextCategory,
      question: nextQuestion,
      answer: nextAnswer,
      keywords: nextKeywords,
      updatedAt: new Date().toISOString()
    };
    this.data.faqs[index] = updated;
    await this.persist();
    return updated;
  }

  async deleteFaq(id) {
    await this.ensureLoaded();
    const index = this.data.faqs.findIndex((f) => f.id === id);
    if (index === -1) {
      throw Object.assign(new Error('FAQ not found.'), { status: 404 });
    }
    this.data.faqs.splice(index, 1);
    await this.persist();
    return { deleted: true, id };
  }

  async incrementFaqAskCount(id) {
    await this.ensureLoaded();
    const faq = this.data.faqs.find((f) => f.id === id);
    if (!faq) return null;
    faq.askCount = (faq.askCount || 0) + 1;
    await this.persist();
    return faq;
  }

  async recordFeedback(id, helpful) {
    await this.ensureLoaded();
    const faq = this.data.faqs.find((f) => f.id === id);
    if (!faq) {
      throw Object.assign(new Error('FAQ not found.'), { status: 404 });
    }
    if (helpful) {
      faq.helpfulCount = (faq.helpfulCount || 0) + 1;
    } else {
      faq.notHelpfulCount = (faq.notHelpfulCount || 0) + 1;
    }
    await this.persist();
    return faq;
  }

  // Unanswered questions
  async getUnanswered() {
    await this.ensureLoaded();
    return [...this.data.unanswered].sort(
      (a, b) => new Date(b.lastAskedAt).getTime() - new Date(a.lastAskedAt).getTime()
    );
  }

  async logUnanswered(question) {
    await this.ensureLoaded();
    const clean = String(question || '').trim();
    if (!clean) return null;
    const normalized = clean.toLowerCase();
    const existing = this.data.unanswered.find(
      (u) => !u.resolved && u.question.toLowerCase() === normalized
    );
    const now = new Date().toISOString();
    if (existing) {
      existing.askedCount += 1;
      existing.lastAskedAt = now;
      await this.persist();
      return existing;
    }
    const entry = {
      id: `unans-${crypto.randomUUID().slice(0, 8)}`,
      question: clean,
      askedCount: 1,
      lastAskedAt: now,
      resolved: false
    };
    this.data.unanswered.unshift(entry);
    await this.persist();
    return entry;
  }

  async deleteUnanswered(id) {
    await this.ensureLoaded();
    const index = this.data.unanswered.findIndex((u) => u.id === id);
    if (index === -1) {
      throw Object.assign(new Error('Unanswered question not found.'), { status: 404 });
    }
    this.data.unanswered.splice(index, 1);
    await this.persist();
    return { deleted: true, id };
  }

  // Support tickets
  async getSupportTickets() {
    await this.ensureLoaded();
    return [...this.data.supportTickets].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createSupportTicket({ name, email, topic = 'General Inquiry', message }) {
    await this.ensureLoaded();
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim();
    const cleanMsg = String(message || '').trim();
    if (!cleanName || !cleanEmail || !cleanMsg) {
      throw Object.assign(new Error('Name, email, and message are required.'), { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw Object.assign(new Error('Please provide a valid email address.'), { status: 400 });
    }
    const ticket = {
      id: `ticket-${crypto.randomUUID().slice(0, 8)}`,
      name: cleanName,
      email: cleanEmail,
      topic: String(topic || 'General Inquiry').trim(),
      message: cleanMsg,
      status: 'open',
      createdAt: new Date().toISOString()
    };
    this.data.supportTickets.unshift(ticket);
    await this.persist();
    return ticket;
  }

  async updateSupportTicketStatus(id, status) {
    await this.ensureLoaded();
    const ticket = this.data.supportTickets.find((t) => t.id === id);
    if (!ticket) {
      throw Object.assign(new Error('Support ticket not found.'), { status: 404 });
    }
    ticket.status = status === 'resolved' ? 'resolved' : 'open';
    await this.persist();
    return ticket;
  }

  // Stats
  async getStats() {
    await this.ensureLoaded();
    const totalFaqs = this.data.faqs.length;
    const totalCategories = this.data.categories.length;
    const totalAsked = this.data.faqs.reduce((sum, f) => sum + (f.askCount || 0), 0);
    const totalHelpful = this.data.faqs.reduce((sum, f) => sum + (f.helpfulCount || 0), 0);
    const totalNotHelpful = this.data.faqs.reduce((sum, f) => sum + (f.notHelpfulCount || 0), 0);
    const totalFeedback = totalHelpful + totalNotHelpful;
    const helpfulRate = totalFeedback > 0 ? Math.round((totalHelpful / totalFeedback) * 100) : 100;
    const openUnanswered = this.data.unanswered.filter((u) => !u.resolved).length;
    const openTickets = this.data.supportTickets.filter((t) => t.status === 'open').length;
    const topFaqs = [...this.data.faqs]
      .sort((a, b) => (b.askCount || 0) - (a.askCount || 0))
      .slice(0, 8);

    return {
      totalFaqs,
      totalCategories,
      totalAsked,
      totalHelpful,
      totalNotHelpful,
      helpfulRate,
      openUnanswered,
      openTickets,
      topFaqs
    };
  }
}
