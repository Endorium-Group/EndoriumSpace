// What came after the 1.0.56 capture, up to the 1.1 releases: the
// EndoriumFort-PostGuard relays and the EndoriumFort-DrawBridge agents
// (Administration › Relays), direct application access behind
// EndoriumFort-Shield (Administration › Application access, ACME), the ITDR
// baseline rules and their detections, personal API tokens, known devices
// and the database guard. Shapes follow the 1.1.3 server (backend/src:
// pro/relay*.cc, pro/tunnel.cc, app_access_admin.cc, pro/acme_routes.cc,
// pro/itdr.cc, api_token_routes.cc, routes/known_device_routes.cc,
// pro/db_guard_routes.cc, settings_catalog.cc). Everything is fictitious.
import newSettings from './settings-v11.json';

const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;
const at = (msAgo = 0) => new Date(Date.now() - msAgo).toISOString().replace(/\.\d+Z$/, 'Z');
const ahead = (ms) => new Date(Date.now() + ms).toISOString().replace(/\.\d+Z$/, 'Z');
const hex = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, '0')).join('');

// Version of the bastion the demo shows: the release the console was built
// from (demo/build.sh reads its VERSION file).
// eslint-disable-next-line no-undef
export const PRODUCT_VERSION = typeof __EF_DEMO_VERSION__ === 'string' && __EF_DEMO_VERSION__ ? __EF_DEMO_VERSION__ : '1.1.3';

const APPS_DOMAIN = 'apps.bastion.example';
const ROLES = ['operator', 'admin', 'auditor', 'workspace'];

export function seedV11(s) {
  const byName = (name) => s.resources.find((r) => r.name === name);

  // ── EndoriumFort-PostGuard relays: one per remote site, the bastion never
  // reaches those networks directly. The third one stopped answering.
  s.relays = [
    { relayId: 'relay-3fa91c', label: 'PostGuard atelier Lyon', zone: 'ot', sourceIp: '198.51.100.24', lastSeen: 12 * 1000, enrolled: 41 * DAY, version: PRODUCT_VERSION, serves: ['automate-ligne-3'] },
    { relayId: 'relay-8be204', label: 'PostGuard site Nantes', zone: 'infra', sourceIp: '198.51.100.61', lastSeen: 20 * 1000, enrolled: 63 * DAY, version: PRODUCT_VERSION, serves: ['ad-dc01', 'win-rds-01', 'hyperviseur-pve'] },
    { relayId: 'relay-c47d19', label: 'PostGuard local technique', zone: 'reseau', sourceIp: '192.0.2.140', lastSeen: 3 * HOUR + 14 * 60 * 1000, enrolled: 18 * DAY, version: '1.1.1', serves: ['switch-coeur'] }
  ].map(({ lastSeen, enrolled, serves, ...r }) => ({
    ...r,
    capabilities: 'tcp-tunnel',
    certificateId: `rc_${hex(6)}`,
    enrolledAt: at(enrolled),
    lastSeenAt: at(lastSeen),
    resourceIds: serves.map((n) => byName(n)?.id).filter(Boolean)
  }));
  s.relayAssign = {};
  for (const relay of s.relays) for (const id of relay.resourceIds) s.relayAssign[id] = relay.relayId;
  s.relays.forEach((r) => delete r.resourceIds);
  s.relayCodes = {};

  // ── EndoriumFort-DrawBridge agents (local tunnels for the operators' tools).
  s.agents = [
    ['c.moreau', 'darwin', 'arm64', PRODUCT_VERSION, '203.0.113.10', 4 * 60 * 1000, 37],
    ['l.bernard', 'windows', 'amd64', PRODUCT_VERSION, '203.0.113.42', 90 * 1000, 12],
    ['n.petit', 'linux', 'amd64', '1.1.1', '203.0.113.57', 26 * HOUR, 5],
    ['prestataire.acme', 'windows', 'amd64', PRODUCT_VERSION, '198.51.100.200', 2 * 60 * 1000, 3]
  ].map(([user, os, arch, version, sourceIp, seen, tunnels]) => ({
    agentKey: `ag_${hex(8)}`, user, os, arch, version, sourceIp,
    firstSeenAt: at(30 * DAY + seen), lastSeenAt: at(seen), tunnelsRequested: tunnels,
    status: seen < 5 * 60 * 1000 ? 'online' : 'offline'
  }));

  // ── Settings added since 1.0.56 (applications domain, ACME), as an
  // administrator would have filled them for EndoriumFort-Shield.
  const values = {
    ENDORIUMFORT_APPS_DOMAIN: APPS_DOMAIN,
    ENDORIUMFORT_ACME_DNS_ENABLED: 'true',
    ENDORIUMFORT_ACME_EMAIL: 'securite@bastion.example',
    ENDORIUMFORT_ACME_DNS_PROVIDER: 'ovh',
    ENDORIUMFORT_ACME_DNS_ZONE: 'bastion.example',
    ENDORIUMFORT_ACME_OVH_ENDPOINT: 'ovh-eu',
    ENDORIUMFORT_ACME_OVH_APPLICATION_KEY: 'configured',
    ENDORIUMFORT_ACME_OVH_APPLICATION_SECRET: 'configured',
    ENDORIUMFORT_ACME_OVH_CONSUMER_KEY: 'configured'
  };
  const known = new Set(s.integrations.map((i) => i.key));
  for (const d of newSettings) {
    if (known.has(d.key)) continue;
    const set = values[d.key];
    const secret = d.kind === 'secret';
    s.integrations.push({
      ...d,
      secret,
      value: secret ? '' : set ?? d.default,
      source: set ? 'store' : 'default',
      configured: Boolean(set || d.default),
      envShadowed: false,
      updatedAt: set ? at(40 * DAY) : '',
      updatedBy: set ? 'admin' : ''
    });
  }
  // The Workspace role can be given by the directory and SSO too.
  for (const item of s.integrations) if (/_DEFAULT_ROLE$/.test(item.key) && item.enumValues) item.enumValues = [...ROLES];

  s.acme = {
    lastAttempt: at(29 * DAY), lastSuccess: at(29 * DAY), lastError: '', trigger: 'renewal',
    log: [
      `order *.${APPS_DOMAIN}`,
      `dns-01: _acme-challenge.${APPS_DOMAIN} TXT created at ovh`,
      'propagation: 2/2 name servers answer',
      'challenge valid, certificate issued',
      'certificate installed, nginx reloaded'
    ]
  };
  s.appCertificate = { notAfter: ahead(61 * DAY) };

  // ── ITDR: the baseline rules of 1.0.60 and what they caught.
  const rules = new Map((s.itdrRules || []).map((r) => [r.rule, r]));
  for (const [rule, enabled, threshold, windowSeconds] of [
    ['auth_failure_burst', true, 5, 900], ['impossible_travel', true, 1, 86400], ['command_spike', true, 2, 86400],
    ['off_hours_access', false, 1, 3600], ['new_sensitive_resource', true, 1, 7 * 86400], ['new_network', true, 1, 86400],
    ['unusual_hour', true, 1, 86400], ['slow_password_spray', true, 10, 7 * 86400], ['dormant_account', true, 60, 86400],
    ['file_exfiltration', true, 500, 86400]
  ]) if (!rules.has(rule)) rules.set(rule, { rule, enabled, threshold, windowSeconds, action: 'detect' });
  s.itdrRules = [...rules.values()];
  s.detections = [
    [6, 'impossible_travel', 'prestataire.acme', 'critical', 'impossible travel Paris, FR -> Singapore, SG', 'open', 35 * 60 * 1000],
    [5, 'file_exfiltration', 'prestataire.acme', 'high', '612 MiB downloaded (usual: 38 MiB)', 'open', 2 * HOUR],
    [4, 'new_sensitive_resource', 'l.bernard', 'high', 'first session on sensitive resource: db-pg-prod', 'open', 5 * HOUR],
    [3, 'new_network', 'n.petit', 'medium', 'login from a network never used before: 198.51.100.0/24', 'acknowledged', 26 * HOUR],
    [2, 'auth_failure_burst', 'n.petit', 'high', '6 failed logins within window', 'acknowledged', 27 * HOUR],
    [1, 'unusual_hour', 'c.moreau', 'low', 'session at an hour never used before (UTC): 22h', 'acknowledged', 3 * DAY]
  ].map(([id, rule, subject, severity, detail, status, ago]) => ({ id, rule, subject, severity, detail, actionTaken: 'detect', status, createdAt: at(ago) }));

  // ── Personal API tokens (an export to the SIEM, a CMDB sync).
  const admin = s.users.find((u) => u.username === 'admin');
  const auditor = s.users.find((u) => u.username === 's.lefevre');
  s.tokens = [
    [admin, 'Synchro CMDB', ['resources.read', 'resources.manage'], ['10.40.0.0/24'], 52 * DAY, 313 * DAY, 3 * HOUR, '10.40.0.8'],
    [admin, 'Supervision Prometheus', ['metrics.read', 'stats.read'], [], 120 * DAY, 245 * DAY, 60 * 1000, '10.40.0.12'],
    [auditor, 'Export audit trimestriel', ['audit.read', 'recordings.read'], [], 20 * DAY, 10 * DAY, 9 * DAY, '203.0.113.31']
  ].filter(([u]) => u).map(([u, name, scopes, cidrs, created, left, used, ip], i) => ({
    id: i + 1, userId: u.id, owner: u.username, name, tokenPrefix: `efapi_${hex(4)}`, scopes, allowedCidrs: cidrs,
    createdAt: at(created), expiresAt: ahead(left), lastUsedAt: at(used), lastUsedIp: ip, revokedAt: ''
  }));

  // ── Known devices (#122): each account's browsers, this one marked current.
  s.devices = [];
  for (const u of s.users) {
    s.devices.push({ id: s.devices.length + 1, userId: u.id, label: 'Chrome, macOS', createdAt: at(20 * DAY), lastSeenAt: at(), lastIp: '203.0.113.10', revokedAt: '', current: true });
    if (u.role === 'admin' || u.role === 'operator') s.devices.push({ id: s.devices.length + 1, userId: u.id, label: 'Firefox, Windows', createdAt: at(64 * DAY), lastSeenAt: at(6 * DAY), lastIp: '203.0.113.77', revokedAt: '', current: false });
  }

  // ── Database guard: the built-in rules, plus one written for the ERP schema.
  const now = Math.round(Date.now() / 1000);
  s.dbGuard = ['drop', 'truncate', 'delete_without_where', 'update_without_where', 'role_change', 'alter_system', 'copy_program', 'do_block']
    .map((name) => ({ name, kind: 'builtin', value: '', enabled: name !== 'do_block', builtin: true, updatedAt: now - 40 * 86400 }))
    .concat([{ name: 'schema_paie', kind: 'schema', value: 'paie', enabled: true, builtin: false, updatedAt: now - 12 * 86400 }]);
}

const relayOnline = (r, stale) => !r.revokedAt && Date.now() - Date.parse(r.lastSeenAt) < stale * 1000;

// ── Router ───────────────────────────────────────────────────────────────────
export function handleV11(state, method, url, p, body, me, { json, text, pushAudit, save, recorded }) {
  if (!state.relays) { seedV11(state); save(); }
  const actor = me.username;
  const isAdmin = me.role === 'admin';
  const stale = recorded('GET /api/relays/config')?.heartbeatStaleSeconds || 90;
  let m;

  if (p === '/api/health') return json({ version: PRODUCT_VERSION, message: 'EndoriumFort API online', status: 'ok' });

  // Relays (EndoriumFort-PostGuard)
  const live = () => state.relays.filter((r) => !r.revokedAt);
  const relayJson = (r) => {
    const online = relayOnline(r, stale);
    // A relay a heartbeat away keeps its last-seen time fresh in the demo.
    if (online) r.lastSeenAt = new Date(Date.now() - 5000 - Math.random() * 20000).toISOString().replace(/\.\d+Z$/, 'Z');
    return {
      relayId: r.relayId, label: r.label, version: r.version, sourceIp: r.sourceIp, status: online ? 'online' : 'offline', linked: online,
      enrolledAt: r.enrolledAt, lastSeenAt: r.lastSeenAt, capabilities: r.capabilities, certificateId: r.certificateId,
      managedResourceCount: Object.values(state.relayAssign).filter((id) => id === r.relayId).length
    };
  };
  if (p === '/api/relays' && method === 'GET') return isAdmin ? json({ items: live().map(relayJson) }) : text('Forbidden', 403);
  if (p === '/api/relays/config' && method === 'GET') return json({ ...recorded('GET /api/relays/config'), enrollmentEnabled: true });
  if ((m = p.match(/^\/api\/relays\/resolve\/(\d+)$/))) {
    const resource = state.resources.find((r) => r.id === Number(m[1]));
    if (!resource) return text('Resource not found', 404);
    const base = { status: 'ok', resourceId: resource.id, resourceTarget: resource.target, resourceProtocol: resource.protocol, resourcePort: resource.port };
    const relay = live().find((r) => r.relayId === state.relayAssign[resource.id]);
    if (!relay) return json({ ...base, route: 'direct', relayAssigned: false });
    const online = relayOnline(relay, stale);
    return json({
      ...base, route: online ? 'relay' : 'direct', relayAssigned: true,
      relay: { relayId: relay.relayId, label: relay.label, status: online ? 'online' : 'offline', lastSeenAt: relay.lastSeenAt, sourceIp: relay.sourceIp, capabilities: relay.capabilities }
    });
  }
  if (p === '/api/relays/assign' && method === 'POST') {
    if (!isAdmin) return text('Forbidden', 403);
    const resourceId = Number(body?.resourceId);
    if (!state.resources.some((r) => r.id === resourceId)) return text('Resource not found', 404);
    const relayId = String(body?.relayId || '');
    if (relayId && !live().some((r) => r.relayId === relayId)) return text('Relay not found', 404);
    if (relayId) state.relayAssign[resourceId] = relayId; else delete state.relayAssign[resourceId];
    pushAudit(relayId ? 'relay.assign' : 'relay.unassign', actor, { resourceId, relayId });
    save();
    return json({ status: 'ok', resourceId, relayId });
  }
  if (p === '/api/relays/enrollment-code' && method === 'POST') {
    if (!isAdmin) return text('Forbidden', 403);
    const raw = hex(4).toUpperCase();
    const code = `${raw.slice(0, 4)}-${raw.slice(4)}`;
    const ttl = recorded('GET /api/relays/config')?.enrollmentTokenTtlSeconds || 600;
    state.relayCodes[code] = { label: String(body?.label || '').slice(0, 120), issuedAt: Date.now(), expiresAt: ahead(ttl * 1000) };
    pushAudit('relay.enrollment_code.create', actor, { label: state.relayCodes[code].label });
    save();
    return json({ code, expiresAt: state.relayCodes[code].expiresAt, ttlSeconds: ttl, label: state.relayCodes[code].label });
  }
  if ((m = p.match(/^\/api\/relays\/enrollment-code\/([\w-]+)$/))) {
    const entry = state.relayCodes[m[1]];
    if (!entry) return text('Unknown code', 404);
    // The demo has no relay to run the command: one "enrolls" a few seconds later.
    if (!entry.relayId && Date.now() - entry.issuedAt > 8000) {
      const relayId = `relay-${hex(3)}`;
      state.relays.push({
        relayId, label: entry.label || relayId, zone: '', sourceIp: '198.51.100.90', version: PRODUCT_VERSION, capabilities: 'tcp-tunnel',
        certificateId: `rc_${hex(6)}`, enrolledAt: at(), lastSeenAt: at()
      });
      entry.relayId = relayId;
      pushAudit('relay.enroll', 'system', { relayId, label: entry.label || relayId, method: 'code' });
      save();
    }
    return json({ state: entry.relayId ? 'used' : 'pending', expiresAt: entry.expiresAt, relayId: entry.relayId || '', label: entry.label });
  }
  if ((m = p.match(/^\/api\/relays\/manage\/([\w-]+)$/))) {
    if (!isAdmin) return text('Forbidden', 403);
    const relay = live().find((r) => r.relayId === m[1]);
    if (!relay) return text('Relay not found', 404);
    if (method === 'PATCH') {
      relay.label = String(body?.label || relay.relayId).slice(0, 120);
      pushAudit('relay.rename', actor, { relayId: relay.relayId, label: relay.label });
      save();
      return json({ status: 'ok', relayId: relay.relayId, label: relay.label });
    }
    if (method === 'DELETE') {
      relay.revokedAt = at();
      for (const [id, rid] of Object.entries(state.relayAssign)) if (rid === relay.relayId) delete state.relayAssign[id];
      pushAudit('relay.revoke', actor, { relayId: relay.relayId });
      save();
      return json({ status: 'ok', relayId: relay.relayId, revoked: true });
    }
  }

  // The cluster page counts the relays this node manages.
  if (p === '/api/cluster/status' && method === 'GET') {
    const status = recorded('GET /api/cluster/status');
    const { online } = relayCounts(state);
    if (status?.summary) status.summary.managedRelays = online;
    if (status?.localNode) status.localNode.managedRelays = online;
    return json(status);
  }

  // DrawBridge agents
  if (p === '/api/agents' && method === 'GET') {
    if (!isAdmin) return text('Forbidden', 403);
    return json({ items: state.agents, total: state.agents.length, online: state.agents.filter((a) => a.status === 'online').length, staleSeconds: 300 });
  }

  // Direct application access (EndoriumFort-Shield)
  const domain = () => state.integrations.find((i) => i.key === 'ENDORIUMFORT_APPS_DOMAIN')?.value || '';
  if (p === '/api/app-access/config') return json({ domain: domain(), enabled: Boolean(domain()) });
  if (p === '/api/app-access/status') {
    if (!isAdmin) return text('Forbidden', 403);
    const d = domain();
    const console = window.location.hostname;
    const cert = state.appCertificate.notAfter
      ? { present: true, source: 'acme', subject: `CN=*.${d}`, names: [`*.${d}`], notAfter: state.appCertificate.notAfter, daysLeft: Math.round((Date.parse(state.appCertificate.notAfter) - Date.now()) / DAY), coversDomain: true }
      : { present: false, source: 'console', subject: '', names: [], notAfter: '', daysLeft: 0, coversDomain: false };
    return json({
      domain: d,
      tlsMode: 'bastion',
      gateConfigured: true,
      dns: d ? { consoleHost: console, probe: `ef-check-${hex(5)}.${d}`, resolves: true, pointsToConsole: true, addresses: ['203.0.113.20'], record: `*.${d}. IN CNAME bastion.example.` } : { consoleHost: console },
      certificate: cert,
      apps: state.resources.filter((r) => r.webAccessMode === 'direct').sort((a, b) => a.name.localeCompare(b.name)).map((r) => ({
        resourceId: r.id, name: r.name, subdomain: r.appSubdomain, host: d ? `${r.appSubdomain}.${d}` : '', resolves: Boolean(d), covered: cert.present
      }))
    });
  }
  if (p === '/api/app-access/certificate') {
    if (!isAdmin) return text('Forbidden', 403);
    if (method === 'DELETE') {
      state.appCertificate = {};
      pushAudit('apps.certificate.removed', actor, {});
      save();
      return json({ status: 'ok' });
    }
    return text('Le certificat importé est vérifié par le bastion : indisponible dans la démo.', 400);
  }
  if (p === '/api/app-access-acme/status') {
    if (!isAdmin) return text('Forbidden', 403);
    const setting = (k) => state.integrations.find((i) => i.key === k)?.value || '';
    return json({
      enabled: setting('ENDORIUMFORT_ACME_DNS_ENABLED') === 'true', directory: setting('ENDORIUMFORT_ACME_DIRECTORY'), staging: false,
      provider: setting('ENDORIUMFORT_ACME_DNS_PROVIDER'), missing: '', ready: true, notReady: '', renewDays: 30,
      certificateSource: state.appCertificate.notAfter ? 'acme' : '', running: false, ...state.acme
    });
  }
  if (p === '/api/app-access-acme/issue' && method === 'POST') {
    if (!isAdmin) return text('Forbidden', 403);
    state.appCertificate = { notAfter: ahead(90 * DAY) };
    Object.assign(state.acme, { lastAttempt: at(), lastSuccess: at(), lastError: '', trigger: 'manual' });
    pushAudit('apps.certificate.acme.issued', actor, { domain: domain(), notAfter: state.appCertificate.notAfter });
    save();
    return json({ status: 'started' });
  }
  if (p === '/api/app-access-acme/dns-record' && method === 'POST') return isAdmin ? json({ status: 'ok', created: true }) : text('Forbidden', 403);

  // ITDR
  if (p === '/api/itdr/rules' && method === 'GET') return json({ status: 'ok', items: state.itdrRules });
  if ((m = p.match(/^\/api\/itdr\/rules\/([a-z_]+)$/)) && method === 'PUT') {
    if (!isAdmin) return text('Forbidden', 403);
    const rule = state.itdrRules.find((r) => r.rule === m[1]);
    if (!rule) return text('Unknown rule', 404);
    Object.assign(rule, {
      enabled: body?.enabled ?? true,
      threshold: Number(body?.threshold ?? rule.threshold),
      windowSeconds: Number(body?.windowSeconds ?? rule.windowSeconds),
      action: body?.action || rule.action
    });
    pushAudit('itdr.rule.update', actor, { rule: rule.rule, enabled: rule.enabled, threshold: rule.threshold, windowSeconds: rule.windowSeconds, action: rule.action });
    save();
    return json({ status: 'ok' });
  }
  if (p === '/api/itdr/detections' && method === 'GET') {
    const items = [...state.detections].sort((a, b) => b.id - a.id);
    return json({ status: 'ok', items, total: items.length });
  }
  if ((m = p.match(/^\/api\/itdr\/detections\/(\d+)\/ack$/)) && method === 'POST') {
    const d = state.detections.find((x) => x.id === Number(m[1]));
    if (!d) return text('Detection not found', 404);
    d.status = 'acknowledged';
    pushAudit('itdr.detection.ack', actor, { detectionId: d.id, rule: d.rule });
    save();
    return json({ status: 'ok' });
  }

  // Personal API tokens
  const tokenJson = ({ secret, ...t }) => ({ ...t, status: t.revokedAt ? 'revoked' : Date.parse(t.expiresAt) <= Date.now() ? 'expired' : 'active' });
  if (p === '/api/tokens/scopes') {
    const all = ['users.read', 'users.manage', 'resources.read', 'resources.manage', 'resources.assign', 'sessions.read', 'sessions.terminate', 'audit.read', 'recordings.read', 'stats.read', 'access_requests.read', 'cluster.read', 'cluster.manage', 'settings.manage', 'metrics.read'];
    const scopes = isAdmin ? all : me.role === 'auditor' ? all.filter((s) => /\.read$/.test(s)) : ['resources.read', 'sessions.read'];
    return json({ scopes, maxLifetimeDays: 365 });
  }
  if (p === '/api/tokens' && method === 'GET') {
    const everyone = url.searchParams.get('all') === '1';
    if (everyone && !isAdmin) return text('Forbidden', 403);
    return json({ items: state.tokens.filter((t) => everyone || t.userId === me.id).map(tokenJson) });
  }
  if (p === '/api/tokens' && method === 'POST') {
    const name = String(body?.name || '').trim().slice(0, 64);
    if (!name) return text('Missing name', 400);
    const days = Number(body?.expiresInDays ?? 30);
    if (!(days >= 1 && days <= 365)) return text('expiresInDays must be between 1 and 365', 400);
    const plain = `efapi_${hex(24)}`;
    const token = {
      id: state.tokens.reduce((n, t) => Math.max(n, t.id), 0) + 1, userId: me.id, owner: me.username, name, tokenPrefix: plain.slice(0, 14),
      scopes: Array.isArray(body?.scopes) ? body.scopes.map(String) : [], allowedCidrs: Array.isArray(body?.allowedCidrs) ? body.allowedCidrs.map(String) : [],
      createdAt: at(), expiresAt: ahead(days * DAY), lastUsedAt: '', lastUsedIp: '', revokedAt: ''
    };
    state.tokens.push(token);
    pushAudit('apitoken.create', actor, { tokenId: token.id, tokenPrefix: token.tokenPrefix, name, owner: token.owner, scopes: token.scopes.join(','), expiresAt: token.expiresAt });
    save();
    return json({ ...tokenJson(token), token: plain }, 201);
  }
  if ((m = p.match(/^\/api\/tokens\/(\d+)$/)) && method === 'DELETE') {
    const token = state.tokens.find((t) => t.id === Number(m[1]) && (isAdmin || t.userId === me.id));
    if (!token) return text('Token not found', 404);
    token.revokedAt = at();
    pushAudit('apitoken.revoke', actor, { tokenId: token.id, tokenPrefix: token.tokenPrefix, name: token.name, owner: token.owner });
    save();
    return json({ status: 'revoked', id: token.id });
  }

  // Known devices
  const deviceJson = ({ revokedAt, ...d }) => ({ ...d, revoked: Boolean(revokedAt), revokedAt });
  if (p === '/api/auth/devices' && method === 'GET') return json({ items: state.devices.filter((d) => d.userId === me.id).map(deviceJson) });
  if ((m = p.match(/^\/api\/auth\/devices\/(\d+)$/)) && method === 'DELETE') {
    const d = state.devices.find((x) => x.id === Number(m[1]) && x.userId === me.id);
    if (!d) return text('Device not found', 404);
    d.revokedAt = at();
    pushAudit('auth.device.revoke', actor, { deviceId: d.id, userId: me.id });
    save();
    return json({ status: 'ok' });
  }
  if ((m = p.match(/^\/api\/users\/(\d+)\/known-devices$/)) && method === 'GET') {
    if (!isAdmin) return text('Forbidden', 403);
    return json({ items: state.devices.filter((d) => d.userId === Number(m[1])).map((d) => deviceJson({ ...d, current: false })) });
  }
  if ((m = p.match(/^\/api\/users\/(\d+)\/known-devices\/(\d+)$/)) && method === 'DELETE') {
    if (!isAdmin) return text('Forbidden', 403);
    const d = state.devices.find((x) => x.id === Number(m[2]) && x.userId === Number(m[1]));
    if (!d) return text('Device not found', 404);
    d.revokedAt = at();
    pushAudit('auth.device.revoke', actor, { deviceId: d.id, userId: d.userId });
    save();
    return json({ status: 'ok' });
  }

  // Database guard
  if (p === '/api/db-guard/rules' && method === 'GET') return json({ status: 'ok', items: state.dbGuard });
  if ((m = p.match(/^\/api\/db-guard\/rules\/([\w.-]+)$/))) {
    if (!isAdmin) return text('Forbidden', 403);
    const name = decodeURIComponent(m[1]);
    const rule = state.dbGuard.find((r) => r.name === name);
    if (method === 'DELETE') {
      if (!rule) return text('Rule not found', 404);
      if (rule.builtin) return text('Built-in rules can only be disabled', 400);
      state.dbGuard = state.dbGuard.filter((r) => r !== rule);
      pushAudit('db_guard.rule.delete', actor, { name });
      save();
      return json({ status: 'ok' });
    }
    if (method === 'PUT') {
      const next = rule || { name, builtin: false };
      if (!next.builtin) {
        const kind = String(body?.kind || 'statement');
        if (kind !== 'statement' && kind !== 'schema') return text("kind must be 'statement' or 'schema'", 400);
        next.kind = kind;
        next.value = String(body?.value || '');
      }
      next.enabled = body?.enabled ?? true;
      next.updatedAt = Math.round(Date.now() / 1000);
      if (!rule) state.dbGuard.push(next);
      pushAudit('db_guard.rule.save', actor, { name, kind: next.kind, enabled: next.enabled });
      save();
      return json({ status: 'ok' });
    }
  }

  return null;
}

// Counters the dashboard and the cluster page take from the relays.
export function relayCounts(state) {
  if (!state.relays) return { total: 0, online: 0 };
  const stale = 90;
  const live = state.relays.filter((r) => !r.revokedAt);
  return { total: live.length, online: live.filter((r) => relayOnline(r, stale)).length };
}
