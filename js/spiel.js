// Spielregeln ohne Oberfläche. Alle Funktionen verändern das übergebene Spiel-Objekt.
(function (root) {
  const KATEGORIEN = [
    { id: 'werwars', name: 'Wer war’s?' },
    { id: 'famschaetz', name: 'Familien-Schätzen' },
    { id: 'unserjahr', name: 'Unser Jahr' },
    { id: 'wissen', name: 'Allgemeinwissen' },
    { id: 'schaetzen', name: 'Schätzfragen' },
    { id: 'weihnachten', name: 'Weihnachten & 2026' },
    { id: 'aktion', name: 'Aktion' },
  ];
  // Die Spalten der Tafel je Version. Aktion gibt es in beiden.
  const VERSIONEN = {
    familie: { name: 'Familie', kategorien: ['werwars', 'famschaetz', 'unserjahr', 'aktion'] },
    allgemein: { name: 'Allgemein', kategorien: ['wissen', 'schaetzen', 'weihnachten', 'aktion'] },
  };
  const istSchaetz = (kategorie) => kategorie === 'schaetzen' || kategorie === 'famschaetz';
  const istWissen = (kategorie) => !istSchaetz(kategorie) && kategorie !== 'aktion';
  const GROESSEN = { kurz: 3, normal: 4, lang: 5 };
  const STUFEN = { 3: [1, 2, 3], 4: [1, 2, 2, 3], 5: [1, 1, 2, 3, 3] };
  const FINALWERT = 300;
  const FINALFRAGEN = 3;

  function mischen(liste, zufall) {
    const a = liste.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(zufall() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const verfuegbar = (fragen, benutzt, kategorie) =>
    fragen.filter((f) => f.kategorie === kategorie && !f.platzhalter && !benutzt.includes(f.id));

  // Zieht je Zeile die Frage mit der nächstliegenden Schwierigkeit, leichte landen oben.
  function ziehen(pool, zeilen, zufall) {
    const rest = mischen(pool, zufall);
    const gezogen = [];
    for (const ziel of STUFEN[zeilen]) {
      if (!rest.length) break;
      let beste = 0;
      rest.forEach((f, i) => {
        if (Math.abs(f.schwierigkeit - ziel) < Math.abs(rest[beste].schwierigkeit - ziel)) beste = i;
      });
      gezogen.push(rest.splice(beste, 1)[0]);
    }
    return gezogen.sort((a, b) => a.schwierigkeit - b.schwierigkeit);
  }

  function neuesSpiel({ version = 'familie', namen, groesse, start, fragen, benutzt, zufall = Math.random }) {
    const zeilen = GROESSEN[groesse];
    const kategorien = VERSIONEN[version].kategorien;
    const tafel = kategorien.map((id) => {
      const gezogen = ziehen(verfuegbar(fragen, benutzt, id), zeilen, zufall);
      return Array.from({ length: zeilen }, (_, i) => ({
        wert: (i + 1) * 100,
        frage: gezogen[i] || null,
        fertig: false,
      }));
    });
    const belegt = tafel.flat().map((z) => z.frage && z.frage.id);
    const schaetz = mischen(
      verfuegbar(fragen, benutzt, kategorien.find(istSchaetz)).filter((f) => !belegt.includes(f.id)),
      zufall
    );
    return {
      phase: 'tafel',
      version,
      kategorien,
      teams: namen.map((name) => ({ name, punkte: 0, doppelt: true, tipp: true })),
      amZug: start,
      tafel,
      finale: schaetz.slice(0, FINALFRAGEN),
      stechen: schaetz[FINALFRAGEN] || null,
      finalNr: 0,
      aktuell: null,
      sieger: null,
      timer: { dauer: 45, rest: 45, ende: null },
    };
  }

  // Meldet, was für die gewählte Größe fehlt.
  function fehlende(fragen, benutzt, groesse, version = 'familie') {
    const zeilen = GROESSEN[groesse];
    const meldungen = [];
    for (const k of VERSIONEN[version].kategorien.map((id) => KATEGORIEN.find((x) => x.id === id))) {
      const da = verfuegbar(fragen, benutzt, k.id).length;
      const soll = istSchaetz(k.id) ? zeilen + FINALFRAGEN + 1 : zeilen;
      if (da < soll) meldungen.push(`${k.name}: ${da} von ${soll} Fragen`);
    }
    return meldungen;
  }

  function setzeTimer(spiel, sekunden) {
    spiel.timer = { dauer: sekunden, rest: sekunden, ende: null };
  }

  function starteAktuell(spiel, werte) {
    spiel.aktuell = Object.assign(
      { art: 'tafel', stufe: 'erste', gezeigt: false, loesungSichtbar: false, doppelt: false,
        tippGenutzt: false, waehler: spiel.amZug, ergebnis: '' },
      werte
    );
    spiel.phase = 'frage';
    setzeTimer(spiel, spiel.aktuell.frage.kategorie === 'aktion' ? 60 : 45);
  }

  function waehleFeld(spiel, spalte, zeile) {
    const feld = spiel.tafel[spalte][zeile];
    if (spiel.phase !== 'tafel' || feld.fertig || !feld.frage) return false;
    starteAktuell(spiel, { spalte, zeile, wert: feld.wert, frage: feld.frage });
    return true;
  }

  // Ersatzfrage, solange noch nichts auf dem Fernseher steht. Die alte bleibt unbenutzt.
  function andereFrage(spiel, fragen, benutzt, zufall = Math.random) {
    const a = spiel.aktuell;
    if (!a || a.gezeigt) return false;
    const belegt = spiel.tafel.flat().map((z) => z.frage && z.frage.id)
      .concat(spiel.finale.map((f) => f.id), spiel.stechen ? [spiel.stechen.id] : [], [a.frage.id]);
    const pool = verfuegbar(fragen, benutzt, a.frage.kategorie).filter((f) => !belegt.includes(f.id));
    if (!pool.length) return false;
    const gleich = pool.filter((f) => f.schwierigkeit === a.frage.schwierigkeit);
    const neu = mischen(gleich.length ? gleich : pool, zufall)[0];
    a.frage = neu;
    if (a.art === 'tafel') spiel.tafel[a.spalte][a.zeile].frage = neu;
    else if (a.art === 'finale') spiel.finale[spiel.finalNr] = neu;
    else spiel.stechen = neu;
    return true;
  }

  function umschaltenDoppelt(spiel) {
    const a = spiel.aktuell;
    if (!a || a.gezeigt || a.art !== 'tafel' || !spiel.teams[a.waehler].doppelt) return false;
    a.doppelt = !a.doppelt;
    return true;
  }

  function zeigeFrage(spiel, benutzt) {
    const a = spiel.aktuell;
    if (!a || a.gezeigt) return false;
    a.gezeigt = true;
    if (a.doppelt) spiel.teams[a.waehler].doppelt = false;
    if (!benutzt.includes(a.frage.id)) benutzt.push(a.frage.id);
    return true;
  }

  function nutzeTipp(spiel) {
    const a = spiel.aktuell;
    const wissen = a && istWissen(a.frage.kategorie);
    if (!wissen || !a.gezeigt || a.art !== 'tafel' || a.stufe !== 'erste' || !spiel.teams[a.waehler].tipp) return false;
    spiel.teams[a.waehler].tipp = false;
    a.tippGenutzt = true;
    return true;
  }

  const volleP = (a, team) => a.wert * (a.doppelt && team === a.waehler ? 2 : 1);

  // Wissen und Aktion: richtig oder falsch, danach einmal Nachlegen für halbe Punkte.
  function werte(spiel, richtig) {
    const a = spiel.aktuell;
    if (!a || !a.gezeigt || a.stufe === 'fertig' || istSchaetz(a.frage.kategorie)) return false;
    if (a.stufe === 'erste') {
      if (richtig) {
        const p = volleP(a, a.waehler);
        spiel.teams[a.waehler].punkte += p;
        a.gewinner = [{ team: a.waehler, punkte: p }];
        a.ergebnis = `${spiel.teams[a.waehler].name}: +${p}`;
        a.stufe = 'fertig';
        a.loesungSichtbar = true;
      } else {
        a.stufe = 'nachlegen';
        setzeTimer(spiel, 15);
        return true;
      }
    } else {
      const andere = 1 - a.waehler;
      if (richtig) {
        spiel.teams[andere].punkte += a.wert / 2;
        a.gewinner = [{ team: andere, punkte: a.wert / 2 }];
        a.ergebnis = `${spiel.teams[andere].name}: +${a.wert / 2}`;
      } else {
        a.ergebnis = 'Keine Punkte';
      }
      a.stufe = 'fertig';
      a.loesungSichtbar = true;
    }
    spiel.timer.ende = null;
    return true;
  }

  // Schätzfragen: sieger ist 0, 1 oder 'beide'.
  function werteSchaetzung(spiel, sieger) {
    const a = spiel.aktuell;
    if (!a || !a.gezeigt || a.stufe === 'fertig' || !istSchaetz(a.frage.kategorie)) return false;
    const gewinner = sieger === 'beide' ? [0, 1] : [sieger];
    if (a.art === 'stechen') {
      spiel.sieger = sieger;
      a.gewinner = gewinner.map((team) => ({ team, punkte: 0 }));
      a.ergebnis = sieger === 'beide' ? 'Zwei Sieger!' : `${spiel.teams[sieger].name} gewinnt das Stechen`;
    } else {
      a.gewinner = gewinner.map((team) => ({ team, punkte: volleP(a, team) }));
      a.gewinner.forEach((g) => { spiel.teams[g.team].punkte += g.punkte; });
      a.ergebnis = a.gewinner.map((g) => `${spiel.teams[g.team].name}: +${g.punkte}`).join(' · ');
    }
    a.stufe = 'fertig';
    a.loesungSichtbar = true;
    spiel.timer.ende = null;
    return true;
  }

  function zumFinale(spiel) {
    if (spiel.phase !== 'tafel') return false;
    if (spiel.finale.length) spiel.phase = 'finalstart';
    else entscheide(spiel);
    return true;
  }

  function entscheide(spiel) {
    const [a, b] = spiel.teams.map((t) => t.punkte);
    spiel.aktuell = null;
    if (a !== b) {
      spiel.sieger = a > b ? 0 : 1;
      spiel.phase = 'ende';
    } else if (spiel.stechen) {
      spiel.phase = 'stechstart';
    } else {
      spiel.sieger = 'beide';
      spiel.phase = 'ende';
    }
  }

  function finalfrage(spiel) {
    if (spiel.phase === 'finalstart') {
      starteAktuell(spiel, { art: 'finale', wert: FINALWERT, frage: spiel.finale[spiel.finalNr] });
    } else if (spiel.phase === 'stechstart') {
      starteAktuell(spiel, { art: 'stechen', wert: 0, frage: spiel.stechen });
    } else return false;
    return true;
  }

  // Zurück ohne Wertung, nur bevor die Frage gezeigt wurde.
  function abbrechen(spiel) {
    const a = spiel.aktuell;
    if (!a || a.gezeigt) return false;
    spiel.phase = a.art === 'tafel' ? 'tafel' : a.art === 'finale' ? 'finalstart' : 'stechstart';
    spiel.aktuell = null;
    return true;
  }

  function weiter(spiel) {
    const a = spiel.aktuell;
    if (!a || a.stufe !== 'fertig') return false;
    if (a.art === 'tafel') {
      spiel.tafel[a.spalte][a.zeile].fertig = true;
      spiel.amZug = 1 - a.waehler;
      spiel.aktuell = null;
      spiel.phase = 'tafel';
      if (spiel.tafel.flat().every((z) => z.fertig || !z.frage)) zumFinale(spiel);
    } else if (a.art === 'finale') {
      spiel.finalNr++;
      spiel.aktuell = null;
      if (spiel.finalNr < spiel.finale.length) spiel.phase = 'finalstart';
      else entscheide(spiel);
    } else {
      spiel.aktuell = null;
      spiel.phase = 'ende';
    }
    return true;
  }

  const api = { KATEGORIEN, VERSIONEN, istSchaetz, istWissen, GROESSEN, neuesSpiel, fehlende, waehleFeld, andereFrage, umschaltenDoppelt,
    zeigeFrage, nutzeTipp, werte, werteSchaetzung, zumFinale, finalfrage, abbrechen, weiter };
  root.Spiel = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
