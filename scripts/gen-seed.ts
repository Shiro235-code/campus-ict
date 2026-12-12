// Génère supabase/seed.sql à partir du programme du site : npm run seed
import { writeFileSync } from 'node:fs'
import { ALL, chapterId } from '../src/data/curriculum.ts'

const q = (s: string) => `'${s.replace(/'/g, "''")}'`
const lines: string[] = ['-- Généré par scripts/gen-seed.ts : ne pas modifier à la main.', 'begin;']

ALL.forEach((ue, i) => {
  lines.push(
    `insert into ue (slug, code, kind, specialty, weight, position) values (${q(ue.slug)}, ${q(ue.code)}, ${q(ue.kind)}, ${ue.specialty ? q(ue.specialty) : 'null'}, ${Number(ue.weight.toFixed(4))}, ${i}) on conflict (slug) do update set code = excluded.code, weight = excluded.weight, position = excluded.position;`,
  )
  ue.chapters.forEach((_, n) =>
    lines.push(`insert into chapter (id, ue_slug, position) values (${q(chapterId(ue.slug, n))}, ${q(ue.slug)}, ${n}) on conflict (id) do nothing;`),
  )
})

lines.push('-- Le premier chapitre de chaque UE est ouvert à tous : un compte neuf voit au moins un aperçu.')
lines.push("insert into chapter_open (chapter_id) select id from chapter where position = 0 on conflict do nothing;")
lines.push('commit;')

writeFileSync(new URL('../supabase/seed.sql', import.meta.url), lines.join('\n') + '\n')
console.log(`seed.sql : ${ALL.length} UE, ${ALL.reduce((n, u) => n + u.chapters.length, 0)} chapitres`)
