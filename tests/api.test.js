import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { Duplex } from 'node:stream';
import { createApp } from '../index.js';

/**
 * Dispatches an HTTP request directly through Express using genuine
 * IncomingMessage / ServerResponse instances backed by an in-memory Duplex stream.
 */
function dispatchRequest(app, { method = 'GET', url = '/', body } = {}) {
  return new Promise((resolve, reject) => {
    const mockSocket = new Duplex({
      read() {},
      write(_chunk, _enc, cb) {
        cb();
      }
    });
    mockSocket.remoteAddress = '127.0.0.1';
    mockSocket.cork = () => {};
    mockSocket.uncork = () => {};

    const req = new http.IncomingMessage(mockSocket);
    req.method = method;
    req.url = url;
    const payload = body !== undefined ? Buffer.from(JSON.stringify(body), 'utf-8') : null;
    req.headers = payload
      ? {
          'content-type': 'application/json',
          'content-length': String(payload.length)
        }
      : {};

    const res = new http.ServerResponse(req);
    const bodyChunks = [];
    const origWrite = res.write.bind(res);
    const origEnd = res.end.bind(res);

    res.write = (chunk, encoding, cb) => {
      if (chunk) {
        bodyChunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      }
      if (typeof encoding === 'function') encoding();
      else if (typeof cb === 'function') cb();
      return true;
    };

    res.end = (chunk, encoding, cb) => {
      if (typeof chunk === 'function') {
        cb = chunk;
        chunk = null;
      } else if (typeof encoding === 'function') {
        cb = encoding;
        encoding = undefined;
      }
      if (chunk) {
        bodyChunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      }
      // Strip raw HTTP header prefix if ServerResponse wrote directly
      const raw = Buffer.concat(bodyChunks).toString('utf-8');
      const headerEnd = raw.indexOf('\r\n\r\n');
      const text = headerEnd !== -1 && raw.startsWith('HTTP/') ? raw.slice(headerEnd + 4) : raw;
      const contentType = String(res.getHeader('content-type') || '');
      const json = contentType.includes('application/json') && text ? JSON.parse(text) : null;
      if (typeof cb === 'function') cb();
      resolve({ status: res.statusCode, headers: res.getHeaders(), text, json });
      return res;
    };

    // Keep references unused-free
    void origWrite;
    void origEnd;

    app.handle(req, res, (err) => {
      if (err) reject(err);
      else res.end();
    });

    queueMicrotask(() => {
      if (payload) req.push(payload);
      req.push(null);
    });
  });
}

describe('Express API integration (in-process)', () => {
  let tmpDir;
  let app;

  beforeEach(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'nova-api-test-'));
    ({ app } = await createApp({ storePath: path.join(tmpDir, 'store.json') }));
  });

  afterEach(async () => {
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it('returns health status and seeded categories/FAQs', async () => {
    const health = await dispatchRequest(app, { url: '/api/health' });
    assert.equal(health.status, 200);
    assert.equal(health.json.status, 'ok');

    const cats = await dispatchRequest(app, { url: '/api/categories' });
    assert.equal(cats.status, 200);
    assert.equal(cats.json.categories.length, 6);

    const faqs = await dispatchRequest(app, { url: '/api/faqs' });
    assert.equal(faqs.status, 200);
    assert.equal(faqs.json.faqs.length, 36);
  });

  it('answers matched chat queries and logs unanswered queries', async () => {
    const novaOverview = await dispatchRequest(app, {
      method: 'POST',
      url: '/api/chat',
      body: { message: 'What does NovaAssist do?' }
    });
    assert.equal(novaOverview.status, 200);
    assert.equal(novaOverview.json.matched, true);
    assert.equal(novaOverview.json.faq.id, 'faq-gen-1');

    const matched = await dispatchRequest(app, {
      method: 'POST',
      url: '/api/chat',
      body: { message: 'How much does NovaAssist cost?' }
    });
    assert.equal(matched.status, 200);
    assert.equal(matched.json.matched, true);
    assert.equal(matched.json.faq.id, 'faq-price-1');

    const greeting = await dispatchRequest(app, {
      method: 'POST',
      url: '/api/chat',
      body: { message: 'how are you?' }
    });
    assert.equal(greeting.status, 200);
    assert.equal(greeting.json.type, 'greeting');
    assert.equal(greeting.json.faq, null);

    const missed = await dispatchRequest(app, {
      method: 'POST',
      url: '/api/chat',
      body: { message: 'quantum astrophysics dark matter telescope calibration' }
    });
    assert.equal(missed.status, 200);
    assert.equal(missed.json.matched, false);
    assert.equal(missed.json.type, 'unanswered');
    assert.equal(
      missed.json.reply,
      "Sorry, I couldn't find an answer. Please ask me something about NovaAssist."
    );

    const unans = await dispatchRequest(app, { url: '/api/unanswered' });
    assert.equal(unans.status, 200);
    assert.ok(unans.json.unanswered.some((u) => u.question.includes('quantum')));
  });

  it('creates support tickets and returns JSON 404 on unknown API routes', async () => {
    const ticketRes = await dispatchRequest(app, {
      method: 'POST',
      url: '/api/support',
      body: {
        name: 'Test User',
        email: 'test@example.com',
        topic: 'Technical Support',
        message: 'Need help'
      }
    });
    assert.equal(ticketRes.status, 201);
    assert.ok(ticketRes.json.ticket.id);

    const missing = await dispatchRequest(app, { url: '/api/does-not-exist' });
    assert.equal(missing.status, 404);
    assert.equal(missing.json.error, 'API endpoint not found.');
  });
});
