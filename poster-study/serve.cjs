// Loopback-only review. Serves a fixed file list and the existing quiz prompts. No actions or stored data.
const fs = require('node:fs'),
  http = require('node:http'),
  path = require('node:path');
const read = (name) => fs.readFileSync(path.join(__dirname, name));
const quiz = read('../src/Quiz.tsx').toString();
const data = quiz.slice(quiz.indexOf('const prompts ='), quiz.indexOf('export default function Quiz'));
if (!/^const prompts = \[[\s\S]*?\];\s*const categories = \[[\d, ]+\];\s*$/.test(data))
  throw Error('Review the quiz data contract');
const files = {
  '/ink.js': 'text/javascript',
  '/review.js': 'text/javascript',
  '/press.css': 'text/css',
  '/anton.woff2': 'font/woff2',
};
const port = 3265;
http
  .createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1:' + port);
    const key = url.pathname;
    if (req.headers.host !== '127.0.0.1:' + port || req.method !== 'GET') {
      res.writeHead(403);
      res.end();
      return;
    }
    const v = url.searchParams.get('v') === 'B' ? 'B' : 'A';
    let body,
      type = 'text/html';
    if (['/', '/quiz'].includes(key)) {
      body = read('index.html')
        .toString()
        .replace('EDITION', v)
        .replaceAll('OTHER', v === 'A' ? 'B' : 'A');
    } else if (key === '/quiz-data.js') {
      body = data;
      type = 'text/javascript';
    } else if (Object.hasOwn(files, key)) {
      body = read(key.slice(1));
      type = files[key];
    } else {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, {
      'Content-Type': type + '; charset=utf-8',
      'Content-Security-Policy':
        "default-src 'self'; base-uri 'none'; frame-ancestors 'none'; connect-src 'none'; form-action 'none'; img-src 'self' blob:",
      'Cache-Control': 'private,no-store',
      'Referrer-Policy': 'no-referrer',
      'X-Robots-Tag': 'noindex, nofollow',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(body);
  })
  .listen(port, '127.0.0.1');
