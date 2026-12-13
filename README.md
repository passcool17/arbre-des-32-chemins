# Arbre des 32 Chemins

PWA éducative en français : roue interactive des **32 Chemins de la Sagesse** (10 Sephirot + 22 lettres hébraïques), Arbre de Vie, cartes d'apprentissage, quiz, recherche, lexique et sources.

- **Lien** : https://passcool17.github.io/arbre-des-32-chemins/
- **Dépôt** : https://github.com/passcool17/arbre-des-32-chemins
- **Version** : 1.0.0 (cache SW `arbre-des-32-chemins-1.0.0`)
- **État** : publiée, en attente du QA complet de « Testeur QA · jeux & apps ». Pas « terminé » avant ce test.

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
- Sephirot du médaillon de la roue : cibles ~25 px à 100 % (le ruban et le zoom donnent l'accès à 44 px+).
- Libellés de la roue petits sur 412 px (~9 px) : lisibles au zoom.
- Pincer-zoomer et glisser du tiroir pas testés sur un vrai S20 FE ; glisser vers le bas seulement depuis la poignée (zone du haut).
- Lien Westcott (sacred-texts.com) : la vérification automatique a reçu une page anti-robot (403).
- Diagramme source de Pascal pas retrouvé sur la box : construit d'après le brief.
