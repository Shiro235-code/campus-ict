// Les cours sont des fichiers JSON (un par chapitre, dans src/data/lesson/), chargés à la demande
// pour ne pas alourdir le site. Format : voir src/lib/lesson.ts et scripts/LESSON_BRIEF.md.
import type { Lesson } from '../lib/lesson'

const FILES = import.meta.glob<{ default: Lesson }>('./lesson/*.json')
const idOf = (key: string) => key.slice('./lesson/'.length, -'.json'.length)
const KEY = (id: string) => `./lesson/${id}.json`

export const hasLesson = (id: string): boolean => KEY(id) in FILES
export const lessonCount = (): number => Object.keys(FILES).length
export const lessonIds = (): string[] => Object.keys(FILES).map(idOf)

export async function loadLesson(id: string): Promise<Lesson | null> {
  const load = FILES[KEY(id)]
  return load ? (await load()).default : null
}
