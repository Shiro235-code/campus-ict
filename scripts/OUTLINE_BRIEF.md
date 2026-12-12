# Brief : points abordés par chapitre (Campus ICT4D)

## Contexte
Campus ICT4D est une plateforme d'étude pour les étudiants de L2 ICT4D de l'Université de Yaoundé I (Cameroun). Chaque chapitre a une page de cours qui commence par une liste « Points abordés » : l'étudiant voit d'un coup d'œil tout ce que le chapitre couvre, ce qui l'aide à approfondir. L'utilisateur veut que **toutes les notions soient parcourues dans les moindres détails** et que les cours aient des **schémas explicatifs** bien choisis.

Les PDF de cours d'origine ne sont PAS accessibles : tu n'as que les titres des chapitres (fichier `src/data/curriculum.ts`, champ `chapters` de chaque UE, titres FR/EN) et le web. N'affirme jamais avoir lu les PDF.

## Ta tâche
Pour chaque UE qui t'est confiée :
1. Lis son bloc dans `src/data/curriculum.ts` (titre, `blurb`, `tech`, liste de chapitres). Les ids de chapitres sont `<slug>-01`, `<slug>-02`… dans l'ordre de la liste (`chapterId`).
2. **Recherche sur le web** (WebSearch en mode "standard") des plans de cours et références sérieuses sur chaque thème : syllabus d'universités (MIT OCW, Stanford, CS50, universités francophones), documentation officielle (python.org, docs.oracle.com, dev.mysql.com, flutter.dev, reactnative.dev…), organismes (Cisco Networking Academy, OWASP, NIST, ANSSI, ISO), manuels libres, MDN, Wikipédia pour les définitions. Budget strict : 4 à 6 recherches et 4 à 6 ouvertures de pages (WebFetch) par UE ; ne t'éternise pas, la qualité des points compte plus que le nombre de sources. **Traite les UE l'une après l'autre et écris le fichier JSON de chaque UE dès qu'elle est terminée, avant de commencer la suivante** (si tu es interrompu, le travail déjà écrit est conservé).
3. Écris le fichier `src/data/outline/<slug>.json` (un fichier par UE) au format ci-dessous.
4. Valide : `cd /home/claude/ict4d-platform && node scripts/validate-outline.mjs <slug> [<slug> ...]` et corrige jusqu'à voir `OK`.

## Format du fichier
```json
{
  "ue": "ict201",
  "refs": [
    { "title": "Titre de la page", "url": "https://…", "fr": "À quoi elle sert (une phrase)", "en": "What it is for (one sentence)" }
  ],
  "chapters": {
    "ict201-01": {
      "points":   { "fr": ["…", "…"], "en": ["…", "…"] },
      "diagrams": { "fr": ["…"], "en": ["…"] }
    }
  }
}
```

## Règles de contenu
- **points** : 5 à 9 par chapitre, dans l'ordre où une leçon les présenterait (du plus simple au plus avancé). Chaque point est une phrase nominale ou une courte phrase concrète (8 à 140 caractères) : une définition, une procédure, un algorithme, une formule, une commande, une erreur classique, une application. Pas de remplissage (« Introduction » seul). Couvre ce qu'un cours de L2 sur ce titre enseigne réellement, sans empiéter sur les chapitres voisins de la même UE.
- **FR et EN** : même sens, même nombre de points, même ordre. Français soigné avec accents ; anglais naturel. Pas de Markdown dans les chaînes.
- **diagrams** : 1 à 4 schémas qu'une bonne leçon dessinerait (ex. « Topologie en étoile avec commutateur », « Diagramme de classes UML »), FR et EN. Choisis le type de schéma standard du domaine (UML, entité-association, organigramme, topologie réseau, circuit logique, diagramme de séquence, pile/tas, etc.).
- **refs** : 4 à 8 par UE. N'inclus **que des pages que tu as réellement ouvertes** avec WebFetch et qui correspondent bien au sujet. Les URLs doivent venir des résultats de recherche ou de pages ouvertes, jamais de ta mémoire (une URL jamais vue est refusée par l'outil et risque d'être fausse). Pas de page payante ni de blog douteux. `fr`/`en` : une phrase sur l'utilité de la page.
- Reformule avec tes mots ; ne recopie pas de longs passages d'une source.
- Pour l'UE `ict203eng` (langue seconde de l'ICT : « English for ICT » pour les francophones, « Français pour l'ICT » pour les anglophones), les chapitres sont des leçons de langue : points = fonctions de communication, grammaire, vocabulaire informatique, compétences (lire, écrire, parler). Écris les points de façon à valoir pour les deux variantes, en nommant les deux langues quand c'est utile. Schémas = tableaux de conjugaison, frises des temps, structures de phrases ou de courriel.
- Pour l'UE `projet` (4 livrables), points = ce que le livrable doit contenir et comment il est évalué ; schémas = organigramme du projet, arborescence du dépôt Git, etc.

## Rendu final (court)
Réponds en moins de 150 mots : UE traitées, nombre de références ouvertes par UE, et toute réserve (titre de chapitre ambigu, sources contradictoires, sujet pour lequel tu n'as rien trouvé de fiable). Ne recopie pas le contenu des fichiers.
