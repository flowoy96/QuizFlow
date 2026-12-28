// Moderatorfenster: Spielsteuerung, Editor, Speichern.
(async function () {
  if (location.hash === '#tv') return;

  const S = window.Spiel;
  const app = document.getElementById('app');
  const lies = (k, sonst) => Speicher.lies(k, sonst);
  const merke = (k, v) => {
    try { Speicher.merke(k, v); }
    catch { alert('Speichern fehlgeschlagen. Bitte sofort eine Sicherung herunterladen.'); }
  };
  try {
    await Speicher.laden();
  } catch {
    app.textContent = 'Der Server ist nicht erreichbar. Bitte die Seite neu laden.';
    return;
  }

  // Neu ins Startpaket gekommene Fragen einmalig ergänzen; Gelöschtes bleibt gelöscht.
  const gespeichert = lies('fragen', null);
  const bekannt = new Set(lies('geliefert', Array.from({ length: 54 }, (_, i) => 'start-' + (i + 1))));
  // Die früheren Jahresrückblick-Platzhalter gehören jetzt zur Familien-Version.
  const umziehen = (liste) => liste.map((f) =>
    /^start-5[1-4]$/.test(f.id) && f.kategorie === 'weihnachten' ? { ...f, kategorie: 'unserjahr' } : f);
  let fragen = gespeichert
    ? umziehen(gespeichert).concat(window.STARTPAKET.filter((f) => !bekannt.has(f.id) && !gespeichert.some((x) => x.id === f.id)))
    : window.STARTPAKET.slice();
  merke('fragen', fragen);
  merke('geliefert', window.STARTPAKET.map((f) => f.id));
  let benutzt = lies('benutzt', []);
  let spiel = lies('spiel', null);
  let verlauf = lies('verlauf', []);
  let stumm = lies('stumm', false);
  let ansicht = 'spiel';
  let bearbeite = null;
  let tv = null;
  let tvTon = false;
  let tvZuletzt = 0;
  let neueKategorie = 'werwars';
  let editorVersion = 'familie';

  const katName = (id) => S.KATEGORIEN.find((k) => k.id === id).name;
  const STUFE = ['', 'leicht', 'mittel', 'schwer'];

  function speichern() {
    merke('fragen', fragen);
    merke('benutzt', benutzt);
    merke('spiel', spiel);
    merke('verlauf', verlauf);
    merke('stumm', stumm);
  }

  // Jede Spielaktion läuft hier durch, damit „Rückgängig“ sie zurücknehmen kann.
  function tu(aktion, ton) {
    const vorher = JSON.stringify({ spiel, benutzt });
    const phase = spiel.phase;
    if (aktion() === false) return;
    verlauf.push(vorher);
    if (verlauf.length > 60) verlauf.shift();
    if (spiel.phase === 'ende' && phase !== 'ende') spieleTon('fanfare');
    else if (ton) spieleTon(ton);
    speichern();
    zeichne();
  }

  function rueckgaengig() {
    if (!verlauf.length) return;
    ({ spiel, benutzt } = JSON.parse(verlauf.pop()));
    spiel.timer.ende = null;
    speichern();
    zeichne();
  }

  const tvDa = () => tv && !tv.closed && Date.now() - tvZuletzt < 2500;

  function spieleTon(name) {
    if (stumm) return;
    if (tvDa() && tvTon) tv.postMessage({ quiz: 'ton', name }, '*');
    else Ton.spiele(name);
  }

  // Ein vor der Aufteilung gespeichertes Spiel hat noch keine Spaltenliste.
  const spielKategorien = () => spiel.kategorien || ['werwars', 'schaetzen', 'weihnachten', 'aktion'];

  // Was der Fernseher sehen darf.
  function bild() {
    if (!spiel) return { phase: 'setup' };
    const a = spiel.aktuell;
    const b = {
      phase: spiel.phase,
      teams: spiel.teams,
      amZug: ['tafel', 'frage'].includes(spiel.phase) && (!a || a.art === 'tafel')
        ? (a ? (a.stufe === 'nachlegen' ? 1 - a.waehler : a.waehler) : spiel.amZug) : null,
      kategorien: spielKategorien().map(katName),
      tafel: spiel.tafel.map((s) => s.map((z) => ({ wert: z.wert, offen: !z.fertig && !!z.frage }))),
      finalNr: spiel.finalNr,
      finalAnzahl: spiel.finale.length,
      sieger: spiel.sieger,
      timer: spiel.timer,
    };
    if (a) {
      const q = a.frage;
      const titel = a.art === 'stechen' ? 'Stechfrage'
        : `${a.art === 'finale' ? 'Finale' : katName(q.kategorie)} · ${a.wert} Punkte`;
      b.frage = {
        titel,
        doppelt: a.doppelt,
        text: !a.gezeigt ? '' : q.kategorie === 'aktion' ? q.art : q.frage,
        hinweis: a.stufe === 'nachlegen' ? `${spiel.teams[1 - a.waehler].name} darf nachlegen!` : '',
        loesung: a.loesungSichtbar ? (a.zahl || '').trim() || q.loesung : '',
        ergebnis: a.ergebnis,
        fertig: a.stufe === 'fertig',
        schluessel: q.id,
        gewinner: a.stufe === 'fertig' ? a.gewinner || [] : [],
      };
    }
    return b;
  }

  const sende = () => tv && !tv.closed && tv.postMessage({ quiz: 'bild', bild: bild() }, '*');

  window.addEventListener('message', (e) => {
    if (!e.data || e.data.quiz !== 'hallo') return;
    const war = tvDa();
    tv = e.source;
    tvTon = e.data.tonBereit;
    tvZuletzt = Date.now();
    sende();
    if (!war) status();
  });

  function status() {
    const el = document.getElementById('tvstatus');
    if (el) el.textContent = tvDa() ? '● Fernseher verbunden' : '○ Fernseher nicht verbunden';
  }
  setInterval(status, 1500);

  const rest = () => {
    const t = spiel.timer;
    return t.ende ? Math.max(0, (t.ende - Date.now()) / 1000) : t.rest;
  };
  setInterval(() => {
    if (!spiel || !spiel.aktuell) return;
    const el = document.getElementById('uhr');
    if (el) el.textContent = Math.ceil(rest());
    if (spiel.timer.ende && rest() === 0) {
      spiel.timer = { ...spiel.timer, rest: 0, ende: null };
      spieleTon('zeit');
      speichern();
      zeichne();
    }
  }, 200);

  const knopf = (a, text, klasse = '', aus = false) =>
    `<button data-a="${a}" class="${klasse}" ${aus ? 'disabled' : ''}>${text}</button>`;

  function ansichtSetup() {
    return `<section class="box">
      <h2>Neues Spiel</h2>
      <label>Version <select id="version">
        <option value="familie">Familie (Wer war’s?, Familien-Schätzen, Unser Jahr, Aktion)</option>
        <option value="allgemein">Allgemein (Wissen, Schätzen, Weihnachten &amp; 2026, Aktion)</option>
      </select></label>
      <label>Team Rot <input id="name0" value="Team Rot" maxlength="24"></label>
      <label>Team Türkis <input id="name1" value="Team Türkis" maxlength="24"></label>
      <label>Größe <select id="groesse">
        <option value="kurz">Kurz (etwa 30 Minuten)</option>
        <option value="normal" selected>Normal (etwa 40 Minuten)</option>
        <option value="lang">Lang (etwa 50–60 Minuten)</option>
      </select></label>
      <label>Es beginnt <select id="startteam"><option value="0">Team Rot</option><option value="1">Team Türkis</option></select></label>
      ${knopf('los', 'Spiel starten', 'haupt')} ${knopf('ansicht:editor', 'Fragen bearbeiten')}
    </section>`;
  }

  function ansichtTafel() {
    return `<p><b>${esc(spiel.teams[spiel.amZug].name)}</b> wählt ein Feld.</p>
      <div class="mtafel">
        ${spielKategorien().map((id) => `<div class="kopf">${esc(katName(id))}</div>`).join('')}
        ${spiel.tafel[0].map((_, z) => spiel.tafel.map((s, i) =>
          knopf(`feld:${i}:${z}`, s[z].frage ? s[z].wert : '–', '', s[z].fertig || !s[z].frage)).join('')).join('')}
      </div>
      ${knopf('finale', 'Zum Finale')}`;
  }

  function ansichtFrage() {
    const a = spiel.aktuell;
    const q = a.frage;
    const team = spiel.teams[a.waehler];
    const aktion = q.kategorie === 'aktion';
    const wissen = S.istWissen(q.kategorie);
    const schaetz = S.istSchaetz(q.kategorie);
    let knoepfe = '';
    if (!a.gezeigt) {
      knoepfe = knopf('zeigen', 'Auf dem Fernseher zeigen', 'haupt')
        + (a.art === 'tafel' ? knopf('doppelt', a.doppelt ? '✔ Doppelt aktiv' : `Doppelt (${esc(team.name)})`, '', !team.doppelt) : '')
        + knopf('andere', 'Andere Frage ziehen') + knopf(`aendern:${q.id}`, 'Frage bearbeiten', '', !fragen.some((x) => x.id === q.id))
        + knopf('abbrechen', 'Zurück');
    } else if (a.stufe !== 'fertig') {
      knoepfe = knopf('timer', spiel.timer.ende ? 'Timer anhalten' : 'Timer starten', 'haupt') + knopf('neustart', 'Timer zurücksetzen') + '<br>';
      if (schaetz) {
        knoepfe += knopf('sieger:0', `${esc(spiel.teams[0].name)} näher dran`, 'rot')
          + knopf('sieger:1', `${esc(spiel.teams[1].name)} näher dran`, 'tuerkis')
          + knopf('sieger:beide', 'Gleich nah')
          + knopf('loesung', a.loesungSichtbar ? 'Lösung verbergen' : 'Lösung zeigen');
      } else {
        const dran = spiel.teams[a.stufe === 'nachlegen' ? 1 - a.waehler : a.waehler];
        knoepfe += `<p>Antwortet: <b>${esc(dran.name)}</b>${a.stufe === 'nachlegen' ? ' (halbe Punkte)' : ''}</p>`
          + knopf('richtig', aktion ? 'Geschafft' : 'Richtig', 'gut')
          + knopf('falsch', aktion ? 'Nicht geschafft' : 'Falsch', 'schlecht')
          + (wissen && a.art === 'tafel' && a.stufe === 'erste'
            ? knopf('tipp', a.tippGenutzt ? 'Tipp läuft' : 'Tipp-Joker einlösen', '', !team.tipp) : '');
      }
    } else {
      knoepfe = `<p class="ergebnis">${esc(a.ergebnis)}</p>`
        + knopf('loesung', a.loesungSichtbar ? 'Lösung verbergen' : 'Lösung zeigen')
        + knopf('weiter', 'Weiter', 'haupt');
    }
    return `<section class="box">
      <p>${esc(a.art === 'stechen' ? 'Stechfrage' : a.art === 'finale' ? `Finale ${spiel.finalNr + 1}/${spiel.finale.length}` : katName(q.kategorie))}
        ${a.wert ? `· ${a.wert} Punkte` : ''} · ${STUFE[q.schwierigkeit]}</p>
      <h2>${esc(aktion ? `${q.art}: ${q.loesung}` : q.frage)}</h2>
      ${aktion ? '<p>Begriff nur der spielenden Person zeigen oder flüstern.</p>' : `<p class="geheim">Lösung: <b>${esc(q.loesung)}</b></p>`}
      ${wissen ? `<p>Tipp: ${q.tipp ? esc(q.tipp) : '<i>keiner hinterlegt, bitte improvisieren</i>'}</p>` : ''}
      ${a.gezeigt && q.kategorie === 'famschaetz' ? `<label>Ermittelte Lösung (erscheint beim Aufdecken auf dem Fernseher)
        <input id="zahl" value="${esc(a.zahl || '')}" maxlength="40" autocomplete="off" placeholder="z. B. 312 Jahre"></label>` : ''}
      ${a.gezeigt && a.stufe !== 'fertig' ? `<div class="muhr" id="uhr">${Math.ceil(rest())}</div>` : ''}
      <div>${knoepfe}</div>
    </section>`;
  }

  function ansichtSpiel() {
    if (!spiel) return ansichtSetup();
    let haupt;
    if (spiel.phase === 'tafel') haupt = ansichtTafel();
    else if (spiel.phase === 'frage') haupt = ansichtFrage();
    else if (spiel.phase === 'finalstart') haupt = `<section class="box"><h2>Finale: Schätzfrage ${spiel.finalNr + 1} von ${spiel.finale.length}</h2>${knopf('finalfrage', 'Frage ansehen', 'haupt')}</section>`;
    else if (spiel.phase === 'stechstart') haupt = `<section class="box"><h2>Gleichstand: Stechfrage</h2>${knopf('finalfrage', 'Frage ansehen', 'haupt')}</section>`;
    else haupt = `<section class="box"><h2>${spiel.sieger === 'beide' ? 'Zwei Sieger!' : `${esc(spiel.teams[spiel.sieger].name)} gewinnt!`}</h2></section>`;
    const stand = spiel.teams.map((t, i) => `<div class="stand team${i}"><b>${esc(t.name)}</b> <span>${t.punkte}</span>
      ${knopf(`punkte:${i}:-50`, '−50')}${knopf(`punkte:${i}:50`, '+50')}
      <small>Doppelt ${t.doppelt ? '✔' : '✘'} · Tipp ${t.tipp ? '✔' : '✘'}</small></div>`).join('');
    return `<div class="staende">${stand}</div>${haupt}
      <p>${knopf('rueck', '↶ Rückgängig', '', !verlauf.length)}${knopf('neu', 'Spiel beenden / neu')}</p>`;
  }

  function ansichtEditor() {
    const f = bearbeite ? fragen.find((x) => x.id === bearbeite) : null;
    const kat = f ? f.kategorie : neueKategorie;
    const option = (wert, text, wahl) => `<option value="${wert}" ${wert === wahl ? 'selected' : ''}>${text}</option>`;
    const spalten = S.VERSIONEN[editorVersion].kategorien;
    const liste = spalten.map((id) => S.KATEGORIEN.find((k) => k.id === id)).map((k) => {
      const alle = fragen.filter((x) => x.kategorie === k.id);
      const frei = alle.filter((x) => !x.platzhalter && !benutzt.includes(x.id)).length;
      return `<h3>${esc(k.name)} <small>${frei} spielbereit von ${alle.length}</small></h3>
        ${alle.map((x) => `<div class="zeile">
          <span><small>${STUFE[x.schwierigkeit]}${x.platzhalter ? ' · PLATZHALTER' : ''}${benutzt.includes(x.id) ? ' · gespielt' : ''}</small><br>
          ${esc(k.id === 'aktion' ? `${x.art}: ${x.loesung}` : x.frage)} ${k.id !== 'aktion' && x.loesung ? `<i>→ ${esc(x.loesung)}</i>` : ''}</span>
          <span>${knopf(`aendern:${x.id}`, 'Ändern')}${knopf(`loeschen:${x.id}`, 'Löschen')}</span></div>`).join('') || '<p><i>Noch keine Fragen.</i></p>'}`;
    }).join('');
    return `<p>Fragen für: ${Object.entries(S.VERSIONEN).map(([id, v]) =>
      knopf(`eversion:${id}`, v.name, id === editorVersion ? 'aktiv' : '')).join('')}</p>
    <section class="box">
      <h2>${f ? 'Frage ändern' : 'Neue Frage'}</h2>
      <label>Kategorie <select id="ekat">${Object.values(S.VERSIONEN).map((v, i) => `<optgroup label="${v.name}">${v.kategorien
        .filter((id) => i === 0 || id !== 'aktion').map((id) => option(id, esc(katName(id)), kat)).join('')}</optgroup>`).join('')}</select></label>
      <label>Schwierigkeit <select id="estufe">${[1, 2, 3].map((n) => option(n, STUFE[n], f ? f.schwierigkeit : 2)).join('')}</select></label>
      ${kat === 'aktion' ? `
        <label>Art <select id="eart">${['Pantomime', 'Summen', 'Zeichnen'].map((x) => option(x, x, f?.art)).join('')}</select></label>
        <label>Begriff <input id="eloesung" value="${esc(f?.loesung ?? '')}"></label>` : `
        <label>Frage <textarea id="efrage" rows="3">${esc(f?.frage ?? '')}</textarea></label>
        <label>Lösung <input id="eloesung" value="${esc(f?.loesung ?? '')}"></label>
        <label>Tipp (freiwillig) <input id="etipp" value="${esc(f?.tipp ?? '')}"></label>`}
      ${knopf('fsave', 'Speichern', 'haupt')}${f ? knopf('fneu', 'Abbrechen') : ''}
    </section>
    <p>${knopf('export', 'Sicherung herunterladen')}
      <label class="datei">Sicherung einlesen <input type="file" id="import" accept=".json"></label>
      ${knopf('zuruecksetzen', 'Gespielte zurücksetzen')}</p>
    ${liste}`;
  }

  function zeichne() {
    // Läuft beim Tippen der Timer ab, soll der Cursor im Feld bleiben
    const tippt = document.activeElement?.id === 'zahl';
    app.innerHTML = `<header>
      ${knopf('ansicht:spiel', 'Spiel', ansicht === 'spiel' ? 'aktiv' : '')}
      ${knopf('ansicht:editor', 'Fragen', ansicht === 'editor' ? 'aktiv' : '')}
      ${knopf('tv', 'Fernsehfenster öffnen')}
      ${knopf('stumm', stumm ? '🔇 Ton aus' : '🔊 Ton an')}
      <span id="tvstatus"></span>
      ${Speicher.server ? `<span class="konto">${esc(Speicher.ich.name)}
        ${Speicher.ich.admin ? '<a href="/benutzer">Benutzer</a> <a href="/einstellungen">Einstellungen</a>' : ''}
        <form method="post" action="/auth/logout"><button>Abmelden</button></form></span>` : ''}</header>
      <main>${ansicht === 'spiel' ? ansichtSpiel() : ansichtEditor()}</main>`;
    status();
    sende();
    const feld = tippt && document.getElementById('zahl');
    if (feld) {
      feld.focus();
      feld.setSelectionRange(feld.value.length, feld.value.length);
    }
  }

  const wert = (id) => (document.getElementById(id)?.value ?? '').trim();

  function frageSpeichern() {
    const kategorie = wert('ekat');
    const f = { kategorie, schwierigkeit: Number(wert('estufe')), loesung: wert('eloesung'), tipp: wert('etipp') };
    if (kategorie === 'aktion') { f.art = wert('eart'); f.frage = f.art; }
    else f.frage = wert('efrage');
    if (!f.frage || !f.loesung) return alert('Bitte Frage und Lösung ausfüllen.');
    f.id = bearbeite || 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const i = fragen.findIndex((x) => x.id === f.id);
    if (i >= 0) fragen[i] = f;
    else fragen.push(f);
    neueKategorie = kategorie;
    zeigeVersionVon(kategorie);
    // Kopien im laufenden Spiel mitziehen
    if (spiel) {
      const ersetze = (q) => (q && q.id === f.id && q.kategorie === f.kategorie ? f : q);
      spiel.tafel.flat().forEach((z) => { z.frage = ersetze(z.frage); });
      spiel.finale = spiel.finale.map(ersetze);
      spiel.stechen = ersetze(spiel.stechen);
      if (spiel.aktuell) spiel.aktuell.frage = ersetze(spiel.aktuell.frage);
      if (bearbeite && spiel.aktuell) ansicht = 'spiel';
    }
    bearbeite = null;
    speichern();
    zeichne();
  }

  function zeigeVersionVon(kategorie) {
    if (!S.VERSIONEN[editorVersion].kategorien.includes(kategorie)) {
      editorVersion = Object.keys(S.VERSIONEN).find((v) => S.VERSIONEN[v].kategorien.includes(kategorie));
    }
  }

  function exportieren() {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify({ quizshow: 1, fragen, benutzt }, null, 2)], { type: 'application/json' }));
    link.download = `quizfragen-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  async function importieren(datei) {
    try {
      const d = JSON.parse(await datei.text());
      const gueltig = d.quizshow === 1 && Array.isArray(d.fragen) && Array.isArray(d.benutzt)
        && d.fragen.every((f) => f.id && S.KATEGORIEN.some((k) => k.id === f.kategorie)
          && [1, 2, 3].includes(f.schwierigkeit) && typeof f.frage === 'string' && typeof f.loesung === 'string'
          && /^[\w-]+$/.test(f.id));
      if (!gueltig) throw new Error();
      if (!confirm(`Alle ${fragen.length} Fragen durch die ${d.fragen.length} aus der Sicherung ersetzen?`)) return;
      ({ fragen, benutzt } = d);
      fragen = umziehen(fragen);
      bearbeite = null;
      speichern();
      zeichne();
    } catch {
      alert('Das ist keine gültige Sicherungsdatei.');
    }
  }

  // Ohne Neuzeichnen, damit das Feld beim Tippen den Fokus behält
  app.addEventListener('input', (e) => {
    if (e.target.id !== 'zahl' || !spiel?.aktuell) return;
    spiel.aktuell.zahl = e.target.value;
    speichern();
    sende();
  });

  app.addEventListener('change', (e) => {
    if (e.target.id === 'import' && e.target.files[0]) importieren(e.target.files[0]);
    if (e.target.id === 'ekat') {
      // Formular passend zur Kategorie neu aufbauen
      neueKategorie = e.target.value;
      if (bearbeite) {
        const aktionNeu = neueKategorie === 'aktion';
        const aktionAlt = fragen.find((x) => x.id === bearbeite).kategorie === 'aktion';
        if (aktionNeu !== aktionAlt) bearbeite = null;
        else return;
      }
      zeichne();
    }
  });

  app.addEventListener('click', (e) => {
    const k = e.target.closest('button[data-a]');
    if (!k) return;
    Ton.bereit();
    const [a, x, y] = k.dataset.a.split(':');
    if (a === 'ansicht') { ansicht = x; zeichne(); }
    else if (a === 'tv') {
      tv = window.open(location.href.split('#')[0] + '#tv', 'quiztv', 'width=1280,height=720');
      if (!tv) alert('Der Browser hat das Fenster blockiert. Bitte Pop-ups für diese Seite erlauben.');
    } else if (a === 'stumm') { stumm = !stumm; speichern(); zeichne(); }
    else if (a === 'los') {
      const groesse = wert('groesse');
      const version = wert('version');
      const fehlt = S.fehlende(fragen, benutzt, groesse, version);
      if (fehlt.length && !confirm(`Es fehlen Fragen:\n${fehlt.join('\n')}\n\nLeere Felder bleiben gesperrt. Trotzdem starten?`)) return;
      spiel = S.neuesSpiel({ version, namen: [wert('name0') || 'Team Rot', wert('name1') || 'Team Türkis'], groesse, start: Number(wert('startteam')), fragen, benutzt });
      verlauf = [];
      speichern();
      zeichne();
    } else if (a === 'neu') {
      if (!confirm('Laufendes Spiel wirklich verwerfen? Punkte gehen verloren.')) return;
      spiel = null;
      verlauf = [];
      speichern();
      zeichne();
    } else if (a === 'rueck') rueckgaengig();
    else if (a === 'feld') tu(() => S.waehleFeld(spiel, +x, +y));
    else if (a === 'finale') { if (confirm('Offene Felder überspringen und zum Finale?')) tu(() => S.zumFinale(spiel)); }
    else if (a === 'finalfrage') tu(() => S.finalfrage(spiel));
    else if (a === 'zeigen') tu(() => {
      if (!S.zeigeFrage(spiel, benutzt)) return false;
      spiel.timer.ende = Date.now() + spiel.timer.rest * 1000;
    });
    else if (a === 'doppelt') tu(() => S.umschaltenDoppelt(spiel));
    else if (a === 'andere') {
      if (S.andereFrage(spiel, fragen, benutzt)) { speichern(); zeichne(); }
      else alert('Keine weitere Frage in dieser Kategorie.');
    } else if (a === 'abbrechen') tu(() => S.abbrechen(spiel));
    else if (a === 'timer') {
      const t = spiel.timer;
      spiel.timer = t.ende ? { ...t, rest: rest(), ende: null }
        : { ...t, rest: rest() || t.dauer, ende: Date.now() + (rest() || t.dauer) * 1000 };
      speichern();
      zeichne();
    } else if (a === 'neustart') {
      spiel.timer = { dauer: spiel.timer.dauer, rest: spiel.timer.dauer, ende: null };
      speichern();
      zeichne();
    } else if (a === 'richtig') tu(() => S.werte(spiel, true), 'richtig');
    else if (a === 'falsch') tu(() => {
      if (!S.werte(spiel, false)) return false;
      // Beim Nachlegen läuft die Zeit sofort
      if (spiel.aktuell.stufe === 'nachlegen') spiel.timer.ende = Date.now() + spiel.timer.rest * 1000;
    }, 'falsch');
    else if (a === 'sieger') tu(() => S.werteSchaetzung(spiel, x === 'beide' ? x : +x), 'richtig');
    else if (a === 'tipp') tu(() => S.nutzeTipp(spiel));
    else if (a === 'loesung') tu(() => { spiel.aktuell.loesungSichtbar = !spiel.aktuell.loesungSichtbar; });
    else if (a === 'weiter') tu(() => S.weiter(spiel));
    else if (a === 'punkte') tu(() => {
      spiel.teams[+x].punkte += +y;
      // Nach dem Ende kann eine Korrektur den Sieger ändern
      if (spiel.phase === 'ende') {
        const [p, q] = spiel.teams.map((t) => t.punkte);
        spiel.sieger = p === q ? 'beide' : p > q ? 0 : 1;
      }
    });
    else if (a === 'fsave') frageSpeichern();
    else if (a === 'fneu') { bearbeite = null; zeichne(); }
    else if (a === 'eversion') {
      editorVersion = x;
      neueKategorie = S.VERSIONEN[x].kategorien[0];
      bearbeite = null;
      zeichne();
    } else if (a === 'aendern') {
      bearbeite = x;
      zeigeVersionVon(fragen.find((f) => f.id === x).kategorie);
      ansicht = 'editor';
      zeichne();
      window.scrollTo(0, 0);
    }
    else if (a === 'loeschen') {
      if (!confirm('Diese Frage endgültig löschen?')) return;
      fragen = fragen.filter((f) => f.id !== x);
      if (bearbeite === x) bearbeite = null;
      speichern();
      zeichne();
    } else if (a === 'export') exportieren();
    else if (a === 'zuruecksetzen') {
      if (!confirm('Alle Fragen wieder als ungespielt markieren?')) return;
      benutzt = [];
      speichern();
      zeichne();
    }
  });

  zeichne();
})();
