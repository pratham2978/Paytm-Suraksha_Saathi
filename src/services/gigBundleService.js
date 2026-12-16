const { gigProfile } = require("../data/store");

function getGigProfile() {
  return {
    ...gigProfile,
    availableCredit: gigProfile.creditLimit - gigProfile.creditUsed,
    dailyAutoSave: Math.round((gigProfile.dailyEarning * gigProfile.autoSavePct) / 100)
  };
}

function toggleShiftInsurance() {
  gigProfile.shiftCoverOn = !gigProfile.shiftCoverOn;
  return getGigProfile();
}

function requestInstantCredit(amount = 1000) {
  const val = Number(amount);
  if (!Number.isFinite(val) || val <= 0) {
    return { ok: false, error: "Invalid credit amount", profile: getGigProfile() };
  }
  if (gigProfile.creditUsed + val > gigProfile.creditLimit) {
    return { ok: false, error: "Exceeds available cashflow credit limit", profile: getGigProfile() };
  }
  gigProfile.creditUsed += val;
  return { ok: true, disbursed: val, profile: getGigProfile() };
}

function addShiftSaving() {
  const saved = Math.round((gigProfile.dailyEarning * gigProfile.autoSavePct) / 100);
  gigProfile.gullakBalance += saved;
  return { ok: true, added: saved, profile: getGigProfile() };
}

module.exports = {
  getGigProfile,
  toggleShiftInsurance,
  requestInstantCredit,
  addShiftSaving
};
