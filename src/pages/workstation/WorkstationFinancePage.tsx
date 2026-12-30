import { Link } from 'react-router-dom'
import { Container, Card, H1, H3, Eyebrow, Chip } from '@/components/ui'
import { useAuth } from '@/lib/auth'

export function WorkstationFinancePage() {
  const { user } = useAuth()
  const links = [
    { label: 'CEO dashboard', to: '/ceo' },
    { label: 'Orders', to: '/ceo/orders' },
    { label: 'Customers', to: '/ceo/customers' },
    { label: 'Analytics', to: '/ceo/analytics' },
    { label: 'Payroll', to: '/ceo/payroll' },
    { label: 'Donations / support', to: '/ceo/support' },
    { label: 'Infrastructure', to: '/ceo/infrastructure' },
    { label: 'Audit log', to: '/ceo/audit-log' },
  ]
  return (
    <Container className="py-8 space-y-6">
      <Eyebrow>Workstation</Eyebrow>
      <H1 className="chrome-text">Finance / administration</H1>
      <Card>
        <div className="text-sm space-x-3"><span className="text-muted">Account:</span><span>{user?.email ?? '—'}</span><Chip>{user?.role ?? '—'}</Chip></div>
        <p className="mt-3 text-sm text-muted">Finance views use existing uGoVyral pages and backend data sources. No separate in-game ledger is created. Access is subject to existing server-side authorization and RLS.</p>
      </Card>
      <Card><H3>Authorized pages</H3><div className="mt-3 grid sm:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">{links.map((l) => <Link key={l.to} className="btn-ghost justify-center" to={l.to}>{l.label}</Link>)}</div></Card>
    </Container>
  )
}
