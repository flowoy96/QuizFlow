# QuizFlow

Quizshow für den Familienabend: Ein Fenster zum Moderieren, eines für den Fernseher. Zwei Teams, Punktetafel, Timer, Joker, Finale und ein Editor für eigene Fragen. Zwei Versionen: „Familie“ und „Allgemein“.

## Mit Portainer starten

In Portainer: **Stacks → Add stack → Web editor**, das hier einfügen und **Deploy the stack**:

```yaml
services:
  quizflow:
    image: ghcr.io/flowoy96/quizflow:latest
    pull_policy: always
    ports:
      - "${QUIZFLOW_PORT:-8080}:8080"
    restart: unless-stopped
```

Danach läuft die Seite unter `http://<Adresse-des-Servers>:8080`. Für einen anderen Port in Portainer die Umgebungsvariable `QUIZFLOW_PORT` setzen.

Aktualisieren: im Stack **Pull and redeploy** bzw. **Update the stack** mit „Re-pull image“.

Das Image für amd64 und arm64 baut GitHub Actions bei jedem Push.

## Selbst bauen

```bash
docker build -t ghcr.io/flowoy96/quizflow:latest .
```

## Gut zu wissen

- Eigene Fragen und der Spielstand liegen **im Browser**, nicht im Container. Jede Adresse (auch die lokale Datei `index.html`) hat ihren eigenen Speicher. Zum Umziehen: „Sicherung herunterladen“ und „Sicherung einlesen“.
- Moderatorfenster und Fernsehfenster müssen im selben Browser auf demselben Rechner laufen.
- Es gibt keine Anmeldung. Stell die Seite nicht ungeschützt ins Internet, wenn du das nicht möchtest.

Die Bedienung steht in der [Anleitung](ANLEITUNG.md).

## Tests

```bash
node --test
```
