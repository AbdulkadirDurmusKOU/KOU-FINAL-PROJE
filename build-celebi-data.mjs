import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const jsonlPath = path.join(__dirname, 'celebi-qa.jsonl');
const lines = fs.readFileSync(jsonlPath, 'utf8').trim().split('\n').filter(Boolean);
const all = lines.map(line => JSON.parse(line)).sort((a, b) => a.id - b.id);
fs.writeFileSync(
  path.join(__dirname, 'celebi-qa-data.js'),
  'const CELEBI_QA = ' + JSON.stringify(all, null, 2) + ';\n',
  'utf8'
);
console.log('Built', all.length, 'entries');
