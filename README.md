# NovaAssist — AI-Powered FAQ Chatbot Website

A full-stack, responsive AI-powered FAQ Chatbot and Knowledge Hub built with **React.js**, **Tailwind CSS**, and **Node.js / Express.js**.

## Features

- **Modern White & Light-Blue UI** with **Light / Dark Mode** toggle and responsive desktop, tablet, and mobile layouts.
- **Floating AI Chatbot Widget**:
  - Friendly welcome screen with bot profile avatar, predefined FAQ category chips, and dynamically loaded starter questions.
  - Real-time intelligent matching (keyword scoring, stop-word normalization, synonym expansion, and typo-tolerant fuzzy matching).
  - Animated typing indicator, message timestamps, session chat history (`sessionStorage`), and a **Clear Chat** button.
  - **Helpful / Not Helpful** feedback buttons on answers and quick-reply follow-up suggestions.
  - Graceful unanswered fallback that logs the question for admins and provides a one-click **Contact Support** flow.
- **Knowledge Base Explorer**:
  - 6 pre-populated FAQ categories (**General Information**, **Products & Services**, **Pricing & Payments**, **Account & Registration**, **Technical Support**, **Contact & Customer Support**) with 6 Q&As each (36 FAQs total).
  - Live FAQ search bar, category filter cards, expandable accordions, and direct "Discuss in Chatbot" triggers.
- **Admin Dashboard**:
  - Add, edit, and delete FAQs with category and keyword tags.
  - Create, edit, and safely delete FAQ categories.
  - Inspect **Frequently Asked Questions** ranked by ask count & helpfulness rate.
  - Review **Unanswered Questions** and convert them into published FAQs with one click.
  - Manage **Customer Support Tickets** submitted by users.
- **Persistent Storage**:
  - Express.js REST API persisting data to `server/data/store.json` (plus automatic `localStorage` fallback if the frontend is run standalone).

## Project Structure

```text
ai-faq-chatbot/
├── package.json                  # Root orchestration scripts
├── README.md                     # Setup & usage guide
├── server/
│   ├── index.js                  # Express app entry point
│   ├── routes/api.js             # REST endpoints (/api/faqs, /api/chat, /api/categories, etc.)
│   ├── services/
│   │   ├── matcher.js            # Keyword + synonym + fuzzy FAQ matching engine
│   │   └── store.js              # Persistent JSON file store
│   ├── data/seed.js              # 6 categories & 36 seeded FAQs
│   └── tests/                    # Node test suite (matcher & store)
└── client/
    ├── index.html
    ├── vite.config.js            # Vite config with /api proxy to Express
    └── src/
        ├── App.jsx
        ├── context/              # ThemeContext & FaqContext
        ├── services/api.js       # API client with localStorage fallback
        ├── utils/faqMatcher.js   # Client matching engine
        └── components/           # Navbar, Hero, CategoryExplorer, FaqAccordion,
                                  # ChatbotWidget, ChatMessage, ContactSupportModal,
                                  # AdminDashboard & admin/* panels
```

## Prerequisites

- **Node.js** v18 or higher (v20+ LTS recommended)
- **npm** v9 or higher

## Setup & Installation

1. Navigate to the project directory:
   ```bash
   cd ai-faq-chatbot
   ```

2. Install root, backend, and frontend dependencies:
   ```bash
   npm run install:all
   ```

3. Start both the Express API server (`http://localhost:5000`) and the React/Vite frontend (`http://localhost:5173`):
   ```bash
   npm run dev
   ```

4. Open `http://localhost:5173` in your browser.

### Production Build

```bash
npm run build
npm start
```
The Express server automatically serves `client/dist` when built.

### Running Tests

```bash
npm test
```
Or individually:
```bash
npm --prefix server test
npm --prefix client test
```
