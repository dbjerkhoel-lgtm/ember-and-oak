import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const git = (...args) => execFileSync('git', args, { maxBuffer: 32 * 1024 * 1024 });
const prohibited = /(^|\/)(?:\.env(?:\..*)?|\.dev\.vars(?:\..*)?|node_modules|secrets?|\.secrets|\.aws|\.ssh|client-data|customer-data|private-data|backups|exports)(\/|$)|\.(?:pem|key|p12|pfx|keystore|sqlite3?|db)$/i;
const signatures = [
  ['private key', /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/],
  ['GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{50,})\b/],
  ['OpenAI key', /\bsk-(?:proj-|svcacct-)[A-Za-z0-9_-]{24,}\b/],
  ['Sites credential', /\bart_v2_[A-Za-z0-9_-]{20,}\b/],
  ['AWS access key', /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
  ['Slack credential', /\bxox[baprs]-[A-Za-z0-9-]{20,}\b/],
];
const findings = [];
function check(data, label) {
  if (data.includes(0)) return;
  const text = data.toString('utf8');
  for (const [name, regex] of signatures) if (regex.test(text)) findings.push(`${label}: ${name}`);
}
const tracked = git('ls-files', '-z').toString().split('\0').filter(Boolean);
for (const file of tracked) {
  if (prohibited.test(file)) findings.push(`Tracked prohibited path: ${file}`);
  check(readFileSync(file), file);
}
const objects = git('rev-list', '--objects', '--all').toString().trim().split('\n');
const entries = [];
for (const line of objects) {
  const space = line.indexOf(' ');
  if (space < 0) continue;
  const sha = line.slice(0, space), file = line.slice(space + 1);
  if (prohibited.test(file)) findings.push(`Historical prohibited path: ${file}`);
  entries.push({ sha, file });
}
const batch = execFileSync('git', ['cat-file', '--batch'], {
  input: entries.map(({ sha }) => sha).join('\n') + '\n',
  maxBuffer: 64 * 1024 * 1024,
});
let blobs = 0, offset = 0;
for (const { sha, file } of entries) {
  const end = batch.indexOf(10, offset);
  const [, type, length] = batch.subarray(offset, end).toString().split(' ');
  const size = Number(length);
  if (end < 0 || !Number.isSafeInteger(size)) throw new Error('Invalid Git batch response');
  offset = end + 1;
  if (type === 'blob') {
    blobs++;
    check(batch.subarray(offset, offset + size), `History ${sha.slice(0, 8)} ${file}`);
  }
  offset += size + 1;
}
if (findings.length) {
  console.error([...new Set(findings)].join('\n'));
  process.exitCode = 1;
} else console.log(`Repository audit passed: ${tracked.length} tracked files and ${blobs} historical blobs; no prohibited paths or common secret signatures found.`);
