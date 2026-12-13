import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { initialCategories, initialFaqs } from '../data/seed.js';
import {
  MIN_CONFIDENCE_THRESHOLD,
  NO_MATCH_REPLY,
  matchFaqQuery
} from '../services/matcher.js';

describe('Seed & FAQ Matcher', () => {
  it('includes all 6 required categories with at least 5 FAQs each', () => {
    const required = [
      'General Information',
      'Products & Services',
      'Pricing & Payments',
      'Account & Registration',
      'Technical Support',
      'Contact & Customer Support'
    ];
    for (const name of required) {
      const cat = initialCategories.find((c) => c.name === name);
      assert.ok(cat, `Missing required category: ${name}`);
      const count = initialFaqs.filter((f) => f.categoryId === cat.id).length;
      assert.ok(count >= 5, `Category "${name}" has only ${count} FAQs (expected >= 5)`);
    }
  });

  it('matches NovaAssist overview questions across similar wordings', () => {
    const queries = [
      'What is NovaAssist?',
      'What does NovaAssist do?',
      'What is Nova Assist?',
      'Explain NovaAssist',
      'What is NovaAssist used for?',
      'Tell me about NovaAssist',
      'What does NovaAssist software do?'
    ];
    for (const q of queries) {
      const result = matchFaqQuery(q, initialFaqs, initialCategories);
      assert.equal(result.type, 'faq', `Expected FAQ match for "${q}"`);
      assert.equal(result.matched, true);
      assert.ok(result.confidence >= MIN_CONFIDENCE_THRESHOLD);
      assert.equal(result.faq.id, 'faq-gen-1');
    }
  });

  it('matches natural-language pricing questions via synonyms and keywords', () => {
    const result = matchFaqQuery(
      'how much does the pro subscription cost?',
      initialFaqs,
      initialCategories
    );
    assert.equal(result.type, 'faq');
    assert.equal(result.matched, true);
    assert.ok(result.confidence >= MIN_CONFIDENCE_THRESHOLD);
    assert.equal(result.faq.id, 'faq-price-1');
  });

  it('matches greeting-prefixed FAQ questions to the right FAQ', () => {
    const result = matchFaqQuery(
      'Hi, how much does NovaAssist cost?',
      initialFaqs,
      initialCategories
    );
    assert.equal(result.type, 'faq');
    assert.equal(result.matched, true);
    assert.equal(result.faq.id, 'faq-price-1');
  });

  it('handles minor typos using fuzzy token matching', () => {
    const result = matchFaqQuery('how do i reset my pasword?', initialFaqs, initialCategories);
    assert.equal(result.type, 'faq');
    assert.equal(result.faq.id, 'faq-acc-2');
  });

  it('returns friendly greeting without unrelated FAQs for greetings', () => {
    const greetingInputs = [
      'hi',
      'Hello!',
      'hey',
      'how are you',
      'How are you doing?',
      'Hi, how are you?',
      'Good morning',
      "What's up?"
    ];
    for (const input of greetingInputs) {
      const result = matchFaqQuery(input, initialFaqs, initialCategories);
      assert.equal(result.type, 'greeting', `Expected greeting for "${input}"`);
      assert.equal(result.matched, true);
      assert.equal(result.faq, null);
      assert.deepEqual(result.related, []);
    }
  });

  it('returns exact fallback message for unrelated questions below confidence threshold', () => {
    const unrelatedInputs = [
      'what is the weather today?',
      'how do I bake a chocolate cake?',
      'what time is dinner?',
      'tell me a joke',
      'who won the football match?',
      'quantum astrophysics dark matter telescope calibration'
    ];
    for (const input of unrelatedInputs) {
      const result = matchFaqQuery(input, initialFaqs, initialCategories);
      assert.equal(result.type, 'unanswered', `Expected unanswered for "${input}"`);
      assert.equal(result.matched, false);
      assert.equal(result.faq, null);
      assert.ok(result.confidence < MIN_CONFIDENCE_THRESHOLD);
      assert.equal(result.reply, NO_MATCH_REPLY);
    }
  });
});
