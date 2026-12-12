// Convertit les cours écrits en texte (src/data/lesson-src/<chapitre>.txt) en JSON (src/data/lesson/<chapitre>.json),
// puis lance le validateur. Usage : node scripts/build-lessons.mjs [préfixe ...]   (ex. ict205 ou ict205-07)
// Le format du texte est décrit dans scripts/LESSON_BRIEF.md.
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'

const root = path.resolve(import.meta.dirname, '..')
const srcDir = path.join(root, 'src/data/lesson-src')
const outDir = path.join(root, 'src/data/lesson')
const filters = process.argv.slice(2)
fs.mkdirSync(outDir, { recursive: true })

const errors = []

/** Lit une section de langue et renvoie { objectives: string[], blocks: Node[] } avec des textes bruts. */
function parse(text, file, lang) {
  const err = (n, m) => errors.push(`${file} [${lang}] ligne ${n}: ${m}`)
  const lines = text.split('\n')
  const root = { kind: 'root', blocks: [] }
  const stack = [root] // conteneurs ouverts : root, example, exercise(solution)
  let cur = null // bloc en cours de lecture (reçoit les lignes de contenu)
  let objectives = []
  const target = () => {
    const top = stack[stack.length - 1]
    return top.kind === 'exercise' ? top.solution : top.blocks
  }
  const closeCur = () => {
    if (!cur) return
    if (cur.raw) while (cur.lines.length && !cur.lines[cur.lines.length - 1].trim()) cur.lines.pop()
    cur = null
  }
  lines.forEach((line, i) => {
    const n = i + 1
    const m = /^::([a-z]+)(?:[ \t]+(.*))?$/.exec(line.trimEnd())
    if (!m) {
      if (cur) cur.lines.push(line)
      else if (line.trim()) err(n, `texte hors d'un bloc : "${line.slice(0, 40)}"`)
      return
    }
    closeCur()
    const [, name, argRaw] = m
    const arg = (argRaw ?? '').trim()
    switch (name) {
      case 'objectives': cur = { t: 'objectives', lines: [] }; objectives = cur; break
      case 'h': target().push({ t: 'h', text: arg }); break
      case 'p': case 'note': case 'recap': case 'list': case 'olist': {
        cur = { t: name === 'olist' ? 'list' : name, ordered: name === 'olist', lines: [] }
        target().push(cur)
        break
      }
      case 'def': cur = { t: 'def', term: arg, lines: [] }; target().push(cur); break
      case 'code': {
        const [lang0, ...cap] = arg.split('|')
        cur = { t: 'code', lang: lang0.trim() || 'text', caption: cap.join('|').trim(), lines: [], raw: true }
        target().push(cur)
        break
      }
      case 'diagram': cur = { t: 'diagram', caption: arg, lines: [], raw: true }; target().push(cur); break
      case 'example': {
        const ex = { t: 'example', title: arg, body: [], kind: 'example', blocks: null }
        ex.blocks = ex.body
        target().push(ex); stack.push(ex)
        break
      }
      case 'exercise': {
        const ex = { t: 'exercise', level: Number(arg), prompt: { t: 'prompt', lines: [] }, hints: [], solution: [], kind: 'exercise' }
        target().push(ex); stack.push(ex)
        cur = ex.prompt
        break
      }
      case 'hint': {
        const top = stack[stack.length - 1]
        if (top.kind !== 'exercise') return err(n, '::hint hors d’un exercice')
        cur = { t: 'hint', lines: [] }; top.hints.push(cur)
        break
      }
      case 'solution': {
        const top = stack[stack.length - 1]
        if (top.kind !== 'exercise') return err(n, '::solution hors d’un exercice')
        top.inSolution = true
        break
      }
      case 'end': {
        if (stack.length === 1) return err(n, '::end sans bloc ouvert')
        stack.pop()
        break
      }
      default: err(n, `directive inconnue ::${name}`)
    }
  })
  closeCur()
  if (stack.length > 1) errors.push(`${file} [${lang}] : ::end manquant (bloc ${stack[stack.length - 1].t} jamais fermé)`)
  return { objectives, blocks: root.blocks }
}

const joinText = (lines) => lines.map((l) => l.trim()).filter(Boolean).join(' ')
function items(lines) {
  const out = []
  for (const l of lines) {
    const t = l.trim()
    if (!t) continue
    const m = /^(?:[-*]|\d+[.)])\s+(.*)$/.exec(t)
    if (m) out.push(m[1])
    else if (out.length) out[out.length - 1] += ' ' + t
    else out.push(t)
  }
  return out
}
const rawText = (lines) => lines.join('\n')

/** Fusionne deux arbres (FR, EN) en blocs { fr, en }. */
function merge(fr, en, file, at) {
  if (fr.length !== en.length) {
    errors.push(`${file} ${at}: ${fr.length} blocs en français, ${en.length} en anglais (la structure doit être identique)`)
    return []
  }
  return fr.map((a, i) => {
    const b = en[i]
    const w = `${at}[${i}]`
    if (a.t !== b.t) { errors.push(`${file} ${w}: bloc ${a.t} en français, ${b.t} en anglais`); return null }
    const L = (x, y) => ({ fr: x, en: y })
    switch (a.t) {
      case 'h': return { t: 'h', text: L(a.text, b.text) }
      case 'p': return { t: 'p', text: L(joinText(a.lines), joinText(b.lines)) }
      case 'note': return { t: 'note', text: L(joinText(a.lines), joinText(b.lines)) }
      case 'recap': return mergeItems('recap', a, b, file, w)
      case 'list': { const r = mergeItems('list', a, b, file, w); r.ordered = !!a.ordered; return r }
      case 'def': return { t: 'def', term: L(a.term, b.term), text: L(joinText(a.lines), joinText(b.lines)) }
      case 'code': {
        const bc = rawText(b.lines).trim()
        const code = bc === '' || bc === '=' ? rawText(a.lines) : rawText(b.lines)
        // Le code anglais n'est conservé que s'il diffère du français (commentaires et textes traduits).
        const o = { t: 'code', lang: a.lang, code: rawText(a.lines) }
        if (code !== o.code) o.code_en = code
        if (a.caption) o.caption = L(a.caption, b.caption || a.caption)
        return o
      }
      case 'diagram': {
        const bs = rawText(b.lines).trim()
        return { t: 'diagram', src: L(rawText(a.lines), bs === '' || bs === '=' ? rawText(a.lines) : rawText(b.lines)), caption: L(a.caption, b.caption) }
      }
      case 'example': return { t: 'example', title: L(a.title, b.title), body: merge(a.body, b.body, file, `${w}.body`) }
      case 'exercise': {
        if (a.hints.length !== b.hints.length) errors.push(`${file} ${w}: ${a.hints.length} indices en français, ${b.hints.length} en anglais`)
        return {
          t: 'exercise', level: a.level, prompt: L(joinText(a.prompt.lines), joinText(b.prompt.lines)),
          hints: a.hints.map((h, k) => L(joinText(h.lines), joinText(b.hints[k]?.lines ?? []))),
          solution: merge(a.solution, b.solution, file, `${w}.solution`),
        }
      }
      default: errors.push(`${file} ${w}: type ${a.t} inattendu`); return null
    }
  }).filter(Boolean)
}
function mergeItems(t, a, b, file, w) {
  const x = items(a.lines), y = items(b.lines)
  if (x.length !== y.length) errors.push(`${file} ${w}: ${x.length} éléments en français, ${y.length} en anglais`)
  return { t, items: x.map((f, i) => ({ fr: f, en: y[i] ?? '' })) }
}

const files = fs.existsSync(srcDir) ? fs.readdirSync(srcDir).filter((f) => f.endsWith('.txt')).sort() : []
const picked = files.filter((f) => !filters.length || filters.some((x) => f.startsWith(x)))
let built = 0
for (const f of picked) {
  const id = f.replace(/\.txt$/, '')
  const txt = fs.readFileSync(path.join(srcDir, f), 'utf8').replace(/\r/g, '')
  const m = /^@fr[ \t]*\n([\s\S]*?)^@en[ \t]*\n([\s\S]*)$/m.exec(txt)
  if (!m) { errors.push(`${f}: il faut une section @fr puis une section @en`); continue }
  const fr = parse(m[1], f, 'fr'), en = parse(m[2], f, 'en')
  const frObj = items(fr.objectives.lines ?? []), enObj = items(en.objectives.lines ?? [])
  if (frObj.length !== enObj.length) errors.push(`${f}: ${frObj.length} objectifs en français, ${enObj.length} en anglais`)
  const lesson = {
    objectives: frObj.map((x, i) => ({ fr: x, en: enObj[i] ?? '' })),
    blocks: merge(fr.blocks, en.blocks, f, 'blocks'),
  }
  fs.writeFileSync(path.join(outDir, id + '.json'), JSON.stringify(lesson, null, 1))
  built++
}
if (errors.length) {
  console.log(`${errors.length} erreur(s) de format :`)
  errors.slice(0, 40).forEach((e) => console.log(' - ' + e))
  process.exit(1)
}
console.log(`${built} cours convertis`)
const r = spawnSync('node', [path.join(root, 'scripts/validate-lessons.mjs'), ...filters], { stdio: 'inherit' })
process.exit(r.status ?? 1)
