// Fernsehbild: zeichnet nur, was das Moderatorfenster schickt. Lösungen kommen erst beim Aufdecken an.
(function () {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  window.esc = esc;
  if (location.hash !== '#tv') return;

  document.title = 'Quizshow – Fernseher';
  document.body.className = 'tv';
  const app = document.getElementById('app');
  app.innerHTML = '<div id="buehne"><h1>Familien-Quizshow</h1></div><button id="start">Hier klicken: Vollbild &amp; Ton</button>';
  const buehne = document.getElementById('buehne');
  let bild = null;
  let tonBereit = false;
  let gezeichnet = '';
  let gefeiert = '';

  document.getElementById('start').onclick = (e) => {
    Ton.bereit();
    tonBereit = true;
    e.target.remove();
    document.documentElement.requestFullscreen().catch(() => {});
  };

  const hallo = () => window.opener && window.opener.postMessage({ quiz: 'hallo', tonBereit }, '*');
  setInterval(hallo, 1000);
  hallo();

  window.addEventListener('message', (e) => {
    if (e.source !== window.opener || !e.data) return;
    if (e.data.quiz === 'ton') Ton.spiele(e.data.name);
    if (e.data.quiz === 'bild') {
      bild = e.data.bild;
      const neu = JSON.stringify(bild);
      if (neu !== gezeichnet) {
        gezeichnet = neu;
        zeichne();
      }
    }
  });

  function teams() {
    const gewinne = (bild.phase === 'frage' && bild.frage.gewinner) || [];
    return `<div class="teams">${bild.teams.map((t, i) => {
      const g = gewinne.find((x) => x.team === i);
      return `
      <div class="team team${i} ${g ? 'gewinnt' : gewinne.length ? 'verliert' : bild.amZug === i ? 'amzug' : ''}">
        ${g ? `<div class="plus">✓ ${g.punkte ? '+' + g.punkte : 'Gewonnen'}</div>` : ''}
        <div class="name">${esc(t.name)}</div>
        <div class="punkte">${t.punkte}</div>
        <div class="joker"><span class="${t.doppelt ? '' : 'weg'}">Doppelt</span><span class="${t.tipp ? '' : 'weg'}">Tipp</span></div>
      </div>`;
    }).join('')}</div>`;
  }

  // Einmaliger Effekt, sobald eine Runde gewonnen ist. Erneutes Zeichnen löst ihn nicht wieder aus.
  function feiere() {
    const gewinne = (bild.phase === 'frage' && bild.frage.gewinner) || [];
    const schluessel = gewinne.length ? bild.frage.schluessel + JSON.stringify(gewinne) : '';
    if (schluessel === gefeiert) return;
    gefeiert = schluessel;
    document.getElementById('effekt')?.remove();
    if (!gewinne.length) return;
    const e = document.createElement('div');
    e.id = 'effekt';
    e.className = gewinne.length > 1 ? 'beide' : 'nur' + gewinne[0].team;
    e.innerHTML = `<div class="ruf">${gewinne.map((g) => `<div class="farbe${g.team}">${esc(bild.teams[g.team].name)}
      <b>${g.punkte ? '+' + g.punkte : 'gewinnt!'}</b></div>`).join('')}</div>`;
    const farben = gewinne.flatMap((g) => [['#ff4d5e', '#27d3c3'][g.team], '#ffd45c']);
    for (let i = 0; i < 90; i++) {
      const s = document.createElement('i');
      const winkel = Math.random() * Math.PI * 2;
      const weite = 20 + Math.random() * 40;
      s.style.cssText = `background:${farben[i % farben.length]};--x:${Math.cos(winkel) * weite}vw;--y:${Math.sin(winkel) * weite}vw`;
      e.appendChild(s);
    }
    document.body.appendChild(e);
    setTimeout(() => e.remove(), 2800);
  }

  function zeichne() {
    document.getElementById('konfetti')?.remove();
    if (bild.phase === 'setup') {
      buehne.innerHTML = '<h1>Familien-Quizshow</h1>';
      return;
    }
    let mitte = '';
    if (bild.phase === 'tafel') {
      mitte = `<div class="tafel" style="grid-template-rows:auto repeat(${bild.tafel[0].length},1fr)">
        ${bild.kategorien.map((k) => `<div class="kopf">${esc(k)}</div>`).join('')}
        ${bild.tafel[0].map((_, z) => bild.tafel.map((s) =>
          `<div class="feld ${s[z].offen ? '' : 'weg'}">${s[z].offen ? s[z].wert : ''}</div>`).join('')).join('')}
      </div>`;
    } else if (bild.phase === 'frage') {
      const f = bild.frage;
      mitte = `<div class="karte">
        <div class="titel">${esc(f.titel)}</div>
        ${f.doppelt ? '<div class="banner">Doppelte Punkte!</div>' : ''}
        ${f.text ? `<div class="text">${esc(f.text)}</div>` : ''}
        ${f.hinweis ? `<div class="hinweis">${esc(f.hinweis)}</div>` : ''}
        ${f.loesung ? `<div class="loesung">${esc(f.loesung)}</div>` : ''}
        ${f.ergebnis ? `<div class="banner">${esc(f.ergebnis)}</div>` : ''}
        ${f.text && !f.fertig ? '<div class="timer" id="uhr"></div>' : ''}
      </div>`;
    } else if (bild.phase === 'finalstart') {
      mitte = `<div class="karte"><div class="text">Finale</div><div class="titel">Schätzfrage ${bild.finalNr + 1} von ${bild.finalAnzahl} · 300 Punkte</div></div>`;
    } else if (bild.phase === 'stechstart') {
      mitte = '<div class="karte"><div class="text">Gleichstand!</div><div class="titel">Die Stechfrage entscheidet</div></div>';
    } else if (bild.phase === 'ende') {
      mitte = `<div class="karte"><div class="titel">${bild.sieger === 'beide' ? 'Unentschieden' : 'Gewonnen hat'}</div>
        <div class="text ${bild.sieger === 'beide' ? '' : 'farbe' + bild.sieger}">${esc(bild.sieger === 'beide' ? 'Zwei Sieger!' : bild.teams[bild.sieger].name)}</div></div>`;
      konfetti();
    }
    buehne.innerHTML = mitte + teams();
    uhr();
    feiere();
  }

  function uhr() {
    const el = document.getElementById('uhr');
    if (!el || !bild) return;
    const t = bild.timer;
    const rest = t.ende ? Math.max(0, Math.ceil((t.ende - Date.now()) / 1000)) : Math.ceil(t.rest);
    el.textContent = rest;
    el.classList.toggle('knapp', rest <= 10);
  }
  setInterval(uhr, 200);

  function konfetti() {
    const k = document.createElement('div');
    k.id = 'konfetti';
    const farben = ['#ffd45c', '#ff4d5e', '#27d3c3', '#ffffff'];
    for (let i = 0; i < 160; i++) {
      const s = document.createElement('i');
      s.style.cssText = `left:${Math.random() * 100}%;background:${farben[i % 4]};animation-delay:${Math.random() * 3}s;animation-duration:${3 + Math.random() * 3}s`;
      k.appendChild(s);
    }
    document.body.appendChild(k);
  }
})();
