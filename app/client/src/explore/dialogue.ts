import { scenes } from './stories.ts'

export const originals: Record<
  string,
  { id: number; audio: number; name: string; license: string }
> = {
  'Einen Kaffee, bitte.': { id: 2116041, audio: 103356, name: 'Yeti', license: 'by' },
  'Kann ich Ihnen helfen?': { id: 370317, audio: 29074, name: 'gretelen', license: 'by-nc' },
}
export function dialogue(index: number) {
  const scene = scenes[index]
  const host = scene.who === 0 || scene.who === 2 ? 'kerstin' : 'thorsten'
  const guest = host === 'kerstin' ? 'thorsten' : 'kerstin'
  const lines = new Map<string, { voice: string; file: string }>()
  for (const [voice, texts] of [
    [host, [scene.question, ...scene.follow]],
    [guest, [...scene.choices, ...scene.replies]],
  ] as const) {
    for (const text of texts) {
      const slug = text
        .toLowerCase()
        .replace(/[^a-zäöüß]+/g, '-')
        .replace(/-$/, '')
        .replaceAll('ä', 'ae')
        .replaceAll('ö', 'oe')
        .replaceAll('ü', 'ue')
        .replaceAll('ß', 'ss')
      const original = originals[text]
      lines.set(
        text,
        original
          ? { voice: 'tatoeba', file: 'tatoeba-' + original.audio + '.mp3' }
          : { voice, file: voice + '-' + slug + '.mp3' },
      )
    }
  }
  return lines
}
export const dialogues = scenes.map((_, i) => dialogue(i))
