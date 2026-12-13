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
async function generic(page, tag) {
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))));
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), tag + ' : pas de défilement horizontal');
  const txt = await page.evaluate(() => document.body.innerText);
  ok(!/\p{Extended_Pictographic}/u.test(txt), tag + ' : aucun émoji ' + (txt.match(/\p{Extended_Pictographic}/u) || [''])[0]);
  ok(!/\b(false|null|undefined|NaN)\b/.test(txt), tag + ' : aucun false/null/undefined');
  ok(!/ [:;?!»]/.test(txt) && !/« /.test(txt), tag + ' : espaces insécables FR ' + (txt.match(/.{12} [:;?!»]/) || [''])[0]);
  const small = await page.evaluate(() => [...document.querySelectorAll('button, .tabs a, label.switch, .prow')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.width < 44 || r.height < 44); }).map((e) => e.className || e.id).slice(0, 5));
  ok(small.length === 0, tag + ' : cibles ≥ 44 px ' + small.join(','));
  const ov = await page.evaluate(() => { const bad = []; for (const e of document.querySelectorAll('main button, .tabs a')) { const r = e.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue; const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || x > innerWidth || y < 0 || y > innerHeight) continue; const h = document.elementFromPoint(x, y); if (h && !e.contains(h) && !h.closest('.ribbon, .tabs, .bar, .stage')?.contains(e) && !e.contains(h)) bad.push((e.textContent || '').trim().slice(0, 20) + '→' + (h.className?.baseVal ?? h.className)); } return bad; });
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
  for (const [q, need] of [['aleph', 'Aleph'], ['BŒUF', 'Aleph'], ['boeuf', 'Aleph'], ['400', 'Tav'], ['belier', 'Hé'], ['kether', 'Kether'], ['mat', 'Aleph'], ['gematrie', 'Gématrie']]) {
    await page.fill('#q', q); await page.waitForTimeout(50);
    ok(N(await page.locator('#results').innerText()).includes(need), 'recherche « ' + q + ' » → ' + need);
  }
  await page.fill('#q', 'bélier');
  await generic(page, 'repères');
  await page.screenshot({ path: SHOTS + '/06-reperes-412x915.png' });
  const body = N(await page.locator('main').innerText());
  for (const s of ['Kaplan', 'Scholem', 'Idel', 'Kircher', 'Dion Fortune', 'Paul Foster Case', 'Gra', 'Golden Dawn', 'Tarot de Marseille', 'faux latin']) ok(body.includes(s), 'Repères : ' + s);
  ok(!/cochrane/i.test(body), 'pas de Cochrane');
  ok(await page.locator('.lex > div').count() >= 12, 'lexique ≥ 12');

  // Service worker + hors ligne
  await go(page);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.waitForTimeout(800);
  const keys = await page.evaluate(async () => { const k = await caches.keys(); const c = await caches.open('arbre-des-32-chemins-1.0.0'); return { k, n: (await c.keys()).length }; });
  ok(keys.k.includes('arbre-des-32-chemins-1.0.0') && keys.n >= 12, 'SW cache arbre-des-32-chemins-1.0.0 (' + keys.n + ')');
  await ctx.setOffline(true);
  await page.reload(); await page.waitForSelector('#h1');
  ok(await page.locator('.sector').count() === 22, 'hors ligne : la roue s’affiche');
  await go(page, '#/lettres'); ok(await page.locator('.lcard').count() === 22, 'hors ligne : lettres');
  await ctx.setOffline(false);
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

// ---- Mouvement réduit + appareil sans vibreur
await session({ width: 412, height: 915 }, 'light', async (page) => {
  await page.evaluate(() => delete Navigator.prototype.vibrate);
  await go(page);
  for (const v of ['arbre', 'lettres', 'quiz', 'reperes', 'roue']) { await page.locator('.tabs a[data-v=' + v + ']').click(); await page.waitForFunction((x) => document.querySelector('.tabs a[aria-current=page]')?.dataset.v === x, v); ok(await page.evaluate(() => !document.documentElement.classList.contains('vt')), 'mouvement réduit : aucune View Transition (' + v + ')'); }
  ok(await page.locator('.sector').count() === 22, 'mouvement réduit : changement d’onglet sans transition OK');
  ok(await page.evaluate(() => getComputedStyle(document.querySelector('.lede')).transitionDuration) !== null, 'styles chargés');
  await page.locator('.ribbon .rb[data-open=aleph]').click();
  ok(await page.evaluate(() => getComputedStyle(document.querySelector('#sheet')).animationName) === 'none', 'mouvement réduit : pas d’animation du tiroir');
  await page.locator('#sh-close').click(); await page.waitForTimeout(50);
  ok(await page.locator('#sheet[open]').count() === 0, 'mouvement réduit : fermeture immédiate');
  await page.locator('.tabs a[data-v=lettres]').click(); await page.locator('[data-fav=beth]').click();
  ok(await page.locator('[data-fav=beth][aria-pressed=true]').count() === 1, 'sans vibreur : favori OK sans erreur');
}, { reducedMotion: 'reduce' });

// ---- Paysage et bureau
for (const vp of [{ width: 915, height: 412 }, { width: 1280, height: 800 }]) {
  for (const scheme of ['light', 'dark']) await session(vp, scheme, async (page) => {
    for (const v of ['roue', 'arbre', 'lettres', 'quiz', 'reperes']) { await go(page, '#/' + v); await generic(page, vp.width + ' ' + scheme + ' ' + v); }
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
