import { Container, Card, H1, H3, Eyebrow } from '@/components/ui'
import { useAuth } from '@/lib/auth'

export function VisitorAppointmentsPage() {
  const { user } = useAuth()
  return (
    <Container className="py-8 space-y-6">
      <Eyebrow>Visitor</Eyebrow>
      <H1 className="chrome-text">Appointments & access requests</H1>
      <Card>
        <H3>Status</H3>
        <p className="mt-2 text-sm text-muted">Signed in as {user?.email ?? 'guest (sign in required for account-bound requests)'}. This shared page is a scaffold for visitor appointment lookup, check-in/out, and access requests. It does not grant staff privileges or CEO computer access.</p>
      </Card>
      <Card>
        <H3>Next steps</H3>
        <ul className="mt-3 text-sm text-muted space-y-2 list-disc pl-5">
          <li>Connect to existing or new Supabase-backed visitor/appointment records with RLS.</li>
          <li>Require server-authorized workflows for visitor approvals, destination permissions, start/expiration, and revocation.</li>
          <li>Record audit events for sensitive access operations (no secrets/tokens).</li>
        </ul>
      </Card>
    </Container>
  )
}
