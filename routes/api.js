import { Router } from 'express';
import { matchFaqQuery } from '../services/matcher.js';

export function createApiRouter(store) {
  const router = Router();

  const asyncHandler = (fn) => (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);

  router.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Categories
  router.get(
    '/categories',
    asyncHandler(async (_req, res) => {
      const categories = await store.getCategories();
      res.json({ categories });
    })
  );

  router.post(
    '/categories',
    asyncHandler(async (req, res) => {
      const category = await store.createCategory(req.body || {});
      res.status(201).json({ category });
    })
  );

  router.put(
    '/categories/:id',
    asyncHandler(async (req, res) => {
      const category = await store.updateCategory(req.params.id, req.body || {});
      res.json({ category });
    })
  );

  router.delete(
    '/categories/:id',
    asyncHandler(async (req, res) => {
      const result = await store.deleteCategory(req.params.id);
      res.json(result);
    })
  );

  // FAQs
  router.get(
    '/faqs',
    asyncHandler(async (req, res) => {
      const faqs = await store.getFaqs({
        categoryId: req.query.categoryId,
        search: req.query.search
      });
      res.json({ faqs });
    })
  );

  router.post(
    '/faqs',
    asyncHandler(async (req, res) => {
      const faq = await store.createFaq(req.body || {});
      res.status(201).json({ faq });
    })
  );

  router.put(
    '/faqs/:id',
    asyncHandler(async (req, res) => {
      const faq = await store.updateFaq(req.params.id, req.body || {});
      res.json({ faq });
    })
  );

  router.delete(
    '/faqs/:id',
    asyncHandler(async (req, res) => {
      const result = await store.deleteFaq(req.params.id);
      res.json(result);
    })
  );

  router.post(
    '/faqs/:id/feedback',
    asyncHandler(async (req, res) => {
      const { helpful } = req.body || {};
      if (typeof helpful !== 'boolean') {
        return res.status(400).json({ error: 'Field "helpful" must be a boolean.' });
      }
      const faq = await store.recordFeedback(req.params.id, helpful);
      return res.json({ faq });
    })
  );

  // Chatbot query endpoint
  router.post(
    '/chat',
    asyncHandler(async (req, res) => {
      const query = String(req.body?.message || '').trim();
      if (!query) {
        return res.status(400).json({ error: 'Message cannot be empty.' });
      }
      const [faqs, categories] = await Promise.all([
        store.getFaqs(),
        store.getCategories()
      ]);
      const result = matchFaqQuery(query, faqs, categories);

      if (result.type === 'faq' && result.faq) {
        await store.incrementFaqAskCount(result.faq.id);
      } else if (result.type === 'unanswered') {
        await store.logUnanswered(query);
      }

      return res.json(result);
    })
  );

  // Unanswered questions
  router.get(
    '/unanswered',
    asyncHandler(async (_req, res) => {
      const unanswered = await store.getUnanswered();
      res.json({ unanswered });
    })
  );

  router.delete(
    '/unanswered/:id',
    asyncHandler(async (req, res) => {
      const result = await store.deleteUnanswered(req.params.id);
      res.json(result);
    })
  );

  // Support tickets
  router.get(
    '/support',
    asyncHandler(async (_req, res) => {
      const tickets = await store.getSupportTickets();
      res.json({ tickets });
    })
  );

  router.post(
    '/support',
    asyncHandler(async (req, res) => {
      const ticket = await store.createSupportTicket(req.body || {});
      res.status(201).json({ ticket });
    })
  );

  router.patch(
    '/support/:id',
    asyncHandler(async (req, res) => {
      const ticket = await store.updateSupportTicketStatus(
        req.params.id,
        req.body?.status
      );
      res.json({ ticket });
    })
  );

  // Analytics / stats
  router.get(
    '/stats',
    asyncHandler(async (_req, res) => {
      const stats = await store.getStats();
      res.json({ stats });
    })
  );

  return router;
}
