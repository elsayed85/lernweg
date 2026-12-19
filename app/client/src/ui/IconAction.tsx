import { Button, Tooltip } from '@heroui/react'
import type { ComponentProps } from 'react'

export function IconAction({ label, ...props }: ComponentProps<typeof Button> & { label: string }) {
  return (
    <Tooltip delay={450}>
      <Button variant="ghost" isIconOnly aria-label={label} {...props} />
      <Tooltip.Content>{label}</Tooltip.Content>
    </Tooltip>
  )
}
