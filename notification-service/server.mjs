import http from "node:http";

const PORT = Number(process.env.PORT || 8787);
const GRAPH_API_VERSION = process.env.GRAPH_API_VERSION || "v27.0";
const PHONE_NUMBER_ID = process.env.WA_PHONE_NUMBER_ID || "";
const ACCESS_TOKEN = process.env.WA_ACCESS_TOKEN || "";
const ALERT_TO = (process.env.WA_ALERT_TO || "917392916676").replace(/\D/g, "");
const TEMPLATE_NAME = process.env.WA_TEMPLATE_NAME || "vehicle_enquiry_alert";
const TEMPLATE_LANGUAGE = process.env.WA_TEMPLATE_LANGUAGE || "en_US";
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "https://devops-saurabhpandey.github.io";
const MAX_BODY_BYTES = 8192;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 30;
const rateBuckets = new Map();

if (!PHONE_NUMBER_ID || !ACCESS_TOKEN) {
  console.error("Missing WA_PHONE_NUMBER_ID or WA_ACCESS_TOKEN; refusing to start.");
  process.exit(1);
}
if (!/^\d{10,15}$/.test(ALERT_TO)) {
  console.error("WA_ALERT_TO must be a WhatsApp number with country code, digits only.");
  process.exit(1);
}

const allowedCategories = new Set(["Arena", "Nexa", "True Value", "Commercial"]);
const json = (res, status, data, origin) => {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...(origin ? { "Access-Control-Allow-Origin": origin, "Vary": "Origin" } : {})
  });
  res.end(JSON.stringify(data));
};
function rateLimited(ip) {
  const now = Date.now();
  const current = rateBuckets.get(ip);
  if (!current || now - current.start >= WINDOW_MS) {
    rateBuckets.set(ip, { start: now, count: 1 });
    return false;
  }
  current.count += 1;
  return current.count > MAX_REQUESTS_PER_WINDOW;
}
function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", chunk => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error("Request too large"), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString("utf8"))); }
      catch { reject(Object.assign(new Error("Invalid JSON"), { status: 400 })); }
    });
    req.on("error", reject);
  });
}
function clean(value, max) {
  return String(value ?? "").trim().replace(/[\u0000-\u001f\u007f]/g, "").slice(0, max);
}
function validate(input) {
  const lead = {
    name: clean(input.name, 90),
    phone: clean(input.phone, 10),
    category: clean(input.category, 30),
    model: clean(input.model, 90) || "Not specified",
    city: clean(input.city, 80),
    contact: clean(input.contact, 20) || "Phone call",
    message: clean(input.message, 500) || "No additional message"
  };
  if (lead.name.length < 2) throw Object.assign(new Error("Please provide a valid name."), { status: 400 });
  if (!/^[6-9]\d{9}$/.test(lead.phone)) throw Object.assign(new Error("Please provide a valid 10-digit mobile number."), { status: 400 });
  if (!allowedCategories.has(lead.category)) throw Object.assign(new Error("Invalid vehicle category."), { status: 400 });
  if (lead.city.length < 2) throw Object.assign(new Error("Please provide a city."), { status: 400 });
  return lead;
}
async function sendWhatsAppAlert(lead) {
  const endpoint = `https://graph.facebook.com/${GRAPH_API_VERSION}/${PHONE_NUMBER_ID}/messages`;
  const parameters = [lead.name, lead.phone, lead.category, lead.model, lead.city, lead.contact, lead.message]
    .map(text => ({ type: "text", text }));
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${ACCESS_TOKEN}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: ALERT_TO,
      type: "template",
      template: {
        name: TEMPLATE_NAME,
        language: { code: TEMPLATE_LANGUAGE },
        components: [{ type: "body", parameters }]
      }
    }),
    signal: AbortSignal.timeout(15000)
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    // Do not log tokens or customer information.
    console.error("WhatsApp API rejected alert:", response.status, result?.error?.code || "unknown_error");
    throw new Error("WhatsApp could not accept the notification. Check API credentials and approved template.");
  }
  return result?.messages?.[0]?.id || null;
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || "";
  if (origin && origin !== ALLOWED_ORIGIN) {
    json(res, 403, { ok: false, error: "Origin not allowed." });
    return;
  }
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "600",
      "Vary": "Origin"
    });
    res.end();
    return;
  }
  if (req.method === "GET" && req.url === "/healthz") {
    json(res, 200, { ok: true, service: "vehicle-enquiry-notifications" }, origin || undefined);
    return;
  }
  if (req.method !== "POST" || req.url !== "/api/enquiries") {
    json(res, 404, { ok: false, error: "Not found." }, origin || undefined);
    return;
  }
  const ip = req.socket.remoteAddress || "unknown";
  if (rateLimited(ip)) {
    json(res, 429, { ok: false, error: "Too many requests. Please try again later." }, origin || undefined);
    return;
  }
  try {
    const lead = validate(await readJson(req));
    const messageId = await sendWhatsAppAlert(lead);
    json(res, 200, { ok: true, notification: "accepted", messageId }, origin || undefined);
  } catch (error) {
    const status = error.status || 502;
    json(res, status, { ok: false, error: status < 500 ? error.message : "Notification service is temporarily unavailable." }, origin || undefined);
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Vehicle enquiry notification service listening on 127.0.0.1:${PORT}`);
});
