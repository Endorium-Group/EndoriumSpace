import { test } from "node:test";
import assert from "node:assert/strict";
import { createRelay } from "../server.mjs";

const T0 = 1_800_000_000_000;

async function start(opts = {}) {
  const calls = [];
  let now = T0;
  const server = createRelay({
    espoUrl: "https://crm.example/",
    key: "k3y",
    log: () => {},
    now: () => now,
    fetch: async (url, init) => {
      calls.push({ url, body: JSON.parse(init.body) });
      return opts.upstream ? opts.upstream() : new Response("true", { status: 200 });
    },
    ...opts,
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = (body, headers = {}) =>
    fetch(base + "/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Forwarded-For": "203.0.113.7, 10.0.0.2", ...headers },
      body: JSON.stringify(body),
    });
  return { server, calls, post, base, tick: (ms) => (now += ms) };
}

const valid = () => ({
  firstName: "Alice",
  lastName: "Martin",
  email: "alice@exemple.fr",
  company: "Rivaud",
  phone: "",
  need: "demo",
  message: "Bonjour, une démo SVP.",
  consent: true,
  website: "",
  startedAt: T0 - 10_000,
});

test("crée un prospect dans EspoCRM", async (t) => {
  const r = await start();
  t.after(() => r.server.close());
  const res = await r.post(valid());
  assert.equal(res.status, 200);
  assert.equal(r.calls.length, 1);
  assert.equal(r.calls[0].url, "https://crm.example/api/v1/LeadCapture/k3y");
  const p = r.calls[0].body;
  assert.equal(p.lastName, "Martin");
  assert.equal(p.emailAddress, "alice@exemple.fr");
  assert.equal(p.accountName, "Rivaud");
  assert.equal(p.phoneNumber, null);
  assert.match(p.description, /^Demande : Démonstration Enterprise\n\nBonjour/);
});

test("champs invalides et consentement absent", async (t) => {
  const r = await start();
  t.after(() => r.server.close());
  const res = await r.post({ ...valid(), email: "pas-un-mail", consent: false, lastName: " " });
  assert.equal(res.status, 422);
  assert.deepEqual((await res.json()).fields.sort(), ["consent", "email", "lastName"]);
  assert.equal(r.calls.length, 0);
});

test("robots : champ piège ou envoi trop rapide, réponse ok sans appel", async (t) => {
  const r = await start();
  t.after(() => r.server.close());
  assert.equal((await r.post({ ...valid(), website: "http://spam" })).status, 200);
  assert.equal((await r.post({ ...valid(), startedAt: T0 - 500 })).status, 200);
  assert.equal((await r.post({ ...valid(), startedAt: undefined })).status, 200);
  assert.equal(r.calls.length, 0);
});

test("limite par IP sur une heure", async (t) => {
  const r = await start({ perIp: 2 });
  t.after(() => r.server.close());
  assert.equal((await r.post(valid())).status, 200);
  assert.equal((await r.post(valid())).status, 200);
  assert.equal((await r.post(valid())).status, 429);
  assert.equal((await r.post(valid(), { "X-Forwarded-For": "198.51.100.1" })).status, 200);
  r.tick(3600_001);
  assert.equal((await r.post({ ...valid(), startedAt: T0 })).status, 200);
});

test("EspoCRM en erreur -> 502", async (t) => {
  const r = await start({ upstream: () => new Response("no", { status: 401 }) });
  t.after(() => r.server.close());
  assert.equal((await r.post(valid())).status, 502);
});

test("type, méthode, taille", async (t) => {
  const r = await start();
  t.after(() => r.server.close());
  assert.equal((await r.post(valid(), { "Content-Type": "text/plain" })).status, 415);
  assert.equal((await fetch(r.base + "/api/contact")).status, 405);
  assert.equal((await r.post({ ...valid(), message: "x".repeat(20_000) })).status, 413);
  assert.equal((await fetch(r.base + "/healthz")).status, 200);
});
