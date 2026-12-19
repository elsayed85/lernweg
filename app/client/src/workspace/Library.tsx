import './library.css'
import { Button, SearchField, Spinner, Chip, Modal, TagGroup, Tag } from '@heroui/react'
import { useEffect, useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChoiceField } from '../ui/Fields'
import { useStudy } from '../ui/context'
import { useMaterial } from '../course/materials'
import { SlidersHorizontal } from 'lucide-react'
import { EmptyCollection } from './EmptyCollection'
import { useCompact } from '../ui/useCompact'
import { Activity } from '../ui/Activity'

function clean(value: string) {
  return value
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\u064b-\u065f]/g, '')
}
function useDocuments(query: string) {
  const [result, setResult] = useState<{ query: string; pages?: Record<string, number> }>()
  useEffect(() => {
    if (query.length < 2) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const response = await fetch('/api/search?q=' + encodeURIComponent(query), {
          signal: controller.signal,
        })
        if (!response.ok) throw Error()
        const pages = await response.json()
        if (!controller.signal.aborted) setResult({ query, pages })
      } catch {
        if (!controller.signal.aborted) setResult({ query })
      }
    }, 220)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])
  return query.length < 2 ? {} : result?.query === query ? (result.pages ?? null) : undefined
}

export default function Library({ savedOnly = false }: { savedOnly?: boolean }) {
  const { course, t, progress } = useStudy()
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const kind = params.get('kind') ?? ''
  const level = params.get('level') ?? ''
  const scope = params.get('scope') ?? ''
  const compact = useCompact()
  const batch = 20
  const [limit, setLimit] = useState(batch)
  function clear(keys: Iterable<string>) {
    const next = new URLSearchParams(params)
    for (const key of keys) next.delete(key)
    setParams(next, { replace: true })
    setLimit(batch)
  }
  function filter(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
    setLimit(batch)
  }
  const { extraLevels, shared, prompts } = useMaterial('lesson-index')
  const sources = useMaterial('source-index')
  const channel = useMaterial('youtube')
  const rows = useMemo(() => {
    const aliases = new Set(Object.values(course.assets).map((a) => a.online?.id))
    const all = [
      ...Object.values(course.assets).map((a) => ({
        id: a.id,
        name: a.name,
        kind: a.kind,
        level: extraLevels[a.id] ?? a.level,
        path: a.path,
      })),
      ...Object.values({ ...channel.videos, ...course.externalVideos })
        .filter((v) => !aliases.has(v.id) || progress.saved.includes(v.id))
        .map((v) => ({
          id: v.id,
          name: v.name,
          kind: 'YouTube',
          level: v.name.match(/\b[AB][12]\b/i)?.[0].toUpperCase(),
          path: 'YouTube',
        })),
      ...Object.values(sources.items).map((a) => ({
        id: a.id,
        name: a.name,
        kind: a.kind,
        level: extraLevels[a.id],
        path: a.detail || a.url,
      })),
      ...Object.entries(prompts).map(([id, p]) => ({
        id,
        name: p.title,
        kind: 'roleplay',
        level: 'A2',
        path: p.instruction + ' ' + p.question,
      })),
    ]
    return all.map((row) => ({
      ...row,
      index: clean(
        row.name + ' ' + row.path + ' ' + t(row.name) + ' ' + (progress.notes[row.id] ?? ''),
      ),
    }))
  }, [course, extraLevels, channel, prompts, sources, t, progress])
  const filtered = Boolean(query || level || kind || scope)
  const term = clean(query.trim())
  const hits = useDocuments(term)
  const words = term.split(/\s+/)
  const sharedIds = new Set(level ? shared[level] : Object.values(shared).flat())
  const items = rows.filter(
    (row) =>
      (!savedOnly || progress.saved.includes(row.id)) &&
      (!level || row.level === level || shared[level]?.includes(row.id)) &&
      (!kind || row.kind === kind) &&
      (scope !== 'books' || course.assets[row.id]?.book || row.path.includes('Books/')) &&
      (scope !== 'shared' || sharedIds.has(row.id)) &&
      (hits?.[row.id] || words.every((word) => row.index.includes(word))),
  )
  if (savedOnly && !filtered && items.length === 0) return <EmptyCollection />
  const tags = [
    { id: 'level', name: level },
    { id: 'kind', name: kind && t(kind === 'pdf' ? 'PDF' : kind[0].toUpperCase() + kind.slice(1)) },
    { id: 'scope', name: scope && (scope === 'books' ? t('Books') : t('All course references')) },
  ].filter((tag) => tag.name)
  const fields = (
    <>
      <ChoiceField
        label={compact ? t('Level') : undefined}
        aria-label={t('Level')}
        value={level}
        onChange={(value) => filter('level', value)}
        options={[{ value: '', label: t('All levels') }, 'A1', 'A2', 'B1', 'B2']}
      />
      <ChoiceField
        label={compact ? t('Resource type') : undefined}
        aria-label={t('Resource type')}
        value={kind}
        onChange={(value) => filter('kind', value)}
        options={[
          { value: '', label: t('All types') },
          ...Array.from(new Set(rows.map((r) => r.kind)))
            .sort()
            .map((value) => ({
              value,
              label: t(value === 'pdf' ? 'PDF' : value[0].toUpperCase() + value.slice(1)),
            })),
        ]}
      />
      <ChoiceField
        label={compact ? t('Collection', 'المجموعة') : undefined}
        aria-label={t('Collection', 'المجموعة')}
        value={scope}
        onChange={(value) => filter('scope', value)}
        options={[
          { value: '', label: t('All resources', 'كل المصادر') },
          { value: 'books', label: t('Books') },
          { value: 'shared', label: t('All course references') },
        ]}
      />
    </>
  )
  return (
    <section className="panel stack">
      <div className="library-filters">
        <SearchField
          className="min-w-0"
          autoFocus={params.has('search')}
          aria-label={t('Search library')}
          value={query}
          onChange={(value) => filter('q', value)}
        >
          <SearchField.Group>
            <SearchField.SearchIcon />
            <SearchField.Input placeholder={t('Search titles, text and sources')} maxLength={120} />
            <SearchField.ClearButton aria-label={t('Clear search', 'امسح البحث')} />
          </SearchField.Group>
        </SearchField>
        {compact ? (
          <Modal>
            <Button isIconOnly variant="secondary" aria-label={t('Filters', 'الفلاتر')}>
              <SlidersHorizontal size={18} />
            </Button>

            <Modal.Backdrop>
              <Modal.Container>
                <Modal.Dialog>
                  <Modal.CloseTrigger aria-label={t('Close', 'اقفل')} />
                  <Modal.Header>
                    <Modal.Heading>{t('Filters', 'الفلاتر')}</Modal.Heading>
                  </Modal.Header>
                  <Modal.Body>
                    <div className="stack library-options">{fields}</div>
                  </Modal.Body>
                  <Modal.Footer>
                    <Button
                      variant="ghost"
                      isDisabled={!tags.length}
                      onPress={() => clear(['level', 'kind', 'scope'])}
                    >
                      {t('Clear filters')}
                    </Button>
                    <Button slot="close">
                      {t('Show results', 'اعرض النتائج')} · {items.length}
                    </Button>
                  </Modal.Footer>
                </Modal.Dialog>
              </Modal.Container>
            </Modal.Backdrop>
          </Modal>
        ) : (
          fields
        )}
        {!compact && filtered && (
          <Button variant="ghost" onPress={() => clear(['level', 'kind', 'scope', 'q'])}>
            {t('Clear filters')}
          </Button>
        )}
      </div>
      {compact && tags.length > 0 && (
        <TagGroup
          aria-label={t('Active filters', 'الفلاتر المختارة')}
          onRemove={(keys) => clear(Array.from(keys, String))}
        >
          <TagGroup.List items={tags}>
            {(tag) => (
              <Tag id={tag.id} textValue={tag.name}>
                {tag.name}
              </Tag>
            )}
          </TagGroup.List>
        </TagGroup>
      )}
      <div className="actions text-sm" role="status">
        <Chip color="accent" variant="soft">
          {items.length} {t('resources', 'ملف')}
        </Chip>
        {hits === undefined ? (
          <>
            <Spinner size="sm" /> {t('Indexing document text…', 'بندور في الملفات…')}
          </>
        ) : hits === null ? (
          t('Document search unavailable', 'البحث جوّه الملفات مش متاح')
        ) : (
          ''
        )}
      </div>
      <div>
        {items.length === 0 && hits !== undefined && (
          <p>
            {t(
              'No matches. Try another search or clear the filters.',
              'مفيش نتائج. جرّب بحث تاني أو امسح الفلاتر.',
            )}
          </p>
        )}
        {items.slice(0, limit).map((a) => {
          const page = hits?.[a.id]
          return (
            <Activity
              key={a.id}
              kind={a.kind}
              to={'/file/' + a.id + (page ? '?page=' + page : '')}
              title={a.name}
              description={[
                a.level,
                a.kind,
                page ? t('Page') + ' ' + page : a.path.split('/').at(-2),
              ]
                .filter(Boolean)
                .join(' · ')}
            />
          )
        })}
      </div>
      {limit < items.length && (
        <Button variant="secondary" onPress={() => setLimit(limit + batch)}>
          {t('Show more')}
        </Button>
      )}
    </section>
  )
}
