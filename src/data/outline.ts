
export interface Ref {
  title: string
  url: string
  fr: string
  en: string
}
export interface ChapterOutline {
  points: { fr: string[]; en: string[] }
  diagrams: { fr: string[]; en: string[] }
}
export interface UEOutline {
  ue: string
  refs: Ref[]
  chapters: Record<string, ChapterOutline>
}

// Un fichier JSON par UE dans src/data/outline/ ; ceux qui n'existent pas encore sont simplement absents.
const files = import.meta.glob('./outline/*.json', { eager: true, import: 'default' }) as Record<string, UEOutline>

export const OUTLINES: Record<string, UEOutline> = Object.fromEntries(
  Object.values(files).map((o) => [o.ue, o]),
)

export const outlineFor = (chapterId: string): ChapterOutline | undefined => {
  const slug = chapterId.replace(/-\d+$/, '')
  return OUTLINES[slug]?.chapters[chapterId]
}
