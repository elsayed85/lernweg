import { Label, ListBox, Select, TextArea, TextField } from '@heroui/react'
import type { ComponentProps } from 'react'

export function NoteField({
  label,
  ...props
}: ComponentProps<typeof TextArea> & { label: string }) {
  return (
    <TextField fullWidth isDisabled={props.disabled}>
      <Label>{label}</Label>
      <TextArea {...props} />
    </TextField>
  )
}

type Option = string | { value: string; label: string; disabled?: boolean }
type ChoiceProps = {
  label?: string
  'aria-label'?: string
  value: string
  options: Option[]
  onChange: (value: string) => void
}

export function ChoiceField({ label, options, value, onChange, ...props }: ChoiceProps) {
  return (
    <Select
      {...props}
      className="min-w-0 max-w-full"
      value={value}
      onChange={(key) => {
        if (key !== null) onChange(String(key))
      }}
    >
      {label && <Label>{label}</Label>}
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {options.map((option) => {
            const { value, label, disabled } =
              typeof option === 'string'
                ? { value: option, label: option, disabled: false }
                : option
            return (
              <ListBox.Item id={value} key={value} textValue={label} isDisabled={disabled}>
                <Label>{label}</Label>
                <ListBox.ItemIndicator />
              </ListBox.Item>
            )
          })}
        </ListBox>
      </Select.Popover>
    </Select>
  )
}
