// Quiz : banque de questions générée depuis les données (plus de 190 questions, 12 types).
import { LETTRES, SEPHIROT, GROUPES, SEPH_BY_ID } from './data.js';
const shuffle = (a, rnd = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (pool, good, n, rnd) => shuffle([...new Set(pool.filter((x) => x !== good))], rnd).slice(0, n - 1);
const mk = (type, q, good, pool, extra = {}, rnd = Math.random, n = 4) => ({ type, q, good: String(good), options: shuffle([String(good), ...pick(pool.map(String), String(good), n, rnd)], rnd), ...extra });
const NOMS = LETTRES.map((l) => l.nom);
const SIGNES = LETTRES.filter((l) => l.groupe === 'simple').map((l) => l.corr.fr);
const PLANETES = ['Saturne', 'Jupiter', 'Mars', 'Soleil', 'Vénus', 'Mercure', 'Lune'];
const between = (a, b) => SEPH_BY_ID[a].nom + ' et ' + SEPH_BY_ID[b].nom;

export function bank(rnd = Math.random) {
  const B = [];
  for (const l of LETTRES) {
    B.push(mk('glyphe', 'Quelle lettre est ce signe ?', l.nom, NOMS, { he: l.he }, rnd));
    B.push(mk('picto', 'Quelle lettre a ce pictogramme traditionnel ?', l.nom, NOMS, { picto: l.picto }, rnd));
    B.push(mk('valeur', 'Quelle est la valeur numérique (gématrie) de ' + l.nom + ' ?', l.val, LETTRES.map((x) => x.val), {}, rnd));
    B.push(mk('lettre-valeur', 'Quelle lettre vaut ' + l.val + ' en gématrie ?', l.nom, NOMS, {}, rnd));
    B.push(mk('groupe', 'Dans le Sefer Yetzirah, ' + l.nom + ' est une lettre…', GROUPES[l.groupe].court, ['Mère', 'Double', 'Simple'], {}, rnd, 3));
    B.push(mk('chemin', 'Quelle lettre relie ' + between(l.de, l.a) + ' ?', l.nom, NOMS, {}, rnd));
    B.push(mk('tarot', 'Tradition hermétique / Golden Dawn : quel arcane correspond à ' + l.nom + ' ?', l.tarot.nom, LETTRES.map((x) => x.tarot.nom), {}, rnd));
    if (l.groupe === 'simple') B.push(mk('signe', 'Quel signe du zodiaque correspond à ' + l.nom + ' ?', l.corr.fr, SIGNES, {}, rnd));
    if (l.groupe === 'mere') B.push(mk('element', 'Quel élément le Sefer Yetzirah associe-t-il à ' + l.nom + ' ?', l.corr.fr, ['Air', 'Eau', 'Feu', 'Terre'], {}, rnd));
    if (l.groupe === 'double') B.push(mk('planete-sy', 'Selon le Sefer Yetzirah (Gra / Kaplan), quelle planète correspond à ' + l.nom + ' ?', l.sy.fr, PLANETES, {}, rnd));
  }
  for (const s of SEPHIROT) {
    B.push(mk('intel', 'Quelle Sephirah est l’' + s.intel + ' ?', s.nom, SEPHIROT.map((x) => x.nom), {}, rnd));
    B.push(mk('sens', 'Que signifie ' + s.nom + ' ?', s.fr, SEPHIROT.map((x) => x.fr), {}, rnd));
  }
  return B;
}
// 10 questions : au plus une par type, puis complétées au hasard.
export function makeQuiz(n = 10, rnd = Math.random) {
  const B = shuffle(bank(rnd), rnd), seen = new Set(), out = [];
  for (const q of B) if (!seen.has(q.type) && out.length < n) { seen.add(q.type); out.push(q); }
  for (const q of B) if (out.length < n && !out.includes(q)) out.push(q);
  return shuffle(out, rnd);
}
