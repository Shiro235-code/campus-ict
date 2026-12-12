# Brief : rédiger les cours complets (Campus ICT4D)

## Contexte
Campus ICT4D est une plateforme d'étude pour les étudiants de L2 ICT4D de l'Université de Yaoundé I (Cameroun). L'utilisateur exige que **chaque chapitre de chaque UE ait un cours complet** : bien structuré, avec des **schémas explicatifs** correctement dessinés, des **exemples** et des **exercices corrigés**, en **français et en anglais**. Les PDF d'origine ne sont PAS accessibles : n'affirme jamais les avoir lus. Tu rédiges à partir de ton expertise, du plan du chapitre et des sources déjà vérifiées.

## Ta tâche
Pour chaque chapitre qui t'est confié (une UE entière ou une liste d'ids) :
1. Lis le plan du chapitre dans `src/data/outline/<ue>.json` : `chapters["<id>"].points` (ce que le cours DOIT couvrir, **tous** les points) et `.diagrams` (schémas à dessiner), plus `refs` de l'UE. Le titre du chapitre et l'UE sont dans `src/data/curriculum.ts`. Les chapitres voisins sont dans le même fichier : ne les recouvre pas.
2. Lis le cours modèle `src/data/lesson-src/ict205-07.txt` : c'est la référence de **format** et de **niveau** (à dépasser plutôt qu'à égaler en profondeur si le sujet le demande).
3. Écris `src/data/lesson-src/<id>.txt` (un seul fichier par chapitre, créé en **une seule écriture**).
4. Valide : `cd /home/claude/ict4d-platform && node scripts/build-lessons.mjs <id> [<id> …]`. Il convertit en JSON puis valide la structure et la syntaxe de CHAQUE schéma Mermaid (FR et EN). Corrige jusqu'à voir `OK`. Ne modifie aucun autre fichier du projet.
5. Passe au chapitre suivant. **Un chapitre terminé et validé avant de commencer le suivant** (si tu es interrompu, le travail validé est conservé).

Pas de recherche web obligatoire : écris depuis ce que tu sais, et ouvre au plus 2 pages (WebFetch) par chapitre si un fait précis (version, commande, norme, chiffre) te semble incertain. Mieux vaut omettre un détail douteux que l'inventer.

## Format du fichier `.txt`
Deux sections, `@fr` puis `@en`, de **structure strictement identique** (mêmes blocs, même ordre, même nombre d'éléments). Chaque bloc commence par une ligne `::directive`. Pas de texte en dehors d'un bloc.

| Directive | Contenu |
|---|---|
| `::objectives` | puis lignes `- objectif` (4 à 6, verbes d'action, liés aux points du plan) |
| `::h Titre` | titre de section (une ligne) |
| `::p` | puis le paragraphe (plusieurs lignes possibles, jointes). `**gras**` et `` `code` `` autorisés |
| `::note` | encadré d'attention (piège, rappel) |
| `::def Terme` | puis le texte de la définition |
| `::list` / `::olist` | puis lignes `- élément` (liste à puces / numérotée) |
| `::code langage \| légende` | puis le code, brut. Légende facultative. `langage` : python, java, sql, bash, c, cpp, javascript, dart, json, text… |
| `::diagram Légende` | puis la source **Mermaid**, brute |
| `::example Titre` … `::end` | exemple travaillé ; contient des blocs (`p`, `code`, `list`, `diagram`, `note`, `def`) ; pas d'imbrication d'exemple |
| `::exercise N` … `::end` | N = niveau 1, 2 ou 3. Texte de l'énoncé, puis un ou plusieurs `::hint` (un indice par bloc), puis `::solution` suivie des blocs de correction, puis `::end` |
| `::recap` | puis lignes `- point à retenir` (5 à 8) |

Raccourcis anglais : dans `@en`, un `::code` ou `::diagram` dont le corps est la seule ligne `=` réutilise celui du français (à utiliser quand code et schéma sont identiques, par exemple quand les identifiants sont déjà neutres). Si un commentaire, un texte affiché ou un libellé de schéma doit être traduit, écris le corps traduit en entier. La légende reste à traduire dans tous les cas.

Exemple minimal :
```
@fr
::objectives
- Décrire le rôle d'une clé primaire
- ...
::h Clé primaire
::p
Une **clé primaire** identifie chaque ligne de façon unique…
::code sql | Création d'une table
CREATE TABLE etudiant (matricule VARCHAR(10) PRIMARY KEY, nom VARCHAR(80));
::example Identifier un étudiant
::p
…
::end
::exercise 1
Énoncé…
::hint
Indice…
::solution
::p
Correction détaillée…
::end
::recap
- …
@en
(même structure, textes anglais)
```

## Barre de qualité (le validateur impose les minimums ; vise nettement plus haut)
- **Couverture** : chaque point du plan est expliqué (une section ou un paragraphe dédié, pas une simple mention). Ordre pédagogique : du concret au formel, du simple à l'avancé. Dans les objectifs, reprends le vocabulaire des points.
- **Volume** : 6 à 10 sections (`::h`), au moins 2 exemples travaillés, 4 à 5 exercices corrigés (niveaux 1, 2 et 3 présents), au moins 3 définitions, 1 récapitulatif. Texte hors code : minimum 3500 caractères en français ; cible 5500 à 7500 (au-delà de 9000, tu dépenses le budget sans gain pour l'étudiant). Un cours qui survole n'est pas accepté, mais un cours qui délaye non plus.
- **Schémas** : au moins 1 par chapitre, en général 2 à 3. Reprends et complète ceux du plan (`diagrams`). Un schéma doit **expliquer** (flux, structure, états, séquence, comparaison), pas décorer. Chaque schéma est annoncé ou commenté dans le texte voisin.
- **Exemples** : concrets et chiffrés, résolus pas à pas, de préférence ancrés dans le contexte camerounais/africain quand c'est naturel (FCFA, Yaoundé, réseaux mobiles, université, coopérative, centre de santé). Pas de noms réels de personnes.
- **Exercices** : énoncé précis, 1 à 3 indices progressifs, **solution complète** avec les étapes (calcul, code commenté, raisonnement, schéma si utile). Niveau 1 = application directe ; 2 = combinaison de notions ; 3 = problème ouvert ou piège (analyse d'erreur, conception, démonstration). Si le thème n'est pas du code : calculs (adressage, conversion, complexité, tables de vérité), lecture de schéma, étude de cas, rédaction (courriel, procédure), questions de compréhension avec réponse justifiée.
- **Exactitude** : tout code est **réellement exécuté** avant d'être écrit dans le cours quand l'outil existe dans le bac à sable (`python3`, `node`, `sqlite3`, `gcc`/`g++`, `java`/`javac`, `php`; pour le SQL, le module `sqlite3` de Python, en signalant les différences de dialecte avec MySQL/Oracle/PostgreSQL ; vérifie avec `which`) ; les sorties affichées en commentaire sont les vraies. Les commandes réseau, SQL, Git, etc. sont écrites avec leur syntaxe exacte. Les valeurs numériques (masques, tailles, complexités, formules) sont recalculées. Si une affirmation dépend d'une version ou d'un fournisseur, dis-le.
- **Langue** : français soigné avec accents (jamais d'ASCII dégradé), phrases courtes, vocabulaire technique défini à la première occurrence ; anglais naturel et idiomatique (pas de calque). Consigne à l'étudiant au vouvoiement impératif (« Écrivez », « Calculez »), comme dans le modèle. Pas d'emojis.
- **Pas de remplissage** : pas de « dans ce chapitre nous allons voir… » vide ; pas de texte provisoire (TODO, à compléter) ; pas de copie de passages de sources : reformule.

## Règles Mermaid (les erreurs de syntaxe sont rejetées par le validateur)
- Types sûrs : `flowchart LR|TB`, `sequenceDiagram`, `classDiagram`, `stateDiagram-v2`, `erDiagram`, `gantt`, `mindmap`, `timeline`. Pour les topologies réseau, circuits logiques, architectures, arbres, pile/tas : utilise `flowchart` avec des `subgraph`.
- **Mets toujours les libellés entre guillemets** : `A["Texte (avec parenthèses, deux-points : ok)"]`. Retour à la ligne dans un libellé : `<br/>`. Libellé d'arête : `-->|"texte"|`.
- Identifiants de nœuds courts, ASCII, sans espace ni mot réservé (`end`, `graph`, `subgraph`, `class` interdits comme identifiant).
- 4 à 14 nœuds par schéma : lisible sur un téléphone. Direction `LR` pour les flux horizontaux, `TB` pour les hiérarchies. Pas de style CSS personnalisé (`style`, `classDef`, `%%{init}%%` interdits : le site applique son thème).
- `classDiagram` : `class Nom { +type attribut  +methode() }`, relations `<|--`, `*--`, `o--`, `-->`, cardinalités entre guillemets. `erDiagram` : `A ||--o{ B : "libellé"` ; attributs dans un bloc `{ type nom PK }`. `sequenceDiagram` : `participant X as Libellé`, `->>`, `-->>`, notes `Note over A,B: texte`.
- Un tableau comparatif n'a pas de bloc dédié : utilise une liste, ou un `::code text` aligné avec des espaces.
- Dans `@en`, retraduis les libellés du schéma (ne laisse pas `=` si le schéma contient du texte français).

## Cas particuliers
- **ict203eng** (anglais/français de spécialité) : le fichier `@fr` enseigne **l'anglais aux francophones** (explications en français, phrases cibles en anglais) ; le fichier `@en` enseigne **le français aux anglophones** (explications en anglais, phrases cibles en français). Même structure et mêmes fonctions de communication dans les deux sections. Les exemples de dialogues, courriels, définitions vont dans des blocs `::code text` (traduits dans `@en`). Les schémas : structures de phrases, frises des temps, plan d'un courriel. Les exercices : traduction, complétion, rédaction, avec corrigé.
- **projet** (4 livrables) : le « cours » est un guide de réalisation du livrable : démarche, contenu attendu, modèle commenté (plan de document, arborescence de dépôt, exemple de README ou de message de commit), erreurs fréquentes, grille d'auto-évaluation ; exercices = mini-tâches de préparation avec corrigé.
- **Chapitres de TP/laboratoire** : alterne manipulation guidée (commandes exactes, résultat attendu) et explication de ce qui se passe.

## Économie de moyens (important)
Ton budget est limité et partagé : n'écris pas deux fois la même chose, ne relis pas les fichiers que tu viens d'écrire, ne vérifie le code qu'en **un seul lancement groupé** par chapitre (un script avec tous les extraits), et ne fais pas d'autre recherche que celles prévues. Les cours déjà validés `ict205-01` et `ict205-06` sont de bons exemples de niveau, mais plus longs que la cible.

## Rendu final (court)
Réponds en moins de 80 mots : combien de chapitres validés, lesquels restent, et tout écart notable (outil de vérification absent, doute factuel laissé de côté).
