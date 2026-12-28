# QuizFlow

Quizshow für den Familienabend: Ein Fenster zum Moderieren, eines für den Fernseher. Zwei Teams, Punktetafel, Timer, Joker, Finale und ein Editor für eigene Fragen. Zwei Versionen: „Familie“ und „Allgemein“.

## Mit Docker Compose starten

```bash
git clone https://github.com/flowoy96/QuizFlow.git
```

```bash
cd QuizFlow
```

```bash
docker compose up -d --build
```

Danach im Browser <http://localhost:8080> öffnen. Von einem anderen Gerät aus: `http://<Adresse-des-Servers>:8080`.

Anderer Port: `QUIZFLOW_PORT=9000 docker compose up -d`.

Aktualisieren: `git pull`, dann `docker compose up -d --build`.

## Gut zu wissen

- Eigene Fragen und der Spielstand liegen **im Browser**, nicht im Container. Jede Adresse (auch die lokale Datei `index.html`) hat ihren eigenen Speicher. Zum Umziehen: „Sicherung herunterladen“ und „Sicherung einlesen“.
- Moderatorfenster und Fernsehfenster müssen im selben Browser auf demselben Rechner laufen.
- Es gibt keine Anmeldung. Stell die Seite nicht ungeschützt ins Internet, wenn du das nicht möchtest.

Die Bedienung steht in der [Anleitung](ANLEITUNG.md).

## Tests

```bash
node --test
```
