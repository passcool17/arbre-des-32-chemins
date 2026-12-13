// Arbre des 32 Chemins : application (routeur, vues, fiche, quiz, recherche).
import { SEPHIROT, LETTRES, CHEMINS, SEPH_BY_ID, LETTRE_BY_ID, GROUPES, PILIERS, LEXIQUE, SOURCES, FAITS, NOTES_LETTRES, cheminById, corrTexte } from './data.js';
import { picto, sym, ICO } from './glyphs.js';
import { makeQuiz } from './quiz.js';

export const VERSION = '1.0.4';
// Micro-retour tactile : jamais d’erreur si non pris en charge.
export const buzz = () => { try { navigator.vibrate?.(10); } catch { /* non pris en charge */ } };
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
// Typographie française : espace fine insécable avant ; ! ?, insécable avant : et », après «.
export const typo = (s) => String(s).replace(/ ([;!?])/g, '\u202F$1').replace(/ ([:»])/g, '\u00A0$1').replace(/« /g, '«\u00A0');
const esc = (s) => typo(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f\u0591-\u05C7]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[’']/g, ' ');

// ---- Stockage local (préfixe arbre32.)
const store = {
  get(k, d) { try { const v = localStorage.getItem('arbre32.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('arbre32.' + k, JSON.stringify(v)); } catch { /* stockage plein ou bloqué */ } },
};
const studied = new Set(store.get('studied', []));
const favs = new Set(store.get('favs', []));
const save = () => { store.set('studied', [...studied]); store.set('favs', [...favs]); updatePill(); };
const updatePill = () => { const p = $('#pill'); p.textContent = studied.size + '/32'; p.setAttribute('aria-label', studied.size + ' chemins étudiés sur 32'); };

// ---- Thème
const root = document.documentElement;
function applyTheme(t) {
  if (t) root.dataset.theme = t; else delete root.dataset.theme;
  const dark = t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const b = $('#theme'); b.innerHTML = dark ? ICO.sun : ICO.moon; b.setAttribute('aria-label', dark ? 'Passer au thème clair' : 'Passer au thème sombre');
  $('meta[name=theme-color]').setAttribute('content', dark ? '#14110E' : '#EFE5CC');
}

// ---- Roue
const STEP = 360 / 22;
const P = (r, deg) => { const a = deg * Math.PI / 180; return [r * Math.cos(a), r * Math.sin(a)]; };
const f1 = (n) => Math.round(n * 10) / 10;
function wedge(r1, r2, a1, a2) {
  const [x1, y1] = P(r2, a1), [x2, y2] = P(r2, a2), [x3, y3] = P(r1, a2), [x4, y4] = P(r1, a1);
  return 'M' + f1(x1) + ' ' + f1(y1) + 'A' + r2 + ' ' + r2 + ' 0 0 1 ' + f1(x2) + ' ' + f1(y2) + 'L' + f1(x3) + ' ' + f1(y3) + 'A' + r1 + ' ' + r1 + ' 0 0 0 ' + f1(x4) + ' ' + f1(y4) + 'Z';
}
const rotText = (r, deg, txt, cls) => { const [x, y] = P(r, deg); let rot = deg + 90; if (deg > 0 && deg < 180) rot += 180; return '<text class="' + cls + '" x="' + f1(x) + '" y="' + f1(y) + '" transform="rotate(' + f1(rot) + ' ' + f1(x) + ' ' + f1(y) + ')" text-anchor="middle" dominant-baseline="central">' + esc(txt) + '</text>'; };
const svgIn = (s, x, y, w) => s.replace('<svg ', '<svg x="' + f1(x - w / 2) + '" y="' + f1(y - w / 2) + '" width="' + w + '" height="' + w + '" ');
// Médaillon : disposition simplifiée en 7 rangées régulières pour des Sephirot grands et bien séparés.
const MED = { kether: [0, -205], chokmah: [115, -137], binah: [-115, -137], chesed: [115, -68], geburah: [-115, -68], tiphereth: [0, 0], netzach: [115, 68], hod: [-115, 68], yesod: [0, 137], malkuth: [0, 205] };
export const MED_R = 29;
const medLines = () => LETTRES.map((l) => { const a = MED[l.de], b = MED[l.a]; return '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>'; }).join('');
// Anneaux (du bord vers le centre) : symboles 496-440 · nom 440-396 · valeur 396-358 · lettre 358-296 · pictogramme 296-250 · médaillon 246.
function wheelSVG() {
  let s = '<svg class="wheel" id="wheel" viewBox="-498 -498 996 996" role="group" aria-label="Diagramme circulaire : 10 Sephirot au centre et 22 lettres autour">';
  s += '<circle class="w-bg" r="494"/>';
  for (const r of [250, 296, 358, 396, 440]) s += '<circle class="w-ring" r="' + r + '"/>';
  LETTRES.forEach((l, i) => {
    const c = -90 + i * STEP, a1 = c - STEP / 2, a2 = c + STEP / 2;
    s += '<g class="sector g-' + l.groupe + '" data-open="' + l.id + '" data-groupe="' + l.groupe + '" role="button" tabindex="0" aria-label="' + esc('Chemin ' + l.c + ' : ' + l.nom + ', ' + l.sens + ', valeur ' + l.val + ', ' + corrTexte(l)) + '">';
    s += '<path class="w-hit" d="' + wedge(250, 494, a1, a2) + '"/>';
    s += '<path class="w-band" d="' + wedge(440, 494, a1, a2) + '"/>';
    s += svgIn(picto(l.picto, 'w-picto'), ...P(273, c), 40);
    const [hx, hy] = P(327, c);
    s += '<text class="w-he" lang="he" x="' + f1(hx) + '" y="' + f1(hy) + '" text-anchor="middle" dominant-baseline="central">' + l.he + '</text>';
    s += rotText(377, c, l.val, 'w-val');
    s += rotText(418, c, l.nom, 'w-name');
    if (l.groupe === 'double') {
      const t = (c + 90) * Math.PI / 180, [x, y] = P(467, c);
      s += svgIn(sym(l.sy.k, 'w-sym sy'), x - 17 * Math.cos(t), y - 17 * Math.sin(t), 30) + svgIn(sym(l.gd.k, 'w-sym gd'), x + 17 * Math.cos(t), y + 17 * Math.sin(t), 30);
    } else s += svgIn(sym(l.corr.k, 'w-sym'), ...P(467, c), 34);
    s += '</g>';
  });
  for (let i = 0; i < 22; i++) { const [x1, y1] = P(250, -90 + (i - .5) * STEP), [x2, y2] = P(494, -90 + (i - .5) * STEP); s += '<line class="w-spoke" x1="' + f1(x1) + '" y1="' + f1(y1) + '" x2="' + f1(x2) + '" y2="' + f1(y2) + '"/>'; }
  s += '<g class="medal"><circle class="m-bg" r="246"/><circle class="m-ring" r="238"/><g class="m-lines">' + medLines() + '</g>';
  for (const se of SEPHIROT) {
    const [x, y] = MED[se.id];
    s += '<g class="m-seph p-' + se.pilier + '" data-open="' + se.id + '" role="button" tabindex="0" aria-label="' + esc('Sephirah ' + se.n + ' : ' + se.nom + ', ' + se.fr) + '"><circle class="m-hit" cx="' + x + '" cy="' + y + '" r="33"/><circle class="m-dot" cx="' + x + '" cy="' + y + '" r="' + MED_R + '"/><text class="m-n" x="' + x + '" y="' + y + '" text-anchor="middle" dominant-baseline="central">' + se.n + '</text></g>';
  }
  return s + '</g></svg>';
}

function viewRoue() {
  const f = store.get('wf', 'tout');
  return '<section class="view roue"><h1 id="h1" class="vh">Roue des 32 Chemins</h1>'
    + '<div class="roue-grid"><div class="stage-wrap"><div class="stage" id="stage">' + wheelSVG() + '</div></div>'
    + '<div class="roue-side"><p class="lede">' + esc('Touchez une Sephirah au centre ou une lettre de la roue pour ouvrir sa fiche.') + '</p>'
    + chips('wf', [['tout', 'Tout'], ['mere', '3 Mères'], ['double', '7 Doubles'], ['simple', '12 Simples'], ['seph', '10 Sephirot']], f, 'Filtrer la roue')
    + '<div class="zoom" role="group" aria-label="Zoom de la roue"><button type="button" class="btn icon" data-z="-1" aria-label="Zoom arrière">' + ICO.minus + '</button><button type="button" class="btn zval" data-z="0" aria-label="Revenir à 100 %">100\u00A0%</button><button type="button" class="btn icon" data-z="1" aria-label="Zoom avant">' + ICO.plus + '</button></div>'
    + '<div class="legend"><span>' + sym('soleil', 'lg') + esc(' Doubles : SY à gauche · GD à droite') + '</span></div>'
    + '<nav class="ribbon" aria-label="Accès rapide aux 32 chemins">' + CHEMINS.map((c) => '<button type="button" class="rb ' + (c.kind === 'seph' ? 'rb-s' : 'g-' + c.item.groupe) + '" data-open="' + c.id + '" aria-label="' + esc('Chemin ' + c.n + ' : ' + c.item.nom) + '"><b>' + c.n + '</b><span ' + (c.kind === 'lettre' ? 'lang="he" class="he"' : '') + '>' + (c.kind === 'lettre' ? c.item.he : esc(c.item.nom)) + '</span></button>').join('') + '</nav>'
    + '</div></div></section>';
}
function chips(key, opts, cur, label) {
  return '<div class="chips" role="group" aria-label="' + esc(label) + '" data-key="' + key + '">' + opts.map(([v, t]) => '<button type="button" class="chip" data-v="' + v + '" aria-pressed="' + (v === cur) + '">' + esc(t) + '</button>').join('') + '</div>';
}
function initRoue() {
  const w = $('#wheel'), stage = $('#stage');
  w.dataset.f = store.get('wf', 'tout');
  let s = 1, tx = 0, ty = 0;
  const apply = () => { w.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')'; stage.classList.toggle('zoomed', s > 1); $('.zval').textContent = Math.round(s * 100) + '\u00A0%'; };
  const clamp = () => { const r = stage.clientWidth * (s - 1) / 2; tx = Math.max(-r, Math.min(r, tx)); ty = Math.max(-r, Math.min(r, ty)); };
  const zoom = (ns) => { s = Math.max(1, Math.min(3, ns)); if (s === 1) tx = ty = 0; clamp(); apply(); };
  $$('[data-z]').forEach((b) => b.addEventListener('click', () => { const d = +b.dataset.z; zoom(d === 0 ? 1 : s + d * 0.5); }));
  stage.addEventListener('wheel', (e) => { if (!e.ctrlKey && s === 1 && e.deltaY > 0) return; e.preventDefault(); zoom(s - Math.sign(e.deltaY) * 0.25); }, { passive: false });
  const pts = new Map(); let moved = 0, pinch0 = 0, s0 = 1;
  stage.addEventListener('pointerdown', (e) => { pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); s0 = s; } });
  stage.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId); if (!p) return;
    if (pts.size === 2) { pts.set(e.pointerId, [e.clientX, e.clientY]); const [a, b] = [...pts.values()]; zoom(s0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch0); moved = 99; return; }
    if (s === 1) return;
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy);
    if (moved > 6) { tx += dx; ty += dy; clamp(); apply(); }
    pts.set(e.pointerId, [e.clientX, e.clientY]);
  });
  const up = (e) => pts.delete(e.pointerId);
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  stage.addEventListener('click', (e) => { if (moved > 6) { e.stopPropagation(); e.preventDefault(); moved = 0; } }, true);
  apply();
}

// ---- Arbre
const BADGE_T = { samekh: 0.32 };
function treeSVG(f) {
  let s = '<svg class="tree" id="tree" viewBox="0 0 400 780" data-f="' + f + '" role="group" aria-label="Arbre de Vie : 10 Sephirot et 22 chemins">';
  s += '<rect class="t-pillar" x="56" y="110" width="48" height="470" rx="24"/><rect class="t-pillar" x="296" y="110" width="48" height="470" rx="24"/><rect class="t-pillar" x="176" y="20" width="48" height="740" rx="24"/>';
  for (const l of LETTRES) { const a = SEPH_BY_ID[l.de], b = SEPH_BY_ID[l.a]; s += '<line class="t-path g-' + l.groupe + '" data-groupe="' + l.groupe + '" x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '"/>'; }
  for (const se of SEPHIROT) s += '<g class="t-seph p-' + se.pilier + '" data-open="' + se.id + '" role="button" tabindex="0" aria-label="' + esc('Sephirah ' + se.n + ' : ' + se.nom + ', ' + se.fr + ', ' + PILIERS[se.pilier]) + '"><circle class="t-dot" cx="' + se.x + '" cy="' + se.y + '" r="31"/><text class="t-n" x="' + se.x + '" y="' + (se.y - 7) + '" text-anchor="middle">' + se.n + '</text><text class="t-name" x="' + se.x + '" y="' + (se.y + 11) + '" text-anchor="middle">' + esc(se.nom) + '</text></g>';
  for (const l of LETTRES) {
    const a = SEPH_BY_ID[l.de], b = SEPH_BY_ID[l.a], t = BADGE_T[l.id] ?? 0.5, x = f1(a.x + (b.x - a.x) * t), y = f1(a.y + (b.y - a.y) * t);
    s += '<g class="t-badge g-' + l.groupe + '" data-groupe="' + l.groupe + '" data-open="' + l.id + '" role="button" tabindex="0" aria-label="' + esc('Chemin ' + l.c + ' : ' + l.nom + ', relie ' + a.nom + ' et ' + b.nom) + '"><circle class="b-hit" cx="' + x + '" cy="' + y + '" r="23"/><circle class="b-dot" cx="' + x + '" cy="' + y + '" r="17"/><text class="b-he" lang="he" x="' + x + '" y="' + y + '" text-anchor="middle" dominant-baseline="central">' + l.he + '</text></g>';
  }
  return s + '</svg>';
}
function viewArbre() {
  const f = store.get('tf', 'tout'), mode = store.get('tm', 'arbre');
  let h = '<section class="view arbre"><h1 id="h1">Arbre de Vie et 32 Chemins</h1>'
    + chips('tf', [['tout', 'Tout'], ['piliers', 'Piliers'], ['mere', '3 Mères'], ['double', '7 Doubles'], ['simple', '12 Simples']], f, 'Filtrer l’Arbre')
    + chips('tm', [['arbre', 'Vue Arbre'], ['liste', 'Liste des 32 chemins']], mode, 'Mode d’affichage');
  if (mode === 'arbre') {
    h += '<div class="tree-wrap">' + treeSVG(f) + '</div>';
    h += '<p class="legend p-legend" ' + (f === 'piliers' ? '' : 'hidden') + '><span class="lg-m">Miséricorde (droite)</span><span class="lg-e">Équilibre (centre)</span><span class="lg-r">Rigueur (gauche)</span></p>';
  } else {
    h += '<ol class="plist">' + CHEMINS.filter((c) => f === 'tout' || f === 'piliers' || (c.kind === 'lettre' && c.item.groupe === f)).map((c) => {
      const it = c.item, lt = c.kind === 'lettre';
      return '<li><button type="button" class="prow" data-open="' + c.id + '"><span class="pn">' + c.n + '</span><span class="pbody"><strong>' + (lt ? '<span lang="he" class="he">' + it.he + '</span> ' : '') + esc(it.nom) + '</strong><span>' + esc(it.intel) + '</span><span class="pmeta">' + esc(lt ? GROUPES[it.groupe].court + ' · ' + corrTexte(it) + ' · ' + SEPH_BY_ID[it.de].nom + ' – ' + SEPH_BY_ID[it.a].nom : 'Sephirah · ' + it.fr + ' · ' + PILIERS[it.pilier]) + '</span></span></button></li>';
    }).join('') + '</ol>';
  }
  return h + '</section>';
}

// ---- 22 Lettres
function viewLettres() {
  const f = store.get('lf', 'toutes'), flash = store.get('flash', false);
  const list = LETTRES.filter((l) => f === 'toutes' || (f === 'favs' ? favs.has(l.id) : f === 'etudier' ? !studied.has(l.id) : l.groupe === f));
  let h = '<section class="view lettres"><h1 id="h1">Les 22 lettres</h1>'
    + chips('lf', [['toutes', 'Toutes (22)'], ['mere', '3 Mères'], ['double', '7 Doubles'], ['simple', '12 Simples'], ['favs', 'Favoris'], ['etudier', 'À étudier']], f, 'Filtrer les lettres')
    + '<label class="switch"><input type="checkbox" id="flash" ' + (flash ? 'checked' : '') + '>' + ICO.cards + '<span>' + esc('Cartes mémoire : cacher les réponses') + '</span></label>'
    + '<p class="count" role="status">' + list.length + ' lettre' + (list.length > 1 ? 's' : '') + '</p>';
  if (!list.length) h += '<p class="empty">' + esc(f === 'favs' ? 'Aucun favori pour l’instant : touchez l’étoile d’une carte.' : 'Toutes les lettres sont étudiées. Bravo !') + '</p>';
  h += '<ul class="cards' + (flash ? ' flash' : '') + '">' + list.map((l, i) => '<li class="lcard g-' + l.groupe + '" style="--i:' + i + '"><button type="button" class="lmain" data-card="' + l.id + '" data-nom="' + l.nom + '" aria-label="' + esc(flash ? l.nom + ' : révéler la réponse' : 'Fiche de ' + l.nom) + '">'
    + '<span class="lhe" lang="he">' + l.he + '</span>' + picto(l.picto, 'lpicto') + '<span class="lname">' + esc(l.nom) + '</span>'
    + '<span class="lans"><span class="lsens">' + esc(l.sens) + '</span><span class="lval">' + esc('Valeur ' + l.val) + '</span>' + (l.groupe === 'double' ? '<span class="lcorr2"><span class="lcorr">' + sym(l.sy.k, 'csym') + esc('SY ' + l.sy.fr) + '</span><span class="lcorr">' + sym(l.gd.k, 'csym') + esc('GD ' + l.gd.fr) + '</span></span>' : '<span class="lcorr">' + sym(l.corr.k, 'csym') + esc(l.corr.fr) + '</span>') + '</span>'
    + '<span class="badge">' + esc(GROUPES[l.groupe].court + ' · ' + l.c) + '</span></button>'
    + '<div class="lact"><button type="button" class="tg see" data-open="' + l.id + '">' + ICO.book + '<span>Voir la fiche</span></button><button type="button" class="tg fav" data-fav="' + l.id + '" aria-pressed="' + favs.has(l.id) + '" aria-label="' + esc('Favori : ' + l.nom) + '">' + ICO.star + '</button><button type="button" class="tg stu" data-stu="' + l.id + '" aria-pressed="' + studied.has(l.id) + '" aria-label="' + esc('Étudiée : ' + l.nom) + '">' + ICO.check + '</button></div></li>').join('') + '</ul>';
  return h + '</section>';
}

// ---- Quiz
let quiz = null;
function viewQuiz() {
  const best = store.get('quizBest', null);
  if (!quiz) return '<section class="view quiz"><h1 id="h1">Quiz</h1><div class="panel"><p>' + esc('10 questions tirées au hasard : lettres, pictogrammes, gématrie, groupes, Sephirot, Intelligences et correspondances.') + '</p><p class="best">' + ICO.trophy + esc(typeof best === 'number' ? 'Meilleur score : ' + best + ' / 10' : 'Pas encore de meilleur score.') + '</p><button type="button" class="btn primary" id="qstart">Commencer</button></div></section>';
  if (quiz.i >= quiz.qs.length) {
    const sc = quiz.score, nb = typeof best === 'number' ? Math.max(best, sc) : sc;
    if (nb !== best) store.set('quizBest', nb);
    return '<section class="view quiz"><h1 id="h1">Résultat</h1><div class="panel result"><p class="big">' + sc + '<small> / 10</small></p><p>' + esc(sc === 10 ? 'Parfait sans faute !' : sc >= 7 ? 'Très bien !' : sc >= 4 ? 'Bon début : la roue et les cartes vous aideront.' : 'Continuez : les cartes mémoire sont là pour ça.') + '</p><p class="best">' + ICO.trophy + esc('Meilleur score : ' + nb + ' / 10') + '</p><button type="button" class="btn primary" id="qagain">Rejouer</button></div></section>';
  }
  const q = quiz.qs[quiz.i];
  return '<section class="view quiz"><h1 id="h1" class="vh">Quiz</h1><div class="panel"><p class="qprog">' + esc('Question ' + (quiz.i + 1) + ' sur 10 · score ' + quiz.score) + '</p><div class="qbar"><i style="width:' + (quiz.i * 10) + '%"></i></div>'
    + (q.he ? '<p class="qhe" lang="he">' + q.he + '</p>' : '') + (q.picto ? picto(q.picto, 'qpicto') : '')
    + '<h2 class="qq">' + esc(q.q) + '</h2><div class="opts">' + q.options.map((o) => '<button type="button" class="opt" data-o="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div><p class="qfb" role="status" id="qfb"></p><button type="button" class="btn primary" id="qnext" hidden>' + (quiz.i === 9 ? 'Voir le résultat' : 'Question suivante') + '</button></div></section>';
}

// ---- Repères
const INDEX = [...CHEMINS.map((c) => { const it = c.item; return { c, txt: norm([c.n, it.nom, it.he, it.fr, it.tr, it.val, it.sens, it.intel, it.pilier && PILIERS[it.pilier], it.groupe && GROUPES[it.groupe].long, it.corr?.fr, it.sy && 'saturne'.length && it.sy.fr, it.gd?.fr, it.tarot && it.tarot.num + ' ' + it.tarot.nom, it.tarot?.note, it.heNom, it.note && [NOTES_LETTRES[it.note].label, NOTES_LETTRES[it.note].d, NOTES_LETTRES[it.note].label2, NOTES_LETTRES[it.note].d2].filter(Boolean).join(' '), c.kind === 'lettre' ? 'chemin ' + c.n + ' sy sefer yetzirah gra kaplan gd golden dawn hermetique tarot' : 'chemin ' + c.n + ' sephirah'].filter((x) => x != null).join(' | ')) }; }),
  ...LEXIQUE.map((g) => ({ g, txt: norm(g.t + ' ' + g.d) })), ...FAITS.map((f) => ({ f, txt: norm(f.t + ' ' + f.d + ' ' + (f.label || '') + ' ' + (f.sub ? f.sub.label + ' ' + f.sub.d : '') + ' ' + (f.kw || '') + (f.paires ? ' ' + f.paires.flat().join(' ') + ' trithemius anges planetaires ange planetaire' : '') + ' ' + (f.id === 'chandelier' ? 'josephe philon' : f.id === 'psaume' ? 'psaume' : '')) }))];
export function search(q) {
  const toks = norm(q).trim().split(/\s+/).filter(Boolean); if (!toks.length) return [];
  const m = norm(q).trim().match(/^chemins? (\d{1,2})$/);
  if (m) return INDEX.filter((e) => e.c && e.c.n === +m[1]);
  return INDEX.filter((e) => { const words = e.txt.split(/[^\p{L}\p{N}]+/u); return toks.every((t) => /^\d+$/.test(t) ? new RegExp('(^|\\D)' + t + '(\\D|$)').test(e.txt) : t.length <= 2 ? words.includes(t) : e.txt.includes(t)); });
}
function viewReperes() {
  return '<section class="view reperes"><h1 id="h1">Repères</h1>'
    + '<div class="searchbox"><label for="q">' + ICO.search + 'Rechercher</label><input id="q" type="search" autocomplete="off" enterkeyhint="search" placeholder="Aleph, bœuf, 400, bélier, Kether…"></div><div id="results" aria-live="polite"></div>'
    + '<h2 id="lexique" class="ih">' + ICO.book + 'Lexique</h2><dl class="lex">' + LEXIQUE.map((g) => '<div id="lex-' + g.id + '"><dt>' + esc(g.t) + '</dt><dd>' + esc(g.d) + '</dd></div>').join('') + '</dl>'
    + '<h2 id="histoire" class="ih">' + ICO.book + esc('Histoire et faits vérifiés') + '</h2><div class="notes faits">' + FAITS.map((f) => f.paires ? '<div class="fait-eso" id="fait-' + f.id + '"><p class="eyebrow">' + esc(f.label) + '</p><p><strong>' + esc(f.t) + '</strong></p><p>' + esc(f.d) + '</p><dl class="anges">' + f.paires.map(([p, a]) => '<div><dt>' + esc(p) + '</dt><dd>' + esc(a) + '</dd></div>').join('') + '</dl></div>' : '<p id="fait-' + f.id + '"><strong>' + esc(f.t) + '</strong> ' + esc(f.d) + (f.sub ? '</p><div class="fait-sub"><p class="eyebrow">' + esc(f.sub.label) + '</p><p>' + esc(f.sub.d) + '</p></div><p class="fait-tail">' : '') + '</p>').join('') + '<p class="foot">' + esc('Sources : Psaume 119 ; Josèphe, Guerre des Juifs 5.217 ; Philon, Qui est l’héritier des choses divines, § 221 ; Trithème, De septem secundeis ; Hérodote, Histoires 5.58 (voir le tableau des sources).') + '</p></div>'
    + '<h2 id="traditions" class="ih">' + ICO.scale + esc('Traditions : ce qui diffère') + '</h2><div class="notes">'
    + '<p><strong>' + esc('Les 7 Doubles et les planètes.') + '</strong> ' + esc('Le Sefer Yetzirah existe en plusieurs versions. Selon celle du Gra (éd. Aryeh Kaplan) : Beth Saturne, Gimel Jupiter, Daleth Mars, Kaph Soleil, Peh Vénus, Resh Mercure, Tav Lune. La Golden Dawn suit un autre ordre : Beth Mercure, Gimel Lune, Daleth Vénus, Kaph Jupiter, Peh Mars, Resh Soleil, Tav Saturne. L’appli montre toujours les deux, marquées SY et GD.') + '</p>'
    + '<p><strong>' + esc('Force et Justice.') + '</strong> ' + esc('Dans le Tarot de Marseille, la Justice est l’arcane VIII et la Force l’arcane XI. La Golden Dawn les a échangées (Force VIII sur Teth, Justice XI sur Lamed) pour suivre l’ordre du Lion et de la Balance.') + '</p>'
    + '<p><strong>' + esc('Tarot et Kabbale.') + '</strong> ' + esc('Le lien entre lettres hébraïques et arcanes vient de la tradition hermétique (XIXe siècle). Il n’apparaît pas dans les textes juifs anciens : il est donc toujours étiqueté « Tradition hermétique / Golden Dawn ».') + '</p>'
    + '<p><strong>' + esc('Tracé de l’Arbre.') + '</strong> ' + esc('Les chemins 11 à 32 suivent le tracé de Kircher (1652), repris par la Golden Dawn. D’autres tracés existent, dont celui du Gra.') + '</p>'
    + '<p><strong>' + esc('Aucune fausse inscription latine.') + '</strong> ' + esc('Le diagramme d’origine portait en marge un faux latin généré par une IA. Il n’est pas repris ici : seulement du français, de l’hébreu et sa translittération.') + '</p></div>'
    + '<h2 id="sources" class="ih">' + ICO.scroll + 'Sources</h2><div class="tscroll"><table class="src"><thead><tr><th scope="col">Titre</th><th scope="col">Auteur</th><th scope="col">Année</th><th scope="col">Apport</th></tr></thead><tbody>'
    + SOURCES.map((s) => '<tr><td data-l="Titre">' + (s.url ? '<a href="' + s.url + '" target="_blank" rel="noopener">' + esc(s.titre) + '</a>' : '<cite>' + esc(s.titre) + '</cite>') + '</td><td data-l="Auteur">' + esc(s.auteur) + '</td><td data-l="Année">' + esc(s.annee) + '</td><td data-l="Apport">' + esc(s.role) + '</td></tr>').join('') + '</tbody></table></div>'
    + '<p class="foot">' + esc('Appli éducative sur l’histoire des idées. Version ' + VERSION + '. Fonctionne hors ligne.') + '</p></section>';
}
function renderResults(q) {
  const r = search(q), box = $('#results');
  if (!q.trim()) { box.innerHTML = ''; return; }
  if (!r.length) { box.innerHTML = '<p class="empty">' + esc('Aucun résultat pour « ' + q.trim() + ' ».') + '</p>'; return; }
  box.innerHTML = '<p class="count">' + r.length + ' résultat' + (r.length > 1 ? 's' : '') + '</p><ul class="res">' + r.map((e) => e.c
    ? '<li><button type="button" class="prow" data-open="' + e.c.id + '"><span class="pn">' + e.c.n + '</span><span class="pbody"><strong>' + (e.c.kind === 'lettre' ? '<span lang="he" class="he">' + e.c.item.he + '</span> ' : '') + esc(e.c.item.nom) + '</strong><span>' + esc(e.c.kind === 'lettre' ? e.c.item.sens + ' · valeur ' + e.c.item.val + ' · ' + corrTexte(e.c.item) + ' · ' + e.c.item.tarot.num + ' ' + e.c.item.tarot.nom : e.c.item.fr + ' · ' + e.c.item.intel) + '</span></span></button></li>'
    : e.f ? '<li><a class="prow" href="#/reperes" data-fait="' + e.f.id + '"><span class="pn">Hist</span><span class="pbody"><strong>' + esc(e.f.t) + '</strong><span>' + esc(e.f.d.slice(0, 110) + '…') + '</span></span></a></li>'
    : '<li><a class="prow" href="#/reperes" data-lex="' + e.g.id + '"><span class="pn">Lex</span><span class="pbody"><strong>' + esc(e.g.t) + '</strong><span>' + esc(e.g.d.slice(0, 110) + (e.g.d.length > 110 ? '…' : '')) + '</span></span></a></li>').join('') + '</ul>';
}

// ---- Fiche détaillée
let cur = null;
const row = (k, v, cls = '') => '<div class="frow ' + cls + '"><dt>' + esc(k) + '</dt><dd>' + v + '</dd></div>';
function sheetHTML(c) {
  const it = c.item;
  let h = '<header class="sh-head"><p class="eyebrow">' + esc('Chemin ' + c.n + ' sur 32') + '</p>';
  if (c.kind === 'seph') {
    h += '<div class="sh-hero"><span class="sh-medal p-' + it.pilier + '">' + it.n + '</span><div><h2 id="sh-t">' + esc(it.nom) + '</h2><p class="sh-he" lang="he" dir="rtl">' + it.he + '</p></div></div></header><p class="sh-bref">' + esc(it.bref) + '</p><dl class="fiche">'
      + row('Sens', esc(it.fr)) + row('Intelligence', esc(it.intel)) + row('Pilier', esc(PILIERS[it.pilier]))
      + row('Chemins reliés', '<span class="links">' + LETTRES.filter((l) => l.de === it.id || l.a === it.id).map((l) => '<button type="button" class="mini" data-open="' + l.id + '"><span lang="he">' + l.he + '</span> ' + l.c + ' ' + esc(l.nom) + '</button>').join('') + '</span>') + '</dl>';
  } else {
    const a = SEPH_BY_ID[it.de], b = SEPH_BY_ID[it.a];
    h += '<div class="sh-hero"><span class="sh-glyph" lang="he">' + it.he + '</span>' + picto(it.picto, 'sh-picto') + '<div><h2 id="sh-t">' + esc(it.nom) + '</h2><p class="sh-tr">' + esc(it.tr) + (it.fin ? ' · forme finale <span lang="he">' + it.fin + '</span>' : '') + '</p></div></div></header><dl class="fiche">'
      + row('Pictogramme', esc(it.sens)) + row('Valeur (gématrie)', String(it.val)) + row('Groupe', esc(GROUPES[it.groupe].long))
      + (it.groupe === 'double'
        ? row('Sefer Yetzirah (Gra / Kaplan)', sym(it.sy.k, 'csym') + esc(it.sy.fr), 'sy') + row('Tradition hermétique / Golden Dawn', sym(it.gd.k, 'csym') + esc(it.gd.fr), 'gd')
        : row(it.groupe === 'mere' ? 'Élément (les deux traditions)' : 'Signe du zodiaque (les deux traditions)', sym(it.corr.k, 'csym') + esc(it.corr.fr)))
      + row('Relie', '<span class="links"><button type="button" class="mini" data-open="' + a.id + '">' + a.n + ' ' + esc(a.nom) + '</button><span aria-hidden="true">–</span><button type="button" class="mini" data-open="' + b.id + '">' + b.n + ' ' + esc(b.nom) + '</button></span>')
      + row('Intelligence', esc(it.intel))
      + row('Tarot · Tradition hermétique / Golden Dawn', esc(it.tarot.num + ' ' + it.tarot.nom) + (it.tarot.note ? '<small>' + esc(it.tarot.note) + '</small>' : ''), 'gd') + '</dl>'
      + (NOTES_LETTRES[it.note] ? (() => { const n = NOTES_LETTRES[it.note]; return '<div class="sh-trad"><p class="eyebrow">' + esc(n.label) + '</p><p>' + esc(n.d).replace(/יהוה/, '<bdi lang="he">יהוה</bdi>').replace(/תָּו|אמת/g, (m) => '<bdi lang="he">' + m + '</bdi>').replace(/\(10 \+ 5 \+ 6 \+ 5 = 26\)/, '<bdi>(10 + 5 + 6 + 5 = 26)</bdi>') + (n.pied ? '<small>' + esc(n.pied) + '</small>' : '') + '</p></div>' + (n.label2 ? '<div class="sh-trad sh-trad2"><p class="eyebrow">' + esc(n.label2) + '</p><p>' + esc(n.d2) + '</p></div>' : ''); })() : '');
  }
  h += '<div class="sh-act"><button type="button" class="tg fav wide" data-fav="' + c.id + '" aria-pressed="' + favs.has(c.id) + '">' + ICO.star + '<span>Favori</span></button><button type="button" class="tg stu wide" data-stu="' + c.id + '" aria-pressed="' + studied.has(c.id) + '">' + ICO.check + '<span>' + esc('Étudié') + '</span></button></div>';
  return h;
}
function openSheet(id) {
  const c = cheminById(id); if (!c) return; cur = c; buzz();
  const d = $('#sheet');
  if (closeTimer) { clearTimeout(closeTimer); closeTimer = 0; d.classList.remove('leaving'); d.style.transform = ''; }
  $('#sh-body').innerHTML = sheetHTML(c);
  $('#sh-prev').disabled = c.n === 1; $('#sh-next').disabled = c.n === 32;
  if (!d.open) d.showModal();
  $('#sh-body').scrollTop = 0; d.querySelector('.sh-scroll').scrollTop = 0;
}

// Tiroir du bas : glisser vers le bas pour fermer, gauche/droite pour changer de chemin.
const isBottomSheet = () => !matchMedia('(min-width: 700px) and (orientation: landscape), (min-width: 1000px)').matches;
let closeTimer = 0;
function closeSheet() {
  const d = $('#sheet'); if (!d.open || closeTimer) return;
  if (reduced() || !isBottomSheet()) { d.close(); return; }
  d.classList.add('leaving'); d.style.transform = 'translateY(100%)';
  closeTimer = setTimeout(() => { closeTimer = 0; d.close(); d.classList.remove('leaving'); d.style.transform = ''; }, 220);
}
function initSwipe() {
  const d = $('#sheet'), sc = $('.sh-scroll', d);
  let x0 = 0, y0 = 0, t0 = 0, dx = 0, dy = 0, mode = '', top = false, on = false;
  const begin = (x, y) => { x0 = x; y0 = y; t0 = performance.now(); dx = dy = 0; mode = ''; top = sc.scrollTop <= 0; on = true; };
  const move = (x, y) => {
    if (!on) return false;
    dx = x - x0; dy = y - y0;
    if (!mode && Math.hypot(dx, dy) > 8) {
      if (Math.abs(dx) > Math.abs(dy) * 1.25) mode = 'x';
      else if (dy > 0 && Math.abs(dy) > Math.abs(dx) && top && sc.scrollTop <= 0 && isBottomSheet()) mode = 'y';
      else mode = 'scroll';
      if (mode === 'y') d.classList.add('dragging');
    }
    if (mode === 'y') { d.style.transform = 'translateY(' + Math.max(0, dy) + 'px)'; return true; }
    return mode === 'x';
  };
  const end = () => {
    if (!on) return; on = false; d.classList.remove('dragging');
    const v = dy / Math.max(1, performance.now() - t0);
    if (mode === 'y') { if (dy > 80 || (dy > 30 && v > 0.6)) closeSheet(); else d.style.transform = ''; }
    else if (mode === 'x' && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25 && cur) { const n = cur.n + (dx < 0 ? 1 : -1); if (n >= 1 && n <= 32) openSheet(CHEMINS[n - 1].id); }
    mode = '';
  };
  // Tactile : événements touch (non passifs) pour pouvoir prendre la main sur le défilement quand on tire depuis le haut.
  d.addEventListener('touchstart', (e) => { if (e.touches.length === 1 && !e.target.closest('input')) begin(e.touches[0].clientX, e.touches[0].clientY); else on = false; }, { passive: true });
  d.addEventListener('touchmove', (e) => { if (e.touches.length === 1 && move(e.touches[0].clientX, e.touches[0].clientY) && e.cancelable) e.preventDefault(); }, { passive: false });
  d.addEventListener('touchend', end); d.addEventListener('touchcancel', end);
  // Souris / stylet : depuis la poignée.
  d.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' || !e.target.closest('.sh-top')) return; begin(e.clientX, e.clientY); });
  d.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const had = mode; move(e.clientX, e.clientY); if (!had && mode && mode !== 'scroll') { try { d.setPointerCapture(e.pointerId); } catch { /* rien */ } } });
  d.addEventListener('pointerup', (e) => { if (e.pointerType !== 'touch') end(); });
  d.addEventListener('pointercancel', (e) => { if (e.pointerType !== 'touch') end(); });
  d.addEventListener('close', () => { d.style.transform = ''; d.classList.remove('dragging'); on = false; });
}

// ---- Routeur
const VIEWS = { roue: viewRoue, arbre: viewArbre, lettres: viewLettres, quiz: viewQuiz, reperes: viewReperes };
const TABS = [['roue', 'Roue'], ['arbre', 'Arbre'], ['lettres', '22 Lettres'], ['quiz', 'Quiz'], ['reperes', 'Repères']];
let view = 'roue';
function render(focus) {
  const m = $('#main');
  m.innerHTML = VIEWS[view]();
  $$('#tabs a').forEach((a) => a.toggleAttribute('aria-current', false) || (a.dataset.v === view && a.setAttribute('aria-current', 'page')));
  if (view === 'roue') initRoue();
  if (view === 'reperes') { const q = $('#q'); q.value = sessionStorage.getItem('arbre32.q') || ''; renderResults(q.value); q.addEventListener('input', () => { sessionStorage.setItem('arbre32.q', q.value); renderResults(q.value); }); }
  if (focus) $('#h1')?.focus({ preventScroll: true });
}
// Changement de vue : View Transitions API si disponible et mouvement non réduit.
function swap(fn) {
  if (!document.startViewTransition || reduced() || document.hidden) { fn(); return; }
  root.classList.add('vt');
  const vt = document.startViewTransition(fn);
  vt.ready.catch(() => {}); vt.updateCallbackDone.catch(() => {});
  vt.finished.catch(() => {}).finally(() => root.classList.remove('vt'));
}
function route() {
  const v = (location.hash.match(/^#\/(\w+)/) || [])[1];
  const nv = VIEWS[v] ? v : 'roue';
  const changed = nv !== view, first = view === '';
  view = nv;
  if (changed && nv === 'quiz' && quiz && quiz.i >= quiz.qs.length) quiz = null;
  if (changed && !first) swap(() => { render(true); scrollTo(0, 0); }); else render(changed);
}

// ---- Événements (délégués)
document.addEventListener('click', (e) => {
  const t = e.target.closest('button, a, [data-open]'); if (!t) return;
  if (t.dataset.fav || t.dataset.stu) {
    const id = t.dataset.fav || t.dataset.stu, set = t.dataset.fav ? favs : studied;
    set.has(id) ? set.delete(id) : set.add(id); save(); buzz();
    $$('[data-' + (t.dataset.fav ? 'fav' : 'stu') + '="' + id + '"]').forEach((b) => b.setAttribute('aria-pressed', set.has(id)));
    return;
  }
  if (t.dataset.card) {
    if (store.get('flash', false)) { const li = t.closest('.lcard'); const on = li.classList.toggle('revealed'); t.setAttribute('aria-label', typo(on ? 'Cacher la réponse' : t.dataset.nom + ' : révéler la réponse')); buzz(); return; }
    openSheet(t.dataset.card); return;
  }
  if (t.dataset.open) { openSheet(t.dataset.open); return; }
  if (t.dataset.fait) { e.preventDefault(); const el = $('#fait-' + t.dataset.fait); el.classList.add('hl'); el.scrollIntoView({ block: 'center' }); setTimeout(() => el.classList.remove('hl'), 1600); return; }
  if (t.dataset.lex) { e.preventDefault(); const el = $('#lex-' + t.dataset.lex); el.classList.add('hl'); el.scrollIntoView({ block: 'center' }); setTimeout(() => el.classList.remove('hl'), 1600); return; }
  if (t.classList.contains('chip')) {
    buzz();
    const key = t.parentElement.dataset.key; store.set(key, t.dataset.v);
    if (key === 'wf') { $('#wheel').dataset.f = t.dataset.v; $$('.chip', t.parentElement).forEach((c) => c.setAttribute('aria-pressed', c === t)); }
    else render(false);
    return;
  }
  if (t.id === 'qstart' || t.id === 'qagain') { quiz = { qs: makeQuiz(10), i: 0, score: 0 }; render(true); return; }
  if (t.classList.contains('opt') && quiz && !quiz.answered) {
    const q = quiz.qs[quiz.i], good = t.dataset.o === q.good; quiz.answered = true; if (good) quiz.score++;
    $$('.opt').forEach((o) => { o.disabled = true; if (o.dataset.o === q.good) { o.classList.add('good'); o.insertAdjacentHTML('beforeend', ICO.check); } });
    if (!good) { t.classList.add('bad'); t.insertAdjacentHTML('beforeend', ICO.close); }
    buzz();
    $('#qfb').textContent = typo(good ? 'Bonne réponse !' : 'Réponse : ' + q.good + '.');
    $('#qnext').hidden = false; $('#qnext').focus(); return;
  }
  if (t.id === 'qnext') { quiz.i++; quiz.answered = false; render(true); return; }
  if (t.id === 'theme') { const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; const n = dark ? 'light' : 'dark'; store.set('theme', n); applyTheme(n); return; }
  if (t.id === 'sh-close') { closeSheet(); return; }
  if (t.closest('.tabs a')) buzz();
  if (t.id === 'sh-prev' && cur) { openSheet(CHEMINS[cur.n - 2].id); return; }
  if (t.id === 'sh-next' && cur) { openSheet(CHEMINS[cur.n].id); return; }
});
document.addEventListener('keydown', (e) => {
  const t = e.target.closest?.('[data-open][role=button]');
  if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openSheet(t.dataset.open); }
  if ($('#sheet').open && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && cur && !e.target.closest('input')) { const n = cur.n + (e.key === 'ArrowRight' ? 1 : -1); if (n >= 1 && n <= 32) openSheet(CHEMINS[n - 1].id); }
});
document.addEventListener('change', (e) => { if (e.target.id === 'flash') { store.set('flash', e.target.checked); render(false); } });

// ---- Démarrage
$('#tabs').innerHTML = TABS.map(([v, t]) => '<a href="#/' + v + '" data-v="' + v + '">' + ICO[v] + '<span>' + esc(t) + '</span></a>').join('');
$('#sh-close').innerHTML = ICO.close; $('#sh-prev').innerHTML = ICO.prev + '<span>Précédent</span>'; $('#sh-next').innerHTML = '<span>Suivant</span>' + ICO.next;
applyTheme(store.get('theme', null));
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme(store.get('theme', null)));
updatePill();
initSwipe();
addEventListener('hashchange', route);
view = ''; route();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
