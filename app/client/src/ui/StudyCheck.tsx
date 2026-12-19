import { Checkbox, Label } from '@heroui/react'

export function StudyCheck({
  label,
  compact,
  ...props
}: {
  label: string
  compact?: boolean
  isSelected: boolean
  onChange: () => void
}) {
  return (
    <Checkbox {...props} aria-label={compact ? label : undefined}>
      <Checkbox.Content>
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
        {!compact && <Label>{label}</Label>}
      </Checkbox.Content>
    </Checkbox>
  )
}
