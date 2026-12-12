# Campus ICT4D

Plateforme d'étude pour la Licence 2 ICT4D (Université de Yaoundé I) : cours structurés avec schémas, exemples et exercices corrigés, laboratoire avec trace d'exécution, progression, et un espace **super admin** (import de documents, droits par chapitre).

Stack : Vite, React 19, TypeScript, framer-motion, Mermaid (schémas), Supabase (comptes, base, stockage), Vercel (hébergement).

## Lancer en local

```bash
npm install
npm run dev
```

Sans variables d'environnement, le site tourne en **mode démonstration** : tout reste dans le navigateur, et l'espace super admin est visible via la case « Aperçu super admin » à la connexion.

## Brancher Supabase (comptes, droits, documents)

1. Crée un projet sur supabase.com.
2. Dans **SQL Editor**, exécute `supabase/migrations/001_schema.sql`, puis `supabase/seed.sql`.
3. Dans **Project Settings > API**, copie l'URL du projet et la clé `anon`.
4. Copie `.env.example` en `.env.local` et remplis `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`.
5. Crée ton compte depuis le site, puis fais de toi le super admin (SQL Editor) :

```sql
update profiles set role = 'super_admin'
where id = (select id from auth.users where email = 'ton@email.com');
```

6. Dans **Authentication > Providers > Email**, décide si la confirmation par e-mail est exigée.

Règles à connaître : un compte neuf ne voit que les chapitres « ouverts à tous » (le seed ouvre le premier chapitre de chaque UE) ; le super admin ouvre le reste depuis `/admin`. Les droits sont appliqués par la base (RLS), pas par l'interface.

> **À durcir avant l'ouverture aux étudiants** : la politique « progression : ajouter la sienne » laisse un étudiant inscrire lui-même un chapitre terminé. Elle doit être remplacée par une fonction serveur qui corrige le quiz.

## Déployer sur Vercel

1. Mets le dossier sur GitHub.
2. Sur vercel.com : **Add New > Project**, importe le dépôt (Vercel détecte Vite).
3. Dans **Environment Variables**, ajoute `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`.
4. **Deploy**. `vercel.json` renvoie toutes les routes vers `index.html`.

## Contenu

- `src/data/curriculum.ts` : les 15 UE et leurs chapitres (FR/EN).
- `src/data/outline/<ue>.json` : points abordés, schémas prévus et sources par chapitre (`node scripts/validate-outline.mjs` vérifie les fichiers).
- `src/data/lessons.ts` : cours modèles complets. Le super admin peut importer d'autres cours (JSON) depuis `/admin`, onglet « Cours » ; `src/lib/lesson.ts` décrit le format.
- Après un changement du programme : `npm run seed` régénère `supabase/seed.sql`.

## À savoir

- Le laboratoire joue des traces préenregistrées ; l'exécution de code réel (Pyodide, SQL, Java) n'est pas encore branchée.
- Les quiz automatiques ne sont pas encore construits : un chapitre se marque « terminé » à la main.
- Java et Flutter demanderont un petit serveur de calcul à part (ni Vercel ni Supabase ne les exécutent).

## Cours (état au 11 décembre 2026)

- Cours complets validés : ICT 205 chapitres 1 à 8 (schémas, exemples, exercices corrigés, FR/EN). Les chapitres ict201-03, ict206-02 et ict207-06 ont des cours courts de première version, à réécrire au même niveau. Les autres chapitres affichent leurs points abordés et la mention « en cours de rédaction ».
- Chaque cours s'écrit en texte dans `src/data/lesson-src/<id>.txt` (format : `scripts/LESSON_BRIEF.md`, modèle : `ict205-07.txt`).
- `node scripts/build-lessons.mjs <préfixe>` convertit en JSON (`src/data/lesson/`) puis valide structure, minimums pédagogiques et syntaxe de chaque schéma. Exemple : `node scripts/build-lessons.mjs ict205`.
- Le validateur utilise Chrome via `playwright-core` (chemin `/usr/bin/google-chrome` dans `scripts/validate-lessons.mjs`, à adapter sur votre machine).
