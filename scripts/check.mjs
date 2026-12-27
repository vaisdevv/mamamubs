import { readFileSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gzipSync } from 'node:zlib';
const read = (p) => readFileSync(p, 'utf8');
function assert(test, reason) {
  if (!test) throw Error(reason);
}
const index = read('docs/INDEX.md');
const rows = [...index.matchAll(/^\|[^|]+\|\[([^\]]+)\]\(([^)]+)\)\|[^|]+\|/gm)];
assert(rows.length === 61, 'Document count');
for (const [, title, path] of rows)
  assert(read('docslist.txt').includes(title) && read('docs/' + path).startsWith('ID '), path);
const h = read('docs/security/playbook-mapping.md');
const probes = read('HARDENING_PLAYBOOK.md')
  .split('\n')
  .flatMap((s, i) => (s.startsWith('- `L') ? [i + 1] : []));
assert(probes.length === 299 && probes.every((n) => h.includes('#L' + n + ')')), 'Probe mapping');
const entries = process.env.VERCEL
  ? []
  : execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean);
const secret =
  /-----BEGIN (?:RSA |EC )?PRIVATE KEY-----|(?:ghp_|sk_live_|sb_secret_)[A-Za-z0-9_-]{20,}|postgres(?:ql)?:\/\/[^\s:]+:[^\s@]{8,}@/;
for (const file of entries) {
  assert(!/(^|\/)\.env(?!\.example)|\.(pem|key|docx|dump)$/.test(file), 'private file');
  if (!file.endsWith('.woff2')) assert(!secret.test(read(file)), 'secret pattern in ' + file);
}
const history = process.env.VERCEL
  ? ''
  : execFileSync('git', ['log', '--all', '-p', '--no-ext-diff', '--format=%B'], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    });
assert(!secret.test(history), 'history needs review');
const assets = readdirSync('public/build', { recursive: true }).filter((x) =>
  statSync('public/build/' + x).isFile(),
);
for (const a of assets) {
  if (a.endsWith('.js')) assert(!secret.test(read('public/build/' + a)), 'browser secret');
}
const pages = JSON.parse(read('.generated/pages.json'));
if (process.env.APP_MODE === 'production' || process.env.VERCEL_ENV === 'production') {
  assert(
    process.env.APP_MODE === 'production' &&
      !process.env.PREVIEW_CODE &&
      process.env.LOCAL_CONTACT_DEMO !== 'true',
    'Invalid production mode',
  );
  assert(
    !JSON.stringify(pages).includes('Sample fixture') &&
      !assets.some(
        (a) =>
          a.includes('sample') ||
          /Sample fixture|Sample phone|Sample Volunteer|Sample · Local roles/.test(read('public/build/' + a)),
      ),
    'Demo content in production',
  );
}
const bytes = (x) => gzipSync(x).length;
const outputs = JSON.parse(read('.generated/meta.json'));
const scripts = new Set();
function visit(file) {
  if (scripts.has(file)) return;
  scripts.add(file);
  for (const imp of outputs[file].imports) if (imp.kind !== 'dynamic-import') visit(imp.path);
}
visit('public/build/app.js');
const js = [...scripts].reduce((n, a) => n + bytes(readFileSync(a)), 0);
const installAssets = [
  'app-180.png',
  'app-192.png',
  'app-512.png',
  'app-maskable.png',
  'manifest.webmanifest',
  'offline.html',
  'sw.js',
];
const install = installAssets.reduce((total, name) => total + bytes(readFileSync('public/' + name)), 0);
const home = [
  'public/build/type.woff2',
  'public/build/site.css',
  'public/voice.svg',
  'public/mark.svg',
].reduce((n, a) => n + bytes(readFileSync(a)), bytes(pages['/']) + js);
const installed = home + install;
console.log({ docs: rows.length, probes: probes.length, home, js, install, installed });
assert(installed < 250000, 'Home including initial install resources exceeds budget');
assert(home < 250000 && js < 120000, 'Compression budget');
