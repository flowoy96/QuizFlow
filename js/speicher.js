// Speicherort der Daten: auf dem Server (Volume) oder, beim Start als Datei, im Browser.
(function () {
  const server = location.protocol !== 'file:';
  const stand = {};
  const offen = new Set();
  let rev = {};
  let plan = null;
  let laeuft = false;
  let gesperrt = false;

  function neuLaden(text) {
    gesperrt = true;
    offen.clear();
    alert(text);
    location.reload();
  }

  async function sende() {
    plan = null;
    if (laeuft || gesperrt || !offen.size) return;
    laeuft = true;
    const schluessel = [...offen];
    offen.clear();
    const changes = Object.fromEntries(schluessel.map((k) => [k, JSON.parse(stand[k])]));
    let warte = 0;
    try {
      const r = await fetch('/api/daten', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rev, changes }) });
      if (r.status === 401) return neuLaden('Die Anmeldung ist abgelaufen. Bitte neu anmelden.');
      if (r.status === 403) return neuLaden('Für dein Konto ist der Zugriff gesperrt.');
      if (r.status === 409) return neuLaden('Die Daten wurden in einem anderen Fenster geändert. Die Seite wird neu geladen.');
      if (!r.ok) throw new Error(r.status);
      rev = (await r.json()).rev;
    } catch {
      schluessel.forEach((k) => offen.add(k));
      warte = 3000;
      document.title = '⚠ Nicht gespeichert – QuizFlow';
    }
    laeuft = false;
    if (!warte) document.title = 'Familien-Quizshow';
    if (offen.size) plan = setTimeout(sende, warte || 200);
  }

  window.Speicher = {
    server,
    ich: null,
    async laden() {
      if (!server) return;
      const r = await fetch('/api/daten');
      if (r.status === 401) {
        location.reload();
        return new Promise(() => {});
      }
      if (!r.ok) throw new Error(r.status);
      const antwort = await r.json();
      rev = antwort.rev;
      this.ich = antwort.ich;
      for (const [k, v] of Object.entries(antwort.data)) stand[k] = JSON.stringify(v);
      // Daten aus der früheren Version ohne Server einmalig übernehmen (nur beim Admin)
      if (!Object.keys(antwort.data).length && this.ich.admin) {
        for (const k of ['fragen', 'benutzt', 'geliefert', 'spiel', 'verlauf', 'stumm']) {
          const alt = localStorage.getItem('quiz.' + k);
          if (alt !== null) this.merke(k, JSON.parse(alt));
        }
      }
    },
    lies(k, sonst) {
      try {
        return JSON.parse(server ? stand[k] : localStorage.getItem('quiz.' + k)) ?? sonst;
      } catch {
        return sonst;
      }
    },
    merke(k, v) {
      const text = JSON.stringify(v);
      if (!server) return localStorage.setItem('quiz.' + k, text);
      if (stand[k] === text) return;
      stand[k] = text;
      offen.add(k);
      plan = plan || setTimeout(sende, 200);
    },
  };

  window.addEventListener('beforeunload', (e) => {
    if (!gesperrt && (offen.size || laeuft)) e.preventDefault();
  });
})();
