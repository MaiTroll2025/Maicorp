import { Link } from 'react-router-dom'
import { Container, Card, H1, H3, Eyebrow, Chip } from '@/components/ui'
import { useAuth } from '@/lib/auth'

export function WorkstationAssistantPage() {
  const { user } = useAuth()
  const links = [
    { label: 'Employee dashboard', to: '/employee' },
    { label: 'Calendar', to: '/employee/calendar' },
    { label: 'Requests', to: '/employee/requests' },
    { label: 'Documents', to: '/employee/documents' },
    { label: 'Timesheets', to: '/employee/timesheets' },
    { label: 'Pay', to: '/employee/pay' },
    { label: 'HR dashboard (if authorized)', to: '/hr' },
  ]
  return (
    <Container className="py-8 space-y-6">
      <Eyebrow>Workstation</Eyebrow>
      <H1 className="chrome-text">Assistant workstation</H1>
      <Card>
        <H3>Session</H3>
        <div className="mt-2 text-sm space-x-3"><span className="text-muted">Account:</span><span>{user?.email ?? '—'}</span><Chip>{user?.role ?? '—'}</Chip></div>
        <p className="mt-3 text-sm text-muted">Uses existing uGoVyral pages and permissions for the authenticated account. Does not grant secretary, executive, or CEO privileges.</p>
      </Card>
      <Card>
        <H3>Available tools</H3>
        <div className="mt-3 grid sm:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">
          {links.map((l) => <Link key={l.to} className="btn-ghost justify-center" to={l.to}>{l.label}</Link>)}
        </div>
      </Card>
    </Container>
  )
}
