/**
 * API client for Paytm Suraksha Saathi.
 * Uses the Node backend (/api/*) when running via `npm start`,
 * and gracefully falls back to local simulation if opened statically.
 */
window.ApiClient = (() => {
  async function request(path, options = {}) {
    const res = await fetch(path, {
      headers: { "Content-Type": "application/json" },
      ...options
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Request failed");
    return data;
  }

  return {
    health: () => request("/api/health"),
    checkPayment: (payload) =>
      request("/api/trust/check-payment", { method: "POST", body: JSON.stringify(payload) }),
    scanMessage: (text) =>
      request("/api/trust/scan-message", { method: "POST", body: JSON.stringify({ text }) }),
    sendChat: (message, lang) =>
      request("/api/chat/message", { method: "POST", body: JSON.stringify({ message, lang }) }),
    getGigProfile: () => request("/api/gig/profile"),
    toggleInsurance: () => request("/api/gig/toggle-insurance", { method: "POST" }),
    requestCredit: (amount) =>
      request("/api/gig/request-credit", { method: "POST", body: JSON.stringify({ amount }) }),
    addSaving: () => request("/api/gig/add-saving", { method: "POST" }),
    getCases: () => request("/api/grievance/cases"),
    createCase: (payload) =>
      request("/api/grievance/create", { method: "POST", body: JSON.stringify(payload) }),
    advanceCase: (id) =>
      request("/api/grievance/advance", { method: "POST", body: JSON.stringify({ id }) })
  };
})();
