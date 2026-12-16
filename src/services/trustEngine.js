const { fraudRegistry } = require("../data/store");

const RED_FLAG_RULES = [
  {
    pattern: /kyc|aadhaar|pan\s*update|verify\s*account/i,
    code: "KYC_IMPERSONATION",
    label: "Asks for payment or action in the name of KYC / Aadhaar",
    weight: 40
  },
  {
    pattern: /urgent|immediately|block|expire|suspend|turant|तुरंत|लगेच|உடனே/i,
    code: "ARTIFICIAL_URGENCY",
    label: "Creates artificial urgency or fear of account block",
    weight: 30
  },
  {
    pattern: /otp|pin\b|cvv|mpin/i,
    code: "CREDENTIAL_HARVEST",
    label: "Requests confidential OTP, UPI PIN, or CVV",
    weight: 45
  },
  {
    pattern: /https?:\/\/|www\.|\.xyz|bit\.ly|tinyurl|\.apk/i,
    code: "SUSPICIOUS_LINK",
    label: "Contains an unverified external link or APK download",
    weight: 35
  },
  {
    pattern: /qr|scan\s*to\s*receive|refund|cashback|lottery|prize/i,
    code: "COLLECT_TRAP",
    label: "Tricks user into scanning QR / entering PIN to 'receive' money",
    weight: 35
  }
];

/**
 * Evaluates a payment before UPI PIN entry.
 */
function checkPaymentRisk({ payee = "", amount = 0, note = "" }) {
  const normalizedPayee = String(payee).trim();
  const registryHit = fraudRegistry.get(normalizedPayee);
  const msgScan = scanMessage(`${note} ${normalizedPayee}`);

  let verdict = "SAFE";
  let riskScore = 8;
  const reasons = [];

  if (registryHit) {
    verdict = registryHit.risk;
    reasons.push(registryHit.reason);
    riskScore = verdict === "STOP" ? 94 : verdict === "CAREFUL" ? 65 : 6;
  }

  if (msgScan.hits.length > 0) {
    reasons.push(...msgScan.hits.map((h) => h.label));
    riskScore = Math.min(99, Math.max(riskScore, msgScan.riskScore));
    if (msgScan.hits.length >= 2) verdict = "STOP";
    else if (verdict === "SAFE") verdict = "CAREFUL";
  }

  if (Number(amount) >= 5000 && verdict !== "SAFE") {
    reasons.push("High-value transfer to unverified or flagged payee");
  }

  if (reasons.length === 0) {
    reasons.push("Verified payee with clean transaction history.");
  }

  return {
    verdict,
    riskScore,
    payee: normalizedPayee,
    amount: Number(amount),
    reasons,
    checkedBeforePin: true
  };
}

/**
 * Scans SMS, WhatsApp, or call transcripts for scam red flags.
 */
function scanMessage(text = "") {
  const input = String(text);
  const hits = RED_FLAG_RULES.filter((rule) => rule.pattern.test(input)).map((rule) => ({
    code: rule.code,
    label: rule.label,
    weight: rule.weight
  }));

  const riskScore = Math.min(
    99,
    hits.reduce((sum, h) => sum + h.weight, 0)
  );
  const verdict = hits.length >= 2 ? "STOP" : hits.length === 1 ? "CAREFUL" : "SAFE";

  return {
    verdict,
    riskScore,
    hitCount: hits.length,
    hits
  };
}

module.exports = {
  checkPaymentRisk,
  scanMessage,
  RED_FLAG_RULES
};
