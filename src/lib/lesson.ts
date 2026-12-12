import type { Loc } from '../data/curriculum'

/** Un cours est une suite de blocs typés : le même format sert aux cours écrits dans le code et à ceux que le super admin importe. */
export type Block =
  | { t: 'h'; text: Loc }
  | { t: 'p'; text: Loc }
  | { t: 'list'; items: Loc[]; ordered?: boolean }
  | { t: 'def'; term: Loc; text: Loc }
  | { t: 'note'; text: Loc }
  | { t: 'code'; lang: string; code: string; code_en?: string; caption?: Loc }
  | { t: 'diagram'; src: Loc; caption: Loc }
  | { t: 'example'; title: Loc; body: Block[] }
  | { t: 'exercise'; level: 1 | 2 | 3; prompt: Loc; hints?: Loc[]; solution: Block[] }
  | { t: 'recap'; items: Loc[] }

export interface Lesson {
  objectives: Loc[]
  blocks: Block[]
}

const isLoc = (x: unknown): x is Loc =>
  typeof x === 'object' && x !== null && typeof (x as Loc).fr === 'string' && typeof (x as Loc).en === 'string'
const isLocs = (x: unknown): x is Loc[] => Array.isArray(x) && x.every(isLoc)

function checkBlocks(blocks: unknown, path: string): string | null {
  if (!Array.isArray(blocks)) return `${path} doit être une liste de blocs`
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i] as Record<string, unknown>
    const at = `${path}[${i}]`
    if (!b || typeof b !== 'object') return `${at} n'est pas un objet`
    switch (b.t) {
      case 'h':
      case 'p':
      case 'note':
        if (!isLoc(b.text)) return `${at}.text doit avoir fr et en`
        break
      case 'list':
        if (!isLocs(b.items)) return `${at}.items doit être une liste de {fr, en}`
        break
      case 'def':
        if (!isLoc(b.term) || !isLoc(b.text)) return `${at} : term et text doivent avoir fr et en`
        break
      case 'code':
        if (typeof b.lang !== 'string' || typeof b.code !== 'string') return `${at} : lang et code sont des chaînes`
        break
      case 'diagram':
        if (!isLoc(b.src) || !isLoc(b.caption)) return `${at} : src et caption doivent avoir fr et en`
        break
      case 'example': {
        if (!isLoc(b.title)) return `${at}.title doit avoir fr et en`
        const e = checkBlocks(b.body, `${at}.body`)
        if (e) return e
        break
      }
      case 'exercise': {
        if (![1, 2, 3].includes(b.level as number)) return `${at}.level doit valoir 1, 2 ou 3`
        if (!isLoc(b.prompt)) return `${at}.prompt doit avoir fr et en`
        if (b.hints !== undefined && !isLocs(b.hints)) return `${at}.hints doit être une liste de {fr, en}`
        const e = checkBlocks(b.solution, `${at}.solution`)
        if (e) return e
        break
      }
      case 'recap':
        if (!isLocs(b.items)) return `${at}.items doit être une liste de {fr, en}`
        break
      default:
        return `${at} : type de bloc inconnu "${String(b.t)}"`
    }
  }
  return null
}

export function validateLesson(x: unknown): { ok: true; lesson: Lesson } | { ok: false; error: string } {
  const l = x as Lesson
  if (!l || typeof l !== 'object') return { ok: false, error: 'Le fichier doit contenir un objet JSON.' }
  if (!isLocs(l.objectives)) return { ok: false, error: '"objectives" doit être une liste de {fr, en}.' }
  const e = checkBlocks(l.blocks, 'blocks')
  return e ? { ok: false, error: e } : { ok: true, lesson: l }
}
