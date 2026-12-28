// Anmeldung, Rechte und Speicher gegen eine nachgebaute OIDC-Gegenstelle.
const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const b64 = (x) => Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)).toString('base64url');
const lausche = (server) => new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(`http://127.0.0.1:${server.address().port}`)));

async function pocketId() {
  const schluessel = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const fremd = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const codes = new Map();
  const p = { person: null, faelschen: false };
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, p.url);
    const json = (x, s = 200) => { res.writeHead(s, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(x)); };
    if (url.pathname === '/.well-known/openid-configuration') {
      return json({ issuer: p.url, authorization_endpoint: p.url + '/authorize', token_endpoint: p.url + '/token', jwks_uri: p.url + '/jwks',
        response_types_supported: ['code'], subject_types_supported: ['public'], id_token_signing_alg_values_supported: ['RS256'], code_challenge_methods_supported: ['S256'] });
    }
    if (url.pathname === '/jwks') return json({ keys: [{ ...schluessel.publicKey.export({ format: 'jwk' }), kid: 'k', alg: 'RS256', use: 'sig' }] });
    if (url.pathname === '/authorize') {
      const code = crypto.randomUUID();
      codes.set(code, { q: url.searchParams, person: p.person });
      const ziel = new URL(url.searchParams.get('redirect_uri'));
      ziel.search = new URLSearchParams({ code, state: url.searchParams.get('state') });
      res.writeHead(302, { Location: ziel.href });
      return res.end();
    }
    if (url.pathname === '/token') {
      let text = '';
      for await (const t of req) text += t;
      const form = new URLSearchParams(text);
      const c = codes.get(form.get('code'));
      codes.delete(form.get('code'));
      const pkce = c && crypto.createHash('sha256').update(form.get('code_verifier')).digest('base64url') === c.q.get('code_challenge');
      if (!pkce) return json({ error: 'invalid_grant' }, 400);
      const jetzt = Math.floor(Date.now() / 1000);
      const kopf = b64({ alg: 'RS256', kid: 'k' });
      const inhalt = b64({ iss: p.url, aud: c.q.get('client_id'), exp: jetzt + 300, iat: jetzt, nonce: c.q.get('nonce'), ...c.person });
      const signatur = crypto.sign('sha256', Buffer.from(`${kopf}.${inhalt}`), (p.faelschen ? fremd : schluessel).privateKey).toString('base64url');
      return json({ access_token: 'x', token_type: 'Bearer', id_token: `${kopf}.${inhalt}.${signatur}` });
    }
    json({}, 404);
  });
  p.url = await lausche(server);
  p.zu = () => server.close();
  return p;
}

// Ein „Browser“ mit eigenen Cookies
function browser(app) {
  const kekse = {};
  const b = {
    async hole(pfad, opt = {}) {
      const r = await fetch(new URL(pfad, app), { redirect: 'manual', ...opt,
        headers: { cookie: Object.entries(kekse).map((k) => k.join('=')).join('; '), ...opt.headers } });
      for (const c of r.headers.getSetCookie()) {
        const [name, wert] = c.split(';')[0].split('=');
        if (wert) kekse[name] = wert;
        else delete kekse[name];
      }
      return r;
    },
    sende: (pfad, felder, herkunft = app) => b.hole(pfad, { method: 'POST', body: new URLSearchParams(felder), headers: { origin: herkunft } }),
    speichere: (rev, changes, herkunft = app) => b.hole('/api/daten', { method: 'PUT', body: JSON.stringify({ rev, changes }),
      headers: { origin: herkunft, 'content-type': 'application/json' } }),
    daten: async () => (await b.hole('/api/daten')).json(),
    // folgt der Weiterleitung zur Pocket ID und zurück
    async durchlaufe(start) {
      const idp = await fetch(start.headers.get('location'), { redirect: 'manual' });
      return b.hole(idp.headers.get('location'));
    },
    login: async () => b.durchlaufe(await b.hole('/auth/login')),
  };
  return b;
}

async function aufbau() {
  const { erstelleServer } = await import('../server/app.mjs');
  const idp = await pocketId();
  const ordner = fs.mkdtempSync(path.join(os.tmpdir(), 'quizflow-'));
  const protokoll = [];
  const u = { idp, ordner };
  const starte = async (port = 0) => {
    u.server = erstelleServer({ datenOrdner: ordner, appOrdner: path.join(__dirname, '..'), log: (...x) => protokoll.push(x.join(' ')) });
    await new Promise((ok) => u.server.listen(port, '127.0.0.1', ok));
    u.url = `http://127.0.0.1:${u.server.address().port}`;
  };
  await starte();
  u.neustart = async () => {
    const port = u.server.address().port;
    u.server.closeAllConnections();
    await new Promise((ok) => u.server.close(ok));
    await starte(port);
    // fetch hält noch die alte, geschlossene Verbindung vor: einmal verbrauchen
    for (let i = 0; i < 3; i++) await fetch(u.url + '/healthz').catch(() => {});
  };
  u.code = protokoll.join('\n').match(/Einrichtungs-Code: (\S+)/)[1];
  u.formular = (extra) => ({ token: u.code, appUrl: u.url, issuer: idp.url, clientId: 'quiz', clientSecret: 'geheim', group: '', ...extra });
  u.zu = () => { u.server.closeAllConnections(); u.server.close(); idp.zu(); fs.rmSync(ordner, { recursive: true, force: true }); };
  return u;
}

const anna = { sub: 'anna', name: 'Anna' };
const ben = { sub: 'ben', name: 'Ben <script>' };

async function eingerichtet() {
  const u = await aufbau();
  u.idp.person = anna;
  u.admin = browser(u.url);
  const r = await u.admin.durchlaufe(await u.admin.sende('/setup', u.formular()));
  assert.strictEqual(r.status, 303);
  return u;
}

test('Ohne Einrichtung ist nichts erreichbar, und sie braucht den Code', async () => {
  const u = await aufbau();
  const b = browser(u.url);
  assert.match(await (await b.hole('/')).text(), /QuizFlow einrichten/);
  for (const p of ['/api/daten', '/js/app.js', '/auth/login', '/benutzer']) assert.strictEqual((await b.hole(p)).status, 403, p);
  assert.strictEqual((await b.sende('/setup', u.formular({ token: 'falsch' }))).status, 403);
  assert.strictEqual((await b.sende('/setup', u.formular(), 'http://boese.example')).status, 403);
  assert.strictEqual((await b.sende('/setup', u.formular({ issuer: 'http://id.example.com' }))).status, 400);
  assert.ok(!fs.existsSync(path.join(u.ordner, 'auth.json')));
  u.zu();
});

test('Erste Anmeldung wird Admin, danach ist die Einrichtung zu', async () => {
  const u = await eingerichtet();
  assert.deepStrictEqual((await u.admin.daten()).ich, { name: 'Anna', admin: true });
  assert.strictEqual((await u.admin.hole('/js/app.js')).status, 200);
  assert.strictEqual((await u.admin.sende('/setup', u.formular())).status, 403);
  assert.ok(!fs.existsSync(path.join(u.ordner, 'setup-token.json')));
  assert.strictEqual((await browser(u.url).hole('/api/daten')).status, 401);
  u.zu();
});

test('Neue Konten warten auf Freigabe und haben danach einen eigenen Spielstand', async () => {
  const u = await eingerichtet();
  u.idp.person = ben;
  const b = browser(u.url);
  await b.login();
  assert.match(await (await b.hole('/')).text(), /Warte auf Freigabe/);
  assert.strictEqual((await b.hole('/api/daten')).status, 403);
  assert.strictEqual((await b.hole('/js/app.js')).status, 401);

  const liste = await (await u.admin.hole('/benutzer')).text();
  assert.ok(!liste.includes('<script>'));
  assert.strictEqual((await u.admin.sende('/benutzer', { sub: 'ben', aktion: 'freigeben' }, 'http://boese.example')).status, 403);
  assert.strictEqual((await u.admin.sende('/benutzer', { sub: 'ben', aktion: 'freigeben' })).status, 303);
  for (const p of ['/benutzer', '/einstellungen']) assert.strictEqual((await b.hole(p)).status, 403, p);

  const a0 = await u.admin.daten();
  const b0 = await b.daten();
  assert.strictEqual((await u.admin.speichere(a0.rev, { fragen: ['f1'], spiel: 'Annas Spiel' })).status, 200);
  // Ben spielt trotz geänderter Fragen ungestört weiter
  assert.strictEqual((await b.speichere(b0.rev, { spiel: 'Bens Spiel' })).status, 200);
  assert.strictEqual((await b.speichere(b0.rev, { fragen: ['veraltet'] })).status, 409);
  assert.strictEqual((await b.speichere(b0.rev, { spiel: 'x' }, 'http://boese.example')).status, 403);
  assert.deepStrictEqual((await b.daten()).data, { fragen: ['f1'], spiel: 'Bens Spiel' });
  assert.deepStrictEqual((await u.admin.daten()).data, { fragen: ['f1'], spiel: 'Annas Spiel' });

  await u.neustart();
  assert.strictEqual((await b.daten()).data.spiel, 'Bens Spiel', 'Daten und Sitzung überleben den Neustart');

  assert.strictEqual((await u.admin.sende('/benutzer', { sub: 'ben', aktion: 'sperren' })).status, 303);
  assert.strictEqual((await b.hole('/api/daten')).status, 401);
  assert.strictEqual((await b.login()).status, 403);
  assert.strictEqual((await u.admin.sende('/benutzer', { sub: 'anna', aktion: 'loeschen' })).status, 400);
  u.zu();
});

test('Gefälschte oder fremde Rückmeldungen werden abgewiesen', async () => {
  const u = await eingerichtet();
  const b = browser(u.url);
  u.idp.faelschen = true;
  assert.strictEqual((await b.login()).status, 401);
  u.idp.faelschen = false;

  const start = await b.hole('/auth/login');
  const idp = await fetch(start.headers.get('location'), { redirect: 'manual' });
  const ziel = new URL(idp.headers.get('location'));
  assert.strictEqual((await browser(u.url).hole(ziel)).status, 400, 'ohne Cookie');
  ziel.searchParams.set('state', 'fremd');
  assert.strictEqual((await b.hole(ziel)).status, 401, 'falscher state');
  assert.strictEqual((await b.hole('/api/daten')).status, 401);
  u.zu();
});

test('Ausgeliefert werden nur die vorgesehenen Dateien', async () => {
  const u = await eingerichtet();
  for (const p of ['/server/app.mjs', '/js/../server/app.mjs', '/%2e%2e/package.json', '/data/auth.json', '/package.json', '/js/%2e%2e%2fserver%2fapp.mjs']) {
    assert.strictEqual((await u.admin.hole(p)).status, 404, p);
  }
  u.zu();
});

test('Einstellungen gelten erst nach erfolgreicher Anmeldung, das Secret wird nie angezeigt', async () => {
  const u = await eingerichtet();
  const seite = await (await u.admin.hole('/einstellungen')).text();
  assert.ok(!seite.includes('geheim'));
  const lies = () => JSON.parse(fs.readFileSync(path.join(u.ordner, 'auth.json'), 'utf8'));

  assert.strictEqual((await u.admin.sende('/einstellungen', u.formular({ issuer: 'http://127.0.0.1:1' }))).status, 400);
  assert.strictEqual(lies().issuer, u.idp.url);
  // Admin ist nicht in der neuen Gruppe: würde aussperren, also nicht speichern
  const r = await u.admin.durchlaufe(await u.admin.sende('/einstellungen', u.formular({ group: 'quiz', clientSecret: '' })));
  assert.strictEqual(r.status, 403);
  assert.strictEqual(lies().group, '');

  u.idp.person = { ...anna, groups: ['quiz'] };
  assert.strictEqual((await u.admin.durchlaufe(await u.admin.sende('/einstellungen', u.formular({ group: 'quiz', clientSecret: '' })))).status, 303);
  assert.strictEqual(lies().group, 'quiz');
  assert.strictEqual(lies().clientSecret, 'geheim');
  u.idp.person = ben;
  assert.strictEqual((await browser(u.url).login()).status, 403, 'ohne Gruppe kein Zugang');
  u.zu();
});
