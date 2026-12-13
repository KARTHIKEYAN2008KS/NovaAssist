/**
 * Initial seed data for the FAQ Knowledge Base.
 * Contains 6 required categories with 6 rich Q&A entries each (36 total).
 */

export const initialCategories = [
  {
    id: 'general-information',
    name: 'General Information',
    description: 'Overview of NovaAssist, how our platform works, availability, and security.',
    icon: 'Info',
    color: 'sky'
  },
  {
    id: 'products-services',
    name: 'Products & Services',
    description: 'Explore AI chatbots, knowledge base tools, analytics, and custom integrations.',
    icon: 'Layers',
    color: 'blue'
  },
  {
    id: 'pricing-payments',
    name: 'Pricing & Payments',
    description: 'Plans, billing cycles, accepted payment methods, refunds, and upgrades.',
    icon: 'CreditCard',
    color: 'indigo'
  },
  {
    id: 'account-registration',
    name: 'Account & Registration',
    description: 'Sign up, password resets, two-factor authentication, and team roles.',
    icon: 'UserCheck',
    color: 'cyan'
  },
  {
    id: 'technical-support',
    name: 'Technical Support',
    description: 'Troubleshooting, API keys, widget embedding, webhooks, and uptime status.',
    icon: 'Wrench',
    color: 'teal'
  },
  {
    id: 'contact-customer-support',
    name: 'Contact & Customer Support',
    description: 'Support hours, live agent escalation, SLA response times, and office locations.',
    icon: 'Headphones',
    color: 'slate'
  }
];

const now = '2026-12-01T09:00:00.000Z';

export const initialFaqs = [
  // 1. General Information (6 FAQs)
  {
    id: 'faq-gen-1',
    categoryId: 'general-information',
    question: 'What is NovaAssist and how does it work?',
    answer:
      'NovaAssist is an AI-powered FAQ and customer support platform that delivers instant, accurate answers to user questions 24/7. It matches natural-language queries against your curated knowledge base using keyword intelligence, synonym expansion, and relevance scoring.',
    keywords: [
      'novaassist',
      'nova assist',
      'overview',
      'how it works',
      'what does it do',
      'platform',
      'ai chatbot',
      'about',
      'purpose',
      'app',
      'software',
      'assistant'
    ],
    askCount: 42,
    helpfulCount: 38,
    notHelpfulCount: 2,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-gen-2',
    categoryId: 'general-information',
    question: 'Who is NovaAssist designed for?',
    answer:
      'NovaAssist is built for SaaS companies, e-commerce stores, educational portals, and support teams of any size that want to reduce repetitive support tickets while giving visitors immediate self-service answers.',
    keywords: ['who', 'audience', 'companies', 'teams', 'saas', 'ecommerce', 'use cases'],
    askCount: 19,
    helpfulCount: 17,
    notHelpfulCount: 1,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-gen-3',
    categoryId: 'general-information',
    question: 'Is my data secure and GDPR compliant?',
    answer:
      'Yes. All traffic is encrypted in transit via TLS 1.3 and encrypted at rest using AES-256. We follow GDPR data minimization principles, never sell customer data, and support full data export or deletion on request.',
    keywords: ['security', 'gdpr', 'privacy', 'encryption', 'safe', 'compliance', 'data'],
    askCount: 27,
    helpfulCount: 25,
    notHelpfulCount: 0,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-gen-4',
    categoryId: 'general-information',
    question: 'Which languages does the FAQ chatbot support?',
    answer:
      'Out of the box, the knowledge base and chatbot interface are optimized for English, with UTF-8 support for multi-language FAQ entries including Spanish, French, German, Hindi, and Japanese.',
    keywords: ['languages', 'multilingual', 'english', 'spanish', 'translation', 'locale'],
    askCount: 14,
    helpfulCount: 12,
    notHelpfulCount: 1,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-gen-5',
    categoryId: 'general-information',
    question: 'Does the chatbot work on mobile devices and tablets?',
    answer:
      'Yes! Both the Knowledge Hub and the floating chat widget feature a responsive design that adapts smoothly to desktop monitors, tablets, and mobile phones without requiring a separate mobile app.',
    keywords: ['mobile', 'tablet', 'responsive', 'phone', 'ios', 'android', 'device'],
    askCount: 16,
    helpfulCount: 15,
    notHelpfulCount: 0,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-gen-6',
    categoryId: 'general-information',
    question: 'What happens if the chatbot cannot find an answer?',
    answer:
      'When confidence is below our accuracy threshold, the chatbot clearly lets you know, logs the unanswered question for administrators to review and turn into a new FAQ, and offers an instant Contact Support option.',
    keywords: ['unanswered', 'fallback', 'cannot answer', 'no match', 'unknown', 'escalate'],
    askCount: 22,
    helpfulCount: 20,
    notHelpfulCount: 1,
    createdAt: now,
    updatedAt: now
  },

  // 2. Products & Services (6 FAQs)
  {
    id: 'faq-prod-1',
    categoryId: 'products-services',
    question: 'What core features are included in the AI FAQ Chatbot?',
    answer:
      'Key features include instant keyword & intent matching, suggested quick-reply prompts, category browsing, real-time typing indicators, session chat history, helpfulness feedback, and an Admin Dashboard for managing FAQs and unanswered queries.',
    keywords: ['features', 'capabilities', 'included', 'chatbot', 'tools', 'functions'],
    askCount: 34,
    helpfulCount: 31,
    notHelpfulCount: 1,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-prod-2',
    categoryId: 'products-services',
    question: 'Can I customize the chatbot appearance to match my brand?',
    answer:
      'Yes. You can configure primary colors, light/dark themes, welcome greetings, suggested starter questions, and your chatbot profile avatar directly through the platform styling and configuration.',
    keywords: ['customize', 'branding', 'colors', 'theme', 'logo', 'appearance', 'white label'],
    askCount: 21,
    helpfulCount: 19,
    notHelpfulCount: 0,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-prod-3',
    categoryId: 'products-services',
    question: 'Do you offer analytics on frequently asked questions?',
    answer:
      'Yes. The Admin Dashboard tracks question frequency, helpfulness ratings (Helpful vs. Not Helpful), category distribution, and unanswered questions so you can continuously improve your self-service coverage.',
    keywords: ['analytics', 'metrics', 'reports', 'frequently asked', 'insights', 'statistics'],
    askCount: 25,
    helpfulCount: 23,
    notHelpfulCount: 1,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-prod-4',
    categoryId: 'products-services',
    question: 'Can I integrate NovaAssist with Slack, CRM, or helpdesk tools?',
    answer:
      'Pro and Enterprise plans provide REST API endpoints and webhook events so you can forward unanswered questions or support tickets directly into Slack, Zendesk, HubSpot, Freshdesk, or custom internal backends.',
    keywords: ['integrations', 'slack', 'crm', 'zendesk', 'hubspot', 'webhooks', 'connect'],
    askCount: 18,
    helpfulCount: 16,
    notHelpfulCount: 2,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-prod-5',
    categoryId: 'products-services',
    question: 'Is there an Admin Dashboard to update answers without coding?',
    answer:
      'Yes! Administrators can open the Admin Dashboard tab to add, edit, or delete FAQs, manage categories, inspect popular queries, and convert unanswered user questions into published FAQs with one click.',
    keywords: ['admin', 'dashboard', 'no code', 'manage', 'cms', 'edit faq'],
    askCount: 29,
    helpfulCount: 28,
    notHelpfulCount: 0,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-prod-6',
    categoryId: 'products-services',
    question: 'Do you provide onboarding or custom implementation services?',
    answer:
      'Yes. Our Customer Success team offers guided onboarding, FAQ taxonomy migration, and custom integration workshops for Growth and Enterprise workspaces.',
    keywords: ['onboarding', 'implementation', 'services', 'migration', 'consulting', 'setup'],
    askCount: 11,
    helpfulCount: 10,
    notHelpfulCount: 0,
    createdAt: now,
    updatedAt: now
  },

  // 3. Pricing & Payments (6 FAQs)
  {
    id: 'faq-price-1',
    categoryId: 'pricing-payments',
    question: 'How much does NovaAssist cost and is there a free plan?',
    answer:
      'We offer a Free Starter plan (up to 1,000 monthly chat resolutions and 50 FAQs), a Pro plan at $29/month (unlimited FAQs, analytics, and webhooks), and custom Enterprise pricing for high-volume organizations.',
    keywords: ['pricing', 'cost', 'free plan', 'plans', 'pro', 'enterprise', 'how much'],
    askCount: 51,
    helpfulCount: 47,
    notHelpfulCount: 2,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-price-2',
    categoryId: 'pricing-payments',
    question: 'Do you offer a free trial for paid plans?',
    answer:
      'Yes, every new workspace includes a 14-day free trial of the Pro plan with no credit card required upfront. At the end of the trial, you can upgrade or continue on the Free Starter tier.',
    keywords: ['free trial', 'trial', '14 days', 'test', 'credit card', 'demo'],
    askCount: 30,
    helpfulCount: 28,
    notHelpfulCount: 1,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-price-3',
    categoryId: 'pricing-payments',
    question: 'What payment methods do you accept?',
    answer:
      'We accept all major credit and debit cards (Visa, Mastercard, American Express), Apple Pay, Google Pay, and ACH/wire transfers or annual invoicing for Enterprise accounts.',
    keywords: ['payment methods', 'credit card', 'visa', 'mastercard', 'invoice', 'wire', 'pay'],
    askCount: 23,
    helpfulCount: 22,
    notHelpfulCount: 0,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-price-4',
    categoryId: 'pricing-payments',
    question: 'What is your refund and cancellation policy?',
    answer:
      'You can cancel your subscription anytime from Billing Settings with zero cancellation fees. We also provide a 30-day money-back guarantee on annual plans and first-month Pro subscriptions.',
    keywords: ['refund', 'cancel', 'cancellation', 'money back', 'policy', 'subscription'],
    askCount: 26,
    helpfulCount: 24,
    notHelpfulCount: 1,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-price-5',
    categoryId: 'pricing-payments',
    question: 'Can I switch plans or upgrade mid-cycle?',
    answer:
      'Yes. Upgrades take effect immediately and are prorated for the remainder of your billing cycle. Downgrades take effect at the start of your next billing period.',
    keywords: ['upgrade', 'downgrade', 'switch plan', 'billing cycle', 'prorated', 'change plan'],
    askCount: 15,
    helpfulCount: 14,
    notHelpfulCount: 0,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-price-6',
    categoryId: 'pricing-payments',
    question: 'Do you offer discounts for annual billing or nonprofits?',
    answer:
      'Yes! Paying annually saves 20% compared to monthly billing, and verified nonprofits, open-source projects, and educational institutions receive an additional 30% discount.',
    keywords: ['discount', 'annual', 'nonprofit', 'education', 'student', 'promo', 'save'],
    askCount: 17,
    helpfulCount: 16,
    notHelpfulCount: 0,
    createdAt: now,
    updatedAt: now
  },

  // 4. Account & Registration (6 FAQs)
  {
    id: 'faq-acc-1',
    categoryId: 'account-registration',
    question: 'How do I create a new account or register?',
    answer:
      'Click the "Get Started" button on the homepage, enter your work email and password (or sign in with Google/GitHub SSO), and verify your email address via the confirmation link sent to your inbox.',
    keywords: ['register', 'sign up', 'create account', 'new account', 'registration', 'sso'],
    askCount: 33,
    helpfulCount: 30,
    notHelpfulCount: 1,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-acc-2',
    categoryId: 'account-registration',
    question: 'How do I reset a forgotten password?',
    answer:
      'On the Sign In screen, click "Forgot password?", enter your registered email address, and follow the time-limited reset link sent to your inbox. Check your spam folder if it does not arrive within 2 minutes.',
    keywords: ['password', 'reset', 'forgot password', 'recover', 'login', 'locked out'],
    askCount: 39,
    helpfulCount: 36,
    notHelpfulCount: 1,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-acc-3',
    categoryId: 'account-registration',
    question: 'How do I enable two-factor authentication (2FA)?',
    answer:
      'Go to Account Settings → Security → Two-Factor Authentication, then scan the QR code using an authenticator app such as Google Authenticator, Authy, or 1Password and save your backup recovery codes.',
    keywords: ['2fa', 'two factor', 'mfa', 'authenticator', 'security', 'otp'],
    askCount: 18,
    helpfulCount: 17,
    notHelpfulCount: 0,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-acc-4',
    categoryId: 'account-registration',
    question: 'Can I invite team members and assign admin roles?',
    answer:
      'Yes. Workspace owners can invite teammates from Settings → Team Members and assign roles such as Owner, Admin (full FAQ & category management), Editor (edit FAQs only), or Viewer.',
    keywords: ['team', 'invite', 'roles', 'permissions', 'members', 'admin access', 'users'],
    askCount: 16,
    helpfulCount: 15,
    notHelpfulCount: 0,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-acc-5',
    categoryId: 'account-registration',
    question: 'How can I update my email address or company profile?',
    answer:
      'Open Account Settings → Profile to update your display name, company name, or notification email. Changing your primary login email requires verifying the new address for security.',
    keywords: ['update email', 'profile', 'company', 'change email', 'account settings'],
    askCount: 12,
    helpfulCount: 11,
    notHelpfulCount: 0,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-acc-6',
    categoryId: 'account-registration',
    question: 'How do I delete my account permanently?',
    answer:
      'Navigate to Account Settings → Danger Zone → Delete Account. You will be asked to confirm your password and download any archived data before permanent deletion takes effect.',
    keywords: ['delete account', 'close account', 'remove account', 'deactivate'],
    askCount: 10,
    helpfulCount: 9,
    notHelpfulCount: 1,
    createdAt: now,
    updatedAt: now
  },

  // 5. Technical Support (6 FAQs)
  {
    id: 'faq-tech-1',
    categoryId: 'technical-support',
    question: 'How do I embed the chatbot widget on my website?',
    answer:
      'Copy your workspace snippet from Settings → Widget Install and paste the single `<script>` tag before the closing `</body>` tag of your HTML, or install our React component package directly in your frontend app.',
    keywords: ['embed', 'install', 'widget', 'script', 'website', 'react', 'integrate'],
    askCount: 28,
    helpfulCount: 26,
    notHelpfulCount: 1,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-tech-2',
    categoryId: 'technical-support',
    question: 'Which browsers are supported by NovaAssist?',
    answer:
      'NovaAssist supports the latest two major versions of Google Chrome, Mozilla Firefox, Microsoft Edge, and Apple Safari on both desktop and mobile operating systems.',
    keywords: ['browsers', 'chrome', 'firefox', 'safari', 'edge', 'compatibility'],
    askCount: 13,
    helpfulCount: 13,
    notHelpfulCount: 0,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-tech-3',
    categoryId: 'technical-support',
    question: 'How do I generate and rotate API keys?',
    answer:
      'Visit Developer Settings → API Keys and click "Generate New Key". To rotate a key safely without downtime, create a secondary key, update your environment variables, and then revoke the old key.',
    keywords: ['api key', 'token', 'rotate', 'developer', 'rest api', 'authentication'],
    askCount: 20,
    helpfulCount: 18,
    notHelpfulCount: 1,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-tech-4',
    categoryId: 'technical-support',
    question: 'Why is the chatbot not showing up or returning a connection error?',
    answer:
      'First verify that the backend API server is running and reachable, check browser DevTools Console for CORS or mixed-content blocks, and ensure no ad-blocker is blocking the widget script.',
    keywords: ['not showing', 'error', 'troubleshoot', 'connection', 'cors', 'bug', 'broken'],
    askCount: 24,
    helpfulCount: 21,
    notHelpfulCount: 2,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-tech-5',
    categoryId: 'technical-support',
    question: 'How does keyword matching determine the best answer?',
    answer:
      'Our matching engine normalizes your query, removes stop words, expands common synonyms (e.g., "cost" ↔ "pricing"), scores matches across FAQ questions, keywords, and category context, and verifies confidence before replying.',
    keywords: ['keyword matching', 'algorithm', 'accuracy', 'confidence', 'search', 'nlp'],
    askCount: 19,
    helpfulCount: 18,
    notHelpfulCount: 0,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-tech-6',
    categoryId: 'technical-support',
    question: 'Where can I check system uptime and service status?',
    answer:
      'You can view real-time API latency, historical uptime (99.98% SLA), and active incident updates anytime on our Status Page at status.novaassist.example or via the footer Status badge.',
    keywords: ['uptime', 'status', 'outage', 'down', 'sla', 'latency', 'health'],
    askCount: 14,
    helpfulCount: 14,
    notHelpfulCount: 0,
    createdAt: now,
    updatedAt: now
  },

  // 6. Contact & Customer Support (6 FAQs)
  {
    id: 'faq-sup-1',
    categoryId: 'contact-customer-support',
    question: 'How can I contact a human customer support agent?',
    answer:
      'Click "Contact Support" in the top navigation bar, inside any unanswered chatbot prompt, or at the bottom of the Knowledge Hub to submit a ticket directly to our support team.',
    keywords: ['contact', 'human', 'agent', 'support team', 'talk to someone', 'help'],
    askCount: 37,
    helpfulCount: 35,
    notHelpfulCount: 1,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-sup-2',
    categoryId: 'contact-customer-support',
    question: 'What are your customer support hours?',
    answer:
      'Our AI FAQ Chatbot is available 24/7/365. Human support agents are online Monday through Friday from 8:00 AM to 8:00 PM EST, with 24/7 on-call priority coverage for Enterprise plans.',
    keywords: ['hours', 'working hours', 'availability', 'schedule', 'timezone', 'open'],
    askCount: 22,
    helpfulCount: 21,
    notHelpfulCount: 0,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-sup-3',
    categoryId: 'contact-customer-support',
    question: 'What is the average response time for support tickets?',
    answer:
      'Starter plan tickets receive a reply within 24 business hours. Pro plan tickets are answered in under 4 hours, and Enterprise priority incidents have a guaranteed 30-minute SLA.',
    keywords: ['response time', 'sla', 'how fast', 'ticket reply', 'wait time'],
    askCount: 18,
    helpfulCount: 17,
    notHelpfulCount: 0,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-sup-4',
    categoryId: 'contact-customer-support',
    question: 'What is your customer support email and phone number?',
    answer:
      'You can reach us by email at support@novaassist.example or by phone during business hours at +1 (800) 555-0199. For billing inquiries, email billing@novaassist.example.',
    keywords: ['email', 'phone', 'number', 'address', 'reach', 'call'],
    askCount: 27,
    helpfulCount: 26,
    notHelpfulCount: 0,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-sup-5',
    categoryId: 'contact-customer-support',
    question: 'Where are your offices located?',
    answer:
      'Our headquarters is located in San Francisco, CA (548 Market St), with regional customer success hubs in London, UK and Bengaluru, India.',
    keywords: ['office', 'location', 'headquarters', 'address', 'where'],
    askCount: 9,
    helpfulCount: 9,
    notHelpfulCount: 0,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'faq-sup-6',
    categoryId: 'contact-customer-support',
    question: 'How do I report a bug or submit a feature request?',
    answer:
      'Use the Contact Support form and select "Bug Report" or "Feature Request" as the topic. Include steps to reproduce or your use case so our product engineering team can prioritize it.',
    keywords: ['bug', 'feature request', 'feedback', 'report issue', 'suggestion'],
    askCount: 15,
    helpfulCount: 14,
    notHelpfulCount: 0,
    createdAt: now,
    updatedAt: now
  }
];

export const initialUnanswered = [
  {
    id: 'unans-1',
    question: 'Do you support SAML 2.0 single sign-on with Okta?',
    askedCount: 4,
    lastAskedAt: '2026-12-12T14:22:00.000Z',
    resolved: false
  },
  {
    id: 'unans-2',
    question: 'Can I export chat transcripts in CSV format?',
    askedCount: 2,
    lastAskedAt: '2026-12-13T08:15:00.000Z',
    resolved: false
  }
];

export const initialSupportTickets = [
  {
    id: 'ticket-1',
    name: 'Alex Morgan',
    email: 'alex.morgan@acme.io',
    topic: 'General Inquiry',
    message: 'Interested in Enterprise volume pricing for 50k monthly chats.',
    status: 'open',
    createdAt: '2026-12-12T16:40:00.000Z'
  }
];
