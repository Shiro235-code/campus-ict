// Vérifie les fichiers src/data/outline/<slug>.json par rapport au cursus.
// Usage : node scripts/validate-outline.mjs ict201 ict203   (sans argument : tous les fichiers présents)
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { ALL, chapterId } from '../src/data/curriculum.ts'

const dir = new URL('../src/data/outline/', import.meta.url)
const wanted = process.argv.slice(2)
const files = wanted.length ? wanted : readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => f.replace('.json', ''))
let errors = 0
const err = (m) => { errors++; console.log('ERREUR', m) }

for (const slug of files) {
  const ue = ALL.find((u) => u.slug === slug)
  if (!ue) { err(`${slug}: UE inconnue`); continue }
  const path = new URL(`${slug}.json`, dir)
  if (!existsSync(path)) { err(`${slug}: fichier manquant`); continue }
  let data
  try { data = JSON.parse(readFileSync(path, 'utf8')) } catch (e) { err(`${slug}: JSON invalide (${e.message})`); continue }
  if (data.ue !== slug) err(`${slug}: champ "ue" doit valoir "${slug}"`)
  if (!Array.isArray(data.refs) || data.refs.length < 4) err(`${slug}: au moins 4 références vérifiées dans "refs"`)
  for (const r of data.refs ?? []) {
    if (!/^https:\/\//.test(r.url ?? '')) err(`${slug}: url invalide ${r.url}`)
    for (const k of ['title', 'fr', 'en']) if (!r[k]) err(`${slug}: ref sans "${k}" (${r.url})`)
  }
  ue.chapters.forEach((_, i) => {
    const id = chapterId(slug, i)
    const c = data.chapters?.[id]
    if (!c) return err(`${id}: chapitre absent`)
    for (const lang of ['fr', 'en']) {
      const pts = c.points?.[lang]
      if (!Array.isArray(pts) || pts.length < 5 || pts.length > 10) err(`${id}: points.${lang} doit contenir 5 à 10 éléments`)
      else pts.forEach((p) => { if (typeof p !== 'string' || p.length < 8 || p.length > 160) err(`${id}: point ${lang} trop court/long: "${p}"`) })
      const dg = c.diagrams?.[lang]
      if (!Array.isArray(dg) || dg.length < 1 || dg.length > 4) err(`${id}: diagrams.${lang} doit contenir 1 à 4 éléments`)
    }
    if (c.points?.fr?.length !== c.points?.en?.length) err(`${id}: FR et EN n'ont pas le même nombre de points`)
  })
  const extra = Object.keys(data.chapters ?? {}).filter((k) => !ue.chapters.some((_, i) => chapterId(slug, i) === k))
  if (extra.length) err(`${slug}: ids inconnus ${extra.join(', ')}`)
  console.log(`${slug}: ${ue.chapters.length} chapitres vérifiés`)
}
console.log(errors ? `${errors} erreur(s)` : 'OK')
process.exit(errors ? 1 : 0)
