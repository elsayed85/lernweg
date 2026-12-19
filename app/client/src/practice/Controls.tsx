import { SavedInk } from '../ui/SavedInk'
import { StudyCheck } from '../ui/StudyCheck'
import { ChoiceField, NoteField } from '../ui/Fields'
import { useState } from 'react'
import { useStudy } from '../ui/context'
import { toggle } from '../study/plan'
import { Media } from '../study/Media'

export function Tick({
  id,
  label,
  list = 'practice',
}: {
  id: string
  label: string
  list?: 'practice' | 'steps' | 'studied' | 'sessions' | 'done'
}) {
  const { progress, update } = useStudy()
  return (
    <StudyCheck
      label={label}
      isSelected={progress[list].includes(id)}
      onChange={() => update((p) => ({ ...p, [list]: toggle(p[list], id) }))}
    />
  )
}
export function Journal({ id, label }: { id: string; label: string }) {
  const { progress, update } = useStudy()
  return (
    <>
      <NoteField
        label={label}
        dir="auto"
        rows={3}
        maxLength={20000}
        value={progress.journal[id] ?? ''}
        onChange={(e) => {
          const value = e.currentTarget.value
          update((p) => ({ ...p, journal: { ...p.journal, [id]: value } }))
        }}
      />
      <SavedInk id={'journal:' + id} />
    </>
  )
}
export function Tracks({
  tracks,
  start = 1,
}: {
  tracks: { id: string; title: string }[]
  start?: number
}) {
  const { course, t } = useStudy()
  const [index, setIndex] = useState(tracks[start - 1] ? start - 1 : 0)
  const asset = course.assets[tracks[index]?.id]
  if (!asset) return null
  return (
    <Media
      key={asset.id}
      asset={asset}
      audioTitle={
        <ChoiceField
          aria-label={t('Audio track')}
          value={String(index)}
          onChange={(value) => setIndex(Number(value))}
          options={tracks.map(({ title }, i) => ({
            label: title.startsWith('Audio · ') ? t('Track', 'تسجيل') + ' ' + (i + 1) : title,
            value: String(i),
          }))}
        />
      }
    />
  )
}
