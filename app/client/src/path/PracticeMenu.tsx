import { Dropdown } from '@heroui/react'
import { useStudy } from '../ui/context'
import {
  ChevronDown,
  BookOpen,
  Headphones,
  Mic,
  Layers,
  PenLine,
  Library,
  RotateCcw,
  BookText,
} from 'lucide-react'
import type { Session } from '../../../shared/contracts/course'

export default function PracticeMenu({ day }: { day: Session }) {
  const { t } = useStudy()
  const lesson = day.lesson.number ? day.lesson.id : 'a1-01'
  const sections = [
    ['Workbook', BookOpen],
    ['Vocabulary', Library],
    ['Listening', Headphones],
    ['Speaking', Mic],
    ['Flashcards', Layers],
    ['Writing', PenLine],
    ['Grammar', BookText],
    ['Review', RotateCcw],
  ] as const
  return (
    <Dropdown>
      <Dropdown.Trigger className="text-link">
        {t('Quick practice')} <ChevronDown size={16} />
      </Dropdown.Trigger>
      <Dropdown.Popover placement="bottom end" className="w-56">
        <Dropdown.Menu aria-label={t('Quick practice')}>
          {day.listening && (
            <Dropdown.Item
              id="listen"
              href={'#/day/' + day.key + '/listen'}
              textValue={t('Listen and repeat', 'اسمع وكرّر')}
            >
              <Headphones size={17} />
              {t('Listen and repeat', 'اسمع وكرّر')}
            </Dropdown.Item>
          )}
          {sections.map(([label, Icon]) => (
            <Dropdown.Item
              id={label}
              key={label}
              href={
                '#/lesson/' +
                (label === 'Flashcards' ? day.lesson.id : lesson) +
                '/' +
                label.toLowerCase()
              }
              textValue={t(label)}
            >
              <Icon size={17} />
              {t(label)}
            </Dropdown.Item>
          ))}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  )
}
