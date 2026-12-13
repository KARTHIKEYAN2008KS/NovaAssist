import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { FaqStore } from '../services/store.js';

describe('FaqStore persistence & CRUD', () => {
  let tmpDir;
  let store;

  beforeEach(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'novaassist-test-'));
    store = new FaqStore(path.join(tmpDir, 'store.json'));
    await store.init();
  });

  afterEach(async () => {
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it('creates, updates, and deletes an FAQ persistently', async () => {
    const created = await store.createFaq({
      categoryId: 'general-information',
      question: 'Can I self-host NovaAssist?',
      answer: 'Enterprise customers can deploy inside a private VPC.',
      keywords: ['self-host', 'vpc']
    });
    assert.ok(created.id.startsWith('faq-'));

    const updated = await store.updateFaq(created.id, {
      question: 'Can I self-host NovaAssist on-prem?'
    });
    assert.equal(updated.question, 'Can I self-host NovaAssist on-prem?');

    const reloaded = new FaqStore(path.join(tmpDir, 'store.json'));
    const list = await reloaded.getFaqs();
    assert.ok(list.some((f) => f.id === created.id && f.question.includes('on-prem')));

    await store.deleteFaq(created.id);
    const afterDelete = await store.getFaqs();
    assert.ok(!afterDelete.some((f) => f.id === created.id));
  });

  it('prevents deleting a category that still contains FAQs', async () => {
    await assert.rejects(
      () => store.deleteCategory('general-information'),
      /Cannot delete category/
    );
  });

  it('logs and resolves unanswered questions when converted to FAQ', async () => {
    const logged = await store.logUnanswered('Do you integrate with Shopify?');
    assert.equal(logged.askedCount, 1);

    const loggedAgain = await store.logUnanswered('do you integrate with shopify?');
    assert.equal(loggedAgain.id, logged.id);
    assert.equal(loggedAgain.askedCount, 2);

    await store.createFaq({
      categoryId: 'products-services',
      question: logged.question,
      answer: 'Yes, Shopify app integration is available.',
      unansweredId: logged.id
    });

    const unanswered = await store.getUnanswered();
    const resolvedEntry = unanswered.find((u) => u.id === logged.id);
    assert.equal(resolvedEntry.resolved, true);
  });

  it('adds the default NovaAssist FAQ on init if missing from existing store', async () => {
    const customPath = path.join(tmpDir, 'missing-nova.json');
    await fs.writeFile(
      customPath,
      JSON.stringify({
        categories: [{ id: 'general-information', name: 'General Information', description: '', icon: 'Info' }],
        faqs: [],
        unanswered: [],
        supportTickets: []
      }),
      'utf-8'
    );
    const customStore = new FaqStore(customPath);
    await customStore.init();
    const faqs = await customStore.getFaqs();
    assert.ok(faqs.some((f) => f.id === 'faq-gen-1'));
  });
});
