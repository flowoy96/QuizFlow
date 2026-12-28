import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { erstelleServer } from './app.mjs';

const appOrdner = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const datenOrdner = process.env.DATA_DIR || path.join(appOrdner, 'data');
const port = Number(process.env.PORT) || 8080;

const server = erstelleServer({ datenOrdner, appOrdner });
server.listen(port, () => console.log(`QuizFlow läuft auf Port ${port}, Daten in ${datenOrdner}`));
for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => server.close(() => process.exit(0)));
for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => setTimeout(() => process.exit(0), 1000).unref());
