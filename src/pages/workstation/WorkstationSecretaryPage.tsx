import { Link } from 'react-router-dom'
import { Container, Card, H1, H3, Eyebrow, Chip } from '@/components/ui'
import { useAuth } from '@/lib/auth'

const links = [
  { label: 'Employee dashboard', to: '/employee' },
  { label: 'Employee calendar', to: '/employee/calendar' },
  { label: 'HR requests', to: '/employee/requests' },
  { label: 'Documents', to: '/employee/documents' },
  { label: 'Timesheets', to: '/employee/timesheets' },
  { label: 'HR dashboard (authorized)', to: '/hr' },
  { label: 'CEO HR', to: '/ceo/hr' },
  { label: 'CEO employees', to: '/ceo/hr/employees' },
  { label: 'CEO announcements', to: '/ceo/announcements' },
  { label: 'CEO contact inbox', to: '/ceo/contact' },
]

export function WorkstationSecretaryPage() {
  const { user } = useAuth()
  return (
    <Container className="py-8 space-y-6">
      <Eyebrow>Workstation</Eyebrow>
      <H1 className="chrome-text">Secretary workstation</H1>
      <Card>
        <H3>Authorized access</H3>
        <div className="mt-2 text-sm space-x-3"><span className="text-muted">Account:</span><span>{user?.email ?? '—'}</span><Chip>{user?.role ?? '—'}</Chip></div>
        <p className="mt-3 text-sm text-muted">This shared page provides entry points to existing uGoVyral interfaces. Access and actions remain enforced by existing route guards, roles, and Supabase authorization. Secretary-level capabilities must not be granted to assistants or visitors by UI alone.</p>
      </Card>
      <Card>
        <H3>Secretary operations (existing pages)</H3>
        <div className="mt-3 grid sm:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">
          {links.map((l) => <Link key={l.to} className="btn-ghost justify-center" to={l.to}>{l.label}</Link>)}
        </div>
      </Card>
    </Container>
  )
}
