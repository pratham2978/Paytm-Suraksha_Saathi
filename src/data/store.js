/**
 * In-memory state store for the Suraksha Saathi prototype.
 * Simulates fraud registries, gig worker cashflow profile, and 1930 grievance cases.
 */

const fraudRegistry = new Map([
  ["+91 90000 00000", { risk: "STOP", reason: "Flagged in NPCI mule-account & KYC impersonation registry", reports: 47 }],
  ["refund-desk@okaxis", { risk: "CAREFUL", reason: "Unverified collect handle linked to delivery refund scams", reports: 12 }],
  ["sharma.kirana@paytm", { risk: "SAFE", reason: "Verified Paytm Merchant · 4.9★ Trust Score · 2,400+ clean txns", reports: 0 }]
]);

const gigProfile = {
  partnerName: "Ramesh Kumar",
  role: "Delivery & Ride Partner",
  city: "Pune",
  dailyEarning: 1150,
  cashflowTrustScore: 780,
  surakshaTrustScore: 96,
  shiftCoverOn: true,
  shiftPremium: 9,
  autoSavePct: 5,
  gullakBalance: 4280,
  creditLimit: 8000,
  creditUsed: 0,
  cyberCoverMax: 25000,
  accidentCoverMax: 200000
};

const grievanceCases = [
  {
    id: "SS-1930-8841",
    utr: "431982004512",
    payee: "+91 90000 00000",
    amount: 5000,
    category: "UPI / KYC Impersonation Scam",
    step: 1,
    createdAt: new Date().toISOString()
  }
];

module.exports = {
  fraudRegistry,
  gigProfile,
  grievanceCases
};
