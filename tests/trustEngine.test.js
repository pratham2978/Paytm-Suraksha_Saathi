const test = require("node:test");
const assert = require("node:assert/strict");
const { checkPaymentRisk, scanMessage } = require("../src/services/trustEngine");
const { generateChatReply } = require("../src/services/chatEngine");

test("checkPaymentRisk flags known KYC scam number as STOP", () => {
  const res = checkPaymentRisk({
    payee: "+91 90000 00000",
    amount: 5000,
    note: "KYC expired pay urgently"
  });
  assert.equal(res.verdict, "STOP");
  assert.ok(res.riskScore >= 90);
  assert.equal(res.checkedBeforePin, true);
});

test("checkPaymentRisk marks verified kirana merchant as SAFE", () => {
  const res = checkPaymentRisk({
    payee: "sharma.kirana@paytm",
    amount: 240,
    note: "Groceries"
  });
  assert.equal(res.verdict, "SAFE");
  assert.ok(res.riskScore < 20);
});

test("scanMessage detects multiple scam red flags", () => {
  const res = scanMessage("Your KYC expired! Pay Rs 5000 urgently or account will be blocked http://kyc-update.xyz");
  assert.equal(res.verdict, "STOP");
  assert.ok(res.hitCount >= 3);
});

test("generateChatReply detects Hindi scam intent", () => {
  const res = generateChatReply({ message: "मेरा KYC फ्रॉड हो गया", lang: "hi" });
  assert.equal(res.intent, "scam");
  assert.ok(res.reply.includes("1930"));
});
