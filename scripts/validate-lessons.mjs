// Valide les cours de src/data/lesson/*.json : structure, minimum pédagogique, syntaxe des schémas Mermaid.
// Usage : node scripts/validate-lessons.mjs [slug-ue ou id-chapitre ...]   (sans argument : tous les cours)
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright-core'

const root = path.resolve(import.meta.dirname, '..')
const dir = path.join(root, 'src/data/lesson')
const filters = process.argv.slice(2)
const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort() : []
const picked = files.filter((f) => !filters.length || filters.some((x) => f.startsWith(x)))

const isLoc = (x) => x && typeof x.fr === 'string' && typeof x.en === 'string' && x.fr.trim() && x.en.trim()
const problems = []
const diagrams = [] // { file, where, lang, src }
const bad = (f, msg) => problems.push(`${f}: ${msg}`)

// Les chapitres du programme (pour vérifier que l'id existe) : lus dans les plans de chapitres.
const known = new Set()
for (const f of fs.readdirSync(path.join(root, 'src/data/outline'))) {
  const d = JSON.parse(fs.readFileSync(path.join(root, 'src/data/outline', f), 'utf8'))
  Object.keys(d.chapters).forEach((k) => known.add(k))
}

function walk(f, blocks, at, st, depth) {
  if (!Array.isArray(blocks)) return bad(f, `${at} doit être une liste de blocs`)
  blocks.forEach((b, i) => {
    const w = `${at}[${i}]`
    switch (b?.t) {
      case 'h': st.h++; if (!isLoc(b.text)) bad(f, `${w}.text fr/en`); break
      case 'p': st.p++; if (!isLoc(b.text)) bad(f, `${w}.text fr/en`); else { st.chars += b.text.fr.length } break
      case 'note': if (!isLoc(b.text)) bad(f, `${w}.text fr/en`); else st.chars += b.text.fr.length; break
      case 'list': if (!Array.isArray(b.items) || !b.items.length || !b.items.every(isLoc)) bad(f, `${w}.items`); else st.chars += b.items.reduce((n, i) => n + i.fr.length, 0); break
      case 'def': st.def++; if (!isLoc(b.term) || !isLoc(b.text)) bad(f, `${w} term/text fr/en`); else st.chars += b.text.fr.length; break
      case 'code':
        st.code++
        if (typeof b.lang !== 'string' || typeof b.code !== 'string' || !b.code.trim()) bad(f, `${w} lang/code`)
        break
      case 'diagram':
        st.diagram++
        if (!isLoc(b.src) || !isLoc(b.caption)) bad(f, `${w} src/caption fr/en`)
        else for (const lang of ['fr', 'en']) diagrams.push({ file: f, where: w, lang, src: b.src[lang] })
        break
      case 'example':
        st.example++
        if (!isLoc(b.title)) bad(f, `${w}.title fr/en`)
        if (depth > 0) bad(f, `${w} : un exemple ne peut pas être imbriqué`)
        walk(f, b.body, `${w}.body`, st, depth + 1)
        break
      case 'exercise': {
        st.exercise++
        st.levels.add(b.level)
        if (![1, 2, 3].includes(b.level)) bad(f, `${w}.level 1, 2 ou 3`)
        if (!isLoc(b.prompt)) bad(f, `${w}.prompt fr/en`)
        if (!Array.isArray(b.hints) || !b.hints.length || !b.hints.every(isLoc)) bad(f, `${w}.hints : au moins un indice fr/en`)
        if (!Array.isArray(b.solution) || !b.solution.length) bad(f, `${w}.solution : au moins un bloc`)
        else walk(f, b.solution, `${w}.solution`, { ...st, diagram: 0 }, depth + 1)
        break
      }
      case 'recap': st.recap++; if (!Array.isArray(b.items) || b.items.length < 3 || !b.items.every(isLoc)) bad(f, `${w}.items : au moins 3, fr/en`); break
      default: bad(f, `${w} : type "${b?.t}" inconnu`)
    }
  })
}

const stats = []
for (const f of picked) {
  let l
  try { l = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) } catch (e) { bad(f, `JSON invalide (${e.message})`); continue }
  const id = f.replace(/\.json$/, '')
  if (!known.has(id)) bad(f, 'identifiant de chapitre inconnu (voir src/data/outline)')
  if (!Array.isArray(l.objectives) || l.objectives.length < 3 || l.objectives.length > 6 || !l.objectives.every(isLoc)) bad(f, 'objectives : 3 à 6 objectifs fr/en')
  const st = { h: 0, p: 0, def: 0, code: 0, diagram: 0, example: 0, exercise: 0, recap: 0, chars: 0, levels: new Set() }
  walk(f, l.blocks, 'blocks', st, 0)
  const isLang = id.startsWith('ict203eng')
  if (st.h < 3) bad(f, `au moins 3 sections (h), trouvé ${st.h}`)
  if (st.diagram < 1) bad(f, 'au moins 1 schéma')
  if (st.example < 2) bad(f, `au moins 2 exemples, trouvé ${st.example}`)
  if (st.exercise < 3) bad(f, `au moins 3 exercices corrigés, trouvé ${st.exercise}`)
  if (st.levels.size < 2) bad(f, 'les exercices doivent couvrir au moins 2 niveaux de difficulté')
  if (st.recap !== 1) bad(f, `exactement 1 récapitulatif, trouvé ${st.recap}`)
  if (st.def < 2) bad(f, `au moins 2 définitions (def), trouvé ${st.def}`)
  if (st.chars < 3500) bad(f, `cours trop court (${st.chars} caractères de texte FR hors code et solutions, minimum 3500)`)
  const raw = fs.readFileSync(path.join(dir, f), 'utf8')
  if (/TODO|lorem|à compléter|to be written/i.test(raw)) bad(f, 'texte provisoire (TODO, lorem, à compléter)')
  void isLang
  stats.push(`${id}: ${st.h} sections, ${st.diagram} schémas, ${st.example} exemples, ${st.exercise} exercices, ${st.chars} car.`)
}

// Syntaxe Mermaid : un seul navigateur, tous les schémas.
if (diagrams.length) {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
  const page = await browser.newPage()
  await page.setContent('<html><body></body></html>')
  await page.addScriptTag({ path: path.join(root, 'node_modules/mermaid/dist/mermaid.min.js') })
  const res = await page.evaluate(async (items) => {
    window.mermaid.initialize({ startOnLoad: false, securityLevel: 'strict' })
    const out = []
    for (const d of items) {
      try { await window.mermaid.parse(d.src) } catch (e) { out.push({ ...d, err: String(e.message || e).split('\n').slice(0, 3).join(' | ').slice(0, 300) }) }
      const holder = document.createElement('div'); document.body.appendChild(holder)
      try {
        const { svg } = await window.mermaid.render('v' + Math.random().toString(36).slice(2), d.src)
        if (svg.includes('Syntax error')) out.push({ ...d, err: 'rendu : erreur de syntaxe' })
      } catch (e) { out.push({ ...d, err: 'rendu : ' + String(e.message || e).slice(0, 200) }) }
      holder.remove()
    }
    return out
  }, diagrams)
  await browser.close()
  for (const r of res) bad(r.file, `schéma ${r.where} (${r.lang}) : ${r.err}`)
}

for (const s of stats) console.log(s)
if (problems.length) {
  console.log(`\n${problems.length} problème(s) :`)
  for (const p of problems) console.log(' - ' + p)
  process.exit(1)
}
console.log(`\nOK : ${picked.length} cours, ${diagrams.length / 2} schémas FR/EN vérifiés`)
