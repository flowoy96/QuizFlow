// Webserver: liefert die App nur an angemeldete Personen aus und speichert die Spieldaten.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import * as oidcClient from 'openid-client';
import { ablage } from './speicherung.mjs';
import * as seiten from './seiten.mjs';

const SITZUNG_MS = 30 * 24 * 3600 * 1000;
const LOGIN_MS = 10 * 60 * 1000;
// Der Fragenkatalog gehört allen, der Spielstand jeder Person für sich
const BEREICHE = { gemeinsam: ['fragen', 'geliefert'], eigen: ['benutzt', 'spiel', 'verlauf', 'stumm'] };

// Nur diese Dateien werden überhaupt ausgeliefert
const OEFFENTLICH = { '/style.css': 'style.css' };
const GESCHUETZT = Object.fromEntries(['fragen', 'spiel', 'ton', 'tv', 'speicher', 'app'].map((n) => [`/js/${n}.js`, `js/${n}.js`]));

const TYPEN = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
const zufall = () => crypto.randomBytes(32).toString('base64url');
const hash = (s) => crypto.createHash('sha256').update(s).digest('hex');
const gleich = (a, b) => crypto.timingSafeEqual(Buffer.from(hash(a)), Buffer.from(hash(b)));

class Fehler extends Error {
  constructor(status, text) {
    super(text);
    this.status = status;
  }
}

const istLokal = (host) => host === 'localhost' || host === '127.0.0.1' || host === '[::1]';

function pruefeEingaben(form, bisher) {
  let appUrl, issuer;
  try {
    appUrl = new URL(form.get('appUrl'));
    issuer = new URL(form.get('issuer'));
  } catch {
    throw new Fehler(400, 'Bitte zwei vollständige Adressen mit http:// oder https:// eintragen.');
  }
  if (!['http:', 'https:'].includes(appUrl.protocol)) throw new Fehler(400, 'Die QuizFlow-Adresse muss mit http oder https beginnen.');
  if (issuer.protocol !== 'https:' && !(issuer.protocol === 'http:' && istLokal(issuer.hostname))) {
    throw new Fehler(400, 'Pocket ID muss über https erreichbar sein.');
  }
  const clientId = (form.get('clientId') || '').trim();
  if (!clientId) throw new Fehler(400, 'Die Client ID fehlt.');
  return {
    appUrl: appUrl.origin,
    issuer: issuer.href.replace(/\/+$/, ''),
    clientId,
    // Das gespeicherte Secret gilt nur weiter, solange Pocket ID und Client dieselben sind
    clientSecret: (form.get('clientSecret') || '').trim()
      || (bisher && bisher.clientId === clientId && bisher.issuer === issuer.href.replace(/\/+$/, '') ? bisher.clientSecret : ''),
    group: (form.get('group') || '').trim(),
  };
}

async function oidcKonfiguration(cfg) {
  const url = new URL(cfg.issuer);
  const auth = cfg.clientSecret ? oidcClient.ClientSecretPost(cfg.clientSecret) : oidcClient.None();
  const konfiguration = await oidcClient.discovery(url, cfg.clientId, undefined, auth,
    url.protocol === 'http:' ? { execute: [oidcClient.allowInsecureRequests] } : undefined);
  // Signatur des ID-Tokens zusätzlich prüfen
  oidcClient.enableNonRepudiationChecks(konfiguration);
  return konfiguration;
}

export function erstelleServer({ datenOrdner, appOrdner, log = console.log }) {
  const db = ablage(datenOrdner);
  let auth = db.lies('auth.json', null);
  let benutzer = db.lies('benutzer.json', {});
  let sitzungen = db.lies('sitzungen.json', {});
  const leer = { rev: 0, data: {} };
  const eigeneDatei = (sub) => `eigen-${hash(sub).slice(0, 32)}.json`;
  const dateiVon = (bereich, sub) => (bereich === 'gemeinsam' ? 'gemeinsam.json' : eigeneDatei(sub));
  const konto = (sub) => (Object.hasOwn(benutzer, sub) ? benutzer[sub] : null);
  const speichereBenutzer = () => db.schreibe('benutzer.json', benutzer);
  const speichereSitzungen = () => db.schreibe('sitzungen.json', sitzungen);
  const beendeSitzungen = (sub) => {
    for (const [k, v] of Object.entries(sitzungen)) if (v.sub === sub) delete sitzungen[k];
    speichereSitzungen();
  };
  const logins = new Map();

  let setupToken = null;
  if (!auth) {
    setupToken = db.lies('setup-token.json', null) || crypto.randomBytes(18).toString('base64url');
    db.schreibe('setup-token.json', setupToken);
    log(`\nQuizFlow ist noch nicht eingerichtet.\nEinrichtungs-Code: ${setupToken}\n`);
  }

  const cookies = (req) => Object.fromEntries((req.headers.cookie || '').split(';')
    .map((c) => c.trim().split('=')).filter((c) => c.length === 2));
  const cookieName = (art, appUrl) => (appUrl.startsWith('https:') ? '__Host-' : '') + 'quizflow_' + art;
  const cookie = (art, wert, appUrl, sekunden) =>
    `${cookieName(art, appUrl)}=${wert}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${sekunden}${appUrl.startsWith('https:') ? '; Secure' : ''}`;

  function sitzung(req) {
    if (!auth) return null;
    const id = cookies(req)[cookieName('sitzung', auth.appUrl)];
    const s = id && sitzungen[hash(id)];
    // Rolle und Sperre werden bei jeder Anfrage frisch gelesen
    const k = s && s.bis > Date.now() && konto(s.sub);
    return k && k.status !== 'gesperrt' ? { ...k, sub: s.sub } : null;
  }
  const istAktiv = (s) => !!s && s.status === 'aktiv';
  const istAdmin = (s) => istAktiv(s) && s.admin;

  function antworte(res, status, typ, inhalt, kopf = {}) {
    res.writeHead(status, {
      'Content-Type': typ + '; charset=utf-8',
      'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'self'",
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'same-origin',
      'Cache-Control': 'no-store',
      ...kopf,
    });
    res.end(inhalt);
  }
  const html = (res, inhalt, status = 200) => antworte(res, status, 'text/html', inhalt);
  const json = (res, wert, status = 200) => antworte(res, status, 'application/json', JSON.stringify(wert));
  const weiter = (res, ziel, kekse) => antworte(res, 303, 'text/plain', '', { Location: ziel, ...(kekse && { 'Set-Cookie': kekse }) });
  const datei = (res, name) => antworte(res, 200, TYPEN[path.extname(name)], fs.readFileSync(path.join(appOrdner, name)), { 'Cache-Control': 'no-cache' });

  function koerper(req, maximal) {
    return new Promise((ok, nein) => {
      const teile = [];
      let groesse = 0;
      req.on('data', (t) => {
        groesse += t.length;
        if (groesse > maximal) {
          nein(new Fehler(413, 'Zu viele Daten.'));
          req.destroy();
        } else teile.push(t);
      });
      req.on('end', () => ok(Buffer.concat(teile).toString('utf8')));
      req.on('error', nein);
    });
  }
  const formular = async (req) => new URLSearchParams(await koerper(req, 16 * 1024));

  // Schutz gegen fremde Seiten, die im Namen Angemeldeter Anfragen schicken
  function pruefeHerkunft(req, appUrl) {
    if (req.headers.origin !== appUrl) {
      throw new Fehler(403, `Bitte öffne QuizFlow unter ${appUrl}. Diese Anfrage kam von einer anderen Adresse.`);
    }
  }

  // Leitet zu Pocket ID weiter. Mit „uebernehmen“ wird die Konfiguration nach Erfolg gespeichert.
  async function starteLogin(res, cfg, uebernehmen, vonSub) {
    let konfiguration;
    try {
      konfiguration = await oidcKonfiguration(cfg);
    } catch (e) {
      log('Pocket ID nicht erreichbar:', e.message);
      throw new Fehler(400, `Unter ${cfg.issuer} habe ich keine Pocket ID erreicht. Stimmt die Adresse, und erreicht der Container sie?`);
    }
    for (const [k, v] of logins) if (v.bis < Date.now()) logins.delete(k);
    if (logins.size >= 500) logins.delete(logins.keys().next().value);

    const id = zufall();
    const verifier = oidcClient.randomPKCECodeVerifier();
    const eintrag = { cfg, uebernehmen, vonSub, konfiguration, verifier, state: oidcClient.randomState(), nonce: oidcClient.randomNonce(), bis: Date.now() + LOGIN_MS };
    logins.set(id, eintrag);
    const ziel = oidcClient.buildAuthorizationUrl(konfiguration, {
      redirect_uri: cfg.appUrl + '/auth/callback',
      scope: 'openid profile email groups',
      code_challenge: await oidcClient.calculatePKCECodeChallenge(verifier),
      code_challenge_method: 'S256',
      state: eintrag.state,
      nonce: eintrag.nonce,
    });
    weiter(res, ziel.href, cookie('login', id, cfg.appUrl, LOGIN_MS / 1000));
  }

  async function rueckkehr(req, res, url) {
    const keks = cookies(req);
    const id = keks.quizflow_login || keks['__Host-quizflow_login'];
    const login = id && logins.get(id);
    logins.delete(id);
    if (!login || login.bis < Date.now()) throw new Fehler(400, 'Die Anmeldung ist abgelaufen. Bitte starte sie neu.');

    const { cfg } = login;
    let claims;
    try {
      const tokens = await oidcClient.authorizationCodeGrant(login.konfiguration, new URL(cfg.appUrl + url.pathname + url.search), {
        pkceCodeVerifier: login.verifier, expectedState: login.state, expectedNonce: login.nonce, idTokenExpected: true,
      });
      claims = tokens.claims();
    } catch (e) {
      log('Anmeldung abgelehnt:', e.message);
      throw new Fehler(401, 'Pocket ID hat die Anmeldung nicht bestätigt. Prüfe Client ID, Client Secret und Callback-URL.');
    }
    if (cfg.group && !(Array.isArray(claims.groups) && claims.groups.includes(cfg.group))) {
      throw new Fehler(403, `Dein Konto ist nicht in der Gruppe „${cfg.group}“.`);
    }
    const sub = claims.sub;
    const name = claims.name || claims.preferred_username || claims.email || 'Angemeldet';

    if (login.uebernehmen) {
      if (login.vonSub) {
        // Änderung in den Einstellungen: nur, wer sie angestoßen hat und noch Admin ist
        const alt = konto(login.vonSub);
        if (!alt?.admin || alt.status !== 'aktiv') throw new Fehler(403, 'Dafür fehlen inzwischen die Rechte.');
        if (auth.issuer === cfg.issuer && login.vonSub !== sub) {
          throw new Fehler(403, 'Bitte mit demselben Konto anmelden, mit dem du die Änderung begonnen hast.');
        }
        if (auth.issuer !== cfg.issuer) {
          // Neue Pocket ID, neue Kennungen: nur der Admin zieht samt Spielstand um
          const stand = db.lies(eigeneDatei(login.vonSub), null);
          if (stand) db.schreibe(eigeneDatei(sub), stand);
          benutzer = { [sub]: alt };
          sitzungen = {};
        }
      } else if (auth || !setupToken) {
        // Zwei gleichzeitige Ersteinrichtungen: die erste gewinnt
        throw new Fehler(409, 'QuizFlow wurde inzwischen eingerichtet.');
      }
      auth = cfg;
      db.schreibe('auth.json', auth);
      db.loesche('setup-token.json');
      if (!login.vonSub) {
        setupToken = null;
        // Nach einem Zurücksetzen bleiben vorhandene Konten erhalten, alte Sitzungen nicht
        benutzer[sub] = { name, admin: true, status: 'aktiv', seit: Date.now() };
        sitzungen = {};
      }
    } else if (!auth || auth.issuer !== cfg.issuer || auth.clientId !== cfg.clientId || auth.group !== cfg.group) {
      throw new Fehler(409, 'Die Einstellungen wurden geändert. Bitte neu anmelden.');
    }

    // Unbekannte Konten warten, bis ein Admin sie freischaltet
    if (!konto(sub)) {
      if (Object.keys(benutzer).length >= 200) throw new Fehler(403, 'Es gibt zu viele Konten. Bitte einen Admin, alte zu löschen.');
      benutzer[sub] = { name, admin: false, status: 'wartet', seit: Date.now() };
    }
    if (benutzer[sub].status === 'gesperrt') throw new Fehler(403, 'Dieses Konto ist gesperrt.');
    benutzer[sub].name = name;
    benutzer[sub].email = claims.email || '';
    speichereBenutzer();

    const neu = zufall();
    for (const [k, v] of Object.entries(sitzungen)) if (v.bis < Date.now()) delete sitzungen[k];
    sitzungen[hash(neu)] = { sub, bis: Date.now() + SITZUNG_MS };
    speichereSitzungen();
    weiter(res, '/', [cookie('sitzung', neu, cfg.appUrl, SITZUNG_MS / 1000), cookie('login', '', cfg.appUrl, 0)]);
  }

  const formularWerte = (cfg) => ({ ...cfg, clientSecret: undefined, hatSecret: !!cfg.clientSecret });

  async function einrichten(req, res) {
    if (auth) throw new Fehler(403, 'QuizFlow ist bereits eingerichtet.');
    const form = await formular(req);
    const eingaben = Object.fromEntries(['appUrl', 'issuer', 'clientId', 'group'].map((k) => [k, form.get(k)]));
    try {
      if (!gleich(form.get('token') || '', setupToken)) throw new Fehler(403, 'Der Einrichtungs-Code stimmt nicht.');
      const cfg = pruefeEingaben(form);
      pruefeHerkunft(req, cfg.appUrl);
      await starteLogin(res, cfg, true);
    } catch (e) {
      if (!(e instanceof Fehler)) throw e;
      html(res, seiten.einrichtung(eingaben, e.message), e.status);
    }
  }

  async function einstellen(req, res) {
    const s = sitzung(req);
    if (!istAdmin(s)) throw new Fehler(403, 'Die Einstellungen darf nur ein Admin ändern.');
    if (req.method === 'GET') return html(res, seiten.einstellungen(formularWerte(auth)));
    pruefeHerkunft(req, auth.appUrl);
    const form = await formular(req);
    try {
      await starteLogin(res, pruefeEingaben(form, auth), true, s.sub);
    } catch (e) {
      if (!(e instanceof Fehler)) throw e;
      html(res, seiten.einstellungen(formularWerte(auth), e.message), e.status);
    }
  }

  async function benutzerverwaltung(req, res) {
    const s = sitzung(req);
    if (!istAdmin(s)) throw new Fehler(403, 'Die Benutzerverwaltung ist nur für Admins.');
    if (req.method === 'GET') return html(res, seiten.benutzerliste(benutzer, s.sub));
    pruefeHerkunft(req, auth.appUrl);
    const form = await formular(req);
    const sub = form.get('sub') || '';
    const aktion = form.get('aktion');
    const k = konto(sub);
    if (!k) throw new Fehler(404, 'Dieses Konto gibt es nicht.');
    // Niemand ändert sich selbst, so bleibt immer mindestens ein Admin übrig
    if (sub === s.sub) throw new Fehler(400, 'Das eigene Konto kannst du nicht ändern.');
    // Die Rechte können sich während des Hochladens geändert haben
    if (!istAdmin(sitzung(req))) throw new Fehler(403, 'Die Benutzerverwaltung ist nur für Admins.');

    if (aktion === 'freigeben') k.status = 'aktiv';
    else if (aktion === 'sperren') Object.assign(k, { status: 'gesperrt', admin: false });
    else if (aktion === 'admin' && k.status === 'aktiv') k.admin = true;
    else if (aktion === 'kein-admin') k.admin = false;
    else if (aktion === 'loeschen') {
      delete benutzer[sub];
      db.loesche(eigeneDatei(sub));
    } else throw new Fehler(400, 'Unbekannte Aktion.');
    speichereBenutzer();
    if (aktion === 'sperren' || aktion === 'loeschen') beendeSitzungen(sub);
    weiter(res, '/benutzer');
  }

  async function api(req, res) {
    let s = sitzung(req);
    if (!s) throw new Fehler(401, 'Nicht angemeldet.');
    if (!istAktiv(s)) throw new Fehler(403, 'Dein Konto ist noch nicht freigeschaltet.');
    const lade = () => Object.fromEntries(Object.keys(BEREICHE).map((b) => [b, db.lies(dateiVon(b, s.sub), leer)]));
    if (req.method === 'GET') {
      const stand = lade();
      return json(res, {
        rev: { gemeinsam: stand.gemeinsam.rev, eigen: stand.eigen.rev },
        data: { ...stand.gemeinsam.data, ...stand.eigen.data },
        ich: { name: s.name, admin: s.admin },
      });
    }
    if (req.method !== 'PUT') throw new Fehler(405, 'Nicht erlaubt.');
    pruefeHerkunft(req, auth.appUrl);
    if (!String(req.headers['content-type']).startsWith('application/json')) throw new Fehler(415, 'Nur JSON.');
    let neu;
    try {
      neu = JSON.parse(await koerper(req, 8 * 1024 * 1024));
    } catch (e) {
      if (e instanceof Fehler) throw e;
      throw new Fehler(400, 'Ungültiges JSON.');
    }
    if (!neu?.changes || typeof neu.changes !== 'object') throw new Fehler(400, 'Ungültige Daten.');
    s = sitzung(req);
    if (!istAktiv(s)) throw new Fehler(401, 'Nicht angemeldet.');

    // Erst alle betroffenen Bereiche prüfen, dann schreiben
    const stand = lade();
    const betroffen = Object.entries(BEREICHE)
      .map(([bereich, schluessel]) => [bereich, schluessel.filter((k) => Object.hasOwn(neu.changes, k))])
      .filter(([, schluessel]) => schluessel.length);
    if (betroffen.some(([b]) => neu.rev?.[b] !== stand[b].rev)) {
      throw new Fehler(409, 'Die Daten wurden inzwischen an anderer Stelle geändert.');
    }
    const rev = { gemeinsam: stand.gemeinsam.rev, eigen: stand.eigen.rev };
    for (const [b, schluessel] of betroffen) {
      const data = { ...stand[b].data };
      for (const k of schluessel) data[k] = neu.changes[k];
      rev[b] += 1;
      db.schreibe(dateiVon(b, s.sub), { rev: rev[b], data });
    }
    json(res, { rev });
  }

  async function bearbeite(req, res) {
    const url = new URL(req.url, 'http://intern');
    const p = url.pathname;
    const lesen = req.method === 'GET';

    if (lesen && p === '/healthz') return antworte(res, 200, 'text/plain', 'ok');
    if (lesen && Object.hasOwn(OEFFENTLICH, p)) return datei(res, OEFFENTLICH[p]);
    if (req.method === 'POST' && p === '/setup') return einrichten(req, res);
    if (lesen && p === '/auth/callback') return rueckkehr(req, res, url);

    if (!auth) {
      if (lesen && p === '/') {
        // Nur ein Vorschlag fürs Formular, hinter einem Proxy zählt dessen Protokoll
        const proto = req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
        return html(res, seiten.einrichtung({ appUrl: `${proto}://${req.headers.host}` }));
      }
      throw new Fehler(403, 'QuizFlow ist noch nicht eingerichtet.');
    }
    if (lesen && p === '/auth/login') return starteLogin(res, auth, false);
    if (req.method === 'POST' && p === '/auth/logout') {
      pruefeHerkunft(req, auth.appUrl);
      const id = cookies(req)[cookieName('sitzung', auth.appUrl)];
      if (id) delete sitzungen[hash(id)];
      speichereSitzungen();
      return weiter(res, '/', cookie('sitzung', '', auth.appUrl, 0));
    }
    if (p === '/api/daten') return api(req, res);
    if (p === '/einstellungen' && (lesen || req.method === 'POST')) return einstellen(req, res);
    if (p === '/benutzer' && (lesen || req.method === 'POST')) return benutzerverwaltung(req, res);

    if (lesen && (p === '/' || p === '/index.html')) {
      const s = sitzung(req);
      if (!s) return html(res, seiten.anmeldung(auth.appUrl));
      return istAktiv(s) ? datei(res, 'index.html') : html(res, seiten.wartet(s.name));
    }
    if (lesen && Object.hasOwn(GESCHUETZT, p)) {
      if (!istAktiv(sitzung(req))) throw new Fehler(401, 'Nicht angemeldet.');
      return datei(res, GESCHUETZT[p]);
    }
    throw new Fehler(404, 'Diese Seite gibt es nicht.');
  }

  return http.createServer((req, res) => {
    bearbeite(req, res).catch((e) => {
      if (!(e instanceof Fehler)) log(e);
      if (res.headersSent) return res.end();
      const status = e instanceof Fehler ? e.status : 500;
      const text = e instanceof Fehler ? e.message : 'Interner Fehler, Details stehen im Log.';
      if (req.url.startsWith('/api/')) json(res, { fehler: text }, status);
      else html(res, seiten.fehlerseite(text), status);
    });
  });
}
