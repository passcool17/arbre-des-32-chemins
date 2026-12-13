// Arbre des 32 Chemins : données. Textes français authentiques, hébreu (lang="he") et translittération.
// Aucune pseudo-latin. Attributions : Sefer Yetzirah (version du Gra, éd. Kaplan) et Tradition hermétique / Golden Dawn, toujours distinguées.

export const PILIERS = {
  equilibre: 'Pilier de l’Équilibre',
  misericorde: 'Pilier de la Miséricorde',
  rigueur: 'Pilier de la Rigueur',
};

// x, y : position sur l’Arbre (grille 400 × 780, disposition classique Kircher / Golden Dawn).
export const SEPHIROT = [
  { n: 1, id: 'kether', nom: 'Kether', he: 'כֶּתֶר', fr: 'Couronne', intel: 'Intelligence Admirable ou Cachée', pilier: 'equilibre', x: 200, y: 56,
    bref: 'Sommet de l’Arbre : la source de l’émanation, le point où tout commence. On la relie souvent à Aleph, première lettre.' },
  { n: 2, id: 'chokmah', nom: 'Chokmah', he: 'חָכְמָה', fr: 'Sagesse', intel: 'Intelligence Illuminatrice', pilier: 'misericorde', x: 320, y: 146,
    bref: 'Premier élan de la pensée : l’éclair d’intuition, encore sans forme.' },
  { n: 3, id: 'binah', nom: 'Binah', he: 'בִּינָה', fr: 'Compréhension', intel: 'Intelligence Sanctifiante', pilier: 'rigueur', x: 80, y: 146,
    bref: 'Ce qui reçoit l’éclair de Chokmah et lui donne une forme, une structure.' },
  { n: 4, id: 'chesed', nom: 'Chesed', he: 'חֶסֶד', fr: 'Miséricorde', intel: 'Intelligence Cohésive ou Réceptive', pilier: 'misericorde', x: 320, y: 306,
    bref: 'La bonté qui donne sans compter, l’expansion généreuse.' },
  { n: 5, id: 'geburah', nom: 'Geburah', he: 'גְּבוּרָה', fr: 'Rigueur, Force', intel: 'Intelligence Radicale', pilier: 'rigueur', x: 80, y: 306,
    bref: 'La force qui limite et juge : elle équilibre la générosité de Chesed.' },
  { n: 6, id: 'tiphereth', nom: 'Tiphereth', he: 'תִּפְאֶרֶת', fr: 'Beauté', intel: 'Intelligence Médiatrice des Influences', pilier: 'equilibre', x: 200, y: 388,
    bref: 'Le cœur de l’Arbre : l’harmonie entre la Miséricorde et la Rigueur.' },
  { n: 7, id: 'netzach', nom: 'Netzach', he: 'נֵצַח', fr: 'Victoire', intel: 'Intelligence Occulte', pilier: 'misericorde', x: 320, y: 548,
    bref: 'Endurance et persévérance ; dans la tradition hermétique, le monde des sentiments.' },
  { n: 8, id: 'hod', nom: 'Hod', he: 'הוֹד', fr: 'Splendeur', intel: 'Intelligence Absolue ou Parfaite', pilier: 'rigueur', x: 80, y: 548,
    bref: 'Gloire et reconnaissance ; dans la tradition hermétique, le monde de l’intellect.' },
  { n: 9, id: 'yesod', nom: 'Yesod', he: 'יְסוֹד', fr: 'Fondement', intel: 'Intelligence Pure ou Purificatrice', pilier: 'equilibre', x: 200, y: 628,
    bref: 'Le fondement qui rassemble toutes les influences d’en haut avant de les transmettre.' },
  { n: 10, id: 'malkuth', nom: 'Malkuth', he: 'מַלְכוּת', fr: 'Royaume', intel: 'Intelligence Resplendissante', pilier: 'equilibre', x: 200, y: 724,
    bref: 'Le monde concret, où tout l’Arbre devient réalité : la base, le Royaume.' },
];

export const GROUPES = {
  mere: { court: 'Mère', long: '3 Mères', desc: 'Les 3 lettres Mères (Aleph, Mem, Shin) : les 3 éléments primordiaux du Sefer Yetzirah.' },
  double: { court: 'Double', long: '7 Doubles', desc: 'Les 7 lettres Doubles : deux prononciations à l’origine, et les 7 planètes classiques.' },
  simple: { court: 'Simple', long: '12 Simples', desc: 'Les 12 lettres Simples : les 12 signes du zodiaque.' },
};

// sy = Sefer Yetzirah (version du Gra, éd. Aryeh Kaplan). gd = Tradition hermétique / Golden Dawn.
// Pour les Mères et les Simples, les deux traditions s’accordent sur l’élément ou le signe.
export const LETTRES = [
  { c: 11, id: 'aleph', note: 'zohar', nom: 'Aleph', he: 'א', heNom: 'אלף', tr: 'ʾalef', val: 1, sens: 'Bœuf', picto: 'boeuf', groupe: 'mere', corr: { type: 'element', k: 'air', fr: 'Air' }, de: 'kether', a: 'chokmah', intel: 'Intelligence Scintillante', tarot: { num: '0', nom: 'Le Mat' } },
  { c: 12, id: 'beth', nom: 'Beth', he: 'ב', heNom: 'בית', tr: 'bet', val: 2, sens: 'Maison', picto: 'maison', groupe: 'double', sy: { k: 'saturne', fr: 'Saturne' }, gd: { k: 'mercure', fr: 'Mercure' }, de: 'kether', a: 'binah', intel: 'Intelligence de Transparence', tarot: { num: 'I', nom: 'Le Bateleur' } },
  { c: 13, id: 'gimel', nom: 'Gimel', he: 'ג', heNom: 'גימל', tr: 'gimel', val: 3, sens: 'Chameau', picto: 'chameau', groupe: 'double', sy: { k: 'jupiter', fr: 'Jupiter' }, gd: { k: 'lune', fr: 'Lune' }, de: 'kether', a: 'tiphereth', intel: 'Intelligence Unificatrice', tarot: { num: 'II', nom: 'La Papesse' } },
  { c: 14, id: 'daleth', nom: 'Daleth', he: 'ד', heNom: 'דלת', tr: 'dalet', val: 4, sens: 'Porte', picto: 'porte', groupe: 'double', sy: { k: 'mars', fr: 'Mars' }, gd: { k: 'venus', fr: 'Vénus' }, de: 'chokmah', a: 'binah', intel: 'Intelligence Illuminatrice', tarot: { num: 'III', nom: 'L’Impératrice' } },
  { c: 15, id: 'he', nom: 'Hé', he: 'ה', heNom: 'הא', tr: 'he', val: 5, sens: 'Fenêtre', picto: 'fenetre', groupe: 'simple', corr: { type: 'zodiac', k: 'belier', fr: 'Bélier' }, de: 'chokmah', a: 'tiphereth', intel: 'Intelligence Constituante', tarot: { num: 'IV', nom: 'L’Empereur' } },
  { c: 16, id: 'vav', nom: 'Vav', he: 'ו', heNom: 'וו', tr: 'vav', val: 6, sens: 'Crochet, clou', picto: 'clou', groupe: 'simple', corr: { type: 'zodiac', k: 'taureau', fr: 'Taureau' }, de: 'chokmah', a: 'chesed', intel: 'Intelligence Triomphale ou Éternelle', tarot: { num: 'V', nom: 'Le Pape' } },
  { c: 17, id: 'zayin', nom: 'Zayin', he: 'ז', heNom: 'זין', tr: 'zayin', val: 7, sens: 'Épée, arme', picto: 'epee', groupe: 'simple', corr: { type: 'zodiac', k: 'gemeaux', fr: 'Gémeaux' }, de: 'binah', a: 'tiphereth', intel: 'Intelligence Disposante', tarot: { num: 'VI', nom: 'L’Amoureux' } },
  { c: 18, id: 'cheth', nom: 'Cheth', he: 'ח', heNom: 'חית', tr: 'ḥet', val: 8, sens: 'Clôture', picto: 'cloture', groupe: 'simple', corr: { type: 'zodiac', k: 'cancer', fr: 'Cancer' }, de: 'binah', a: 'geburah', intel: 'Intelligence de la Maison d’Influence', tarot: { num: 'VII', nom: 'Le Chariot' } },
  { c: 19, id: 'teth', nom: 'Teth', he: 'ט', heNom: 'טית', tr: 'ṭet', val: 9, sens: 'Serpent', picto: 'serpent', groupe: 'simple', corr: { type: 'zodiac', k: 'lion', fr: 'Lion' }, de: 'chesed', a: 'geburah', intel: 'Intelligence du Secret des Activités Spirituelles', tarot: { num: 'VIII', nom: 'La Force', note: 'XI dans le Tarot de Marseille' } },
  { c: 20, id: 'yod', note: 'matthieu', nom: 'Yod', he: 'י', heNom: 'יוד', tr: 'yod', val: 10, sens: 'Main', picto: 'main', groupe: 'simple', corr: { type: 'zodiac', k: 'vierge', fr: 'Vierge' }, de: 'chesed', a: 'tiphereth', intel: 'Intelligence de la Volonté', tarot: { num: 'IX', nom: 'L’Ermite' } },
  { c: 21, id: 'kaph', nom: 'Kaph', he: 'כ', heNom: 'כף', fin: 'ך', tr: 'kaf', val: 20, sens: 'Paume', picto: 'paume', groupe: 'double', sy: { k: 'soleil', fr: 'Soleil' }, gd: { k: 'jupiter', fr: 'Jupiter' }, de: 'chesed', a: 'netzach', intel: 'Intelligence de Conciliation', tarot: { num: 'X', nom: 'La Roue de Fortune' } },
  { c: 22, id: 'lamed', nom: 'Lamed', he: 'ל', heNom: 'למד', tr: 'lamed', val: 30, sens: 'Aiguillon', picto: 'aiguillon', groupe: 'simple', corr: { type: 'zodiac', k: 'balance', fr: 'Balance' }, de: 'geburah', a: 'tiphereth', intel: 'Intelligence Fidèle', tarot: { num: 'XI', nom: 'La Justice', note: 'VIII dans le Tarot de Marseille' } },
  { c: 23, id: 'mem', nom: 'Mem', he: 'מ', heNom: 'מם', fin: 'ם', tr: 'mem', val: 40, sens: 'Eau', picto: 'eau', groupe: 'mere', corr: { type: 'element', k: 'eau', fr: 'Eau' }, de: 'geburah', a: 'hod', intel: 'Intelligence Stable', tarot: { num: 'XII', nom: 'Le Pendu' } },
  { c: 24, id: 'nun', nom: 'Nun', he: 'נ', heNom: 'נון', fin: 'ן', tr: 'nun', val: 50, sens: 'Poisson', picto: 'poisson', groupe: 'simple', corr: { type: 'zodiac', k: 'scorpion', fr: 'Scorpion' }, de: 'tiphereth', a: 'netzach', intel: 'Intelligence Imaginative', tarot: { num: 'XIII', nom: 'L’Arcane sans nom' } },
  { c: 25, id: 'samekh', nom: 'Samekh', he: 'ס', heNom: 'סמך', tr: 'samekh', val: 60, sens: 'Appui, pilier', picto: 'pilier', groupe: 'simple', corr: { type: 'zodiac', k: 'sagittaire', fr: 'Sagittaire' }, de: 'tiphereth', a: 'yesod', intel: 'Intelligence d’Épreuve', tarot: { num: 'XIV', nom: 'Tempérance' } },
  { c: 26, id: 'ayin', nom: 'Ayin', he: 'ע', heNom: 'עין', tr: 'ʿayin', val: 70, sens: 'Œil', picto: 'oeil', groupe: 'simple', corr: { type: 'zodiac', k: 'capricorne', fr: 'Capricorne' }, de: 'tiphereth', a: 'hod', intel: 'Intelligence Rénovatrice', tarot: { num: 'XV', nom: 'Le Diable' } },
  { c: 27, id: 'peh', nom: 'Peh', he: 'פ', heNom: 'פא', fin: 'ף', tr: 'pe', val: 80, sens: 'Bouche', picto: 'bouche', groupe: 'double', sy: { k: 'venus', fr: 'Vénus' }, gd: { k: 'mars', fr: 'Mars' }, de: 'netzach', a: 'hod', intel: 'Intelligence Excitante', tarot: { num: 'XVI', nom: 'La Maison Dieu' } },
  { c: 28, id: 'tzaddi', nom: 'Tzaddi', he: 'צ', heNom: 'צדי', fin: 'ץ', tr: 'ṣadi', val: 90, sens: 'Hameçon', picto: 'hamecon', groupe: 'simple', corr: { type: 'zodiac', k: 'verseau', fr: 'Verseau' }, de: 'netzach', a: 'yesod', intel: 'Intelligence Naturelle', tarot: { num: 'XVII', nom: 'L’Étoile' } },
  { c: 29, id: 'qoph', nom: 'Qoph', he: 'ק', heNom: 'קוף', tr: 'qof', val: 100, sens: 'Arrière de la tête', picto: 'nuque', groupe: 'simple', corr: { type: 'zodiac', k: 'poissons', fr: 'Poissons' }, de: 'netzach', a: 'malkuth', intel: 'Intelligence Corporelle', tarot: { num: 'XVIII', nom: 'La Lune' } },
  { c: 30, id: 'resh', nom: 'Resh', he: 'ר', heNom: 'ריש', tr: 'resh', val: 200, sens: 'Tête', picto: 'tete', groupe: 'double', sy: { k: 'mercure', fr: 'Mercure' }, gd: { k: 'soleil', fr: 'Soleil' }, de: 'hod', a: 'yesod', intel: 'Intelligence Collective', tarot: { num: 'XIX', nom: 'Le Soleil' } },
  { c: 31, id: 'shin', nom: 'Shin', he: 'ש', heNom: 'שין', tr: 'shin', val: 300, sens: 'Dent', picto: 'dent', groupe: 'mere', corr: { type: 'element', k: 'feu', fr: 'Feu' }, de: 'hod', a: 'malkuth', intel: 'Intelligence Perpétuelle', tarot: { num: 'XX', nom: 'Le Jugement' } },
  { c: 32, id: 'tav', note: 'ezekiel', nom: 'Tav', he: 'ת', heNom: 'תו', tr: 'tav', val: 400, sens: 'Croix, marque', picto: 'croix', groupe: 'double', sy: { k: 'lune', fr: 'Lune' }, gd: { k: 'saturne', fr: 'Saturne' }, de: 'yesod', a: 'malkuth', intel: 'Intelligence Administrative', tarot: { num: 'XXI', nom: 'Le Monde' } },
];

export const SEPH_BY_ID = Object.fromEntries(SEPHIROT.map((s) => [s.id, s]));
export const LETTRE_BY_ID = Object.fromEntries(LETTRES.map((l) => [l.id, l]));

// Les 32 chemins dans l’ordre 1 → 32.
export const CHEMINS = [...SEPHIROT.map((s) => ({ kind: 'seph', n: s.n, id: s.id, item: s })), ...LETTRES.map((l) => ({ kind: 'lettre', n: l.c, id: l.id, item: l }))];
export const cheminById = (id) => CHEMINS.find((c) => c.id === id);

export const corrTexte = (l) => l.groupe === 'double' ? 'SY ' + l.sy.fr + ' · GD ' + l.gd.fr : l.corr.fr;

export const LEXIQUE = [
  { id: 'kabbale', t: 'Kabbale', d: 'Tradition mystique juive (le mot hébreu qabbalah signifie « réception », « tradition reçue »). Elle s’est développée surtout en Provence et en Espagne au Moyen Âge, avec le Bahir et le Zohar.' },
  { id: 'sephirah', t: 'Sephirah (pluriel Sephirot)', d: 'Chacune des 10 « numérations » ou émanations du divin. Le mot apparaît dans le Sefer Yetzirah, qui parle de « dix Sephirot sans rien ».' },
  { id: 'arbre', t: 'Arbre de Vie', d: 'Schéma qui relie les 10 Sephirot par 22 chemins. Il en existe plusieurs tracés ; celui de cette appli est le tracé classique de Kircher (1652), repris par la Golden Dawn.' },
  { id: 'chemins', t: '32 Chemins de la Sagesse', d: '« Par trente-deux voies merveilleuses de sagesse… » : premières lignes du Sefer Yetzirah. Les 32 chemins = 10 Sephirot + 22 lettres. Chaque chemin reçoit une « Intelligence » dans un court texte médiéval, traduit en anglais par W. W. Westcott (1887).' },
  { id: 'sy', t: 'Sefer Yetzirah', d: '« Livre de la Formation » : bref traité hébreu ancien (datation débattue, entre le IIe et le VIe siècle environ) sur la création par les 10 Sephirot et les 22 lettres. Il en existe plusieurs versions ; cette appli suit celle du Gra (Gaon de Vilna) éditée par Aryeh Kaplan.' },
  { id: 'acrostiche', t: 'Acrostiche', d: 'Texte dont chaque strophe ou ligne commence par une lettre choisie, souvent dans l’ordre de l’alphabet. Le Psaume 119 en est un : 22 strophes, une par lettre hébraïque.' },
  { id: 'paleo', t: 'Paléo-hébreu', d: 'Ancienne écriture de l’hébreu, utilisée dans les royaumes d’Israël et de Juda : c’est l’écriture phénicienne employée pour l’hébreu. Elle a été remplacée peu à peu par l’écriture carrée, issue de l’araméen.' },
  { id: 'zohar', t: 'Zohar', d: 'Livre majeur de la Kabbale juive (« Splendeur »), diffusé en Espagne à la fin du XIIIe siècle. L’appli en cite une seule lecture, celle de l’Aleph, toujours étiquetée comme tradition.' },
  { id: 'tetragramme', t: 'Tétragramme', d: 'Le nom divin de quatre lettres, יהוה (Yod, Hé, Vav, Hé). En gématrie, il vaut 10 + 5 + 6 + 5 = 26.' },
  { id: 'gematrie', t: 'Gématrie', d: 'Valeur numérique des lettres hébraïques (Aleph = 1 … Tav = 400) et art de rapprocher des mots de même valeur. Le mot vient de l’hébreu gematriya, transcription du grec geometria (géométrie).' },
  { id: 'meres', t: 'Lettres Mères', d: 'Aleph, Mem et Shin : les 3 lettres liées aux éléments Air, Eau et Feu dans le Sefer Yetzirah.' },
  { id: 'doubles', t: 'Lettres Doubles', d: 'Beth, Gimel, Daleth, Kaph, Peh, Resh et Tav : 7 lettres qui avaient deux prononciations (dure et douce) et sont liées aux 7 planètes classiques. Les attributions changent selon la tradition.' },
  { id: 'simples', t: 'Lettres Simples', d: 'Les 12 autres lettres, liées aux 12 signes du zodiaque, aux 12 mois et à 12 sens ou fonctions dans le Sefer Yetzirah.' },
  { id: 'piliers', t: 'Piliers', d: 'Les 3 colonnes de l’Arbre : Miséricorde à droite (Chokmah, Chesed, Netzach), Rigueur à gauche (Binah, Geburah, Hod), Équilibre au centre (Kether, Tiphereth, Yesod, Malkuth).' },
  { id: 'intelligence', t: 'Intelligence', d: 'Nom donné à chaque chemin dans le texte des « 32 Chemins de la Sagesse » : Intelligence Admirable, Illuminatrice, Sanctifiante, etc.' },
  { id: 'gd', t: 'Tradition hermétique / Golden Dawn', d: 'Courant occultiste occidental (Ordre hermétique de l’Aube dorée, Londres, 1888) qui a associé les 22 lettres aux 22 arcanes majeurs du Tarot. Distinct de la Kabbale juive : on écrit parfois « Qabale » pour le distinguer.' },
  { id: 'tarot', t: 'Arcanes majeurs', d: 'Les 22 lames à figures du Tarot (0 Le Mat à XXI Le Monde). Leur lien avec les lettres hébraïques vient de la tradition hermétique (XIXe siècle), pas des textes juifs anciens.' },
  { id: 'sofit', t: 'Formes finales', d: 'Cinq lettres changent de forme en fin de mot : Kaph ך, Mem ם, Nun ן, Peh ף, Tzaddi ץ.' },
];

// Sources : titres, auteurs et années vérifiables. Liens seulement quand ils sont publics et stables.
export const SOURCES = [
  { titre: 'Sefer Yetzirah: The Book of Creation in Theory and Practice', auteur: 'Aryeh Kaplan', annee: '1990', editeur: 'Samuel Weiser', role: 'Texte hébreu et traduction des versions du Sefer Yetzirah ; attributions planétaires du Gra aux 7 Doubles.' },
  { titre: 'Les Grands Courants de la mystique juive', auteur: 'Gershom Scholem', annee: '1941 (trad. fr. Payot, 1950)', editeur: 'Payot', role: 'Histoire de la Kabbale, du Sefer Yetzirah au Zohar.' },
  { titre: 'Kabbalah: New Perspectives', auteur: 'Moshe Idel', annee: '1988', editeur: 'Yale University Press', role: 'Lecture critique et récente de la Kabbale juive.' },
  { titre: 'Sepher Yetzirah, The Book of Formation, and the Thirty Two Paths of Wisdom', auteur: 'William Wynn Westcott (trad.)', annee: '1887', editeur: 'Domaine public', role: 'Texte des 32 Chemins et noms des Intelligences.', url: 'https://sacred-texts.com/book/sepher-yetzirah-or-the-book-of-creation/sepher-yetzirah' },
  { titre: 'Oedipus Aegyptiacus', auteur: 'Athanasius Kircher', annee: '1652–1654', editeur: 'Rome', role: 'Tracé de l’Arbre de Vie et attribution des 22 lettres aux chemins, repris par la suite.' },
  { titre: 'La Cabale mystique (The Mystical Qabalah)', auteur: 'Dion Fortune', annee: '1935', editeur: 'Williams and Norgate', role: 'Lecture hermétique de l’Arbre de Vie.' },
  { titre: 'The Tarot: A Key to the Wisdom of the Ages', auteur: 'Paul Foster Case', annee: '1947', editeur: 'Macoy', role: 'Correspondances lettres, chemins et arcanes dans la lignée Golden Dawn.' },
  { titre: 'The Golden Dawn', auteur: 'Israel Regardie', annee: '1937–1940', editeur: 'Aries Press', role: 'Enseignements de l’Ordre de la Golden Dawn : planètes, signes et Tarot sur l’Arbre.' },
]

// Faits historiques vérifiés ajoutés en v1.0.2 (Psaume 119 ; Josèphe ; Philon).
export const FAITS = [
  { id: 'psaume', t: 'Psaume 119', d: 'Un acrostiche alphabétique de 22 strophes de 8 versets (176 versets) : chaque strophe commence par une lettre hébraïque, dans l’ordre de l’alphabet.' },
  { id: 'chandelier', t: 'Chandelier à 7 branches (Ier siècle)', d: 'Flavius Josèphe (Guerre des Juifs, 5.217) associe les 7 lampes aux 7 planètes classiques, et les 12 pains de proposition au zodiaque et aux mois de l’année. Philon d’Alexandrie (Qui est l’héritier des choses divines, § 221) lie aussi le chandelier à la course des 7 planètes.' },
  { id: 'tritheme', label: 'Tradition chrétienne ésotérique (distincte de la Kabbale juive)', t: 'Jean Trithème et les anges des 7 planètes', d: 'Jean Trithème (De septem secundeis, 1508, d’après Pierre d’Abano au XIIIe siècle) attribue un ange à chacune des 7 planètes classiques :', paires: [['Saturne', 'Orifiel'], ['Jupiter', 'Zachariel'], ['Mars', 'Samael'], ['Soleil', 'Michael'], ['Vénus', 'Anael'], ['Mercure', 'Raphaël'], ['Lune', 'Gabriel']] },
  { id: 'ecriture', t: 'D’où vient l’écriture des 22 lettres', d: 'L’écriture paléo-hébraïque, utilisée dans les royaumes d’Israël et de Juda, est l’écriture phénicienne employée pour l’hébreu. Après l’exil à Babylone, les Juifs l’ont peu à peu remplacée par l’écriture « carrée », issue de l’araméen, lui-même dérivé du phénicien ; cette évolution s’est faite pendant la période du Second Temple et n’était pas achevée avant le Ier siècle de notre ère.', sub: { label: 'Tradition grecque ancienne', d: 'Hérodote (Histoires 5.58) rapporte que les Phéniciens de Cadmos ont apporté l’alphabet aux Grecs (« lettres phéniciennes »).' }, kw: 'paleo-hebreu phenicien pheniciens paleo hebreu paleohebreu arameen ecriture carree herodote cadmos alphabet' },
];
export const NOTES_LETTRES = {
  zohar: { label: 'Lecture traditionnelle (Zohar / Tikkunei Zohar 7b)', d: 'Aleph se lit comme deux Yod et un Vav (10 + 10 + 6 = 26), même valeur que le Tétragramme יהוה (10 + 5 + 6 + 5 = 26).', pied: 'Tradition kabbalistique, non linguistique.' },
  ezekiel: { label: 'Ézéchiel 9:4 et le Tav', d: 'Ézéchiel 9:4 : le mot hébreu tav (תָּו, « marque ») désigne le signe tracé sur le front des épargnés. Le Talmud (Shabbat 55a) le comprend comme la lettre Tav, dernière lettre de l’alphabet et d’emet (אמת, « vérité »). En paléo-hébreu, le Tav avait la forme d’une croix (× ou +). Aquila et Théodotion gardent tau ; la Septante traduit « un signe ».',
    label2: 'Tradition chrétienne ancienne', d2: 'Tertullien, Origène et Jérôme y ont lu une annonce du signe de la croix.' },
  matthieu: { label: 'Dans le Nouveau Testament', d: 'Matthieu 5:18 : « un iota » renvoie au Yod, la plus petite lettre de l’alphabet hébreu.' },
};

SOURCES.push(
  { titre: 'Guerre des Juifs (Bellum Judaicum), livre V, 217', auteur: 'Flavius Josèphe', annee: 'vers 75–79', editeur: '', role: 'Chandelier : 7 lampes liées aux 7 planètes, 12 pains au zodiaque et à l’année.' },
  { titre: 'Qui est l’héritier des choses divines (Quis rerum divinarum heres sit), § 221', auteur: 'Philon d’Alexandrie', annee: 'Ier siècle', editeur: '', role: 'Chandelier lié à la course des 7 planètes.' },
);
SOURCES.push(
  { titre: 'Talmud de Babylone, Shabbat 55a', auteur: 'Tradition rabbinique', annee: 'vers le VIe siècle', editeur: '', role: 'Le tav d’Ézéchiel 9:4 compris comme la lettre Tav, dernière lettre de l’alphabet et d’emet (« vérité »).' },
  { titre: 'Commentaire sur Ézéchiel, 9:4', auteur: 'Saint Jérôme', annee: 'vers 410–414', editeur: '', role: 'Lecture du tav comme la lettre Tav et le signe de la croix dans la tradition chrétienne ancienne.' },
  { titre: 'Encyclopaedia Judaica, article « Tav »', auteur: 'Encyclopaedia Judaica', annee: '2e éd. 2007', editeur: 'Thomson Gale', role: 'Histoire de la lettre Tav, ses formes anciennes et ses interprétations.' },
);
SOURCES.push({ titre: 'De septem secundeis', auteur: 'Jean Trithème (d’après Pierre d’Abano)', annee: '1508', editeur: '', role: 'Anges des 7 planètes. Contexte : ésotérisme chrétien de la Renaissance, distinct de la Kabbale juive.' });
SOURCES.push({ titre: 'Histoires, livre V, 58 ; synthèses historiques sur l’histoire de l’alphabet hébreu', auteur: 'Hérodote ; travaux d’épigraphie et d’histoire de l’écriture', annee: 'Ve siècle av. J.-C. ; synthèses modernes', editeur: '', role: 'Les Phéniciens de Cadmos et les « lettres phéniciennes » ; passage de l’écriture phénicienne / paléo-hébraïque à l’écriture « carrée » issue de l’araméen.' });
