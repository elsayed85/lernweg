import { Tabs } from '@heroui/react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'

type StudyTab = { id: string; title: ReactNode; to: string }

// React Aria mounts collection items after the parent. Reveal a deep link when its tab mounts.
function reveal(tab: HTMLDivElement | null) {
  if (!tab) return
  const frame = requestAnimationFrame(() => {
    tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' })
  })
  return () => cancelAnimationFrame(frame)
}

export function StudyTabs({
  label,
  selected,
  items,
  onSelect,
  className,
  variant,
}: {
  label: string
  selected: string
  items: StudyTab[]
  onSelect?: (id: string) => void
  className?: string
  variant?: 'primary' | 'secondary'
}) {
  const navigate = useNavigate()
  return (
    <Tabs
      variant={variant}
      className={className}
      selectedKey={selected}
      keyboardActivation="manual"
      onSelectionChange={(key) => {
        const item = items.find((item) => item.id === key)
        if (item) {
          onSelect?.(item.id)
          navigate(item.to)
        }
      }}
    >
      <Tabs.ListContainer>
        <Tabs.List aria-label={label}>
          {items.map(({ id, title }) => (
            <Tabs.Tab ref={id === selected ? reveal : undefined} key={id} id={id}>
              {title}
              <Tabs.Indicator />
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs.ListContainer>
    </Tabs>
  )
}
