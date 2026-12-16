const { grievanceCases } = require("../data/store");

function buildComplaintDraft(c) {
  return [
    "CYBER FRAUD COMPLAINT DRAFT (SAMPLE)",
    `Case ID      : ${c.id}`,
    `UTR / Ref No : ${c.utr}`,
    `Suspect Payee: ${c.payee}`,
    `Amount Lost  : ₹${Number(c.amount).toLocaleString("en-IN")}`,
    `Timestamp    : ${new Date(c.createdAt).toLocaleString("en-IN")}`,
    `Category     : ${c.category}`,
    "Action Req   : Immediate debit freeze on beneficiary account under MHA 1930 Golden Hour protocol."
  ].join("\n");
}

function listCases() {
  return grievanceCases.map((c) => ({
    ...c,
    draft: buildComplaintDraft(c)
  }));
}

function createCase({ payee = "+91 90000 00000", amount = 5000, category = "UPI / KYC Impersonation Scam" }) {
  const newCase = {
    id: `SS-1930-${Math.floor(1000 + Math.random() * 9000)}`,
    utr: `4319${Math.floor(10000000 + Math.random() * 89999999)}`,
    payee,
    amount: Number(amount),
    category,
    step: 1,
    createdAt: new Date().toISOString()
  };
  grievanceCases.unshift(newCase);
  return { ...newCase, draft: buildComplaintDraft(newCase) };
}

function advanceCase(id, targetStep = null) {
  const found = grievanceCases.find((c) => c.id === id) || grievanceCases[0];
  if (!found) return null;
  if (targetStep && Number(targetStep) > found.step) {
    found.step = Math.min(4, Number(targetStep));
  } else if (found.step < 4) {
    found.step += 1;
  }
  return { ...found, draft: buildComplaintDraft(found) };
}

module.exports = {
  buildComplaintDraft,
  listCases,
  createCase,
  advanceCase
};
