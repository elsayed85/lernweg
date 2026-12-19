import { ProgressBar } from '@heroui/react'

export function StudyProgress(props: { value: number; 'aria-label': string; className?: string }) {
  return (
    <ProgressBar {...props}>
      <ProgressBar.Track>
        <ProgressBar.Fill />
      </ProgressBar.Track>
    </ProgressBar>
  )
}
