const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const { checkPaymentRisk, scanMessage } = require("./src/services/trustEngine");
const { generateChatReply } = require("./src/services/chatEngine");
const {
  getGigProfile,
  toggleShiftInsurance,
  requestInstantCredit,
  addShiftSaving
} = require("./src/services/gigBundleService");
const { listCases, createCase, advanceCase } = require("./src/services/grievanceService");

const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.join(__dirname, "public");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png"
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  if (req.body && typeof req.body === "object") {
    return Promise.resolve(req.body);
  }
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) {
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function serveStatic(reqPath, res) {
  const cleanPath = reqPath === "/" ? "/index.html" : reqPath.split("?")[0];
  const resolved = path.normalize(path.join(PUBLIC_DIR, cleanPath));
  if (!resolved.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }
  fs.readFile(resolved, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Not Found");
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(data);
  });
}

async function handleApi(req, res, pathname) {
  try {
    if (req.method === "GET" && pathname === "/api/health") {
      return sendJson(res, 200, { ok: true, service: "paytm-suraksha-saathi", version: "1.0.0" });
    }

    if (req.method === "POST" && pathname === "/api/trust/check-payment") {
      const body = await readBody(req);
      return sendJson(res, 200, checkPaymentRisk(body));
    }

    if (req.method === "POST" && pathname === "/api/trust/scan-message") {
      const body = await readBody(req);
      return sendJson(res, 200, scanMessage(body.text || ""));
    }

    if (req.method === "POST" && pathname === "/api/chat/message") {
      const body = await readBody(req);
      return sendJson(res, 200, generateChatReply(body));
    }

    if (req.method === "GET" && pathname === "/api/gig/profile") {
      return sendJson(res, 200, getGigProfile());
    }

    if (req.method === "POST" && pathname === "/api/gig/toggle-insurance") {
      return sendJson(res, 200, toggleShiftInsurance());
    }

    if (req.method === "POST" && pathname === "/api/gig/request-credit") {
      const body = await readBody(req);
      const result = requestInstantCredit(body.amount || 1000);
      return sendJson(res, result.ok ? 200 : 400, result);
    }

    if (req.method === "POST" && pathname === "/api/gig/add-saving") {
      return sendJson(res, 200, addShiftSaving());
    }

    if (req.method === "GET" && pathname === "/api/grievance/cases") {
      return sendJson(res, 200, { cases: listCases() });
    }

    if (req.method === "POST" && pathname === "/api/grievance/create") {
      const body = await readBody(req);
      return sendJson(res, 201, createCase(body));
    }

    if (req.method === "POST" && pathname === "/api/grievance/advance") {
      const body = await readBody(req);
      const updated = advanceCase(body.id, body.step);
      if (!updated) return sendJson(res, 404, { error: "Case not found" });
      return sendJson(res, 200, updated);
    }

    return sendJson(res, 404, { error: "API route not found" });
  } catch (err) {
    return sendJson(res, 400, { error: err.message || "Bad Request" });
  }
}

function handleRequest(req, res) {
  const urlObj = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  if (urlObj.pathname.startsWith("/api/")) {
    return handleApi(req, res, urlObj.pathname);
  }
  return serveStatic(urlObj.pathname, res);
}

const server = http.createServer(handleRequest);

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Paytm Suraksha Saathi running at http://localhost:${PORT}`);
  });
}

module.exports = handleRequest;
module.exports.server = server;
module.exports.handleRequest = handleRequest;
