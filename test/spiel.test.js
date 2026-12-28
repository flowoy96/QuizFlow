// Start: node --test
const test = require('node:test');
const assert = require('node:assert');
const S = require('../js/spiel.js');
const paket = require('../js/fragen.js');

const werwars = [1, 1, 2, 2, 3].map((s, i) => ({ id: 'w' + i, kategorie: 'werwars', schwierigkeit: s, frage: 'F', loesung: 'L' }));
const alle = paket.concat(werwars);
const neu = (extra = {}) => S.neuesSpiel({ version: 'allgemein', namen: ['A', 'B'], groesse: 'lang', start: 0, fragen: alle, benutzt: [], ...extra });
const oeffne = (spiel, spalte, zeile = 0, doppelt = false) => {
  S.waehleFeld(spiel, spalte, zeile);
  if (doppelt) S.umschaltenDoppelt(spiel);
  S.zeigeFrage(spiel, []);
};
const punkte = (s) => s.teams.map((t) => t.punkte);

test('Tafel ist voll, nach Schwierigkeit sortiert und ohne Dopplungen', () => {
  const s = neu();
  for (const spalte of s.tafel) {
    const stufen = spalte.map((z) => z.frage.schwierigkeit);
    assert.deepStrictEqual(stufen, [...stufen].sort());
  }
  const ids = s.tafel.flat().map((z) => z.frage).concat(s.finale, s.stechen).map((f) => f.id);
  assert.strictEqual(new Set(ids).size, 24);
});

test('Platzhalter und gespielte Fragen werden nicht gezogen', () => {
  const benutzt = paket.filter((f) => f.kategorie === 'weihnachten' && !f.platzhalter).map((f) => f.id);
  const s = neu({ benutzt });
  assert.ok(s.tafel[2].every((z) => z.frage === null));
  assert.deepStrictEqual(S.fehlende(alle, benutzt, 'lang', 'allgemein'), ['Weihnachten & 2026: 0 von 5 Fragen']);
});

test('Falsch, dann Nachlegen für halbe Punkte, Wahlrecht wechselt', () => {
  const s = neu();
  oeffne(s, 2, 2);
  S.werte(s, false);
  assert.strictEqual(s.timer.dauer, 15);
  S.werte(s, true);
  assert.deepStrictEqual(punkte(s), [0, 150]);
  assert.strictEqual(S.werte(s, true), false);
  S.weiter(s);
  assert.strictEqual(s.amZug, 1);
});

test('Doppelt verdoppelt nur das wählende Team und gilt einmal', () => {
  const s = neu();
  oeffne(s, 2, 1, true);
  S.werte(s, true);
  assert.deepStrictEqual(punkte(s), [400, 0]);
  S.weiter(s);
  oeffne(s, 2, 0);
  S.werte(s, true);
  S.weiter(s);
  S.waehleFeld(s, 0, 0);
  assert.strictEqual(S.umschaltenDoppelt(s), false);
});

test('Schätzfrage: beide gleich nah, Doppelt nur beim Wähler', () => {
  const s = neu();
  oeffne(s, 1, 0, true);
  S.werteSchaetzung(s, 'beide');
  assert.deepStrictEqual(punkte(s), [200, 100]);
});

test('Tipp nur bei Wissensfragen und einmal', () => {
  const s = neu();
  oeffne(s, 1, 0);
  assert.strictEqual(S.nutzeTipp(s), false);
  s.phase = 'tafel';
  oeffne(s, 0, 0);
  assert.strictEqual(S.nutzeTipp(s), true);
  assert.strictEqual(S.nutzeTipp(s), false);
});

function finale(s, sieger) {
  S.finalfrage(s);
  S.zeigeFrage(s, []);
  S.werteSchaetzung(s, sieger);
  S.weiter(s);
}

test('Finale mit drei Fragen, dann Sieger', () => {
  const s = neu();
  S.zumFinale(s);
  for (const x of [1, 1, 0]) finale(s, x);
  assert.strictEqual(s.phase, 'ende');
  assert.strictEqual(s.sieger, 1);
  assert.deepStrictEqual(punkte(s), [300, 600]);
});

test('Gleichstand führt zum Stechen, erneuter Gleichstand zu zwei Siegern', () => {
  const s = neu();
  S.zumFinale(s);
  for (let i = 0; i < 3; i++) finale(s, 'beide');
  assert.strictEqual(s.phase, 'stechstart');
  finale(s, 'beide');
  assert.strictEqual(s.phase, 'ende');
  assert.strictEqual(s.sieger, 'beide');
});

test('Leere Tafel führt automatisch ins Finale', () => {
  const s = neu({ groesse: 'kurz' });
  for (let sp = 0; sp < 4; sp++) {
    for (let z = 0; z < 3; z++) {
      oeffne(s, sp, z);
      if (sp === 1) S.werteSchaetzung(s, 0);
      else S.werte(s, true);
      S.weiter(s);
    }
  }
  assert.strictEqual(s.phase, 'finalstart');
});

test('Beide Versionen sind mit dem Startpaket in jeder Größe spielbar', () => {
  for (const version of ['familie', 'allgemein']) {
    assert.deepStrictEqual(S.fehlende(alle, [], 'lang', version), []);
    const s = neu({ version });
    assert.ok(s.tafel.flat().every((z) => z.frage));
    assert.ok(s.finale.every((f) => S.istSchaetz(f.kategorie)));
  }
});

test('Rundengewinner wird festgehalten', () => {
  const s = neu();
  oeffne(s, 0, 0);
  S.werte(s, false);
  S.werte(s, true);
  assert.deepStrictEqual(s.aktuell.gewinner, [{ team: 1, punkte: 50 }]);
});

test('Lösung erscheint erst, wenn die Wertung abgeschlossen ist', () => {
  const s = neu();
  oeffne(s, 0, 0);
  S.werte(s, false);
  assert.strictEqual(s.aktuell.loesungSichtbar, false);
  S.werte(s, false);
  assert.strictEqual(s.aktuell.loesungSichtbar, true);
  S.weiter(s);
  oeffne(s, 1, 0);
  S.werteSchaetzung(s, 0);
  assert.strictEqual(s.aktuell.loesungSichtbar, true);
});
