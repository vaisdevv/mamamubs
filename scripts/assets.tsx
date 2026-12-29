import '../src/server/editorial';
import { deploymentMode } from '../src/server/deployment.mjs';
import { missingServices } from '../src/server/env';
import { requestSchema } from '../src/schema';
import { build } from 'esbuild';
import { mkdirSync, writeFileSync, copyFileSync, readdirSync, unlinkSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { paths } from '../src/contracts';
import { App } from '../src/App';
import { z } from 'zod';
async function generate() {
  const prod = deploymentMode() === 'production';
  if (process.env.VERCEL_ENV === 'production') {
    const missing = missingServices();
    if (missing.length) console.warn('Public site only. Missing server settings:', missing.join(', '));
  }
  for (const d of ['.generated', 'public/build']) mkdirSync(d, { recursive: true });
  for (const file of readdirSync('public/build'))
    if (/^[\w-]+\.js$/.test(file)) unlinkSync('public/build/' + file);
  const result = await build({
    entryPoints: { app: 'src/browser.tsx' },
    bundle: true,
    splitting: true,
    outdir: 'public/build',
    format: 'esm',
    target: 'es2022',
    jsx: 'automatic',
    minify: true,
    metafile: true,
    define: { 'process.env.NODE_ENV': '"production"', __PRODUCTION__: String(prod) },
    chunkNames: 'part-[hash]',
  });
  writeFileSync('.generated/meta.json', JSON.stringify(result.metafile.outputs));
  const font = 'node_modules/@fontsource-variable/plus-jakarta-sans/';
  copyFileSync(font + 'files/plus-jakarta-sans-latin-wght-normal.woff2', 'public/build/type.woff2');
  copyFileSync(font + 'LICENSE', 'public/build/font-license.txt');
  copyFileSync('poster-study/anton.woff2', 'public/build/anton.woff2');
  copyFileSync('poster-study/OFL.txt', 'public/build/anton-license.txt');
  const names = [
    'Home',
    'Meet Hadilah',
    'Agenda',
    'Campus Voice',
    'Quiz',
    'Join In',
    'Events',
    'Privacy',
    'Team',
    'Opportunities',
    'Vote Day',
    'Share Kit',
    'Campus chat',
    'Private preview',
  ];
  const html = Object.fromEntries(
    ([...paths, 'gate'] as const).map((path, i) => {
      const gate = path === 'gate';
      return [
        path,
        `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${names[i]} · Mama MUBS</title><meta name="description" content="Meet Hadilah Nanganda and share what matters to you on campus."><link rel="icon" href="/mark.svg"><link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#ff842e"><link rel="apple-touch-icon" sizes="180x180" href="/app-180.png"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="preload" as="font" crossorigin href="/build/type.woff2" type="font/woff2">${path === '/' ? '<link rel="preload" as="font" crossorigin href="/build/anton.woff2" type="font/woff2">' : ''}<link rel="stylesheet" href="/build/site.css"></head><body><div id="app" data-gate="${gate}">${renderToString(<App path={gate ? '/' : path} gate={gate} />)}</div><script type="module" src="/build/app.js"></script></body></html>`,
      ];
    }),
  );
  writeFileSync('.generated/pages.json', JSON.stringify(html));
  const response = {
    '200': { description: 'Accepted' },
    '400': { description: 'Invalid input' },
    '403': { description: 'Access denied' },
    '429': { description: 'Wait before retrying' },
    '503': { description: 'Unavailable' },
  };
  writeFileSync(
    '.generated/openapi.json',
    JSON.stringify(
      {
        openapi: '3.1.0',
        info: { title: 'Mama MUBS', version: '0.1.0' },
        paths: {
          '/api/health': { get: { responses: response } },
          '/api/room': { get: { responses: response } },
          '/api/live': { post: { responses: response } },
          '/api/state': { get: { responses: response } },
          '/api/action': {
            post: {
              parameters: [{ name: 'x-csrf', in: 'header', required: true, schema: { type: 'string' } }],
              requestBody: {
                required: true,
                content: { 'application/json': { schema: z.toJSONSchema(requestSchema) } },
              },
              responses: response,
            },
          },
        },
      },
      null,
      2,
    ),
  );
}
void generate();
