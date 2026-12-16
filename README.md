# Paytm Suraksha Saathi

**Trust-First, Voice-First BFSI Companion for India's Gig Workers**

> *Hackathon concept prototype · Simulated data · Not an official Paytm product.*

**Suraksha Saathi** reimagines Paytm's BFSI experience around three core pillars: making **trust visible before every transaction**, replacing complex forms with **vernacular voice & chat conversations**, and delivering a **complete 4-pillar BFSI bundle** for India's underserved **gig economy workers** (delivery partners & ride-hailing drivers).

---

## Problem Statements Addressed

### 1. Trust as a Product Feature
*Fraud, scams, and grievance handling decide which app customers pick in BFSI. How does trust become visible and a reason to choose Paytm?*

- **Pre-PIN Scam Shield**: Evaluates payee risk *before* the user enters their UPI PIN — flagging KYC impersonation scams, urgency scripts, and "scan QR / enter PIN to receive refund" traps with clear **SAFE / CAREFUL / STOP** verdicts.
- **Message & Link Red-Flag Scanner**: Analyzes suspicious SMS, WhatsApp forwards, or call scripts and explains *why* they are risky in plain language.
- **1-Tap 1930 Cybercrime & Grievance Hub**: If a user has already paid, Suraksha Saathi auto-generates a ready-to-submit **1930 / cybercrime.gov.in** complaint draft (with UTR, suspect payee, amount, and timestamp) and provides a **live SLA tracker** (Draft Ready → 1930 Reported → NPCI/Bank Freeze → Resolution / ₹25,000 Cyber Cover).

### 2. Conversations, Not Screens
*Rebuild a BFSI journey (sales, servicing, claims or collections) around voice and chat in Indian languages.*

- **Multilingual Voice + Chat Saathi**: Works in **English, हिन्दी (Hindi), मराठी (Marathi), and தமிழ் (Tamil)** with built-in Text-to-Speech (`speechSynthesis`) and voice input (`SpeechRecognition` with graceful fallback).
- **Zero-Form Journeys**: Users can report a scam, file a shift accident claim, request ₹2,000 fuel/EV repair credit, or check their savings balance purely through chat or voice — no multi-page forms.

### 3. The Underserved Segment Nobody Has Cracked — **Gig Workers**
*Design a full BFSI bundle across payments, credit, insurance and savings for one underserved segment.*

India's 15M+ delivery and ride-hailing workers earn daily, lack formal payslips/CIBIL scores, and are disproportionately targeted by fake "order refund / KYC" scams. **Suraksha Gig Pack** bundles all four BFSI pillars around daily shift cashflows:

| Pillar | Product in Suraksha Gig Pack | How It Works |
|---|---|---|
| **Payments** | **0-Fee Instant Payout + Scam Shield** | Instant daily settlement, zero-fee family remittance, and Pre-PIN protection against delivery/refund QR scams. |
| **Credit** | **Daily-Earning Flexi Credit (Zero CIBIL)** | ₹1,000–₹8,000 instant fuel, EV battery swap, or tyre repair advance underwritten on Paytm payout history; auto-repaid as 5% of daily earnings. |
| **Insurance** | **Pay-Per-Shift Micro-Insurance (₹9/shift)** | Toggleable on-duty cover only on days you work: ₹2L road accident cover, phone/vehicle damage, and ₹25,000 UPI Cyber Fraud cover with 4-hour claim SLA. |
| **Savings** | **Auto-Gullak Goal Savings** | Automatically sets aside 5% of each shift payout into a liquid emergency pot with zero-penalty instant withdrawal. |

---

## Live Interactive Prototype

This repository is a zero-dependency, self-contained web application (`index.html`) that runs directly in any modern browser or via GitHub Pages.

### Features Included in `index.html`
1. **Shield Tab**:
   - Live Paytm Suraksha Trust Score (`96%`) & active Cyber Cover status
   - 3 interactive Pre-PIN payment scenarios (High-Risk KYC Scam, Careful QR Refund Trap, Safe Verified Kirana Store)
   - Spoken audio verdicts in the selected language (`🔊 Listen`)
   - Custom SMS/WhatsApp/Link Red-Flag Scanner
2. **Saathi Voice Tab**:
   - Multilingual conversational BFSI assistant (`English`, `हिन्दी`, `मराठी`, `தமிழ்`)
   - Voice mic button + quick-action conversational flows for Fraud Reporting, Shift Claims, Fuel Credit, and Gullak Savings
3. **Gig Pack Tab**:
   - Interactive 4-pillar dashboard for Gig Workers
   - Toggleable **₹9/shift Micro-Insurance** switch
   - Interactive **+₹1,000 Instant Cashflow Credit** and **+Auto-Gullak Shift Roundup** simulator
4. **Grievance Tab**:
   - Auto-populated **1-Tap 1930 Cybercrime Complaint Draft** with copy-to-clipboard
   - Interactive 4-step **Live Grievance & Bank Freeze Tracker** with transparent SLAs

---

## Quick Start

```bash
git clone https://github.com/pratham2978/Paytm-Suraksha_Saathi.git
cd Paytm-Suraksha_Saathi
```

Open `index.html` directly in Chrome, Edge, or any mobile browser — no build tools or server setup required.

---

## Production Architecture Roadmap

- **Fraud Intelligence**: Real-time integration with NPCI UPI Fraud Registry, I4C / 1930 APIs, and on-device call/SMS intent classification.
- **Vernacular Voice AI**: **Bhashini** / Whisper-IN ASR + regional neural TTS for 12+ Indian languages and noisy roadside environments.
- **Cashflow Underwriting**: **Account Aggregator (AA)** + platform payout APIs for instant zero-CIBIL credit lines.
- **Micro-Insurance Claims**: Automated OCR + telematics verification for sub-4-hour parametric shift claim payouts.
