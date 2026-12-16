const state = {
  lang: "en",
  tab: "trust",
  trustView: "home",
  selectedScenario: null,
  lastVerdict: null,
  msgText: "Your KYC has expired! Pay Rs 5000 urgently or Paytm account will be blocked. Click http://kyc-update.xyz",
  scanResult: null,
  messages: [],
  listening: false,
  gigProfile: {
    dailyEarning: 1150,
    surakshaTrustScore: 96,
    shiftCoverOn: true,
    autoSavePct: 5,
    dailyAutoSave: 58,
    gullakBalance: 4280,
    creditLimit: 8000,
    creditUsed: 0,
    availableCredit: 8000
  },
  cases: [
    {
      id: "SS-1930-8841",
      utr: "431982004512",
      payee: "+91 90000 00000",
      amount: 5000,
      step: 1,
      draft: "CYBER FRAUD COMPLAINT DRAFT (SAMPLE)\nUTR: 431982004512\nSuspect: +91 90000 00000\nAmount: ₹5,000"
    }
  ],
  backendOnline: false
};

const $ = (id) => document.getElementById(id);

function speak(text) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const map = { en: "en-IN", hi: "hi-IN", mr: "mr-IN", ta: "ta-IN" };
  u.lang = map[state.lang] || "en-IN";
  u.rate = 0.96;
  window.speechSynthesis.speak(u);
}

function initChat() {
  state.messages = [{ from: "bot", text: window.I18N[state.lang].chatWelcome }];
}

function switchLang(l) {
  state.lang = l;
  initChat();
  render();
}

function switchTab(tab) {
  state.tab = tab;
  if (tab === "trust") state.trustView = "home";
  render();
}

function openScenario(id) {
  state.selectedScenario = window.I18N[state.lang].scenarios.find((s) => s.id === id);
  state.trustView = "pay";
  render();
}

async function runPrePinCheck() {
  const s = state.selectedScenario;
  if (!s) return;
  try {
    state.lastVerdict = await window.ApiClient.checkPayment({
      payee: s.payee,
      amount: s.amount,
      note: s.note
    });
  } catch {
    const verdict = s.id === "scam_kyc" ? "STOP" : s.id === "scam_qr" ? "CAREFUL" : "SAFE";
    state.lastVerdict = {
      verdict,
      riskScore: verdict === "STOP" ? 94 : verdict === "CAREFUL" ? 65 : 8,
      reasons: [s.sub]
    };
  }
  state.trustView = "verdict";
  render();
}

async function runMessageScan() {
  const box = $("scanTextarea");
  if (box) state.msgText = box.value;
  try {
    state.scanResult = await window.ApiClient.scanMessage(state.msgText);
  } catch {
    const rules = [
      [/kyc/i, "Asks for payment in the name of KYC"],
      [/urgent|immediately|block|expire|turant/i, "Creates artificial urgency"],
      [/otp|pin\b|cvv/i, "Requests confidential OTP/PIN"],
      [/https?:|\.xyz|bit\.ly/i, "Contains an unverified external link"]
    ];
    const hits = rules.filter((r) => r[0].test(state.msgText)).map((r) => ({ label: r[1] }));
    state.scanResult = {
      verdict: hits.length > 1 ? "STOP" : hits.length === 1 ? "CAREFUL" : "SAFE",
      hitCount: hits.length,
      hits
    };
  }
  state.trustView = "scanResult";
  render();
}

async function startRecover(amount, payee) {
  try {
    const created = await window.ApiClient.createCase({ amount, payee });
    state.cases.unshift(created);
  } catch {
    state.cases[0].amount = amount || 5000;
    state.cases[0].payee = payee || "+91 90000 00000";
    state.cases[0].step = 1;
  }
  state.tab = "cases";
  render();
}

async function sendUserChat(overrideText = null) {
  const inp = $("chatInput");
  const txt = (overrideText !== null ? overrideText : inp?.value || "").trim();
  if (!txt) return;
  if (inp && overrideText === null) inp.value = "";

  state.messages.push({ from: "user", text: txt });
  let reply = "";
  try {
    const res = await window.ApiClient.sendChat(txt, state.lang);
    reply = res.reply;
  } catch {
    reply = "I can help with Pre-PIN Scam Checks, 1930 Fraud Recovery, ₹9/Shift Insurance, and Daily Credit.";
  }
  state.messages.push({ from: "bot", text: reply });
  render();
  speak(reply);
  setTimeout(() => {
    const main = $("mainView");
    main.scrollTop = main.scrollHeight;
  }, 30);
}

function simulateVoiceMic() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRec) {
    const rec = new SpeechRec();
    const map = { en: "en-IN", hi: "hi-IN", mr: "mr-IN", ta: "ta-IN" };
    rec.lang = map[state.lang] || "en-IN";
    state.listening = true;
    render();
    rec.onresult = (e) => {
      state.listening = false;
      sendUserChat(e.results[0][0].transcript);
    };
    rec.onerror = () => {
      state.listening = false;
      render();
    };
    rec.start();
  } else {
    const sample =
      state.lang === "hi"
        ? "मेरा ₹5,000 KYC फ्रॉड में चला गया, मदद करो"
        : "I got scammed in a KYC fraud call, help me report to 1930";
    sendUserChat("🎙️ " + sample);
  }
}

async function toggleInsurance() {
  try {
    state.gigProfile = await window.ApiClient.toggleInsurance();
  } catch {
    state.gigProfile.shiftCoverOn = !state.gigProfile.shiftCoverOn;
  }
  render();
}

async function takeCredit(amount) {
  try {
    const res = await window.ApiClient.requestCredit(amount);
    state.gigProfile = res.profile;
  } catch {
    if (state.gigProfile.creditUsed + amount <= state.gigProfile.creditLimit) {
      state.gigProfile.creditUsed += amount;
      state.gigProfile.availableCredit = state.gigProfile.creditLimit - state.gigProfile.creditUsed;
    }
  }
  render();
}

async function addShiftSaving() {
  try {
    const res = await window.ApiClient.addSaving();
    state.gigProfile = res.profile;
  } catch {
    state.gigProfile.gullakBalance += state.gigProfile.dailyAutoSave;
  }
  render();
}

async function advanceGrievance(id) {
  try {
    const updated = await window.ApiClient.advanceCase(id);
    const idx = state.cases.findIndex((c) => c.id === updated.id);
    if (idx !== -1) state.cases[idx] = updated;
  } catch {
    if (state.cases[0].step < 4) state.cases[0].step += 1;
  }
  render();
}

function renderTrustTab(t) {
  if (state.trustView === "home") {
    return `
      <div class="score-ring">
        <div>
          <div class="muted" style="color:#bfe8ff">Paytm Suraksha Status · ${state.backendOnline ? "🟢 Live API" : "⚡ Local Demo"}</div>
          <div style="font-weight:700;font-size:15px">Pre-PIN Fraud Shield: ON</div>
          <div class="muted" style="color:#dbeafe">Cyber Cover up to ₹25,000 active</div>
        </div>
        <div class="score-num">${state.gigProfile.surakshaTrustScore}%</div>
      </div>
      <div>
        <h2>${t.homeTitle}</h2>
        <p class="muted">${t.homeSub}</p>
      </div>
      ${t.scenarios.map((s) => `
        <button class="card-btn" onclick="openScenario('${s.id}')">
          <div>
            <div style="font-weight:700">${s.title}</div>
            <div class="muted" style="margin-top:3px">${s.sub}</div>
          </div>
          <span class="tag ${s.tagCls}">${s.tag}</span>
        </button>
      `).join("")}
      <button class="btn ghost" onclick="state.trustView='scanner';render()">${t.scanMsgBtn}</button>
    `;
  }

  if (state.trustView === "pay" && state.selectedScenario) {
    const s = state.selectedScenario;
    return `
      <div class="card">
        <div class="muted">Reviewing payment before UPI PIN</div>
        <h2 style="margin:6px 0">${s.title}</h2>
        <div style="font-size:26px;font-weight:800;color:var(--navy)">₹${s.amount.toLocaleString("en-IN")}</div>
        <div class="muted" style="margin-top:4px">${s.sub}</div>
      </div>
      <button class="btn cyan" onclick="runPrePinCheck()">${t.proceedPay}</button>
      <button class="btn ghost" onclick="state.trustView='home';render()">${t.back}</button>
    `;
  }

  if (state.trustView === "verdict" && state.lastVerdict && state.selectedScenario) {
    const v = state.lastVerdict;
    const s = state.selectedScenario;
    const cls = v.verdict === "STOP" ? "stop" : v.verdict === "CAREFUL" ? "careful" : "safe";
    const title = v.verdict === "STOP" ? t.stop : v.verdict === "CAREFUL" ? t.careful : t.safe;
    const reasonText = v.reasons.join(". ");

    return `
      <div class="verdict ${cls}">
        <div class="v-title">${title}</div>
        <div>${reasonText}</div>
        <div style="margin-top:6px;font-size:12px;opacity:0.9">Risk Score: ${v.riskScore}/100 · Checked before UPI PIN</div>
      </div>
      <button class="btn ghost sm" onclick="speak('${reasonText.replace(/'/g, "\\'")}')">${t.listen}</button>
      ${v.verdict !== "SAFE" ? `
        <button class="btn" onclick="state.trustView='cancelled';render()">${t.cancelPay}</button>
        <button class="btn ghost" onclick="startRecover(${s.amount}, '${s.payee}')">${t.alreadyPaid}</button>
      ` : `
        <button class="btn" onclick="state.trustView='home';render()">✓ Complete ₹${s.amount} Demo Payment</button>
      `}
      <button class="btn ghost" onclick="state.trustView='home';render()">${t.back}</button>
    `;
  }

  if (state.trustView === "cancelled") {
    const amt = state.selectedScenario?.amount || 5000;
    return `
      <div class="verdict safe">
        <div class="v-title">✓ ${t.savedTitle}</div>
        <div><b>₹${amt.toLocaleString("en-IN")}</b> ${t.savedBody}</div>
      </div>
      <button class="btn" onclick="state.trustView='home';render()">${t.back}</button>
    `;
  }

  if (state.trustView === "scanner") {
    return `
      <h2>${t.msgTitle}</h2>
      <div class="card">
        <div class="muted" style="margin-bottom:6px">${t.msgHint}</div>
        <textarea id="scanTextarea">${state.msgText}</textarea>
      </div>
      <button class="btn cyan" onclick="runMessageScan()">${t.msgBtn}</button>
      <button class="btn ghost" onclick="state.trustView='home';render()">${t.back}</button>
    `;
  }

  if (state.trustView === "scanResult" && state.scanResult) {
    const r = state.scanResult;
    const cls = r.verdict === "STOP" ? "stop" : r.verdict === "CAREFUL" ? "careful" : "safe";
    const title = r.verdict === "STOP" ? t.stop : r.verdict === "CAREFUL" ? t.careful : t.safe;
    return `
      <div class="verdict ${cls}">
        <div class="v-title">${title}</div>
        <div>${r.hitCount} red flag(s) detected</div>
      </div>
      ${r.hitCount > 0 ? `
        <div class="card">
          <b>Detected Red Flags:</b>
          <ul class="flags">${r.hits.map((h) => `<li>${h.label}</li>`).join("")}</ul>
        </div>
        <button class="btn danger" onclick="startRecover(5000, '+91 90000 00000')">${t.alreadyPaid}</button>
      ` : ""}
      <button class="btn ghost" onclick="state.trustView='scanner';render()">${t.back}</button>
    `;
  }
  return "";
}

function renderChatTab(t) {
  const quickPrompts = [
    state.lang === "hi" ? "🚨 मेरे पैसे फ्रॉड में गए (1930)" : "🚨 I got scammed (1930)",
    state.lang === "hi" ? "🛵 शिफ्ट दुर्घटना क्लेम" : "🛵 Claim Shift Accident Cover",
    state.lang === "hi" ? "⚡ ₹2,000 ईंधन/रिपेयर क्रेडिट" : "⚡ Need ₹2,000 EV/Fuel Credit",
    state.lang === "hi" ? "💰 मेरा गुल्लक बैलेंस" : "💰 Check Gullak Savings"
  ];

  return `
    <div class="card" style="padding:10px 12px;background:#eaf4ff;border-color:#bfd9fa">
      <b>🗣️ Conversations, Not Screens</b>
      <div class="muted">Voice & chat BFSI in English, हिन्दी, मराठी, தமிழ்</div>
    </div>
    <div class="chat-box">
      ${state.messages.map((m) => `
        <div class="bubble ${m.from}">
          <div>${m.text}</div>
          ${m.from === "bot" ? `<button class="speak-mini" onclick="speak('${m.text.replace(/'/g, "\\'")}')">${t.listen}</button>` : ""}
        </div>
      `).join("")}
    </div>
    <div class="chips">
      ${quickPrompts.map((q) => `
        <button class="chip" onclick="sendUserChat('${q.replace(/'/g, "\\'")}')">${q}</button>
      `).join("")}
    </div>
    <div class="chat-input-bar">
      <button class="mic-btn ${state.listening ? "listening" : ""}" title="Voice input" onclick="simulateVoiceMic()">🎙️</button>
      <input type="text" id="chatInput" placeholder="${t.chatPlaceholder}" onkeydown="if(event.key==='Enter')sendUserChat()" />
      <button class="btn sm" style="width:auto;padding:10px 14px" onclick="sendUserChat()">${t.send}</button>
    </div>
  `;
}

function renderGigTab(t) {
  const g = state.gigProfile;
  return `
    <div>
      <h2>${t.gigTitle}</h2>
      <p class="muted">${t.gigSub}</p>
    </div>
    <div class="card" style="background:linear-gradient(135deg,#002970,#0747a6);color:#fff">
      <div class="muted" style="color:#9ce4fc">Today's Verified Gig Payout</div>
      <div style="font-size:26px;font-weight:800;margin:4px 0">₹${g.dailyEarning.toLocaleString("en-IN")}</div>
      <div class="muted" style="color:#dbeafe">Instant 0-fee settlement · Cashflow Trust Score: 780</div>
    </div>
    <div class="pillar-grid">
      <div class="pillar">
        <span class="tag tag-blue">1. PAYMENTS</span>
        <div class="amt">0% Fee</div>
        <div class="muted">Instant family remittance + QR Scam Shield</div>
      </div>
      <div class="pillar">
        <span class="tag tag-green">2. SAVINGS</span>
        <div class="amt">₹${g.gullakBalance.toLocaleString("en-IN")}</div>
        <div class="muted">Auto-Gullak (+₹${g.dailyAutoSave}/shift)</div>
      </div>
      <div class="pillar">
        <span class="tag tag-amber">3. CREDIT</span>
        <div class="amt">₹${g.availableCredit.toLocaleString("en-IN")}</div>
        <div class="muted">Used: ₹${g.creditUsed.toLocaleString("en-IN")} · 5% daily auto-repay</div>
      </div>
      <div class="pillar">
        <span class="tag tag-red">4. INSURANCE</span>
        <div class="amt">₹9/shift</div>
        <div class="muted">${g.shiftCoverOn ? "ACTIVE: ₹2L Accident + ₹25k Cyber" : "PAUSED"}</div>
      </div>
    </div>
    <div class="card">
      <div class="toggle-row">
        <div>
          <h3>Pay-Per-Shift Micro-Insurance</h3>
          <div class="muted">Auto-deduct ₹9 only on days you work. Covers road accident, phone damage & UPI fraud.</div>
        </div>
        <button class="switch ${g.shiftCoverOn ? "on" : ""}" onclick="toggleInsurance()"></button>
      </div>
    </div>
    <div class="card">
      <h3>Instant Cashflow Credit (Zero CIBIL Needed)</h3>
      <div class="muted" style="margin:4px 0 8px">Need fuel, EV battery swap, or tyre repair mid-shift?</div>
      <div class="row">
        <button class="btn sm cyan" onclick="takeCredit(1000)">+ ₹1,000 Instant</button>
        <button class="btn sm ghost" onclick="addShiftSaving()">+ Save ₹${g.dailyAutoSave} to Gullak</button>
      </div>
    </div>
  `;
}

function renderCasesTab(t) {
  const c = state.cases[0];
  const steps = [
    { title: "1. Evidence & UTR Draft Ready", sla: "Done in 1 tap · Auto-captured" },
    { title: "2. Reported to 1930 & cybercrime.gov.in", sla: "SLA: Within 15 mins (Golden Hour)" },
    { title: "3. NPCI / Beneficiary Bank Lien Freeze", sla: "SLA: 2 hours · Priority Gig Shield" },
    { title: "4. Resolution / Cyber Cover Payout", sla: "SLA: 48 hrs or ₹25,000 Suraksha Cover" }
  ];

  return `
    <div>
      <h2>${t.casesTitle}</h2>
      <p class="muted">${t.casesSub}</p>
    </div>
    <div class="card">
      <div class="row" style="justify-content:space-between;margin-bottom:6px">
        <b>1-Tap 1930 Complaint Draft (${c.id})</b>
        <span class="tag tag-red">URGENT</span>
      </div>
      <pre class="draft" id="draftBox">${c.draft}</pre>
      <div class="row" style="margin-top:8px">
        <button class="btn sm ghost" onclick="navigator.clipboard&&navigator.clipboard.writeText($('draftBox').textContent);this.textContent='✓ Copied!'">📋 Copy Draft</button>
        <button class="btn sm danger" onclick="advanceGrievance('${c.id}')">📞 Log 1930 & Advance</button>
      </div>
    </div>
    <div class="card">
      <h3 style="margin-bottom:8px">Live Grievance & Freeze Tracker</h3>
      <div class="timeline">
        ${steps.map((st, idx) => {
          const num = idx + 1;
          const cls = num < c.step ? "done" : num === c.step ? "active" : "";
          return `
            <div class="t-step ${cls}">
              <div class="t-dot">${num < c.step ? "✓" : num}</div>
              <div>
                <div style="font-weight:700;font-size:13px">${st.title}</div>
                <div class="muted">${st.sla}</div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
      ${c.step < 4 ? `
        <button class="btn sm cyan" style="margin-top:10px" onclick="advanceGrievance('${c.id}')">Simulate Next Bank / NPCI Update →</button>
      ` : `
        <div class="tag tag-green" style="margin-top:10px">✓ Case Resolved — Funds Protected</div>
      `}
    </div>
  `;
}

function render() {
  const t = window.I18N[state.lang];
  $("disclaimerBar").textContent = t.disclaimer;
  $("subTitle").textContent = t.sub;
  $("trustBadge").textContent = t.trustPill;

  $("langBar").innerHTML = [
    ["en", "English"],
    ["hi", "हिन्दी"],
    ["mr", "मराठी"],
    ["ta", "தமிழ்"]
  ].map(([code, label]) =>
    `<button class="${state.lang === code ? "active" : ""}" onclick="switchLang('${code}')">${label}</button>`
  ).join("");

  const navItems = [
    ["trust", "🛡️", t.tabs.trust],
    ["chat", "🗣️", t.tabs.chat],
    ["gig", "🛵", t.tabs.gig],
    ["cases", "📋", t.tabs.cases]
  ];
  $("bottomNav").innerHTML = navItems.map(([id, ico, label]) => `
    <button class="nav-btn ${state.tab === id ? "active" : ""}" onclick="switchTab('${id}')">
      <span class="ico">${ico}</span>
      <span>${label}</span>
      ${id === "cases" && state.cases[0]?.step < 4 ? '<span class="badge-dot"></span>' : ""}
    </button>
  `).join("");

  const views = {
    trust: () => renderTrustTab(t),
    chat: () => renderChatTab(t),
    gig: () => renderGigTab(t),
    cases: () => renderCasesTab(t)
  };
  $("mainView").innerHTML = views[state.tab]();
}

async function bootstrap() {
  initChat();
  try {
    await window.ApiClient.health();
    state.backendOnline = true;
    state.gigProfile = await window.ApiClient.getGigProfile();
    const res = await window.ApiClient.getCases();
    if (res.cases && res.cases.length > 0) state.cases = res.cases;
  } catch {
    state.backendOnline = false;
  }
  render();
}

bootstrap();
