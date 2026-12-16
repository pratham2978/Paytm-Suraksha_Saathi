const test = require("node:test");
const assert = require("node:assert/strict");
const {
  getGigProfile,
  toggleShiftInsurance,
  requestInstantCredit,
  addShiftSaving
} = require("../src/services/gigBundleService");
const { createCase, advanceCase } = require("../src/services/grievanceService");

test("Gig Bundle toggles shift insurance and disburses cashflow credit", () => {
  const initial = getGigProfile();
  const toggled = toggleShiftInsurance();
  assert.equal(toggled.shiftCoverOn, !initial.shiftCoverOn);
  toggleShiftInsurance(); // restore

  const credit = requestInstantCredit(1000);
  assert.equal(credit.ok, true);
  assert.equal(credit.profile.creditUsed, initial.creditUsed + 1000);

  const saved = addShiftSaving();
  assert.equal(saved.ok, true);
  assert.ok(saved.profile.gullakBalance > initial.gullakBalance);
});

test("Grievance service creates 1930 draft and advances SLA steps", () => {
  const created = createCase({ payee: "+91 90000 00000", amount: 5000 });
  assert.ok(created.id.startsWith("SS-1930-"));
  assert.equal(created.step, 1);
  assert.ok(created.draft.includes("1930"));

  const advanced = advanceCase(created.id);
  assert.equal(advanced.step, 2);
});
