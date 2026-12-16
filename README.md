# Paytm Suraksha Saathi

**Trust-First, Voice-First BFSI Companion for India's Gig Workers**

> *Hackathon concept prototype · Simulated data · Not an official Paytm product.*

**Suraksha Saathi** is a full-stack Node.js + modular web prototype that reimagines Paytm's BFSI experience around three core pillars: making **trust visible before every transaction**, replacing complex forms with **vernacular voice & chat conversations**, and delivering a **complete 4-pillar BFSI bundle** for India's underserved **gig economy workers** (delivery partners & ride-hailing drivers).

---

## Project Structure

```text
Paytm-Suraksha_Saathi/
├── server.js                     # Zero-dependency Node HTTP server + REST API
├── package.json                  # Scripts: npm start, npm run dev, npm test
├── index.html                    # Redirects to ./public/index.html for static/GitHub Pages
├── src/
│   ├── data/
│   │   └── store.js              # Fraud registry, gig cashflow profile & 1930 cases
│   └── services/
│       ├── trustEngine.js        # Pre-PIN risk scoring & SMS/link red-flag scanner
│       ├── chatEngine.js         # Multilingual intent & voice/chat reply engine
│       ├── gigBundleService.js   # Payments, Cashflow Credit, Shift Insurance & Gullak
│       └── grievanceService.js   # 1-tap 1930 complaint draft & SLA case tracker
├── public/
│   ├── index.html                # Mobile-first app shell
│   ├── styles.css                # Paytm-inspired UI styling
│   └── js/
│       ├── i18n.js               # English, हिन्दी, मराठी, தமிழ் translations
│       ├── api.js                # REST API client (with static fallback)
│       └── app.js                # UI state & interactive views
└── tests/
    ├── trustEngine.test.js       # Unit tests for fraud engine & multilingual chat
    └── gigAndGrievance.test.js   # Unit tests for Gig BFSI bundle & 1930 tracker
```

---

## Problem Statements Addressed

### 1. Trust as a Product Feature
- **Pre-PIN Scam Shield**: Evaluates payee risk *before* UPI PIN entry (`POST /api/trust/check-payment`) — flagging KYC impersonation scams, urgency scripts, and QR collect-request traps with **STOP / CAREFUL / SAFE** verdicts and risk scores.
- **Message & Link Red-Flag Scanner** (`POST /api/trust/scan-message`): Analyzes suspicious SMS, WhatsApp forwards, or call scripts.
- **1-Tap 1930 Cybercrime & Grievance Hub** (`GET/POST /api/grievance/*`): Auto-generates a ready-to-submit **1930 / cybercrime.gov.in** complaint draft with UTR, suspect payee, and amount, plus a 4-step live SLA tracker.

### 2. Conversations, Not Screens
- **Multilingual Voice + Chat Saathi** (`POST /api/chat/message`): Works in **English, हिन्दी (Hindi), मराठी (Marathi), and தமிழ் (Tamil)** with Web Speech TTS (`speechSynthesis`) and voice input (`SpeechRecognition`).
- Zero-form conversational journeys for scam reporting, shift accident claims, fuel/EV credit, and Gullak savings.

### 3. The Underserved Segment Nobody Has Cracked — **Gig Workers**
**Suraksha Gig Pack** bundles all four BFSI pillars around daily shift cashflows:
- **Payments**: 0-fee instant payout & family remittance + Pre-PIN Scam Shield.
- **Credit**: Daily-earning Flexi Credit (₹8,000 limit, zero CIBIL) repaid as 5% of daily payouts.
- **Insurance**: Toggleable **₹9/shift** micro-insurance (₹2L accident + ₹25,000 UPI cyber cover).
- **Savings**: **Auto-Gullak** shift roundup savings with instant zero-penalty withdrawal.

---

## Running the Proper Demo Locally

Requires **Node.js 18+** (zero external `npm install` dependencies required).

```bash
git clone https://github.com/pratham2978/Paytm-Suraksha_Saathi.git
cd Paytm-Suraksha_Saathi

# Start the full-stack server + interactive demo
npm start
# Open http://localhost:3000 in your browser

# Run automated unit tests
npm test
```

> **Note**: The frontend in `public/` also supports static hosting (e.g. GitHub Pages) with automatic local fallback when the Node API is not running.
