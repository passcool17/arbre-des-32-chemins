// Arbre des 32 Chemins : espace Apprendre (parcours, cartes, défi sur l’Arbre, fait ou tradition).
import { SEPHIROT, LETTRES, SEPH_BY_ID, LETTRE_BY_ID, GROUPES, PILIERS, LEXIQUE } from './data.js';

// « En clair » : une phrase simple pour chaque fiche.
const SEPH_CLAIR = {
  kether: 'Le tout premier point, en haut de l’Arbre : c’est là que tout commence.',
  chokmah: 'L’idée qui jaillit d’un coup, comme un éclair, avant d’avoir une forme.',
  binah: 'Ce qui prend l’éclair de Chokmah et lui donne une forme claire.',
  chesed: 'La générosité : donner, ouvrir, faire grandir.',
  geburah: 'La force qui pose des limites, pour que la générosité ne déborde pas.',
  tiphereth: 'Le centre de l’Arbre : l’équilibre entre donner et limiter.',
  netzach: 'Tenir bon et continuer : la persévérance.',
  hod: 'La gloire et la reconnaissance ; pour la tradition hermétique, le monde des idées.',
  yesod: 'Le point qui rassemble tout ce qui vient d’en haut avant de le transmettre.',
  malkuth: 'Le monde concret, tout en bas : là où l’Arbre devient réel.',
};
export function enClair(it) {
  if (SEPH_CLAIR[it.id]) return SEPH_CLAIR[it.id];
  const a = SEPH_BY_ID[it.de], b = SEPH_BY_ID[it.a];
  return it.nom + ' est une lettre ' + GROUPES[it.groupe].court.toLowerCase() + ' : son dessin d’origine évoque « ' + it.sens.toLowerCase() + ' », elle vaut ' + it.val + ' et son chemin relie ' + a.nom + ' (' + a.n + ') à ' + b.nom + ' (' + b.n + ').';
}
export const GLOSS = ['sephirah', 'gematrie', 'acrostiche', 'paleo', 'sy', 'zohar', 'gd', 'tetragramme'];
export const glossById = (id) => LEXIQUE.find((g) => g.id === id);
export const GLOSS_COURT = { sephirah: 'Sephirah', gematrie: 'Gématrie', acrostiche: 'Acrostiche', paleo: 'Paléo-hébreu', sy: 'Sefer Yetzirah', zohar: 'Zohar', gd: 'Golden Dawn', tetragramme: 'Tétragramme' };

// ---- Fait vérifié ou tradition ? (uniquement les faits des versions 1.0.2 à 1.0.4)
export const FOT = [
  { id: 'ps119', s: 'Le Psaume 119 est un acrostiche de 22 strophes : une strophe par lettre hébraïque.', r: 'fait', x: 'Fait vérifié : on peut le constater dans le texte du Psaume 119 (176 versets).' },
  { id: 'josephe', s: 'Flavius Josèphe associe les 7 lampes du chandelier aux 7 planètes classiques.', r: 'fait', x: 'Fait vérifié : il l’écrit dans la Guerre des Juifs (5.217), au Ier siècle.' },
  { id: 'philon', s: 'Philon d’Alexandrie lie le chandelier à la course des 7 planètes.', r: 'fait', x: 'Fait vérifié : Philon, Qui est l’héritier des choses divines, § 221.' },
  { id: 'paleo', s: 'L’écriture paléo-hébraïque est l’écriture phénicienne employée pour l’hébreu.', r: 'fait', x: 'Fait vérifié : c’est ce que montrent les inscriptions des royaumes d’Israël et de Juda.' },
  { id: 'carree', s: 'L’écriture « carrée » utilisée aujourd’hui pour l’hébreu vient de l’araméen.', r: 'fait', x: 'Fait vérifié : elle a remplacé le paléo-hébreu après l’exil à Babylone, peu à peu.' },
  { id: 'ezek', s: 'En Ézéchiel 9:4, le mot hébreu tav désigne une marque tracée sur le front.', r: 'fait', x: 'Fait vérifié : c’est le sens du mot dans le texte d’Ézéchiel.' },
  { id: 'iota', s: 'En Matthieu 5:18, « un iota » renvoie au Yod, la plus petite lettre hébraïque.', r: 'fait', x: 'Fait vérifié : le iota grec correspond au Yod hébreu.' },
  { id: 'aleph26', s: 'L’Aleph se lit comme deux Yod et un Vav, qui valent 26 comme le Tétragramme.', r: 'tradition', x: 'Tradition : c’est une lecture du Zohar (Tikkunei Zohar 7b), pas un fait historique.' },
  { id: 'tarot', s: 'Chaque lettre hébraïque correspond à un arcane du Tarot.', r: 'tradition', x: 'Tradition : ce lien vient de la tradition hermétique (XIXe siècle), absent des textes juifs anciens.' },
  { id: 'beth', s: 'La lettre Beth est liée à Saturne.', r: 'tradition', x: 'Tradition : Sefer Yetzirah (version du Gra). La Golden Dawn, elle, la lie à Mercure.' },
  { id: 'anges', s: 'Chacune des 7 planètes est gouvernée par un ange.', r: 'tradition', x: 'Tradition chrétienne ésotérique : Jean Trithème, 1508.' },
  { id: 'croix', s: 'Le Tav d’Ézéchiel annonce le signe de la croix.', r: 'tradition', x: 'Tradition chrétienne ancienne : Tertullien, Origène et Jérôme l’ont lu ainsi.' },
  { id: 'cadmos', s: 'Cadmos aurait apporté l’alphabet phénicien aux Grecs.', r: 'tradition', x: 'Tradition grecque ancienne : un récit rapporté par Hérodote (Histoires 5.58).' },
  { id: 'voies', s: 'Le monde a été formé par 32 voies merveilleuses de sagesse.', r: 'tradition', x: 'Tradition : ce sont les premières lignes du Sefer Yetzirah, un texte de la Kabbale.' },
];

// ---- Parcours guidé : 4 étapes, chacune finit par 2 questions.
export const ETAPES = [
  { id: 'arbre', t: 'L’Arbre et les 10 sphères', court: 'Les 10 sphères',
    blocs: ['L’Arbre de Vie est un schéma : 10 cercles, appelés Sephirot, reliés par des traits.', 'Chaque sphère a un nom hébreu et un sens. Exemple : Tiphereth veut dire Beauté.', 'Les sphères sont rangées en 3 colonnes, les piliers : Miséricorde à droite, Rigueur à gauche, Équilibre au centre.'],
    gloss: ['sephirah'],
    qs: [{ q: 'Combien de sphères compte l’Arbre de Vie ?', o: ['7', '10', '22'], g: 1, x: 'Il y a 10 sphères, numérotées de Kether (1) à Malkuth (10).' },
      { q: 'Quelle sphère est au centre, au cœur de l’Arbre ?', o: ['Tiphereth', 'Malkuth', 'Hod'], g: 0, x: 'Tiphereth (6), la Beauté, est au centre, sur le pilier de l’Équilibre.' }] },
  { id: 'lettres', t: 'Les 22 lettres', court: 'Les 22 lettres',
    blocs: ['L’alphabet hébreu a 22 lettres. Le Sefer Yetzirah les classe en 3 groupes.', '3 Mères + 7 Doubles + 12 Simples = 22.', 'Chaque lettre a aussi une valeur en nombre : c’est la gématrie. Aleph vaut 1, Tav vaut 400.'],
    gloss: ['gematrie', 'sy', 'tetragramme'],
    qs: [{ q: '3 Mères + 7 Doubles + 12 Simples, cela fait :', o: ['20', '22', '32'], g: 1, x: '3 + 7 + 12 = 22 : toutes les lettres de l’alphabet hébreu.' },
      { q: 'Combien vaut la lettre Yod en gématrie ?', o: ['1', '10', '100'], g: 1, x: 'Yod vaut 10. Aleph vaut 1 et Qoph vaut 100.' }] },
  { id: 'chemins', t: 'Les 32 chemins en pratique', court: 'Les 32 chemins',
    blocs: ['Les 32 chemins, ce sont les 10 sphères plus les 22 lettres : 10 + 22 = 32.', 'Chaque lettre est un pont : elle relie deux sphères. Les chemins 1 à 10 sont les sphères, les chemins 11 à 32 sont les lettres.', 'Exemple : Aleph, chemin 11, relie Kether (1) à Chokmah (2).'],
    gloss: ['sephirah'],
    qs: [{ q: 'D’où vient le nombre 32 ?', o: ['10 sphères + 22 lettres', '22 lettres + 10 planètes', '32 lettres'], g: 0, x: '10 sphères + 22 lettres = 32 chemins.' },
      { q: 'Que fait le chemin d’une lettre sur l’Arbre ?', o: ['Il relie deux sphères', 'Il remplace une sphère', 'Il entoure l’Arbre'], g: 0, x: 'Chaque lettre relie deux sphères, comme un pont.' }] },
  { id: 'histoire', t: 'Histoire vérifiée et traditions', court: 'Faits et traditions',
    blocs: ['Un fait vérifié se constate dans un texte ou un objet ancien. Une tradition est une lecture ou une croyance transmise par un groupe.', 'Faits : le Psaume 119 est un acrostiche des 22 lettres ; Josèphe et Philon lient le chandelier aux 7 planètes ; l’écriture est passée du phénicien au paléo-hébreu, puis à l’écriture carrée issue de l’araméen ; Ézéchiel 9:4 parle d’une marque, le tav.', 'Traditions : le Sefer Yetzirah, le Zohar, la Golden Dawn (Tarot), Jean Trithème et ses anges des planètes (1508).'],
    gloss: ['acrostiche', 'paleo', 'zohar', 'gd'],
    qs: 'fot' },
];
export const FOT_ETAPE = ['ps119', 'anges'];

// ---- Cartes mémoire
export const DECKS = [['toutes', 'Toutes'], ['seph', '10 Sphères'], ['lettres', '22 Lettres'], ['hist', 'Histoire & Traditions']];
export const CARTES = [
  ...SEPHIROT.map((s) => ({ id: 's-' + s.id, deck: 'seph', av: s.nom, he: s.he, sous: 'Sphère ' + s.n, ar: s.fr, plus: SEPH_CLAIR[s.id], open: s.id })),
  ...LETTRES.map((l) => ({ id: 'l-' + l.id, deck: 'lettres', glyphe: l.he, sous: 'Quelle lettre ?', ar: l.nom + ' · valeur ' + l.val, plus: 'Dessin d’origine : ' + l.sens.toLowerCase() + '. Lettre ' + GROUPES[l.groupe].court.toLowerCase() + ', chemin ' + l.c + '.', open: l.id })),
  ...FOT.map((f) => ({ id: 'h-' + f.id, deck: 'hist', av: f.s, sous: 'Fait vérifié ou tradition ?', ar: f.r === 'fait' ? 'Fait vérifié' : 'Tradition', plus: f.x })),
];
// File de révision espacée (Leitner simplifié) : boîte 0 à 4, « À revoir » remet à 0.
export function fileCartes(deck, st) {
  const list = CARTES.filter((c) => deck === 'toutes' || c.deck === deck);
  return list.map((c, i) => ({ c, b: st[c.id]?.b ?? 0, t: st[c.id]?.t ?? 0, i })).sort((a, b) => a.b - b.b || a.t - b.t || a.i - b.i).map((x) => x.c);
}
export const maitrise = (deck, st) => { const l = CARTES.filter((c) => deck === 'toutes' || c.deck === deck); return { n: l.filter((c) => (st[c.id]?.b ?? 0) >= 2).length, tot: l.length }; };

// ---- Défi sur l’Arbre
export function defiQuestion(prev) {
  for (;;) {
    const k = Math.random();
    let q;
    if (k < 0.4) { const s = SEPHIROT[Math.floor(Math.random() * 10)]; q = { id: s.id, p: 'Touche la sphère ' + art(s.fr) + ' (' + s.nom + ')', x: s.nom + ' (' + s.n + ') : ' + PILIERS[s.pilier].replace('Pilier', 'pilier') + (s.id === 'tiphereth' ? ', au cœur de l’Arbre.' : '.') }; }
    else if (k < 0.75) { const l = LETTRES[Math.floor(Math.random() * 22)]; const a = SEPH_BY_ID[l.de], b = SEPH_BY_ID[l.a]; q = { id: l.id, p: 'Touche le chemin de la lettre ' + l.nom, he: l.he, x: 'Le chemin de ' + l.nom + ' relie ' + a.nom + ' (' + a.n + ') et ' + b.nom + ' (' + b.n + ').' }; }
    else { const l = LETTRES[Math.floor(Math.random() * 22)]; const a = SEPH_BY_ID[l.de], b = SEPH_BY_ID[l.a]; q = { id: l.id, p: 'Touche le chemin qui relie ' + a.nom + ' et ' + b.nom, x: 'C’est le chemin ' + l.c + ', la lettre ' + l.nom + '.' }; }
    if (q.id !== prev) return q;
  }
}
function art(fr) {
  const m = fr.split(',')[0].trim();
  return (/^[AEIOUÉÈ]/i.test(m) ? 'de l’' : /^(Couronne|Sagesse|Compréhension|Miséricorde|Rigueur|Beauté|Victoire|Splendeur)$/.test(m) ? 'de la ' : 'du ') + m;
}
export { LETTRE_BY_ID };
