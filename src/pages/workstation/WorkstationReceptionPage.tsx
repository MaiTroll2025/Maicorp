import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Container, Card, H1, H3, Eyebrow, Chip } from '@/components/ui'
import { useAuth } from '@/lib/auth'
import { supabase } from '@/lib/supabase'

export function WorkstationReceptionPage() {
  const { user } = useAuth()
  const [announcements, setAnnouncements] = useState<any[]>([])

  useEffect(() => {
    supabase
      .from('announcements')
      .select('*')
      .eq('status', 'PUBLISHED')
      .order('publish_at', { ascending: false })
      .limit(5)
      .then(({ data }) => setAnnouncements(data ?? []))
  }, [])

  return (
    <Container className="py-8 space-y-6">
      <div>
        <Eyebrow>Workstation</Eyebrow>
        <H1 className="chrome-text">Reception / Visitor Management</H1>
        <p className="text-sm text-muted mt-2">Shared uGoVyral page for in-game and web use. Data shown is limited to authenticated permissions and available records.</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-5">
          <H3>Session</H3>
          <div className="mt-3 text-sm space-y-2">
            <div><span className="text-muted">Account:</span> {user?.email ?? 'Not signed in'}</div>
            <div><span className="text-muted">Role:</span> <Chip>{user?.role ?? 'PUBLIC'}</Chip></div>
            <div><span className="text-muted">Status:</span> <Chip tone={user?.account_status === 'ACTIVE' ? 'ok' : 'warn'}>{user?.account_status ?? '—'}</Chip></div>
          </div>
          <div className="mt-4 text-xs text-muted">Reception actions (appointment lookup, check-in/out, employee directory contact, visitor authorization requests) require backend-backed records and server-enforced permissions. If unavailable, request access through authorized staff workflows.</div>
        </Card>

        <Card className="lg:col-span-7">
          <H3>Visitor operations</H3>
          <div className="mt-3 grid sm:grid-cols-2 gap-2 text-sm">
            <Link className="btn-ghost justify-center" to="/visitor/appointments">Visitor appointments</Link>
            <Link className="btn-ghost justify-center" to="/contact">Contact / request assistance</Link>
            <Link className="btn-ghost justify-center" to="/employee">Employee portal (if authorized)</Link>
            <Link className="btn-ghost justify-center" to="/ceo/contact">CEO contact inbox (authorized)</Link>
          </div>
          <div className="mt-4 text-xs text-muted">No confidential CEO, payroll, secrets, or restricted financial records are exposed here. Any privileged action must be completed through existing authorized pages and backend checks.</div>
        </Card>
      </div>

      <Card>
        <H3>Public announcements</H3>
        <ul className="mt-3 space-y-2 text-sm">
          {announcements.map((a) => (
            <li key={a.id} className="border-b border-white/5 pb-2">
              <div className="font-medium">{a.title}</div>
              <div className="text-xs text-muted">{a.body}</div>
            </li>
          ))}
          {announcements.length === 0 && <li className="text-muted">No published announcements available.</li>}
        </ul>
      </Card>
    </Container>
  )
}
