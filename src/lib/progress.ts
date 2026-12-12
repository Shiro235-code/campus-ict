import {
  COMMON,
  PROJECT,
  RECOMMENDED_ORDER,
  BY_SLUG,
  SPECIALTIES,
  THRESHOLD,
  chapterId,
  type SpecialtyId,
  type UE,
} from '../data/curriculum'

/** chapterId -> date ISO de validation */
export type Done = Record<string, string>

export interface UEStat {
  done: number
  total: number
  score: number // 0..100
  validated: boolean
}

export function ueStat(ue: UE, done: Done): UEStat {
  const total = ue.chapters.length
  let n = 0
  for (let i = 0; i < total; i++) if (done[chapterId(ue.slug, i)]) n++
  const score = total === 0 ? 0 : Math.round((n / total) * 100)
  return { done: n, total, score, validated: score >= THRESHOLD }
}

export interface Global {
  socle: number // points obtenus sur 50
  spec: number // sur 30
  project: number // sur 20
  total: number // sur 100
  validatedCommon: number
  specValidated: number
}

/** Une UE rapporte tout son poids dès 80 % de chapitres validés, et une part proportionnelle avant. */
const credit = (ue: UE, done: Done) => ue.weight * Math.min(1, ueStat(ue, done).score / THRESHOLD)

export function globalProgress(done: Done, specialty: SpecialtyId | null): Global {
  const socle = COMMON.reduce((s, ue) => s + credit(ue, done), 0)
  const specUEs = specialty ? SPECIALTIES.find((s) => s.id === specialty)!.ues.map((k) => BY_SLUG[k]) : []
  const spec = specUEs.reduce((s, ue) => s + credit(ue, done), 0)
  const pStat = ueStat(PROJECT, done)
  const project = PROJECT.weight * (pStat.done / pStat.total)
  return {
    socle,
    spec,
    project,
    total: Math.min(100, socle + spec + project),
    validatedCommon: COMMON.filter((ue) => ueStat(ue, done).validated).length,
    specValidated: specUEs.filter((ue) => ueStat(ue, done).validated).length,
  }
}

/** Prochain chapitre conseillé : premier chapitre non validé, dans l'ordre conseillé. */
export function nextChapter(done: Done): { ue: UE; index: number } | null {
  for (const slug of RECOMMENDED_ORDER) {
    const ue = BY_SLUG[slug]
    if (ueStat(ue, done).validated) continue
    for (let i = 0; i < ue.chapters.length; i++) if (!done[chapterId(ue.slug, i)]) return { ue, index: i }
  }
  return null
}

export interface Badge {
  id: string
  kind: 'ue' | 'socle' | 'specialty' | 'certificate'
  label: string
  color: string
}

export function badgesFor(done: Done, specialty: SpecialtyId | null): Badge[] {
  const out: Badge[] = []
  const g = globalProgress(done, specialty)
  for (const ue of COMMON) {
    if (ueStat(ue, done).validated) out.push({ id: ue.slug, kind: 'ue', label: ue.code, color: 'var(--gold)' })
  }
  if (g.validatedCommon === COMMON.length) out.push({ id: 'socle', kind: 'socle', label: 'Socle', color: 'var(--mint)' })
  if (specialty) {
    const sp = SPECIALTIES.find((s) => s.id === specialty)!
    for (const slug of sp.ues) {
      if (ueStat(BY_SLUG[slug], done).validated) out.push({ id: slug, kind: 'ue', label: BY_SLUG[slug].code, color: sp.color })
    }
    if (g.specValidated === sp.ues.length) out.push({ id: `spec-${sp.id}`, kind: 'specialty', label: sp.id, color: sp.color })
  }
  if (g.total >= 99.95) out.push({ id: 'certificate', kind: 'certificate', label: 'Certificat', color: 'var(--gold)' })
  return out
}
