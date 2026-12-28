// Die serverseitigen Seiten: Einrichtung, Anmeldung, Einstellungen, Fehler.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const seite = (titel, inhalt) => `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titel)} – QuizFlow</title><link rel="stylesheet" href="/style.css"></head>
<body><main><section class="box"><h2>${esc(titel)}</h2>${inhalt}</section></main></body></html>`;

const meldung = (fehler) => (fehler ? `<p class="fehler">${esc(fehler)}</p>` : '');

function felder(w) {
  return `
    <label>Adresse von QuizFlow <input name="appUrl" type="url" required value="${esc(w.appUrl)}"></label>
    <p>Trage in Pocket ID unter <b>OIDC Clients</b> diese Callback-URL ein:<br>
      <code>${esc(w.appUrl || '<Adresse von QuizFlow>')}/auth/callback</code></p>
    <label>Adresse deiner Pocket ID <input name="issuer" type="url" required placeholder="https://id.example.com" value="${esc(w.issuer)}"></label>
    <label>Client ID <input name="clientId" required value="${esc(w.clientId)}" autocomplete="off"></label>
    <label>Client Secret <input name="clientSecret" type="password" autocomplete="off"
      placeholder="${w.hatSecret ? 'leer lassen = unverändert' : 'leer bei „Public Client“'}"></label>
    <label>Nur diese Pocket-ID-Gruppe zulassen (freiwillig) <input name="group" value="${esc(w.group)}"></label>`;
}

export const einrichtung = (werte, fehler) => seite('QuizFlow einrichten', `${meldung(fehler)}
  <p>Die Anmeldung läuft ausschließlich über deine eigene Pocket ID.</p>
  <form method="post" action="/setup">
    <label>Einrichtungs-Code <input name="token" type="password" required autocomplete="off"></label>
    <p><small>Der Code steht im Log des Containers (in Portainer: Container → Logs).</small></p>
    ${felder(werte)}
    <p><button class="haupt">Speichern und mit Pocket ID anmelden</button></p>
  </form>
  <p><small>Gespeichert wird erst, wenn die Anmeldung geklappt hat. Wer sich dabei anmeldet, wird Admin.</small></p>`);

export const anmeldung = (appUrl) => seite('Anmelden', `
  <p><a class="knopf" href="${esc(appUrl)}/auth/login">Mit Pocket ID anmelden</a></p>`);

export const einstellungen = (werte, fehler) => seite('Einstellungen', `${meldung(fehler)}
  <form method="post" action="/einstellungen">${felder(werte)}
    <p><button class="haupt">Prüfen und speichern</button> <a href="/">Zurück zum Spiel</a></p>
  </form>
  <p><small>Zum Prüfen meldest du dich einmal neu an. Erst danach gelten die Änderungen, vorher bleibt alles wie bisher.</small></p>`);

export const fehlerseite = (text) => seite('Das hat nicht geklappt', `${meldung(text)}<p><a href="/">Zur Startseite</a></p>`);

const abmelden = '<form method="post" action="/auth/logout"><button>Abmelden</button></form>';

export const wartet = (name) => seite('Warte auf Freigabe', `
  <p>Hallo ${esc(name)}, dein Konto ist angelegt. Ein Admin muss es noch freischalten.</p>
  <p><a class="knopf" href="/">Erneut prüfen</a></p>${abmelden}`);

export function benutzerliste(benutzer, ich) {
  const knopf = (sub, aktion, text) => `<form method="post" action="/benutzer">
    <input type="hidden" name="sub" value="${esc(sub)}"><button name="aktion" value="${aktion}">${text}</button></form>`;
  const STATUS = { aktiv: 'aktiv', wartet: 'wartet auf Freigabe', gesperrt: 'gesperrt' };
  const zeilen = Object.entries(benutzer).map(([sub, k]) => {
    const knoepfe = sub === ich ? '<i>das bist du</i>' : [
      k.status === 'aktiv' ? knopf(sub, 'sperren', 'Sperren') : knopf(sub, 'freigeben', 'Freischalten'),
      k.status === 'aktiv' ? knopf(sub, k.admin ? 'kein-admin' : 'admin', k.admin ? 'Admin entziehen' : 'Zum Admin machen') : '',
      knopf(sub, 'loeschen', 'Löschen'),
    ].join('');
    return `<div class="zeile"><span><b>${esc(k.name)}</b> ${k.admin ? '· Admin' : ''}<br>
      <small>${[esc(k.email), STATUS[k.status]].filter(Boolean).join(' · ')}</small></span><span class="aktionen">${knoepfe}</span></div>`;
  }).join('');
  return seite('Benutzer', `${zeilen}
    <p><small>Neue Personen melden sich einmal mit Pocket ID an und erscheinen dann hier. Alle teilen sich die Fragen, jede Person hat ihren eigenen Spielstand. „Löschen“ entfernt auch deren Spielstand.</small></p>
    <p><a href="/">Zurück zum Spiel</a></p>`);
}
