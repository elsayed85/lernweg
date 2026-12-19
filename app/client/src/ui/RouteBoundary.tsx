import { Alert, Button } from '@heroui/react'
import { Component, type ReactNode } from 'react'
import { useStudy } from './context'

function Retry() {
  const { t } = useStudy()
  return (
    <Alert status="danger" role="alert">
      <Alert.Indicator />
      <Alert.Content>
        <strong>{t('Unable to open this activity', 'مش قادرين نفتح النشاط ده')}</strong>
        <Button variant="secondary" onPress={() => location.reload()}>
          {t('Retry', 'جرّب تاني')}
        </Button>
      </Alert.Content>
    </Alert>
  )
}

export class RouteBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false, error: '' }
  static getDerivedStateFromError(error: unknown) {
    return { failed: true, error: error instanceof Error ? error.message : String(error) }
  }
  componentDidCatch(error: unknown, info: { componentStack?: string | null }) {
    console.error('Route failed', error, info.componentStack)
    const message = error instanceof Error ? error.message : String(error)
    sessionStorage.setItem(
      'lernweg.last-route-error',
      JSON.stringify({
        at: new Date().toISOString(),
        path: location.hash,
        message: message.slice(0, 500),
      }),
    )
    if (!/(dynamically imported|module script|loading chunk|failed to fetch)/i.test(message)) return
    const key = 'lernweg.route-retry:' + location.hash.split('?')[0]
    const previous = Number(sessionStorage.getItem(key)) || 0
    if (Date.now() - previous < 30000) return
    sessionStorage.setItem(key, String(Date.now()))
    location.reload()
  }
  render() {
    return this.state.failed ? <Retry /> : this.props.children
  }
}
