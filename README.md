# OmniSupport AI — Multi-Industry Support Hub

[![Node.js](https://img.shields.io/badge/Backend-Express_4-339933?logo=nodedotjs&logoColor=white)](package.json)
[![AI Engine](https://img.shields.io/badge/AI-Local_NLP_%2B_Gemini_2.5_Flash-4285F4)](ai-engine.js)
[![Storage](https://img.shields.io/badge/Persistence-JSON_File_Store-F59E0B)](database.json)

**OmniSupport AI** is a multi-industry customer support simulator and agent console. It lets you switch seamlessly across **7 themed industry portals**—each paired with its own persona, live mock dashboard data, FAQ knowledge base, tone controls, and a dual-mode AI engine (offline fuzzy matching + optional Gemini 2.5 Flash).

---

## Supported Industry Portals

| Key | Portal Name | Assistant | Sample Portal Context |
| :--- | :--- | :--- | :--- |
| `ecommerce` | **ApexCart Retail** | Aria | Order `#AC-9921` tracking, returns, smart wearables catalog |
| `banking` | **ApexTrust Bank** | — | Card controls, checking/savings balances, loan APR inquiries |
| `telecom` | **ApexMobile** | — | Data usage caps, roaming passes, billing & outage checks |
| `hospitals` | **ApexHealth Care** | — | Appointments, MRN lab records, outpatient & ER hours |
| `travel` | **ApexTravels** | — | Flight `AP-302` status, baggage fees, check-ins & cancellations |
| `education` | **Apex Academy** | — | Tuition deadlines, midterm schedules, hostel allotments |
| `software` | **Apex DevSuite** | — | API latency metrics, HTTP `500`/`429` troubleshooting, webhooks |

---

## Dual-Mode Response Engine (`ai-engine.js`)

1. **Offline Fuzzy NLP Mode (Default)**:
   - Tokenizes user queries with stop-word filtering (`tokenize`) and scores overlap against the selected industry's FAQ keywords (`computeMatchScore`, threshold `0.35`).
   - Returns formatted answers, clickable *"Did you mean"* suggestion buttons for partial matches, or human-agent handoff prompts.
2. **Gemini 2.5 Flash Mode (Optional)**:
   - When a Gemini API key is saved in the Agent Console settings, `generateResponseGemini` sends the conversation history (last 6 messages), industry `systemPrompt`, live `portalData` JSON context, and tone rules to `gemini-2.5-flash:generateContent`.
3. **Configurable Response Tones**: `professional`, `casual`, `empathetic`, and `technical` (formatted as developer log blocks).

---

## Workspace & Persistence

- **Client Experience vs. Agent Console**: Toggle in the header between the customer-facing portal + chat drawer and the operator console (custom FAQ management, tone/sound/API settings, query analytics with Chart.js, and state reset).
- **Dark / Light Theme Switcher**: Built-in header toggle.
- **JSON State Persistence (`database.json`)**: `server.js` stores settings, metrics, chat histories, handoff sessions, and custom FAQs per industry.

---

## File Layout

```text
omnisupport-ai/
├── server.js             # Express server, JSON state API, auto-port fallback & browser open
├── database.json         # Persistent state (settings, metrics, chatHistories, customFaqs)
├── index.html            # Two-view UI (Client Experience + Agent Console)
├── app.js                # Frontend controller, Chart.js analytics & portal rendering
├── ai-engine.js          # Local fuzzy matcher, tone modifiers & Gemini 2.5 Flash client
├── knowledge-base.js     # 7-industry portalData, greetings, quick replies & FAQ sets
├── styles.css            # Industry-adaptive themes & responsive layout
├── package.json          # express, cors
└── launch.bat / run.bat / RUN_ON_ANY_PC.bat
```

---

## Setup & Running

```bash
npm install
npm start
```

- `server.js` starts on **`http://localhost:3000`** (automatically incrementing to `3001`, `3002`, etc. if the port is already in use) and opens your default browser automatically.
- On Windows, you can also double-click **`launch.bat`** or **`run.bat`** (auto-installs `node_modules` if missing).
- No environment variables are required; an optional Gemini API key can be entered directly in the **Agent Console** settings and is persisted to `database.json` (leave `geminiApiKey` blank before committing/sharing `database.json`).

---

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/state` | Load full persisted application state |
| `POST` | `/api/state` | Save updated `settings`, `metrics`, `chatHistories`, `handoffSessions`, or `customFaqs` |
| `POST` | `/api/faqs` | Append a custom FAQ `{ industry, faq }` |
| `DELETE` | `/api/faqs` | Remove a custom FAQ by `{ industry, index }` |
| `POST` | `/api/reset` | Restore `database.json` to default state |
