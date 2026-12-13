import { chromium } from 'playwright-core';
import fs from 'node:fs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
for (const [src, out, s] of [['icon.svg','icon-192.png',192],['icon.svg','icon-512.png',512],['maskable.svg','maskable-512.png',512]]) {
  const p = await b.newPage({ viewport: { width: s, height: s } });
  const svg = fs.readFileSync('icons/' + src, 'utf8').replace('<svg ', '<svg width="' + s + '" height="' + s + '" ');
  await p.setContent('<html><body style="margin:0;background:transparent">' + svg + '</body></html>');
  await p.screenshot({ path: 'icons/' + out, omitBackground: true, clip: { x: 0, y: 0, width: s, height: s } }); await p.close();
}
await b.close();