// Relais du formulaire de contact d'endorium.space vers EspoCRM (Lead Capture).
//
// Le navigateur envoie le formulaire à /api/contact (nginx le transmet ici) ;
// le relais filtre les robots, limite le débit, puis crée le prospect avec
// POST {ESPO_URL}/api/v1/LeadCapture/{ESPO_LEADCAPTURE_KEY}.
// La clé reste côté serveur. Aucune dépendance : Node ≥ 22.

import http from "node:http";

const LIMITS = { firstName: 100, lastName: 100, email: 254, company: 150, phone: 40, need: 60, message: 4000 };
const NEEDS = {
  demo: "Démonstration Enterprise",
  devis: "Devis / tarifs",
  partenaire: "Devenir partenaire",
  essai: "Essai 30 jours",
  autre: "Autre demande",
};
const EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/;

export function createRelay(opts = {}) {
  const cfg = {
    espoUrl: (opts.espoUrl ?? process.env.ESPO_URL ?? "").replace(/\/+$/, ""),
    key: opts.key ?? process.env.ESPO_LEADCAPTURE_KEY ?? "",
    minFillMs: Number(opts.minFillMs ?? process.env.MIN_FILL_MS ?? 3000),
    perIp: Number(opts.perIp ?? process.env.RATE_PER_IP ?? 5),
    global: Number(opts.global ?? process.env.RATE_GLOBAL ?? 60),
    windowMs: Number(opts.windowMs ?? 3600_000),
    source: opts.source ?? process.env.LEAD_SOURCE ?? "endorium.space",
    fetch: opts.fetch ?? globalThis.fetch,
    now: opts.now ?? Date.now,
    log: opts.log ?? ((...a) => console.log(new Date().toISOString(), ...a)),
  };

  const hits = new Map(); // ip -> [timestamps]
  let globalHits = [];

  function allow(ip) {
    const t = cfg.now();
    const since = t - cfg.windowMs;
    globalHits = globalHits.filter((x) => x > since);
    const list = (hits.get(ip) || []).filter((x) => x > since);
    if (list.length >= cfg.perIp || globalHits.length >= cfg.global) {
      hits.set(ip, list);
      return false;
    }
    list.push(t);
    hits.set(ip, list);
    globalHits.push(t);
    if (hits.size > 10_000) for (const [k, v] of hits) if (!v.some((x) => x > since)) hits.delete(k);
    return true;
  }

  function clientIp(req) {
    // Caddy remplace X-Forwarded-For par l'IP du client ; nginx y ajoute la sienne.
    const xff = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
    return xff || req.socket.remoteAddress || "?";
  }

  function send(res, status, body) {
    const data = JSON.stringify(body);
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "Content-Length": Buffer.byteLength(data) });
    res.end(data);
  }

  function clean(v, max) {
    if (typeof v !== "string") return "";
    return v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, max);
  }

  async function readBody(req) {
    let size = 0;
    const chunks = [];
    for await (const c of req) {
      size += c.length;
      if (size > 16 * 1024) throw Object.assign(new Error("too large"), { status: 413 });
      chunks.push(c);
    }
    return Buffer.concat(chunks).toString("utf8");
  }

  async function handle(req, res) {
    const path = (req.url || "").split("?")[0];
    if (req.method === "GET" && path === "/healthz") return send(res, 200, { ok: true });
    if (path !== "/api/contact") return send(res, 404, { error: "not_found" });
    if (req.method !== "POST") return send(res, 405, { error: "method_not_allowed" });
    if (!String(req.headers["content-type"] || "").startsWith("application/json"))
      return send(res, 415, { error: "unsupported_media_type" });

    let body;
    try {
      body = JSON.parse(await readBody(req));
    } catch (e) {
      return send(res, e.status || 400, { error: "bad_request" });
    }
    if (!body || typeof body !== "object") return send(res, 400, { error: "bad_request" });

    const ip = clientIp(req);

    // Pièges à robots : champ caché rempli, ou formulaire envoyé trop vite.
    // On répond « ok » pour ne pas leur apprendre à contourner.
    const started = Number(body.startedAt);
    if (clean(body.website, 200) || !Number.isFinite(started) || cfg.now() - started < cfg.minFillMs) {
      cfg.log("contact: ignoré (robot présumé)", ip);
      return send(res, 200, { ok: true });
    }

    const f = {};
    for (const k of Object.keys(LIMITS)) f[k] = clean(body[k], LIMITS[k]);
    const errors = [];
    if (!f.lastName) errors.push("lastName");
    if (!EMAIL_RE.test(f.email)) errors.push("email");
    if (!f.message) errors.push("message");
    if (f.need && !NEEDS[f.need]) errors.push("need");
    if (body.consent !== true) errors.push("consent");
    if (errors.length) return send(res, 422, { error: "invalid", fields: errors });

    if (!allow(ip)) {
      cfg.log("contact: limite atteinte", ip);
      return send(res, 429, { error: "rate_limited" });
    }

    if (!cfg.espoUrl || !cfg.key) {
      cfg.log("contact: ESPO_URL ou ESPO_LEADCAPTURE_KEY manquant");
      return send(res, 503, { error: "unavailable" });
    }

    const stamp = new Date(cfg.now()).toISOString().replace("T", " ").slice(0, 16) + " UTC";
    const description = [
      `Demande : ${NEEDS[f.need] || NEEDS.autre}`,
      "",
      f.message,
      "",
      `— Formulaire ${cfg.source}, ${stamp}. Consentement au traitement donné.`,
    ].join("\n");
    const payload = {
      firstName: f.firstName || null,
      lastName: f.lastName,
      emailAddress: f.email,
      phoneNumber: f.phone || null,
      accountName: f.company || null,
      description,
    };

    try {
      const r = await cfg.fetch(`${cfg.espoUrl}/api/v1/LeadCapture/${encodeURIComponent(cfg.key)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10_000),
      });
      if (!r.ok) {
        const text = await r.text().catch(() => "");
        cfg.log("contact: EspoCRM a répondu", r.status, text.slice(0, 300));
        return send(res, 502, { error: "upstream" });
      }
    } catch (e) {
      cfg.log("contact: EspoCRM injoignable", e.message);
      return send(res, 502, { error: "upstream" });
    }
    cfg.log("contact: prospect créé", f.email.replace(/^(.).*(@.*)$/, "$1…$2"));
    return send(res, 200, { ok: true });
  }

  return http.createServer((req, res) => {
    handle(req, res).catch((e) => {
      cfg.log("contact: erreur", e.message);
      if (!res.headersSent) send(res, 500, { error: "internal" });
    });
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT || 8080);
  const server = createRelay();
  server.listen(port, () => console.log(`contact-relay sur :${port}`));
  const stop = () => server.close(() => process.exit(0));
  process.on("SIGTERM", stop);
  process.on("SIGINT", stop);
}
