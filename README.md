# Arbre des 32 Chemins

PWA éducative en français : roue interactive des **32 Chemins de la Sagesse** (10 Sephirot + 22 lettres hébraïques), Arbre de Vie, cartes d'apprentissage, quiz, recherche, lexique et sources.

- **Lien** : https://passcool17.github.io/arbre-des-32-chemins/
- **Dépôt** : https://github.com/passcool17/arbre-des-32-chemins
- **Version** : 1.0.10 (cache SW `arbre-des-32-chemins-1.0.10`)
- **État** : v1.0.8 (= v1.0.7 + vibration seulement après un premier toucher : plus d’avertissement console quand un lien profond ouvre une fiche) ajoute les liens avec 2 autres applis (en attente du QA complet) ; v1.0.6 corrigeait les 2 bugs du QA léger v1.0.5 (1 P2, 1 P3) ; e2e local et en ligne PASS, en attente du retest QA ciblé. Pas « terminé » avant ce test.

## v1.0.10 : pastille « Retour au Cabinet des 6 sources »
- La pastille de retour (fixe et dans une fiche) affichait « Retour à le Cabinet des 6 sources ». Le texte est construit par `js/liens.js` à partir de `court` de `liens.json` : la fonction `retourTxt()` contracte maintenant « à le » en « au » et « à les » en « aux ». « Retour à l’Arbre des 32 Chemins » et « Retour à Géométrie sacrée » ne changent pas. Go de Pascal le 15 déc. 2026 à 8 h 02 (heure de Toronto).
- `js/liens.js` n’est plus identique aux copies du Cabinet des 6 sources et de Géométrie sacrée (non modifiées, hors de ce go) ; ces deux applis affichent encore « Retour à le … » quand on vient du Cabinet.
- Test `tests/liens.mjs` : texte attendu adapté pour les arrivées dans l’Arbre.

## v1.0.9 : identifiant d’installation propre
- Manifeste : `"id": "./"` remplacé par `"id": "/arbre-des-32-chemins/"` (avant, il se résolvait en https://passcool17.github.io/, comme le Portail, et Android pouvait mélanger les deux installations). `start_url` (`./?source=pwa`) et `scope` (`./`) inchangés, résolus dans /arbre-des-32-chemins/. Go de Pascal le 14 déc. 2026 à 22 h 18 (heure de Toronto). Seul ce changement, plus le numéro de version.

## Fonctions
1. **Roue** (vue par défaut) : roue SVG gravée, médaillon central avec les 10 Sephirot, 22 secteurs (n° du chemin + pictogramme, lettre hébraïque, nom + valeur, élément / planètes SY et GD / signe). Filtres (Tout, 3 Mères, 7 Doubles, 12 Simples, 10 Sephirot), zoom −/100 %/+ avec glisser et pincer, ruban d'accès rapide aux 32 chemins.
2. **Arbre** : Arbre de Vie SVG (tracé Kircher / Golden Dawn), 10 Sephirot + 22 chemins avec pastilles hébraïques cliquables, filtres (Piliers, groupes), vue Liste des 32 chemins.
3. **22 Lettres** : cartes filtrables (groupes, Favoris, À étudier), mode Cartes mémoire, favori et « étudié ».
4. **Apprendre** (onglet, ex-« Quiz ») : sous-onglets Parcours · Cartes · Défi Arbre · Quiz (voir v1.0.5). Quiz classique : 10 questions tirées d'une banque générée de 196 questions (12 types). Longueur des options vérifiée : la bonne réponse n'est la plus longue que dans ~15 % des cas.
5. **Repères** : recherche instantanée insensible aux accents (œ → oe, niqqud ignoré), lexique (18 termes), notes « Traditions : ce qui diffère », tableau des sources.
- **Fiche détaillée** : tiroir du bas (mobile) qu'on ferme en glissant vers le bas, par le fond, le bouton ou Échap ; glisser gauche/droite ou Précédent/Suivant pour parcourir 1 → 32. Tiroir latéral sur paysage / ordinateur.
- **Kit 2b** : icônes SVG uniformes (aucun émoji), animations à ressort `cubic-bezier(0.22, 1, 0.36, 1)`, View Transitions API entre onglets, `prefers-reduced-motion` respecté (pas de transition ni d'animation), `navigator.vibrate?.(10)` sur les actions clés.
- Thème clair parchemin / sombre encre et or (auto + bouton, `arbre32.theme`). Données locales : `arbre32.studied`, `arbre32.favs`, `arbre32.quizBest`.
- 100 % local, hors ligne (service worker manuel), aucune police ni CDN externe.


## v1.0.7 : liens avec le Cabinet des 6 sources et Géométrie sacrée
- Arbre : liens dans le lexique (Kabbale, Gématrie, Sefer Yetzirah, Simples, Golden Dawn), les faits (écriture, chandelier), en bas des vues Arbre et 22 Lettres (`#/arbre/liens`, `#/lettres/liens`) ; constellation dans Repères. Fiches ouvrables par lien (`#/arbre/tav`), lexique et faits (`#/reperes/lex-kabbale`).
- Test e2e : « della porta » retiré de la liste d’exclusion (lien AC6 approuvé : Natural Magick mentionne les « cabalistes »).
- **Liens entre applis** (go de Pascal, 13 déc. 2026, 13 h 39, heure de Toronto) : fichiers communs `liens.json` (12 liens affichés sur 14 ; AC5 et AG5 masqués, voir `masques`), `js/liens.js` et `liens.css`, copies identiques dans les 3 dépôts (Arbre des 32 Chemins, Cabinet des 6 sources, Géométrie sacrée) ; à modifier partout à la fois. Source : /workspace/liens-3-applis/carte-liens.md.
- Section « Liens avec les autres applis » : puce avec icône SVG locale de l’appli cible, titre court, étiquette (Établi / Tradition ésotérique / Rapprochement moderne). Toucher : tiroir du bas (raison pour 14 ans, prudence, sources, « Ouvrir dans … »), vibration légère, ressort, glisser vers le bas pour fermer, mouvement réduit respecté.
- Liens profonds `#/<vue>/<élément>` et `?de=<appli>&retour=<élément>` : pastille « Retour à … » (fixe sous l’en-tête, et en haut d’une fiche ouverte par lien). Pied de page « Constellation des 3 applis ».
- Test : `node tests/liens.mjs` (racine http://localhost:38790/ = /workspace/apps servi par `python3 -m http.server 38790`) ou `node tests/liens.mjs https://passcool17.github.io/` : chaque lien dans les deux sens, tiroir, retour, constellation, 0 erreur, 0 requête externe, 0 débordement 412×915 clair/sombre.
- Faible : hors ligne, un lien vers une autre appli ne marche que si cette appli a déjà été ouverte une fois. Titres des planches Gallica connus par le catalogue seulement, images non regardées.

## v1.0.6 : corrections du Défi sur l’Arbre
- P2 : le retour et le bouton « Question suivante » sont maintenant dans la consigne collante, sous la série : visibles sans défiler même après une réponse en bas de l’arbre (Tav, Shin, Malkuth). Retour masqué tant qu’on n’a pas répondu.
- P3 : plus de cadre noir carré au toucher d’une cible du défi ; le focus clavier garde son anneau (contour de la sphère ou de la pastille).
- Test e2e : page en bas du Défi, toucher Tav, Shin et Malkuth, retour et bouton dans la zone visible (clair et sombre) ; mise à jour du service worker 1.0.5 → 1.0.6. Capture 23.

## v1.0.5 : Apprendre pour 14 ans
- Onglet « Quiz » renommé **Apprendre** (toujours 5 onglets) ; sous-onglets `#/parcours` · `#/cartes` · `#/defi` · `#/quiz` ; `#/apprendre` rouvre le dernier sous-onglet (`arbre32.sub`).
- **Parcours guidé** en 4 étapes (10 sphères et piliers ; 22 lettres, 3 + 7 + 12 = 22 et gématrie à essayer : exemples יהוה = 26, אמת = 441 et clavier des 22 lettres ; 10 + 22 = 32 chemins ; faits vérifiés et traditions). Chaque étape finit par 2 questions avec explication ; progression 0/4 → 4/4 avec coches (`arbre32.parcours`).
- **En clair** : une phrase simple en haut des 32 fiches. **Glossaire** à toucher (Sephirah, Gématrie, Acrostiche, Paléo-hébreu, Sefer Yetzirah, Zohar, Golden Dawn, Tétragramme) : bulle en place dans les fiches et les étapes ; 4 termes ajoutés au lexique.
- **Cartes mémoire** : 46 cartes (10 sphères, 22 lettres, 14 histoire et traditions), retournement 3D au toucher (fondu si mouvement réduit), « Je sais » / « À revoir » ou glisser à droite / à gauche, révision espacée (Leitner simplifié, `arbre32.cards`), compteur « Maîtrisées » (boîte ≥ 2), filtre de paquet (`arbre32.deck`).
- **Défi sur l’Arbre** : « Touche la sphère de la Beauté (Tiphereth) », « Touche le chemin de la lettre Aleph », « Touche le chemin qui relie… » ; bonne réponse = message, série et vibration ; erreur = bonne réponse surlignée + explication d’une ligne ; record `arbre32.defiBest`.
- **Fait vérifié ou tradition ?** : 8 affirmations tirées de 14 (7 faits, 7 traditions), toutes reprises des faits des versions 1.0.2 à 1.0.4 ; record `arbre32.fotBest`.
- Nouveau module `js/learn.js` (ajouté au cache du service worker). Captures 19 à 22.

## v1.0.4 : origine de l’écriture des 22 lettres
- Repères, « Histoire et faits vérifiés » : carte « D’où vient l’écriture des 22 lettres » (paléo-hébreu / phénicien → écriture « carrée » issue de l’araméen, Second Temple) + ligne « Tradition grecque ancienne » (Hérodote, Histoires 5.58, Cadmos). Source Hérodote + synthèses (15 lignes). Recherche : phénicien, paléo-hébreu, araméen, écriture carrée, Hérodote, Cadmos. Théories de la vidéo (Tartaria, etc.) exclues.

## v1.0.3 : Trithème
- Repères, « Histoire et faits vérifiés » : entrée étiquetée « Tradition chrétienne ésotérique (distincte de la Kabbale juive) » : Jean Trithème, *De septem secundeis* (1508, d’après Pierre d’Abano), anges des 7 planètes (Saturne Orifiel, Jupiter Zachariel, Mars Samael, Soleil Michael, Vénus Anael, Mercure Raphaël, Lune Gabriel). Source ajoutée (14 lignes). Termes indexés dans la recherche.

## v1.0.2 : 6 faits historiques vérifiés
- Repères, « Histoire et faits vérifiés » : Psaume 119 (acrostiche de 22 strophes de 8 versets) ; chandelier à 7 branches (Josèphe, *Guerre des Juifs* 5.217 ; Philon, *Qui est l’héritier des choses divines*, § 221). Josèphe et Philon ajoutés au tableau des sources.
- Lexique « Gématrie » : origine du mot (hébreu *gematriya*, du grec *geometria*).
- Fiche Aleph : « Lecture traditionnelle (Zohar / Tikkunei Zohar 7b) », étiquetée tradition kabbalistique, non linguistique (Aleph = deux Yod + Vav = 26 = יהוה).
- Fiche Yod : Matthieu 5:18, « un iota » renvoie au Yod.
- Fiche Tav : Ézéchiel 9:4, Talmud Shabbat 55a, paléo-hébreu, et une ligne « Tradition chrétienne ancienne » (2e vidéo, go de Pascal via Chef de cabinet) ; sources Talmud, Jérôme, Encyclopaedia Judaica.
- Exclus : toutes les théories spéculatives des vidéos (franc-maçonnerie, Lilith, Babel, etc.).

## Contenu et traditions
- Planètes des 7 Doubles : toujours les deux, **SY** (Sefer Yetzirah, version du Gra, éd. Kaplan) et **GD** (Golden Dawn).
- Tarot : étiqueté « Tradition hermétique / Golden Dawn » ; Force VIII / Justice XI (Marseille : inversé) noté.
- Le faux latin du diagramme d'origine (généré par IA) est exclu : français, hébreu (`lang="he"`) et translittération seulement.
- Sources : Kaplan 1990, Scholem 1941/1950, Idel 1988, Westcott 1887, Kircher 1652–1654, Dion Fortune 1935, Paul Foster Case 1947, Regardie 1937–1940.

## Tests
```
python3 -m http.server 38532   # dans ce dossier
node tests/e2e.mjs             # local
node tests/e2e.mjs https://passcool17.github.io/arbre-des-32-chemins/
```
412x915 (clair + sombre + mouvement réduit), 915x412 et 1280x800 (clair + sombre). Captures dans `shots/` (ignoré par git).

## Faiblesses connues / prochaines étapes
- v1.0.5 : glisser des cartes testé en tactile émulé (CDP) seulement ; la consigne du défi donne le nom hébreu entre parenthèses (aide voulue, défi facile pour les sphères) ; après la réussite d’une étape, la vue est redessinée (le focus clavier revient en haut de la carte d’étape, pas sur le bouton suivant).
- Sephirot du médaillon : ⌀ 23,5 px (zone de toucher 27 px) à 100 % ; le ruban (56 px) et le zoom donnent l'accès confortable. Le numéro de chemin n'est plus écrit sur la roue (ruban, fiches et noms accessibles).
- Paysage : en-tête + onglets prennent ~117 px sur 412 (QA P3 #4, non traité).
- Pincer-zoomer et glisser du tiroir pas testés sur un vrai S20 FE ; glisser (bas, gauche/droite) testé en tactile émulé CDP seulement.
- Lien Westcott : nouvelle adresse sacred-texts.com/book/… (200 avec User-Agent de navigateur ; curl nu reçoit 403).
- Diagramme source de Pascal pas retrouvé sur la box : construit d'après le brief.
