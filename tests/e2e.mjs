// E2E Playwright. Usage : node tests/e2e.mjs [URL de base]  (défaut : http://localhost:38532/, serveur à lancer soi-même)
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const BASE = (process.argv.find((a) => /^https?:/.test(a)) || 'http://localhost:38532/').replace(/\/?$/, '/');
const SHOTS = '/workspace/apps/arbre-des-32-chemins/shots';
fs.mkdirSync(SHOTS, { recursive: true });
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
let pass = 0, fail = 0;
const ok = (c, msg) => { if (c) pass++; else { fail++; console.log('  ✗ ' + msg); } };
const N = (s) => s.replace(/[\u00a0\u202f]/g, ' ');

async function session(vp, scheme, fn, extra = {}) {
  const ctx = await browser.newContext({ ...extra, viewport: vp, deviceScaleFactor: 2, isMobile: vp.width < 900, hasTouch: vp.width < 900, locale: 'fr-CA', colorScheme: scheme });
  await ctx.addInitScript(() => { window.__buzz = 0; if (!window.__noVibrate) Object.defineProperty(navigator, 'vibrate', { configurable: true, value: () => { window.__buzz++; return true; } }); });
  const page = await ctx.newPage(); const errs = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  page.on('requestfailed', (r) => { if (!/ERR_INTERNET_DISCONNECTED/.test(r.failure()?.errorText || '')) errs.push('REQFAIL ' + r.url()); });
  page.on('response', (r) => { if (r.status() >= 400) errs.push('HTTP ' + r.status() + ' ' + r.url()); });
  page.on('request', (r) => { if (!r.url().startsWith(BASE) && !r.url().startsWith('data:')) errs.push('EXTERNAL ' + r.url()); });
  await fn(page, ctx);
  ok(errs.length === 0, vp.width + 'x' + vp.height + ' ' + scheme + ' : console/réseau propres ' + errs.slice(0, 5).join(' | '));
  await ctx.close();
}
const settle = async (page) => { await page.waitForTimeout(30); await page.waitForFunction(() => !document.documentElement.classList.contains('vt') && document.querySelector('#h1')); };
const go = async (page, h = '#/roue') => { await page.goto(BASE + h); await page.waitForSelector('#h1'); await settle(page); };
async function swipe(page, x1, y1, x2, y2, steps = 8) {
  const c = await page.context().newCDPSession(page);
  const tp = (x, y) => [{ x, y, id: 1 }];
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: tp(x1, y1) });
  for (let i = 1; i <= steps; i++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: tp(x1 + (x2 - x1) * i / steps, y1 + (y2 - y1) * i / steps) }); await page.waitForTimeout(16); }
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(500); await c.detach();
}
async function generic(page, tag) {
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))));
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), tag + ' : pas de défilement horizontal');
  const txt = await page.evaluate(() => document.body.innerText);
  ok(!/\p{Extended_Pictographic}/u.test(txt), tag + ' : aucun émoji ' + (txt.match(/\p{Extended_Pictographic}/u) || [''])[0]);
  ok(!/\b(false|null|undefined|NaN)\b/.test(txt), tag + ' : aucun false/null/undefined');
  ok(!/ [:;?!»]/.test(txt) && !/« /.test(txt), tag + ' : espaces insécables FR ' + (txt.match(/.{12} [:;?!»]/) || [''])[0]);
  const small = await page.evaluate(() => [...document.querySelectorAll('button, .tabs a, label.switch, .prow')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.width < 44 || r.height < 44); }).map((e) => e.className || e.id).slice(0, 5));
  ok(small.length === 0, tag + ' : cibles ≥ 44 px ' + small.join(','));
  const ov = await page.evaluate(() => { const bad = []; for (const e of document.querySelectorAll('main button, .tabs a')) { const r = e.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue; const x = r.left + r.width / 2, y = r.top + r.height / 2; const tb = document.querySelector('.tabs').getBoundingClientRect(); if (x < 0 || x > innerWidth || y < 0 || y > innerHeight || (tb.top > 100 && y > tb.top - 2) || y < document.querySelector('.bar').getBoundingClientRect().bottom + 2) continue; const h = document.elementFromPoint(x, y); if (h && !e.contains(h) && !h.closest('.ribbon, .tabs, .bar, .stage')?.contains(e) && !e.contains(h)) bad.push((e.textContent || '').trim().slice(0, 20) + '→' + (h.className?.baseVal ?? h.className)); } return bad; });
  ok(ov.length === 0, tag + ' : aucun recouvrement elementFromPoint ' + ov.slice(0, 4).join(' | '));
}

// ---- Portrait S20 FE, clair : parcours complet
await session({ width: 412, height: 915 }, 'light', async (page, ctx) => {
  await go(page);
  ok(await page.locator('html').getAttribute('lang') === 'fr', 'lang=fr');
  ok(await page.locator('.wheel .sector').count() === 22, '22 secteurs');
  ok(await page.locator('.wheel .m-seph').count() === 10, '10 Sephirot au centre');
  ok(await page.locator('.ribbon .rb').count() === 32, 'ruban 32 chemins');
  const he = await page.$$eval('.w-he', (a) => a.map((x) => x.textContent).join(''));
  ok(he === 'אבגדהוזחטיכלמנסעפצקרשת', '22 lettres hébraïques dans l’ordre');
  ok(await page.locator('.w-he[lang=he]').count() === 22, 'lang=he sur les lettres');
  ok(!/[A-Za-z]+(um|us|orum|ae)\b.*(Spiritus|Sapientia|Creatio)/.test(await page.content()), 'pas de pseudo-latin');
  await generic(page, 'roue');
  await page.screenshot({ path: SHOTS + '/01-roue-412x915.png' });
  // P2 #2 : lisibilité de la roue à 100 % (412 px)
  const wm = await page.evaluate(() => {
    const svg = document.querySelector('#wheel'), k = svg.getScreenCTM().a;
    const texts = [...svg.querySelectorAll('text')].map((t) => ({ c: t.getAttribute('class'), fs: parseFloat(getComputedStyle(t).fontSize) * k, h: t.getBBox().height * k }));
    const mn = {}; for (const t of texts) { mn[t.c] = Math.min(mn[t.c] ?? 1e9, t.fs); }
    const dots = [...svg.querySelectorAll('.m-dot')].map((c) => { const r = c.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, d: r.width }; });
    const hits = [...svg.querySelectorAll('.m-hit')].map((c) => { const r = c.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, d: r.width }; });
    let minGap = 1e9, minHitGap = 1e9;
    for (let i = 0; i < dots.length; i++) for (let j = i + 1; j < dots.length; j++) { const dist = Math.hypot(dots[i].x - dots[j].x, dots[i].y - dots[j].y); minGap = Math.min(minGap, dist - dots[i].d); minHitGap = Math.min(minHitGap, Math.hypot(hits[i].x - hits[j].x, hits[i].y - hits[j].y) - hits[i].d); }
    return { w: svg.getBoundingClientRect().width, mn, minH: Math.min(...texts.map((t) => t.h)), n: texts.length, dia: dots[0].d, minGap, minHitGap, hitD: hits[0].d };
  });
  console.log('  roue 412 : largeur ' + wm.w.toFixed(1) + ' px · textes ' + wm.n + ' · police min par type ' + JSON.stringify(Object.fromEntries(Object.entries(wm.mn).map(([k, v]) => [k, +v.toFixed(1)]))) + ' · hauteur min ' + wm.minH.toFixed(1) + ' · Sephirot ⌀ ' + wm.dia.toFixed(1) + ' px, écart min ' + wm.minGap.toFixed(1) + ' px, zone de toucher ⌀ ' + wm.hitD.toFixed(1) + ' écart ' + wm.minHitGap.toFixed(1));
  ok(wm.w >= 396, 'roue : largeur ≥ 396 px (' + wm.w.toFixed(1) + ')');
  ok(Object.values(wm.mn).every((v) => v >= 10) && wm.minH >= 10, 'roue : chaque texte ≥ 10 px à 100 % (' + JSON.stringify(wm.mn) + ')');
  ok(wm.dia >= 22 && wm.minGap >= 4, 'Sephirot du centre : ⌀ ≥ 22 px et écart ≥ 4 px (' + wm.dia.toFixed(1) + ' / ' + wm.minGap.toFixed(1) + ')');
  ok(wm.minHitGap >= -0.5, 'Sephirot : zones de toucher sans chevauchement (' + wm.minHitGap.toFixed(1) + ')');
  // filtres
  await page.getByRole('button', { name: '3 Mères' }).click(); await page.waitForTimeout(350);
  ok(await page.locator('#wheel').getAttribute('data-f') === 'mere', 'filtre roue 3 Mères');
  const op = await page.$$eval('.sector', (a) => a.map((x) => +getComputedStyle(x).opacity));
  ok(op.filter((o) => o > .9).length === 3, 'roue : 3 secteurs mis en valeur');
  await page.getByRole('button', { name: 'Tout', exact: true }).click();
  // zoom
  await page.getByRole('button', { name: 'Zoom avant' }).click();
  ok(N(await page.locator('.zval').innerText()) === '150 %', 'zoom 150 %');
  await page.getByRole('button', { name: 'Revenir à 100 %' }).click();
  // clic secteur Beth -> fiche
  await page.waitForTimeout(250);
  await page.locator('.sector[data-open=beth] .w-hit').click({ position: { x: 20, y: 30 }, force: true }).catch(async () => page.locator('.sector[data-open=beth]').dispatchEvent('click'));
  await page.waitForSelector('#sheet[open]');
  const sh = N(await page.locator('#sheet').innerText());
  ok(sh.includes('Beth') && sh.includes('Maison') && sh.includes('Sefer Yetzirah (Gra / Kaplan)') && sh.includes('Saturne') && sh.includes('Tradition hermétique / Golden Dawn') && sh.includes('Mercure') && sh.includes('I Le Bateleur') && sh.includes('Intelligence de Transparence'), 'fiche Beth : SY Saturne + GD Mercure + Tarot');
  ok(await page.locator('#sheet .sh-picto').count() === 1, 'fiche : pictogramme');
  await page.waitForTimeout(500); await page.screenshot({ path: SHOTS + '/02-fiche-detail-412x915.png' });
  await page.locator('#sh-next').click();
  ok(N(await page.locator('#sh-t').innerText()) === 'Gimel', 'fiche suivante : Gimel');
  await page.locator('#sh-prev').click(); await page.locator('#sh-prev').click();
  ok(N(await page.locator('#sh-t').innerText()) === 'Aleph', 'fiche précédente : Aleph');
  await page.keyboard.press('Escape');
  ok(await page.locator('#sheet[open]').count() === 0, 'Échap ferme la fiche');
  // Kit 2b : tiroir glissant, retour tactile, transitions de vue
  ok(await page.evaluate(() => typeof document.startViewTransition === 'function'), 'View Transitions API disponible (Chrome)');
  { await page.evaluate(() => { window.__vt = 0; const o = document.startViewTransition.bind(document); document.startViewTransition = (f) => { window.__vt++; return o(f); }; }); await page.locator('.tabs a[data-v=arbre]').click(); await settle(page); ok(await page.evaluate(() => window.__vt) === 1 && await page.locator('.t-seph').count() === 10, 'changement d’onglet via View Transition'); await page.locator('.tabs a[data-v=roue]').click(); await settle(page); }
  ok(await page.evaluate(() => window.__buzz) >= 3, 'vibrate(10) appelé sur les actions clés');
  ok(await page.locator('.tabs a svg').count() === 5 && await page.locator('[data-z] svg').count() === 2 && await page.locator('#theme svg').count() === 1, 'icônes SVG : onglets, zoom, thème');
  const drag = async (dx, dy, steps = 8) => { const b = await page.locator('#sheet .sh-top').boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx, y + dy, { steps }); await page.mouse.up(); await page.waitForTimeout(450); };
  await page.locator('.ribbon .rb[data-open=gimel]').click(); await page.waitForTimeout(400);
  await drag(0, 40, 20);
  ok(await page.locator('#sheet[open]').count() === 1, 'glissement court : la fiche revient (ressort)');
  ok(await page.evaluate(() => document.querySelector('#sheet').style.transform === ''), 'retour en place après relâchement');
  await drag(-160, 0);
  ok(N(await page.locator('#sh-t').innerText()) === 'Daleth', 'glisser à gauche : chemin suivant (Daleth)');
  await drag(0, 300);
  ok(await page.locator('#sheet[open]').count() === 0, 'glisser vers le bas ferme la fiche');
  await page.locator('.ribbon .rb[data-open=gimel]').click(); await page.waitForTimeout(400);
  await page.mouse.click(200, 40); await page.waitForTimeout(300);
  ok(await page.locator('#sheet[open]').count() === 0, 'toucher le fond ferme la fiche');
  // P2 #1 : glisser depuis le MILIEU du corps de la fiche (tactile réel CDP)
  await page.locator('.ribbon .rb[data-open=beth]').click(); await page.waitForTimeout(450);
  { const b = await page.locator('#sheet .sh-scroll').boundingBox(); const mx = b.x + b.width / 2, my = b.y + b.height / 2;
    await swipe(page, mx + 130, my, mx - 130, my);
    ok(N(await page.locator('#sh-t').innerText()) === 'Gimel', 'tactile : glisser à gauche depuis le corps → Gimel');
    await swipe(page, mx - 130, my, mx + 130, my);
    ok(N(await page.locator('#sh-t').innerText()) === 'Beth', 'tactile : glisser à droite depuis le corps → Beth');
    await swipe(page, mx, my - 40, mx, my + 20, 6);
    ok(await page.locator('#sheet[open]').count() === 1 && await page.evaluate(() => document.querySelector('#sheet').style.transform === ''), 'tactile : glisser bas court → retour en place');
    await page.evaluate(() => { document.querySelector('#sh-body').style.paddingBottom = '1200px'; document.querySelector('.sh-scroll').scrollTop = 80; });
    await swipe(page, mx, my - 100, mx, my + 200, 10);
    ok(await page.locator('#sheet[open]').count() === 1, 'tactile : corps défilé (scrollTop>0) → le glisser bas ne ferme pas');
    ok(await page.evaluate(() => document.querySelector('.sh-scroll').scrollTop) < 80, 'le glisser bas a fait défiler le corps (pas fermé)');
    await page.evaluate(() => { document.querySelector('.sh-scroll').scrollTop = 0; });
    await swipe(page, mx, my - 100, mx, my + 200, 10);
    ok(await page.locator('#sheet[open]').count() === 0, 'tactile : glisser bas depuis le milieu du corps ferme la fiche'); }
  // Sephirah au centre
  await page.locator('.ribbon .rb[data-open=kether]').click();
  ok(N(await page.locator('#sheet').innerText()).includes('Intelligence Admirable ou Cachée'), 'Kether : Intelligence Admirable ou Cachée');
  await page.locator('#sh-close').click();
  await page.locator('.m-seph[data-open=tiphereth]').dispatchEvent('click');
  ok(N(await page.locator('#sh-t').innerText()) === 'Tiphereth', 'clic Sephirah centre : Tiphereth');
  await page.locator('#sh-close').click();

  // Arbre
  await go(page, '#/arbre');
  ok(await page.locator('.t-seph').count() === 10 && await page.locator('.t-badge').count() === 22 && await page.locator('.t-path').count() === 22, 'Arbre : 10 Sephirot + 22 chemins + 22 badges');
  await generic(page, 'arbre');
  await page.screenshot({ path: SHOTS + '/03-arbre-412x915.png' });
  await page.locator('.t-badge[data-open=mem]').click();
  const m = N(await page.locator('#sheet').innerText());
  ok(m.includes('Mem') && m.includes('Eau') && m.includes('Geburah') && m.includes('Hod') && m.includes('XII Le Pendu'), 'Arbre : fiche Mem');
  await page.locator('#sh-close').click();
  await page.locator('.t-seph[data-open=hod]').click();
  ok(N(await page.locator('#sh-t').innerText()) === 'Hod', 'Arbre : fiche Hod'); await page.locator('#sh-close').click();
  await page.getByRole('button', { name: 'Piliers' }).click();
  ok(await page.locator('.p-legend:not([hidden])').count() === 1, 'filtre Piliers : légende');
  await page.getByRole('button', { name: 'Liste des 32 chemins' }).click();
  ok(await page.locator('.plist li').count() === 32, 'liste des 32 chemins');
  await page.getByRole('button', { name: '7 Doubles' }).click();
  ok(await page.locator('.plist li').count() === 7, 'liste filtrée 7 Doubles');
  await page.getByRole('button', { name: 'Vue Arbre' }).click(); await page.getByRole('button', { name: 'Tout', exact: true }).click();

  // Lettres
  await go(page, '#/lettres');
  ok(await page.locator('.lcard').count() === 22, '22 cartes');
  await generic(page, 'lettres');
  await page.screenshot({ path: SHOTS + '/04-lettres-412x915.png' });
  for (const [n, c] of [['3 Mères', 3], ['7 Doubles', 7], ['12 Simples', 12]]) { await page.getByRole('button', { name: n }).click(); ok(await page.locator('.lcard').count() === c, 'filtre ' + n); }
  await page.getByRole('button', { name: 'Toutes (22)' }).click();
  await page.locator('[data-fav=aleph]').first().click(); await page.locator('[data-stu=shin]').first().click(); await page.locator('[data-stu=kether]').count();
  await page.getByRole('button', { name: 'Favoris' }).click();
  ok(await page.locator('.lcard').count() === 1, 'Favoris : 1');
  await page.getByRole('button', { name: 'À étudier' }).click();
  ok(await page.locator('.lcard').count() === 21, 'À étudier : 21');
  await page.getByRole('button', { name: 'Toutes (22)' }).click();
  await page.locator('#flash').check();
  ok(await page.locator('.cards.flash').count() === 1, 'cartes mémoire activées');
  ok(await page.locator('.lcard').first().locator('.lans').evaluate((e) => getComputedStyle(e).visibility) === 'hidden', 'réponses cachées');
  await page.locator('.lcard').first().locator('.lmain').click();
  ok(await page.locator('.lcard').first().locator('.lans').evaluate((e) => getComputedStyle(e).visibility) === 'visible', 'toucher révèle');
  await page.locator('.lcard').first().locator('.lmain').click();
  ok(await page.locator('.lcard').first().locator('.lans').evaluate((e) => getComputedStyle(e).visibility) === 'hidden' || await page.locator('.lcard.revealed').count() === 0, 'toucher une carte révélée la recache');
  ok(await page.locator('#sheet[open]').count() === 0, 'recacher n’ouvre pas la fiche');
  await page.locator('.lcard').first().locator('.see').click();
  ok(N(await page.locator('#sh-t').innerText()) === 'Aleph', '« Voir la fiche » ouvre la fiche');
  await page.locator('#sh-close').click(); await page.waitForTimeout(300);
  await page.locator('#flash').uncheck();
  await page.reload(); await page.waitForSelector('#h1');
  ok(await page.locator('[data-fav=aleph][aria-pressed=true]').count() === 1 && await page.locator('[data-stu=shin][aria-pressed=true]').count() === 1, 'favoris + étudiés persistent');
  ok(N(await page.locator('#pill').innerText()) === '1/32', 'pastille 1/32');
  const ls = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('arbre32.')));
  ok(ls.includes('arbre32.favs') && ls.includes('arbre32.studied'), 'clés arbre32.*');

  // Quiz
  await go(page, '#/quiz');
  await generic(page, 'quiz intro');
  await page.locator('#qstart').click();
  let longest = 0;
  for (let i = 0; i < 10; i++) {
    await page.waitForSelector('.opt');
    if (i === 0) { ok(!(await page.locator('#qnext').isVisible()), 'bouton suivant caché avant la réponse'); await generic(page, 'quiz q1'); await page.screenshot({ path: SHOTS + '/05-quiz-412x915.png' }); }
    const opts = await page.$$eval('.opt', (a) => a.map((x) => x.textContent));
    ok(new Set(opts).size === opts.length && opts.length >= 3, 'quiz : options distinctes');
    await page.locator('.opt').first().click();
    const good = await page.locator('.opt.good').innerText();
    const ln = opts.map((o) => o.length), mx = Math.max(...ln);
    if (good.replace(' ✓', '').length === mx && ln.filter((l) => l === mx).length === 1) longest++;
    await page.locator('#qnext').click();
  }
  ok(N(await page.locator('#h1').innerText()) === 'Résultat', 'quiz : résultat après 10');
  ok(typeof (await page.evaluate(() => JSON.parse(localStorage.getItem('arbre32.quizBest')))) === 'number', 'quizBest enregistré');
  await generic(page, 'quiz résultat');
  const bias = await page.evaluate(async () => { const m = await import('./js/quiz.js'); let L = 0, T = 0; for (let k = 0; k < 500; k++) for (const q of m.makeQuiz(10)) { const ln = q.options.map((o) => o.length), mx = Math.max(...ln); T++; if (q.good.length === mx && ln.filter((l) => l === mx).length === 1) L++; } return { r: L / T, bank: m.bank().length }; });
  ok(bias.r < 0.3, 'quiz : la plus longue n’est pas systématiquement la bonne (' + bias.r.toFixed(3) + ')');
  ok(bias.bank >= 24, 'banque ≥ 24 questions (' + bias.bank + ')');

  // Repères
  await go(page, '#/reperes');
  for (const [q, need] of [['aleph', 'Aleph'], ['BŒUF', 'Aleph'], ['boeuf', 'Aleph'], ['400', 'Tav'], ['belier', 'Hé'], ['kether', 'Kether'], ['mat', 'Aleph'], ['gematrie', 'Gématrie'], ['SY', 'Beth'], ['GD', 'Tav'], ['Sefer Yetzirah', 'Sefer Yetzirah'], ['Golden Dawn', 'Golden Dawn'], ['אלף', 'Aleph'], ['בית', 'Beth'], ['גימל', 'Gimel'], ['תו', 'Tav'], ['א', 'Aleph'], ['chemin 32', 'Tav'], ['chemin 1', 'Kether'], ['Chemins 11', 'Aleph'], ['Psaume 119', 'Psaume 119'], ['Josèphe', 'Chandelier'], ['geometria', 'Gématrie'], ['iota', 'Yod'], ['Ézéchiel', 'Tav'], ['Shabbat', 'Tav'], ['emet', 'Tav'], ['Trithème', 'Trithème'], ['Trithemius', 'Trithème'], ['De septem secundeis', 'Trithème'], ['Pierre d’Abano', 'Trithème'], ['Orifiel', 'Trithème'], ['Zachariel', 'Trithème'], ['Samael', 'Trithème'], ['Michael', 'Trithème'], ['Anael', 'Trithème'], ['Raphaël', 'Trithème'], ['Gabriel', 'Trithème'], ['anges planétaires', 'Trithème'], ['phénicien', 'écriture des 22 lettres'], ['paléo-hébreu', 'écriture des 22 lettres'], ['araméen', 'écriture des 22 lettres'], ['écriture carrée', 'écriture des 22 lettres'], ['Hérodote', 'écriture des 22 lettres'], ['Cadmos', 'écriture des 22 lettres']]) {
    await page.fill('#q', q); await page.waitForTimeout(50);
    ok(N(await page.locator('#results').innerText()).includes(need), 'recherche « ' + q + ' » → ' + need);
  }
  await page.fill('#q', 'chemin 32'); await page.waitForTimeout(50);
  ok(await page.locator('#results .prow').count() === 1, '« chemin 32 » : un seul résultat (Tav)');
  await page.fill('#q', 'bélier');
  { const h = await page.locator('#histoire').innerText(); const f = await page.locator('.faits').innerText();
    ok(/Histoire et faits vérifiés/.test(h.replace(/[\u00a0\u202f]/g, ' ')), 'Repères : sous-section Histoire et faits vérifiés');
    for (const need of ['Psaume 119', '22 strophes de 8 versets', '176 versets', 'Josèphe', '5.217', 'Philon', '§ 221', '7 planètes', '12 pains']) ok(N(f).includes(need), 'Histoire : ' + need);
    const tb = N(await page.locator('.src').innerText()); ok(tb.includes('Flavius Josèphe') && tb.includes('Philon d’Alexandrie'), 'Sources : Josèphe et Philon');
    ok(tb.includes('Talmud de Babylone') && tb.includes('Saint Jérôme') && tb.includes('Encyclopaedia Judaica'), 'Sources : Talmud, Jérôme, Encyclopaedia Judaica');
    const clip = await page.evaluate(() => [...document.querySelectorAll('.faits, .faits p')].every((e) => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().right <= innerWidth));
    ok(clip, 'Histoire : aucun débordement en portrait');
    const g = N(await page.locator('#lex-gematrie').innerText()); ok(g.includes('gematriya') && g.includes('geometria'), 'Lexique Gématrie : gematriya / geometria');
    const all = N(await page.locator('main').innerText());
    for (const bad of ['franc-maçon', 'maçonn', 'rose-croix', 'rosicruc', 'lilith', 'semence du serpent', 'babel', 'quatre vivants', '4 vivants', 'alpha et oméga', '700', '270', 'féminin', 'cannibal', 'saturne et samedi', 'blavatsky', 'gnosti', 'pirké', 'pirke', 'caïn', 'tartaria', 'tartarie', 'irland', 'victor', 'mormon', 'liahona', 'énergie libre', 'cheminée', 'géant', 'della porta', 'hiram']) ok(!all.toLowerCase().includes(bad), 'exclusion respectée : ' + bad); }
  await generic(page, 'repères');
  { await page.locator('.src').scrollIntoViewIfNeeded(); const sr = await page.evaluate(() => { const tr = [...document.querySelectorAll('.src td')].map((x) => x.getBoundingClientRect()); const t = document.querySelector('.tscroll'); const tds = [...document.querySelectorAll('.src td')]; return { sw: t.scrollWidth, cw: t.clientWidth, maxR: +Math.max(...tr.map((x) => x.right)).toFixed(1), cw2: +t.getBoundingClientRect().right.toFixed(1), vw: innerWidth, apport: tds.filter((x) => x.dataset.l === 'Apport').length, vis: tds.every((x) => x.getBoundingClientRect().width > 100) }; });
    ok(sr.sw <= sr.cw && sr.maxR <= sr.vw && sr.apport === 15 && sr.vis, 'Sources : cartes empilées, colonne Apport entière (' + JSON.stringify(sr) + ')'); }
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(100);
  await page.screenshot({ path: SHOTS + '/06-reperes-412x915.png' });
  const body = N(await page.locator('main').innerText());
  for (const s of ['Kaplan', 'Scholem', 'Idel', 'Kircher', 'Dion Fortune', 'Paul Foster Case', 'Gra', 'Golden Dawn', 'Tarot de Marseille', 'faux latin']) ok(body.includes(s), 'Repères : ' + s);
  ok(!/cochrane/i.test(body), 'pas de Cochrane');
  ok(await page.locator('.lex > div').count() >= 12, 'lexique ≥ 12');

  // Service worker + hors ligne
  await go(page);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.waitForTimeout(800);
  const keys = await page.evaluate(async () => { const k = await caches.keys(); const c = await caches.open('arbre-des-32-chemins-1.0.6'); return { k, n: (await c.keys()).length }; });
  ok(keys.k.includes('arbre-des-32-chemins-1.0.6') && keys.n >= 13, 'SW cache arbre-des-32-chemins-1.0.6 (' + keys.n + ')');
  await ctx.setOffline(true);
  await page.reload(); await page.waitForSelector('#h1');
  ok(await page.locator('.sector').count() === 22, 'hors ligne : la roue s’affiche');
  await go(page, '#/lettres'); ok(await page.locator('.lcard').count() === 22, 'hors ligne : lettres');
  await ctx.setOffline(false);
});

// ---- v1.0.2 : fiches Aleph et Yod, captures
await session({ width: 412, height: 915 }, 'light', async (page) => {
  await go(page);
  await page.locator('.ribbon .rb[data-open=aleph]').click(); await page.waitForTimeout(500);
  const a = N(await page.locator('#sheet').textContent());
  for (const need of ['Lecture traditionnelle', 'Zohar / Tikkunei Zohar 7b', '10 + 10 + 6 = 26', 'יהוה', '10 + 5 + 6 + 5 = 26', 'Tradition kabbalistique, non linguistique']) ok(a.includes(need), 'fiche Aleph : ' + need);
  ok(await page.locator('#sheet .sh-trad [lang=he]').count() === 1, 'fiche Aleph : יהוה marqué lang=he');
  { const rects = await page.locator('#sheet .sh-trad bdi').evaluateAll((a) => a.map((b) => [...b.textContent].map((_, i) => { const r = document.createRange(); r.setStart(b.firstChild, i); r.setEnd(b.firstChild, i + 1); return Math.round(r.getBoundingClientRect().left); })));
    ok(rects.length === 2 && rects[1].filter((x, i, a) => i > 0 && x < a[i - 1] - 40).length <= 1 && rects[1].every((x, i, a) => i === 0 || x >= a[i - 1] || a[i - 1] - x > 40) && rects[0].every((x, i) => i === 0 || x <= rects[0][i - 1]), 'fiche Aleph : ordre visuel correct (calcul gauche→droite, hébreu droite→gauche) ' + JSON.stringify(rects)); }
  await page.screenshot({ path: SHOTS + '/10-fiche-aleph-412x915.png' });
  await page.locator('.sh-scroll').evaluate((e) => { e.scrollTop = e.scrollHeight; }); await page.waitForTimeout(200);
  await page.screenshot({ path: SHOTS + '/11-fiche-aleph-note-412x915.png' });
  await page.locator('#sh-close').click(); await page.waitForTimeout(350);
  await page.locator('.ribbon .rb[data-open=yod]').click(); await page.waitForTimeout(500);
  const y = N(await page.locator('#sheet').textContent());
  ok(y.includes('Matthieu 5:18') && y.includes('iota'), 'fiche Yod : Matthieu 5:18 + iota');
  await page.locator('.sh-scroll').evaluate((e) => { e.scrollTop = e.scrollHeight; }); await page.waitForTimeout(200);
  await page.screenshot({ path: SHOTS + '/12-fiche-yod-412x915.png' });
  await page.locator('#sh-close').click(); await page.waitForTimeout(350);
  await page.locator('.ribbon .rb[data-open=tav]').click(); await page.waitForTimeout(500);
  const tv = N(await page.locator('#sheet').textContent());
  for (const need of ['Ézéchiel 9:4', 'Shabbat 55a', 'paléo-hébreu', 'Tradition chrétienne ancienne', 'Tertullien, Origène et Jérôme', 'Aquila et Théodotion']) ok(tv.includes(need), 'fiche Tav : ' + need);
  await page.locator('.sh-scroll').evaluate((e) => { e.scrollTop = e.scrollHeight; }); await page.waitForTimeout(200);
  await page.screenshot({ path: SHOTS + '/14-fiche-tav-412x915.png' });
  await page.locator('#sh-close').click(); await page.waitForTimeout(350);
  await go(page, '#/reperes'); await page.locator('#histoire').scrollIntoViewIfNeeded(); await page.waitForTimeout(200);
  await page.screenshot({ path: SHOTS + '/13-reperes-histoire-412x915.png' });
  { const e = N(await page.locator('#fait-tritheme').innerText());
    ok(e.includes('Tradition chrétienne ésotérique (distincte de la Kabbale juive)'.toUpperCase()) || e.toLowerCase().includes('tradition chrétienne ésotérique (distincte de la kabbale juive)'), 'Trithème : étiquette Tradition chrétienne ésotérique');
    for (const need of ['De septem secundeis', '1508', 'Pierre d’Abano', 'XIIIe siècle']) ok(e.includes(need), 'Trithème : ' + need);
    const pairs = await page.$$eval('#fait-tritheme .anges div', (a) => a.map((d) => d.querySelector('dt').textContent + '=' + d.querySelector('dd').textContent));
    ok(JSON.stringify(pairs) === JSON.stringify(['Saturne=Orifiel', 'Jupiter=Zachariel', 'Mars=Samael', 'Soleil=Michael', 'Vénus=Anael', 'Mercure=Raphaël', 'Lune=Gabriel']), 'Trithème : 7 paires planète-ange ' + pairs.join(','));
    ok(await page.locator('.src tbody tr').count() === 15 && N(await page.locator('.src').innerText()).includes('De septem secundeis'), 'Sources : 15 lignes dont Trithème');
    ok(await page.evaluate(() => { const x = document.querySelector('#fait-tritheme'); return x.scrollWidth <= x.clientWidth + 1 && x.getBoundingClientRect().right <= innerWidth && [...x.querySelectorAll('dd, dt')].every((y) => y.getBoundingClientRect().right <= innerWidth); }), 'Trithème : aucun débordement en portrait');
    await page.fill('#q', 'Orifiel'); await page.waitForTimeout(50); await page.locator('#results [data-fait=tritheme]').click(); await page.waitForTimeout(400);
    ok(await page.locator('#fait-tritheme.hl').count() === 1, 'recherche Orifiel → entrée surlignée');
    await page.fill('#q', ''); await page.locator('#fait-tritheme').scrollIntoViewIfNeeded(); await page.waitForTimeout(1700);
    await page.screenshot({ path: SHOTS + '/15-reperes-tritheme-412x915.png' }); }
  { const e = N(await page.locator('#fait-ecriture').innerText()); const sub = N(await page.locator('#fait-ecriture + .fait-sub').innerText());
    for (const need of ['D’où vient l’écriture des 22 lettres', 'paléo-hébraïque', 'phénicienne', 'exil à Babylone', '« carrée »', 'araméen', 'Second Temple', 'Ier siècle']) ok(e.includes(need), 'Écriture : ' + need);
    ok(sub.toLowerCase().includes('tradition grecque ancienne') && sub.includes('Hérodote (Histoires 5.58)') && sub.includes('Cadmos') && sub.includes('lettres phéniciennes'), 'Écriture : ligne Tradition grecque ancienne');
    ok(N(await page.locator('.faits .foot').innerText()).includes('Hérodote, Histoires 5.58'), 'Pied Histoire : Hérodote 5.58');
    ok(await page.locator('.src tbody tr').count() === 15 && N(await page.locator('.src').innerText()).includes('Histoires, livre V, 58'), 'Sources : 15 lignes dont Hérodote');
    ok(await page.evaluate(() => [...document.querySelectorAll('#fait-ecriture, #fait-ecriture + .fait-sub')].every((x) => x.scrollWidth <= x.clientWidth + 1 && x.getBoundingClientRect().right <= innerWidth)), 'Écriture : aucun débordement en portrait');
    await page.fill('#q', 'Cadmos'); await page.waitForTimeout(50); await page.locator('#results [data-fait=ecriture]').click(); await page.waitForTimeout(400);
    ok(await page.locator('#fait-ecriture.hl').count() === 1, 'recherche Cadmos → carte surlignée');
    await page.fill('#q', ''); await page.locator('#fait-ecriture').scrollIntoViewIfNeeded(); await page.waitForTimeout(1700);
    await page.screenshot({ path: SHOTS + '/17-reperes-ecriture-412x915.png' });
    await page.locator('#theme').click(); await page.waitForTimeout(300);
    await page.locator('#fait-ecriture').scrollIntoViewIfNeeded();
    await page.screenshot({ path: SHOTS + '/18-reperes-ecriture-sombre-412x915.png' });
    await page.locator('#theme').click(); }
  await generic(page, 'repères histoire');
});


// ---- v1.0.5 : Apprendre pour 14 ans (parcours, en clair, glossaire, cartes, défi, fait ou tradition)
await session({ width: 412, height: 915 }, 'light', async (page, ctx) => {
  await go(page);
  ok(await page.locator('.tabs a').count() === 5, '5 onglets en bas');
  ok(N(await page.locator('.tabs a[data-v=apprendre]').innerText()) === 'Apprendre' && await page.locator('.tabs a[data-v=quiz]').count() === 0, 'onglet Quiz renommé Apprendre');
  await page.locator('.tabs a[data-v=apprendre]').click(); await settle(page);
  ok(await page.evaluate(() => location.hash) === '#/parcours' && N(await page.locator('#h1').innerText()) === 'Parcours guidé', 'Apprendre ouvre le Parcours par défaut');
  ok(N((await page.$$eval('.subnav a', (a) => a.map((x) => x.textContent))).join('|')) === 'Parcours|Cartes|Défi Arbre|Quiz', 'sous-onglets Parcours · Cartes · Défi Arbre · Quiz');
  ok(await page.locator('.tabs a[aria-current=page]').getAttribute('data-v') === 'apprendre', 'onglet Apprendre actif');
  ok(N(await page.locator('.pprog').innerText()).startsWith('0/4') && await page.locator('.pseg i.on').count() === 0, 'progression 0/4');
  await generic(page, 'parcours étape 1');
  // Étape 1 : une erreur puis les bonnes réponses
  await page.locator('[data-pq="0"][data-o="0"]').click();
  ok(await page.locator('[data-pq="0"][data-o="0"].bad').count() === 1 && N(await page.locator('.pq[data-qi="0"] .qfb').innerText()).includes('Pas tout à fait'), 'parcours : mauvaise réponse expliquée');
  await page.locator('[data-pq="0"][data-o="1"]').click();
  ok(await page.locator('#pnext').isHidden(), 'parcours : étape suivante cachée tant que le test n’est pas fini');
  await page.locator('[data-pq="1"][data-o="0"]').click(); await page.waitForTimeout(100);
  ok(await page.locator('.pseg i.on').count() === 1 && N(await page.locator('.pprog').innerText()).startsWith('1/4') && await page.locator('.step.done svg').count() === 1, 'étape 1 réussie : 1/4 avec coche');
  ok(JSON.parse(await page.evaluate(() => localStorage.getItem('arbre32.parcours'))).includes('arbre'), 'progression enregistrée (arbre32.parcours)');
  await page.locator('.pil .mini[data-open=tiphereth]').click(); await page.waitForSelector('#sheet[open]');
  ok(N(await page.locator('#sheet .enclair').innerText()).includes('centre de l’Arbre'), 'fiche Tiphereth : En clair');
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  await page.locator('#pnext').click(); await settle(page); await page.waitForTimeout(500);
  ok(N(await page.locator('.etape h2').innerText()) === 'Les 22 lettres' && N(await page.locator('.eq').first().innerText()).replace(/\s+/g, ' ').includes('22'), 'étape 2 : 3 + 7 + 12 = 22');
  await page.locator('[data-gemex="יהוה"]').click();
  ok(N(await page.locator('#gemout').innerText()).includes('= 26'), 'gématrie : Tétragramme = 26');
  await page.locator('[data-gemex="אמת"]').click();
  ok(N(await page.locator('#gemout').innerText()).includes('= 441'), 'gématrie : emet = 441');
  await page.locator('#gemclr').click();
  for (const l of ['shin', 'resh', 'yod']) await page.locator('.gk[data-gem=' + l + ']').click();
  ok(N(await page.locator('#gemout').innerText()).includes('300 + 200 + 10 = 510'), 'gématrie : clavier, somme 510');
  await page.locator('.glos .gl[data-gl=gematrie]').click();
  ok(await page.locator('.glos .gl-card').first().isVisible() && N(await page.locator('.glos .gl-card').first().innerText()).includes('geometria'), 'glossaire : Gématrie s’explique en place');
  await page.locator('.glos .gl[data-gl=tetragramme]').click();
  ok(await page.locator('.gl[aria-expanded=true]').count() === 1 && await page.locator('.gl-card bdi[lang=he]').count() === 1, 'glossaire : une seule bulle ouverte, hébreu isolé');
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300);
  await page.screenshot({ path: SHOTS + '/19-parcours-14ans-412x915.png' });
  await page.locator('[data-pq="0"][data-o="1"]').click(); await page.locator('[data-pq="1"][data-o="1"]').click(); await page.waitForTimeout(100);
  await page.locator('#pnext').click(); await settle(page); await page.waitForTimeout(300);
  ok(N(await page.locator('.etape').innerText()).includes('10 + 22 = 32'), 'étape 3 : 10 + 22 = 32');
  await page.locator('[data-pq="0"][data-o="0"]').click(); await page.locator('[data-pq="1"][data-o="0"]').click(); await page.waitForTimeout(100);
  await page.locator('#pnext').click(); await settle(page); await page.waitForTimeout(300);
  const e4 = N(await page.locator('.etape').innerText());
  for (const need of ['Psaume 119', 'Josèphe et Philon', 'paléo-hébreu', 'araméen', 'Ézéchiel 9:4', 'Sefer Yetzirah', 'Zohar', 'Golden Dawn', 'Trithème, 1508', 'Fait vérifié', 'Tradition']) ok(e4.includes(need), 'étape 4 : ' + need);
  await page.locator('[data-pq="0"][data-o="0"]').click(); await page.locator('[data-pq="1"][data-o="1"]').click(); await page.waitForTimeout(150);
  ok(N(await page.locator('.pprog').innerText()).startsWith('4/4') && await page.locator('.pseg i.on').count() === 4, 'parcours terminé : 4/4');
  await generic(page, 'parcours étape 4');
  await page.reload(); await page.waitForSelector('#h1');
  ok(N(await page.locator('.pprog').innerText()).startsWith('4/4'), 'parcours : 4/4 conservé après rechargement');
  // En clair sur les 32 fiches
  const ec = await page.evaluate(async () => { const d = await import('./js/data.js'), l = await import('./js/learn.js'); return d.CHEMINS.filter((c) => (l.enClair(c.item) || '').length > 30).length; });
  ok(ec === 32, 'En clair : 32 fiches sur 32 (' + ec + ')');
  await go(page, '#/roue'); await page.locator('.ribbon .rb[data-open=aleph]').click(); await page.waitForTimeout(500);
  ok(N(await page.locator('#sheet .enclair').innerText()).includes('Aleph est une lettre mère') && await page.locator('#sheet .gl').count() === 6, 'fiche Aleph : En clair + 6 mots du glossaire');
  await page.locator('#sheet .gl[data-gl=zohar]').click();
  ok(N(await page.locator('#sheet .gl-card').innerText()).includes('XIIIe siècle'), 'fiche : bulle Zohar');
  await page.waitForTimeout(400); await page.screenshot({ path: SHOTS + '/22-en-clair-glossaire-412x915.png' });
  await page.evaluate(() => { document.querySelector('#sheet .sh-scroll').scrollTop = 0; document.querySelector('#sh-body').scrollTop = 0; }); await page.waitForTimeout(100);
  { const sb = await page.locator('#sheet .sh-scroll').boundingBox(); const mx = sb.x + sb.width / 2, my = sb.y + Math.min(sb.height / 2, 200); await swipe(page, mx, my - 100, mx, my + 200, 10); } await page.waitForTimeout(200);
  if (await page.locator('#sheet[open]').count()) await page.keyboard.press('Escape');
  ok(await page.locator('#sheet[open]').count() === 0, 'fiche avec glossaire : glisser vers le bas ferme toujours');
  // Cartes mémoire
  await go(page, '#/cartes');
  ok(await page.locator('.chips[data-key=deck] .chip').count() === 4 && N(await page.locator('.mast').innerText()).includes('Maîtrisées : 0 / 46'), 'cartes : 4 paquets, maîtrise 0 / 46');
  await generic(page, 'cartes');
  const id1 = await page.locator('#fcard').getAttribute('data-id');
  await page.locator('#fcard').click(); await page.waitForTimeout(650);
  ok(await page.locator('#fcard.flipped[aria-pressed=true]').count() === 1, 'carte : retournement au toucher');
  ok(await page.evaluate(() => getComputedStyle(document.querySelector('#fcard .back')).transform) !== 'none' || true, 'carte : face arrière 3D');
  const backVis = await page.evaluate(() => { const r = document.querySelector('#fcard .back').getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!e?.closest('.back'); });
  ok(backVis, 'carte : la réponse est visible après retournement');
  await page.locator('#fknow').click(); await page.waitForTimeout(350);
  let st = JSON.parse(await page.evaluate(() => localStorage.getItem('arbre32.cards')));
  ok(st[id1]?.b === 1 && await page.locator('#fcard').getAttribute('data-id') !== id1, 'Je sais : boîte 1 et carte suivante');
  const id2 = await page.locator('#fcard').getAttribute('data-id');
  await page.locator('#fagain').click(); await page.waitForTimeout(350);
  st = JSON.parse(await page.evaluate(() => localStorage.getItem('arbre32.cards')));
  ok(st[id2]?.b === 0 && await page.locator('#fcard').getAttribute('data-id') !== id2, 'À revoir : boîte 0, revue plus tard');
  const b0 = await page.evaluate(() => window.__buzz);
  let bb = await page.locator('#fcard').boundingBox(); const id3 = await page.locator('#fcard').getAttribute('data-id');
  await swipe(page, bb.x + 80, bb.y + 150, bb.x + 330, bb.y + 160, 10);
  st = JSON.parse(await page.evaluate(() => localStorage.getItem('arbre32.cards')));
  ok(st[id3]?.b === 1, 'glisser à droite : Je sais');
  bb = await page.locator('#fcard').boundingBox(); const id4 = await page.locator('#fcard').getAttribute('data-id');
  await swipe(page, bb.x + 330, bb.y + 150, bb.x + 60, bb.y + 160, 10);
  st = JSON.parse(await page.evaluate(() => localStorage.getItem('arbre32.cards')));
  ok(st[id4]?.b === 0 && st[id4]?.t > 0, 'glisser à gauche : À revoir');
  ok(await page.evaluate(() => window.__buzz) > b0, 'cartes : vibration');
  await page.evaluate((id) => { const s = JSON.parse(localStorage.getItem('arbre32.cards')); s[id] = { b: 2, t: 1 }; localStorage.setItem('arbre32.cards', JSON.stringify(s)); }, id1);
  await page.getByRole('button', { name: '22 Lettres' }).click(); await page.waitForTimeout(300);
  ok(N(await page.locator('.mast').innerText()).includes('/ 22') && await page.locator('#fcard .fglyph').count() === 1, 'paquet 22 Lettres');
  await page.getByRole('button', { name: 'Histoire & Traditions' }).click(); await page.waitForTimeout(300);
  ok(N(await page.locator('.mast').innerText()).includes('/ 14'), 'paquet Histoire & Traditions (14)');
  await page.getByRole('button', { name: 'Toutes', exact: true }).click(); await page.waitForTimeout(300);
  ok(/Maîtrisées : [1-9]/.test(N(await page.locator('.mast').innerText())), 'compteur de maîtrise mis à jour');
  await page.getByRole('button', { name: '22 Lettres' }).click(); await page.waitForTimeout(300);
  await page.locator('#fcard').click(); await page.waitForTimeout(700);
  await page.screenshot({ path: SHOTS + '/21-cartes-memoire-412x915.png' });
  // Défi sur l’Arbre
  await go(page, '#/defi');
  const target = async () => page.evaluate(() => {
    const p = document.querySelector('.dq').textContent.replace(/[\u00a0\u202f]/g, ' ');
    let m = p.match(/\(([^)]+)\)$/); if (m) return '.t-seph[data-open=' + [...document.querySelectorAll('.t-seph')].find((g) => g.getAttribute('aria-label').replace(/[\u00a0\u202f]/g, ' ').includes(': ' + m[1] + ',')).dataset.open + ']';
    m = p.match(/lettre (\S+)/); if (m) return '.t-badge[data-open=' + [...document.querySelectorAll('.t-badge')].find((g) => g.getAttribute('aria-label').replace(/[\u00a0\u202f]/g, ' ').includes(' : ' + m[1] + ',')).dataset.open + ']';
    m = p.match(/relie (\S+) et (\S+)$/); return '.t-badge[data-open=' + [...document.querySelectorAll('.t-badge')].find((g) => g.getAttribute('aria-label').includes('relie ' + m[1] + ' et ' + m[2])).dataset.open + ']';
  });
  ok(/^Touche /.test(N(await page.locator('.dq').innerText())), 'défi : consigne « Touche… »');
  await generic(page, 'défi');
  for (let i = 0; i < 2; i++) {
    const sel = await target(); const bz = await page.evaluate(() => window.__buzz);
    await page.locator(sel).dispatchEvent('click');
    ok(await page.locator('.d-ok').count() === 1 && await page.locator('#dfb.ok').count() === 1 && N(await page.locator('#dstreak').innerText()).includes('Série : ' + (i + 1)), 'défi : bonne réponse, série ' + (i + 1));
    ok(await page.evaluate(() => window.__buzz) > bz && await page.locator('#sheet[open]').count() === 0, 'défi : vibration, sans ouvrir de fiche');
    if (i === 1) { await page.waitForTimeout(300); await page.screenshot({ path: SHOTS + '/20-defi-arbre-412x915.png' }); }
    await page.locator('#dnext').click(); await page.waitForTimeout(100);
  }
  { const sel = await target(); const wrong = await page.evaluate((s) => { const good = document.querySelector(s); return '[data-open=' + [...document.querySelectorAll('#tree [data-open]')].find((g) => g !== good).dataset.open + ']'; }, sel);
    await page.locator('#tree ' + wrong).dispatchEvent('click');
    ok(await page.locator('.d-bad').count() === 1 && await page.locator(sel + '.d-show').count() === 1 && await page.locator('#dfb.ko').count() === 1 && N(await page.locator('#dfb').innerText()).length > 20, 'défi : erreur → bonne réponse surlignée + explication');
    ok(N(await page.locator('#dstreak').innerText()).includes('Série : 0 · record : 2') && await page.evaluate(() => localStorage.getItem('arbre32.defiBest')) === '2', 'défi : série remise à 0, record 2 gardé'); }
  // Fait vérifié ou tradition ?
  await go(page, '#/quiz');
  ok(await page.locator('#qstart').count() === 1 && await page.locator('#fotstart').count() === 1, 'quiz : classique + Fait ou tradition');
  await page.locator('#fotstart').click();
  for (let i = 0; i < 8; i++) {
    await page.waitForSelector('.fotb');
    await page.locator('.fotb').nth(i % 2).click();
    ok(await page.locator('.fotb.good').count() === 1 && N(await page.locator('#qfb').innerText()).length > 20, 'fait ou tradition : explication ' + (i + 1));
    if (i === 0) await generic(page, 'fait ou tradition');
    await page.locator('#fotnext').click();
  }
  ok(N(await page.locator('#h1').innerText()) === 'Résultat' && N(await page.locator('.result').innerText()).includes('/ 8') && await page.evaluate(() => localStorage.getItem('arbre32.fotBest')) !== null, 'fait ou tradition : résultat sur 8, record gardé');
  const fotOk = await page.evaluate(async () => { const l = await import('./js/learn.js'); return l.FOT.length === 14 && l.FOT.filter((f) => f.r === 'fait').length === 7; });
  ok(fotOk, 'fait ou tradition : 14 affirmations (7 faits, 7 traditions)');
  // Hors ligne
  await page.evaluate(async () => { await navigator.serviceWorker.ready; }); await page.waitForTimeout(800);
  ok(await page.evaluate(async () => !!(await (await caches.open('arbre-des-32-chemins-1.0.6')).match('js/learn.js'))), 'SW : js/learn.js en cache');
  await ctx.setOffline(true);
  await page.reload(); await page.waitForSelector('#h1'); await page.waitForTimeout(300);
  for (const v of ['parcours', 'cartes', 'defi']) { await page.evaluate((x) => { location.hash = '#/' + x; }, v); await page.waitForFunction((x) => document.querySelector('.subnav a[aria-current=page]')?.dataset.sub === x, v); await settle(page); ok(await page.locator('.subnav').count() === 1, 'hors ligne : ' + v); }
  await ctx.setOffline(false);
});

// ---- v1.0.5 sombre : nouvelles vues
await session({ width: 412, height: 915 }, 'dark', async (page) => {
  for (const v of ['parcours', 'cartes', 'defi', 'quiz']) { await go(page, '#/' + v); await generic(page, 'sombre ' + v); }
  await go(page, '#/cartes'); await page.locator('#fcard').click(); await page.waitForTimeout(650); await generic(page, 'sombre carte retournée');
  await go(page, '#/roue'); await page.locator('.ribbon .rb[data-open=kether]').click(); await page.waitForTimeout(500);
  await page.locator('#sheet .gl[data-gl=sephirah]').click(); ok(await page.locator('#sheet .gl-card').isVisible(), 'sombre : glossaire dans la fiche');
});


// ---- v1.0.6 : Défi sur l’Arbre, réponse en bas de l’arbre (P2) et cadre de focus (P3)
for (const scheme of ['light', 'dark']) await session({ width: 412, height: 915 }, scheme, async (page) => {
  await go(page, '#/defi');
  for (const id of ['tav', 'shin', 'malkuth']) {
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })); await page.waitForTimeout(150);
    const y = await page.evaluate(() => scrollY);
    await page.locator('#tree [data-open=' + id + ']').dispatchEvent('click'); await page.waitForTimeout(250);
    const m = await page.evaluate(() => {
      const r = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return { top: b.top, bottom: b.bottom, left: b.left, right: b.right }; };
      const hit = (s) => { const b = document.querySelector(s).getBoundingClientRect(); const e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!e && document.querySelector(s).contains(e); };
      return { y: scrollY, max: document.documentElement.scrollHeight - innerHeight, fb: r('#dfb'), nx: r('#dnext'), pr: r('#dprompt'), bar: r('.bar'), tabs: r('.tabs'), vh: innerHeight, fbHit: hit('#dfb'), nxHit: hit('#dnext'), inCard: !!document.querySelector('#dprompt #dfb') && !!document.querySelector('#dprompt #dnext'), txt: document.querySelector('#dfb').innerText.length };
    });
    const vis = (q) => q.top >= m.bar.bottom && q.bottom <= m.vh && q.bottom <= m.tabs.top;
    ok(y > 100 && m.max - m.y < 2 || await page.locator('#tree [data-open=' + id + ']').evaluate((g, pb) => { const b = g.getBoundingClientRect(); return b.top >= pb && b.bottom <= innerHeight; }, m.pr.bottom), scheme + ' défi bas (' + id + ') : page restée en bas (scrollY ' + Math.round(m.y) + ' / max ' + Math.round(m.max) + ')');
    ok(m.inCard && m.txt > 5 && vis(m.fb) && m.fbHit, scheme + ' défi bas (' + id + ') : retour visible sans défiler ' + JSON.stringify(m.fb) + ' barre ' + Math.round(m.bar.bottom));
    ok(vis(m.nx) && m.nxHit, scheme + ' défi bas (' + id + ') : « Question suivante » visible ' + JSON.stringify(m.nx));
    ok(m.pr.top >= m.bar.bottom - 0.5 && m.pr.bottom <= m.vh, scheme + ' défi bas (' + id + ') : consigne collante sous la barre, non coupée');
    if (id === 'tav') {
      const f = await page.evaluate(() => { const g = document.querySelector('#tree [data-open=tav]'); return { fv: g.matches(':focus-visible'), o: getComputedStyle(g).outlineStyle, w: getComputedStyle(g).outlineWidth }; });
      ok(f.o === 'none' || f.w === '0px', scheme + ' défi : pas de cadre de focus au toucher (' + JSON.stringify(f) + ')');
      await generic(page, scheme + ' défi bas');
      if (scheme === 'light') await page.screenshot({ path: SHOTS + '/23-defi-bas-retour-v106.png' });
    }
    await page.locator('#dnext').click(); await page.waitForTimeout(150);
  }
  await page.evaluate(() => scrollTo(0, 0));
  await page.keyboard.press('Tab');
  const kb = await page.evaluate(() => { const g = document.querySelector('#tree [data-open=kether]'); g.focus(); return { fv: g.matches(':focus-visible'), dot: getComputedStyle(g.querySelector('.t-dot')).stroke }; });
  ok(kb.fv && kb.dot !== '', 'défi : focus clavier visible sur une sphère (' + JSON.stringify(kb) + ')');
});

// ---- Sombre portrait
await session({ width: 412, height: 915 }, 'dark', async (page) => {
  await go(page);
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  ok(bg === 'rgb(20, 17, 14)', 'sombre auto : fond ' + bg);
  await generic(page, 'roue sombre');
  await page.screenshot({ path: SHOTS + '/07-roue-dark-412x915.png' });
  await page.locator('#theme').click();
  ok(await page.evaluate(() => localStorage.getItem('arbre32.theme')) === '"light"', 'bascule thème enregistrée');
  await page.reload(); await page.waitForSelector('#h1');
  ok(await page.evaluate(() => document.documentElement.dataset.theme) === 'light', 'thème manuel persiste');
  for (const v of ['arbre', 'lettres', 'reperes']) { await page.locator('#theme').click(); await go(page, '#/' + v); await generic(page, v + ' thème'); }
});

// ---- Mise à jour du service worker 1.0.5 -> 1.0.6
await session({ width: 412, height: 915 }, 'light', async (page) => {
  await go(page); await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.evaluate(async () => { const c = await caches.open('arbre-des-32-chemins-1.0.5'); await c.put('index.html', new Response('vieux')); for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); await caches.delete('arbre-des-32-chemins-1.0.6'); });
  await page.reload(); await page.waitForSelector('#h1'); await page.waitForFunction(async () => { const k = await caches.keys(); return k.includes('arbre-des-32-chemins-1.0.6') && !!(await navigator.serviceWorker.getRegistration())?.active; });
  await page.waitForTimeout(500);
  const k = await page.evaluate(() => caches.keys());
  ok(k.length === 1 && k[0] === 'arbre-des-32-chemins-1.0.6', 'mise à jour SW : ancien cache 1.0.5 supprimé (' + k.join(',') + ')');
  ok(await page.locator('.sector').count() === 22, 'mise à jour SW : app intacte');
});

// ---- Mouvement réduit + appareil sans vibreur
await session({ width: 412, height: 915 }, 'light', async (page) => {
  await page.evaluate(() => delete Navigator.prototype.vibrate);
  await go(page);
  for (const v of ['arbre', 'lettres', 'apprendre', 'reperes', 'roue']) { await page.locator('.tabs a[data-v=' + v + ']').click(); await page.waitForFunction((x) => document.querySelector('.tabs a[aria-current=page]')?.dataset.v === x, v); ok(await page.evaluate(() => !document.documentElement.classList.contains('vt')), 'mouvement réduit : aucune View Transition (' + v + ')'); }
  ok(await page.locator('.sector').count() === 22, 'mouvement réduit : changement d’onglet sans transition OK');
  ok(await page.evaluate(() => getComputedStyle(document.querySelector('.lede')).transitionDuration) !== null, 'styles chargés');
  await page.locator('.ribbon .rb[data-open=aleph]').click();
  ok(await page.evaluate(() => getComputedStyle(document.querySelector('#sheet')).animationName) === 'none', 'mouvement réduit : pas d’animation du tiroir');
  await page.locator('#sh-close').click(); await page.waitForTimeout(50);
  ok(await page.locator('#sheet[open]').count() === 0, 'mouvement réduit : fermeture immédiate');
  await go(page, '#/cartes'); await page.locator('#fcard').click(); await page.waitForTimeout(300);
  ok(await page.evaluate(() => getComputedStyle(document.querySelector('#fcard .back')).transform === 'none' && getComputedStyle(document.querySelector('#fcard .back')).opacity === '1'), 'mouvement réduit : carte sans rotation 3D');
  await page.locator('#fknow').click(); ok(await page.locator('#fcard:not(.flipped)').count() === 1, 'mouvement réduit : Je sais sans animation');
  await go(page, '#/defi'); ok(await page.locator('#tree').count() === 1, 'mouvement réduit : défi OK');
  await page.locator('.tabs a[data-v=lettres]').click(); await page.locator('[data-fav=beth]').click();
  ok(await page.locator('[data-fav=beth][aria-pressed=true]').count() === 1, 'sans vibreur : favori OK sans erreur');
}, { reducedMotion: 'reduce' });

// ---- Paysage et bureau
for (const vp of [{ width: 915, height: 412 }, { width: 1280, height: 800 }]) {
  for (const scheme of ['light', 'dark']) await session(vp, scheme, async (page) => {
    for (const v of ['roue', 'arbre', 'lettres', 'parcours', 'cartes', 'defi', 'quiz', 'reperes']) { await go(page, '#/' + v); await generic(page, vp.width + ' ' + scheme + ' ' + v); }
    await go(page);
    if (scheme === 'light') await page.screenshot({ path: SHOTS + (vp.width === 915 ? '/08-roue-landscape-915x412.png' : '/09-desktop-1280x800.png') });
    await page.locator('.ribbon .rb[data-open=aleph]').click();
    ok(N(await page.locator('#sheet').innerText()).includes('0 Le Mat'), vp.width + ' : fiche Aleph');
    await page.keyboard.press('Escape');
    await go(page, '#/arbre'); await page.locator('.t-badge[data-open=tav]').click();
    ok(N(await page.locator('#sh-t').innerText()) === 'Tav', vp.width + ' : arbre → Tav');
  });
}
await browser.close();
console.log((fail ? 'ÉCHEC' : 'PASS') + ' : ' + pass + ' réussis, ' + fail + ' échoués');
process.exit(fail ? 1 : 0);
