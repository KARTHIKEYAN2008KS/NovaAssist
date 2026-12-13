/**
 * Intelligent keyword, synonym, and fuzzy matching engine for FAQ retrieval.
 * Shared logic design so both server and client fallback produce consistent results.
 */

export const MIN_CONFIDENCE_THRESHOLD = 0.52;
export const NO_MATCH_REPLY =
  "Sorry, I couldn't find an answer. Please ask me something about NovaAssist.";

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should',
  'could', 'can', 'may', 'might', 'must', 'shall', 'i', 'me', 'my',
  'we', 'our', 'you', 'your', 'he', 'she', 'it', 'its', 'they', 'their',
  'this', 'that', 'these', 'those', 'in', 'on', 'at', 'to', 'for', 'of',
  'with', 'by', 'from', 'about', 'into', 'through', 'during', 'and',
  'or', 'but', 'if', 'so', 'than', 'too', 'very', 'just', 'please',
  'hi', 'hello', 'hey', 'how', 'what', 'who', 'whom', 'whose', 'where',
  'when', 'why', 'which', 'there', 'here', 'tell', 'know', 'anything', 'something',
  'explain', 'describe', 'define', 'mean', 'meaning', 'used', 'actually',
  'really', 'basically', 'briefly', 'kindly'
]);

const SYNONYM_GROUPS = [
  ['cost', 'price', 'pricing', 'fee', 'fees', 'charge', 'charges', 'plan', 'plans', 'subscription', 'tier', 'money'],
  ['pay', 'payment', 'payments', 'billing', 'invoice', 'card', 'visa', 'mastercard', 'checkout'],
  ['refund', 'refunds', 'cancel', 'cancellation', 'moneyback', 'return'],
  ['signup', 'register', 'registration', 'create', 'join', 'onboard', 'account'],
  ['login', 'signin', 'password', 'reset', 'forgot', 'recover', 'locked', '2fa', 'mfa', 'otp'],
  ['contact', 'support', 'help', 'agent', 'human', 'representative', 'ticket', 'email', 'phone', 'call', 'reach'],
  ['hour', 'hours', 'time', 'times', 'open', 'schedule', 'availability'],
  ['safe', 'secure', 'security', 'privacy', 'gdpr', 'encrypt', 'encryption', 'compliance'],
  ['mobile', 'phone', 'tablet', 'responsive', 'ios', 'android', 'device'],
  ['embed', 'install', 'widget', 'snippet', 'script', 'integrate', 'integration', 'setup'],
  ['bug', 'error', 'issue', 'broken', 'fail', 'failing', 'problem', 'troubleshoot', 'fix'],
  ['feature', 'features', 'capability', 'capabilities', 'tool', 'tools', 'function', 'include'],
  ['delete', 'remove', 'close', 'deactivate', 'terminate'],
  ['upgrade', 'downgrade', 'switch', 'change'],
  ['api', 'key', 'keys', 'token', 'webhook', 'webhooks', 'developer', 'rest'],
  ['fast', 'sla', 'speed', 'response', 'uptime', 'status', 'outage'],
  ['language', 'languages', 'multilingual', 'translate', 'translation']
];

const SYNONYM_MAP = new Map();
for (const group of SYNONYM_GROUPS) {
  for (const word of group) {
    SYNONYM_MAP.set(word, group);
  }
}

const GREETING_START_REGEX =
  /^(?:(?:hi|hello|hey|heya|hiya|howdy|greetings|yo|sup|good morning|good afternoon|good evening|good day)(?:\s+(?:there|nova|novaassist|assistant|bot|chatbot|ai|friend|team|everyone))?)(?:\s+(?:how are you(?: doing)?(?: today)?|how are u|how r u|how do you do|hows it going|how is it going|how have you been|whats up|what is up))?$/i;

const HOW_ARE_YOU_REGEX =
  /^(?:how are you(?: doing)?(?: today)?|how are u|how r u|how do you do|hows it going|how is it going|how is everything|how have you been|whats up|what is up|nice to meet you)(?:\s+(?:nova|novaassist|assistant|bot|chatbot|ai|there))?$/i;

export function normalizeText(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stemToken(token) {
  if (token.length <= 3) return token;
  if (token.endsWith('ies') && token.length > 4) return token.slice(0, -3) + 'y';
  if (token.endsWith('ing') && token.length > 5) return token.slice(0, -3);
  if (token.endsWith('ed') && token.length > 4) return token.slice(0, -2);
  if (token.endsWith('es') && token.length > 4) return token.slice(0, -2);
  if (token.endsWith('s') && !token.endsWith('ss') && token.length > 3) return token.slice(0, -1);
  return token;
}

export function tokenize(text, { keepStopWords = false } = {}) {
  const normalized = normalizeText(text);
  if (!normalized) return [];
  const raw = normalized.split(' ');
  const tokens = keepStopWords ? raw : raw.filter((t) => !STOP_WORDS.has(t));
  return tokens.map(stemToken);
}

function diceCoefficient(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return 0;

  const bigramsA = new Map();
  for (let i = 0; i < a.length - 1; i++) {
    const bg = a.slice(i, i + 2);
    bigramsA.set(bg, (bigramsA.get(bg) || 0) + 1);
  }

  let intersection = 0;
  for (let i = 0; i < b.length - 1; i++) {
    const bg = b.slice(i, i + 2);
    const count = bigramsA.get(bg) || 0;
    if (count > 0) {
      bigramsA.set(bg, count - 1);
      intersection++;
    }
  }

  return (2 * intersection) / (a.length + b.length - 2);
}

function expandTokenSynonyms(token) {
  const expanded = new Set();
  const group = SYNONYM_MAP.get(token);
  if (group) {
    for (const syn of group) {
      const stemmed = stemToken(syn);
      if (stemmed !== token) {
        expanded.add(stemmed);
      }
    }
  }
  return expanded;
}

export function isGreeting(normalizedQuery) {
  if (!normalizedQuery) return false;
  return GREETING_START_REGEX.test(normalizedQuery) || HOW_ARE_YOU_REGEX.test(normalizedQuery);
}

function isThanks(normalizedQuery) {
  const thanks = ['thanks', 'thank you', 'thx', 'ty', 'appreciate it', 'awesome thank you', 'great thanks'];
  return thanks.includes(normalizedQuery);
}

/**
 * Score a single FAQ against a user query.
 */
export function scoreFaq(query, faq, categoryName = '') {
  const normQuery = normalizeText(query);
  const normQuestion = normalizeText(faq.question);

  if (!normQuery) return 0;
  if (normQuery === normQuestion) return 1.0;

  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) return 0;

  const questionTokens = new Set(tokenize(faq.question));
  const keywordTokens = new Set(
    (faq.keywords || []).flatMap((k) => tokenize(k))
  );
  const answerTokens = new Set(tokenize(faq.answer));
  const categoryTokens = new Set(tokenize(categoryName));

  let matchedWeight = 0;
  let strongMatches = 0;
  let matchedTokenCount = 0;
  const maxPossibleWeight = queryTokens.length * 3.0;

  for (const qt of queryTokens) {
    let tokenBest = 0;

    if (questionTokens.has(qt)) {
      tokenBest = Math.max(tokenBest, 3.0);
    }
    if (keywordTokens.has(qt)) {
      tokenBest = Math.max(tokenBest, 2.8);
    }
    if (categoryTokens.has(qt)) {
      tokenBest = Math.max(tokenBest, 1.2);
    }
    if (answerTokens.has(qt)) {
      tokenBest = Math.max(tokenBest, 1.3);
    }

    // Check synonym expansion strictly for this query token
    if (tokenBest < 2.2) {
      for (const syn of expandTokenSynonyms(qt)) {
        if (questionTokens.has(syn) || keywordTokens.has(syn)) {
          tokenBest = Math.max(tokenBest, 2.2);
          break;
        }
        if (answerTokens.has(syn)) {
          tokenBest = Math.max(tokenBest, 1.0);
        }
      }
    }

    // Fuzzy token fallback for minor typos (e.g. "pasword" -> "password")
    if (tokenBest === 0 && qt.length >= 4) {
      for (const candidate of [...questionTokens, ...keywordTokens]) {
        if (candidate.length >= 4 && diceCoefficient(qt, candidate) >= 0.74) {
          tokenBest = Math.max(tokenBest, 2.1);
          break;
        }
      }
    }

    if (tokenBest > 0) {
      matchedTokenCount += 1;
    }
    if (tokenBest >= 2.0) {
      strongMatches += 1;
    }
    matchedWeight += tokenBest;
  }

  let score = maxPossibleWeight > 0 ? matchedWeight / maxPossibleWeight : 0;

  // Exact keyword phrase boost
  let keywordPhraseHit = false;
  for (const kw of faq.keywords || []) {
    const normKw = normalizeText(kw);
    if (normKw && normQuery.includes(normKw)) {
      score += 0.18;
      keywordPhraseHit = true;
    }
  }

  // Require at least one strong question/keyword match before trusting the score
  if (strongMatches === 0 && !keywordPhraseHit) {
    score = Math.min(score, 0.3);
  }

  // Penalize multi-word queries where most words are unrelated to the FAQ
  if (queryTokens.length >= 2) {
    const coverage = matchedTokenCount / queryTokens.length;
    if (coverage < 0.6) {
      score *= coverage;
    }
  }

  // Question substring / trigram similarity boost
  if (normQuestion.includes(normQuery) && normQuery.length >= 5) {
    score += 0.25;
  } else if (strongMatches > 0 && matchedTokenCount / queryTokens.length >= 0.6) {
    const similarity = diceCoefficient(normQuery, normQuestion);
    score += similarity * 0.18;
  }

  return Math.min(1, Number(score.toFixed(4)));
}

/**
 * Find the best matching FAQ and related suggestions for a user query.
 */
export function matchFaqQuery(
  query,
  faqs,
  categories = [],
  threshold = MIN_CONFIDENCE_THRESHOLD
) {
  const normQuery = normalizeText(query);

  if (!normQuery) {
    return {
      type: 'empty',
      matched: false,
      confidence: 0,
      faq: null,
      related: []
    };
  }

  if (isGreeting(normQuery)) {
    return {
      type: 'greeting',
      matched: true,
      confidence: 1,
      reply:
        "Hello! I'm Nova, your NovaAssist AI assistant. I'm doing great and ready to help! Ask me anything about NovaAssist—such as pricing, products, account setup, technical support, or contacting our team.",
      faq: null,
      related: []
    };
  }

  if (isThanks(normQuery)) {
    return {
      type: 'thanks',
      matched: true,
      confidence: 1,
      reply:
        "You're very welcome! Let me know if there's anything else I can help you with today.",
      faq: null,
      related: []
    };
  }

  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  const scored = faqs
    .map((faq) => ({
      faq,
      categoryName: categoryMap.get(faq.categoryId) || '',
      score: scoreFaq(query, faq, categoryMap.get(faq.categoryId) || '')
    }))
    .sort((a, b) => b.score - a.score);

  const best = scored[0];

  if (!best || best.score < threshold) {
    const fallbackSuggestions = scored
      .filter((item) => item.score >= 0.3)
      .slice(0, 3)
      .map((item) => item.faq);

    return {
      type: 'unanswered',
      matched: false,
      confidence: best ? best.score : 0,
      reply: NO_MATCH_REPLY,
      faq: null,
      related: fallbackSuggestions
    };
  }

  const related = scored
    .slice(1)
    .filter((item) => item.score >= 0.25 || item.faq.categoryId === best.faq.categoryId)
    .slice(0, 3)
    .map((item) => item.faq);

  return {
    type: 'faq',
    matched: true,
    confidence: best.score,
    reply: best.faq.answer,
    faq: best.faq,
    categoryName: best.categoryName,
    related
  };
}
