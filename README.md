# Campus ICT4D

Plateforme d'étude pour la Licence 2 ICT4D (Université de Yaoundé I) : cours structurés avec schémas, exemples et exercices corrigés, laboratoire avec trace d'exécution, progression, et un espace **super admin** (import de documents, droits par chapitre).

Stack : Vite, React 19, TypeScript, framer-motion, Mermaid (schémas), Supabase (comptes, base, stockage), Vercel (hébergement).

## Lancer en local

```bash
npm install
npm run dev
```

Sans variables d'environnement, le site tourne en **mode démonstration** : tout reste dans le navigateur, et l'espace super admin est visible via la case « Aperçu super admin » à la connexion.

## Configuration Supabase

Le projet Supabase dédié est `campus-ict` (région Paris, `eu-west-3`). Les migrations et le seed doivent être appliqués après revue de sécurité ; aucune clé secrète ne doit être commitée.

1. Récupérer l'URL du projet et la clé publique `anon` dans Supabase.
2. Copier `.env.example` vers `.env.local`.
3. Renseigner `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`.
4. Appliquer les migrations versionnées après validation.

## Déploiement Vercel

Le projet Vercel `campus-ict` est préparé. Il reste à le relier au dépôt GitHub `Shiro235-code/campus-ict`, puis à configurer les variables d'environnement de production.

## Contenu

- `src/data/curriculum.ts` : programme des UE.
- `src/data/outline/` : plans détaillés des chapitres.
- `src/data/lesson/` et `src/data/lesson-src/` : cours et sources pédagogiques.
- `supabase/migrations/` : migrations SQL versionnées.

## État initial connu

- Le laboratoire utilise des traces préenregistrées ; l'exécution réelle de code reste à intégrer.
- Les quiz automatiques et la validation serveur de progression restent à construire.
- Les règles de sécurité et les rôles doivent être audités avant ouverture aux étudiants.

Le design et la structure de l'application source sont conservés comme base du projet.