#!/usr/bin/env node
import { readdir, readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import path from 'node:path';

const root = new URL('../apps/web/dist/assets/', import.meta.url);
const files = (await readdir(root)).filter((name) => name.endsWith('.js'));
if (files.length === 0) throw new Error('No built JavaScript assets found. Run the web build first.');
let totalRaw = 0;
let totalGzip = 0;
const assets = [];
for (const name of files) {
  const body = await readFile(new URL(name, root));
  const gzip = gzipSync(body);
  totalRaw += body.length;
  totalGzip += gzip.length;
  assets.push({ name: path.basename(name), rawBytes: body.length, gzipBytes: gzip.length });
}
const report = { assets, totalRaw, totalGzip, limits: { totalRaw: 350_000, totalGzip: 220_000 } };
console.log(JSON.stringify(report, null, 2));
if (totalRaw > report.limits.totalRaw || totalGzip > report.limits.totalGzip) {
  console.error('BUNDLE BUDGET FAILED');
  process.exit(1);
}
console.log('BUNDLE BUDGET PASSED');
