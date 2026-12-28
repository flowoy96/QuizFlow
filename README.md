# QuizFlow

Quizshow für den Familienabend: Ein Fenster zum Moderieren, eines für den Fernseher. Zwei Teams, Punktetafel, Timer, Joker, Finale und ein Editor für eigene Fragen. Zwei Versionen: „Familie“ und „Allgemein“.

## Mit Portainer starten

**Stacks → Add stack → Web editor**, das hier einfügen und **Deploy the stack**:

```yaml
services:
  quizflow:
    image: ghcr.io/flowoy96/quizflow:latest
    pull_policy: always
    ports:
      - "${QUIZFLOW_PORT:-8080}:8080"
    volumes:
      - quizflow-data:/data
    restart: unless-stopped
    read_only: true
    cap_drop: [ALL]
    security_opt:
      - no-new-privileges:true

volumes:
  quizflow-data:
```

Für einen anderen Port die Umgebungsvariable `QUIZFLOW_PORT` setzen.

## Einrichten

1. In Pocket ID unter **OIDC Clients** einen Client anlegen. Callback-URL: `<Adresse von QuizFlow>/auth/callback`, PKCE darf an sein.
2. Den **Einrichtungs-Code** aus dem Container-Log holen (Portainer: Container → Logs).
3. QuizFlow öffnen, Code, Adresse der Pocket ID, Client ID und Client Secret eintragen.
4. Mit Pocket ID anmelden. **Wer sich hier anmeldet, wird Admin.** Erst jetzt wird gespeichert.

Der Container muss die Pocket ID unter derselben Adresse erreichen wie dein Browser. Pocket ID muss über https laufen.

**Nimm auch für QuizFlow https** (Reverse Proxy). Ohne https gehen Anmelde-Cookie und Daten unverschlüsselt durchs Netz.

## Benutzer

- Neue Personen melden sich mit Pocket ID an und warten, bis ein Admin sie unter **Benutzer** freischaltet.
- Admins schalten frei, sperren, löschen, vergeben Admin-Rechte und ändern die Pocket-ID-Einstellungen.
- Alle teilen sich die Fragen. Spielstand und „gespielt“-Markierungen hat jede Person für sich.
- Bearbeiten zwei gleichzeitig Fragen, gewinnt die erste Speicherung; das andere Fenster lädt neu.

## Daten und Sicherung

Alles liegt im Volume `quizflow-data` (in Portainer steht der Stack-Name davor): Fragen, Spielstände, Benutzer und die Anmeldedaten samt Client Secret. Sichere das Volume entsprechend vertraulich.

Fragen aus der früheren Version liegen noch im Browser. Liefen sie unter derselben Adresse, übernimmt QuizFlow sie beim ersten Admin-Besuch. Sonst: dort „Sicherung herunterladen“, hier „Sicherung einlesen“.

## Ausgesperrt?

Falls die Anmeldung nicht mehr geht, in der Container-Konsole die Datei `/data/auth.json` entfernen und den Container neu starten. Fragen und Spielstände bleiben, im Log steht ein neuer Einrichtungs-Code.

## Ohne Server

`index.html` direkt im Browser öffnen funktioniert weiterhin, ohne Anmeldung und ohne Internet. Dieser Stand ist vom Server getrennt.

## Selbst bauen

```bash
docker build -t ghcr.io/flowoy96/quizflow:latest .
```

## Tests

```bash
npm ci
```

```bash
node --test
```
