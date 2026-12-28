// JSON-Dateien im Daten-Volume, atomar geschrieben.
import fs from 'node:fs';
import path from 'node:path';

export function ablage(ordner) {
  fs.mkdirSync(ordner, { recursive: true });
  const pfad = (name) => path.join(ordner, name);
  return {
    lies(name, sonst) {
      try {
        return JSON.parse(fs.readFileSync(pfad(name), 'utf8'));
      } catch (e) {
        if (e.code === 'ENOENT') return sonst;
        // Eine kaputte Datei nie stillschweigend überschreiben, sonst wäre z. B. die Anmeldung wieder offen
        throw new Error(`${pfad(name)} ist nicht lesbar: ${e.message}`);
      }
    },
    schreibe(name, wert) {
      const tmp = pfad(name + '.tmp');
      fs.writeFileSync(tmp, JSON.stringify(wert), { mode: 0o600 });
      fs.renameSync(tmp, pfad(name));
    },
    loesche(name) {
      fs.rmSync(pfad(name), { force: true });
    },
  };
}
