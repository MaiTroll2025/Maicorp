import { Link } from 'react-router-dom'
import { Container, Card, H1, H3, Eyebrow, Chip } from '@/components/ui'
import { useAuth } from '@/lib/auth'

export function WorkstationExecutivePage() {
  const { user } = useAuth()
  const links = [
    { label: 'CEO overview', to: '/ceo' },
    { label: 'HR & staff', to: '/ceo/hr' },
    { label: 'Employees', to: '/ceo/hr/employees' },
    { label: 'Departments', to: '/ceo/hr/departments' },
    { label: 'Orders', to: '/ceo/orders' },
    { label: 'Customers', to: '/ceo/customers' },
    { label: 'Analytics', to: '/ceo/analytics' },
    { label: 'Infrastructure', to: '/ceo/infrastructure' },
    { label: 'Announcements', to: '/ceo/announcements' },
    { label: 'Employee portal', to: '/employee' },
  ]
  return (
    <Container className="py-8 space-y-6">
      <Eyebrow>Workstation</Eyebrow>
      <H1 className="chrome-text">Executive operations</H1>
      <Card>
        <div className="text-sm space-x-3"><span className="text-muted">Account:</span><span>{user?.email ?? '—'}</span><Chip>{user?.role ?? '—'}</Chip></div>
        <p className="mt-3 text-sm text-muted">Links route to existing uGoVyral admin/operations pages. Unauthorized accounts will be blocked by existing shell/route/backend authorization.</p>
      </Card>
      <Card><H3>Operations</H3><div className="mt-3 grid sm:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">{links.map((l) => <Link key={l.to} className="btn-ghost justify-center" to={l.to}>{l.label}</Link>)}</div></Card>
    </Container>
  )
}
