# Arbre des 32 Chemins

PWA éducative en français : roue interactive des **32 Chemins de la Sagesse** (10 Sephirot + 22 lettres hébraïques), Arbre de Vie, cartes d'apprentissage, quiz, recherche, lexique et sources.

- **Lien** : https://passcool17.github.io/arbre-des-32-chemins/
- **Dépôt** : https://github.com/passcool17/arbre-des-32-chemins
- **Version** : 1.0.4 (cache SW `arbre-des-32-chemins-1.0.4`)
- **État** : v1.0.3 validée par Testeur QA (QA léger PASS, 0 P1/P2/P3). v1.0.4 ajoute l’origine de l’écriture des 22 lettres (go de Pascal via Chef de cabinet) ; en attente du QA léger. Pas « terminé » avant ce test.

## Fonctions
1. **Roue** (vue par défaut) : roue SVG gravée, médaillon central avec les 10 Sephirot, 22 secteurs (n° du chemin + pictogramme, lettre hébraïque, nom + valeur, élément / planètes SY et GD / signe). Filtres (Tout, 3 Mères, 7 Doubles, 12 Simples, 10 Sephirot), zoom −/100 %/+ avec glisser et pincer, ruban d'accès rapide aux 32 chemins.
2. **Arbre** : Arbre de Vie SVG (tracé Kircher / Golden Dawn), 10 Sephirot + 22 chemins avec pastilles hébraïques cliquables, filtres (Piliers, groupes), vue Liste des 32 chemins.
3. **22 Lettres** : cartes filtrables (groupes, Favoris, À étudier), mode Cartes mémoire, favori et « étudié ».
4. **Quiz** : 10 questions tirées d'une banque générée de 196 questions (12 types). Longueur des options vérifiée : la bonne réponse n'est la plus longue que dans ~15 % des cas.
5. **Repères** : recherche instantanée insensible aux accents (œ → oe, niqqud ignoré), lexique (14 termes), notes « Traditions : ce qui diffère », tableau des sources.
- **Fiche détaillée** : tiroir du bas (mobile) qu'on ferme en glissant vers le bas, par le fond, le bouton ou Échap ; glisser gauche/droite ou Précédent/Suivant pour parcourir 1 → 32. Tiroir latéral sur paysage / ordinateur.
- **Kit 2b** : icônes SVG uniformes (aucun émoji), animations à ressort `cubic-bezier(0.22, 1, 0.36, 1)`, View Transitions API entre onglets, `prefers-reduced-motion` respecté (pas de transition ni d'animation), `navigator.vibrate?.(10)` sur les actions clés.
- Thème clair parchemin / sombre encre et or (auto + bouton, `arbre32.theme`). Données locales : `arbre32.studied`, `arbre32.favs`, `arbre32.quizBest`.
- 100 % local, hors ligne (service worker manuel), aucune police ni CDN externe.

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
- Sephirot du médaillon : ⌀ 23,5 px (zone de toucher 27 px) à 100 % ; le ruban (56 px) et le zoom donnent l'accès confortable. Le numéro de chemin n'est plus écrit sur la roue (ruban, fiches et noms accessibles).
- Paysage : en-tête + onglets prennent ~117 px sur 412 (QA P3 #4, non traité).
- Pincer-zoomer et glisser du tiroir pas testés sur un vrai S20 FE ; glisser (bas, gauche/droite) testé en tactile émulé CDP seulement.
- Lien Westcott : nouvelle adresse sacred-texts.com/book/… (200 avec User-Agent de navigateur ; curl nu reçoit 403).
- Diagramme source de Pascal pas retrouvé sur la box : construit d'après le brief.
