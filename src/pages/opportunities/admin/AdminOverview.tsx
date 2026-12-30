import { useEffect, useState } from 'react'
import { H1, H3, Eyebrow, Card, Chip, Skeleton, StatusDot } from '@/components/ui'
import { supabase } from '@/lib/supabase'
import { Users, BriefcaseBusiness, GraduationCap, Gift, Building2, DollarSign, Heart, Handshake, Clock, AlertCircle } from 'lucide-react'

interface KPI {
  label: string
  value: string
  icon: any
  trend?: string
  tone?: 'ok' | 'warn' | 'crit' | 'default'
}

export function AdminOverview() {
  const [kpis, setKpis] = useState<KPI[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadKPIs()
  }, [])

  async function loadKPIs() {
    try {
      const [
        entrepreneurs,
        enrollments,
        businesses,
        grantApps,
        disbursements,
        donations,
        partners,
        volunteers,
        pendingApps
      ] = await Promise.all([
        supabase.from('entrepreneur_profiles').select('id,status', { count: 'exact' }),
        supabase.from('program_enrollments').select('id,status', { count: 'exact' }).eq('status', 'COMPLETED'),
        supabase.from('businesses').select('id,status', { count: 'exact' }).eq('status', 'LAUNCHED'),
        supabase.from('grant_applications').select('id,award_amount_cents,status', { count: 'exact' }).eq('status', 'AWARDED'),
        supabase.from('grant_disbursements').select('amount_cents'),
        supabase.from('donations').select('amount_cents,status', { count: 'exact' }).eq('status', 'COMPLETED'),
        supabase.from('partner_organizations').select('id,status', { count: 'exact' }).eq('status', 'VERIFIED'),
        supabase.from('volunteer_applications').select('id,status', { count: 'exact' }).eq('status', 'ACTIVE'),
        supabase.from('grant_applications').select('id', { count: 'exact' }).in('status', ['SUBMITTED', 'UNDER_REVIEW', 'INFO_REQUESTED']),
      ])

      const totalAwarded = grantApps.data?.reduce((sum, g) => sum + (g.award_amount_cents || 0), 0) || 0
      const totalDisbursed = disbursements.data?.reduce((sum, d) => sum + (d.amount_cents || 0), 0) || 0
      const totalDonations = donations.data?.reduce((sum, d) => sum + (d.amount_cents || 0), 0) || 0

      setKpis([
        { label: 'Entrepreneurs Served', value: String(entrepreneurs.count || 0), icon: Users, tone: 'ok' },
        { label: 'Programs Completed', value: String(enrollments.count || 0), icon: GraduationCap, tone: 'ok' },
        { label: 'Businesses Launched', value: String(businesses.count || 0), icon: BriefcaseBusiness, tone: 'ok' },
        { label: 'Grants Awarded', value: String(grantApps.count || 0), icon: Gift, tone: 'ok' },
        { label: 'Total Grant $ Awarded', value: fmtCurrency(totalAwarded), icon: DollarSign, trend: `Disbursed: ${fmtCurrency(totalDisbursed)}`, tone: 'ok' },
        { label: 'Partner Organizations', value: String(partners.count || 0), icon: Building2, tone: 'ok' },
        { label: 'Funds Raised', value: fmtCurrency(totalDonations), icon: Heart, tone: 'ok' },
        { label: 'Active Volunteers', value: String(volunteers.count || 0), icon: Handshake, tone: 'ok' },
        { label: 'Pending Applications', value: String(pendingApps.count || 0), icon: Clock, tone: pendingApps.count && pendingApps.count > 10 ? 'warn' : 'ok' },
      ])
    } catch (e) {
      setError('Failed to load KPIs')
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <Eyebrow>Nonprofit Admin</Eyebrow>
          <H1 className="mt-2 chrome-text">Overview</H1>
        </div>
      </div>

      {error && (
        <Card className="border-crit/30 bg-crit/5">
          <div className="flex items-center gap-2 text-crit">
            <AlertCircle size={16} />
            <span>{error}</span>
            <button className="btn-ghost text-xs ml-auto" onClick={loadKPIs}>Retry</button>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {kpis.map((kpi) => (
          <KPICard key={kpi.label} {...kpi} loading={loading} />
        ))}
        {loading && Array.from({ length: 9 - kpis.length }).map((_, i) => (
          <KPICard key={`skeleton-${i}`} label="Loading..." value="—" icon={Users} loading={true} />
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-6">
          <div className="flex items-center justify-between">
            <H3>Recent Grant Awards</H3>
          </div>
          <RecentGrantAwards />
        </Card>

        <Card className="lg:col-span-6">
          <div className="flex items-center justify-between">
            <H3>Recent Donations</H3>
          </div>
          <RecentDonations />
        </Card>

        <Card className="lg:col-span-6">
          <div className="flex items-center justify-between">
            <H3>Entrepreneur Status Breakdown</H3>
          </div>
          <EntrepreneurStatusChart />
        </Card>

        <Card className="lg:col-span-6">
          <div className="flex items-center justify-between">
            <H3>Program Completion Rates</H3>
          </div>
          <ProgramCompletionChart />
        </Card>
      </div>
    </div>
  )
}

function KPICard({ label, value, icon: Icon, trend, tone = 'default', loading }: { label: string; value: string; icon: any; trend?: string; tone?: 'ok' | 'warn' | 'crit' | 'default'; loading?: boolean }) {
  if (loading) {
    return (
      <Card>
        <Skeleton className="h-4 w-1/3 mb-3" />
        <Skeleton className="h-8 w-1/2" />
        {trend && <Skeleton className="mt-2 h-3 w-3/4" />}
      </Card>
    )
  }
  return (
    <Card>
      <div className="flex items-center justify-between text-muted text-xs tracking-[0.25em] uppercase">
        <span>{label}</span>
        <Icon size={16} />
      </div>
      <div className={`mt-3 text-2xl font-semibold ${tone === 'crit' ? 'text-crit' : tone === 'warn' ? 'text-warn' : tone === 'ok' ? 'text-ok' : 'chrome-text'}`}>
        {value}
      </div>
      {trend && <div className="mt-2 text-xs text-muted">{trend}</div>}
    </Card>
  )
}

function RecentGrantAwards() {
  const [rows, setRows] = useState<any[]>([])
  useEffect(() => {
    supabase.from('grant_applications')
      .select('id,entrepreneur_id,award_amount_cents,status,awarded_at,grant_programs(name),entrepreneur_profiles(user_id,users(full_name))')
      .eq('status', 'AWARDED')
      .order('awarded_at', { ascending: false })
      .limit(5)
      .then(({ data }) => setRows(data ?? []))
  }, [])
  if (!rows.length) return <p className="mt-4 text-sm text-muted">No recent grant awards.</p>
  return (
    <ul className="mt-4 space-y-2 text-sm">
      {rows.map((r) => (
        <li key={r.id} className="flex items-center justify-between gap-2 border-b border-white/5 pb-2">
          <div>
            <div className="font-medium">{r.entrepreneur_profiles?.users?.full_name || 'Entrepreneur'}</div>
            <div className="text-xs text-muted">{r.grant_programs?.name || 'Grant Program'}</div>
          </div>
          <div className="text-right">
            <div className="font-medium text-ok">{fmtCurrency(r.award_amount_cents || 0)}</div>
            <div className="text-xs text-muted">{r.awarded_at ? new Date(r.awarded_at).toLocaleDateString() : ''}</div>
          </div>
        </li>
      ))}
    </ul>
  )
}

function RecentDonations() {
  const [rows, setRows] = useState<any[]>([])
  useEffect(() => {
    supabase.from('donations')
      .select('*')
      .eq('status', 'COMPLETED')
      .order('created_at', { ascending: false })
      .limit(5)
      .then(({ data }) => setRows(data ?? []))
  }, [])
  if (!rows.length) return <p className="mt-4 text-sm text-muted">No recent donations.</p>
  return (
    <ul className="mt-4 space-y-2 text-sm">
      {rows.map((r) => (
        <li key={r.id} className="flex items-center justify-between gap-2 border-b border-white/5 pb-2">
          <div>
            <div className="font-medium">{r.donor_name || 'Anonymous'}</div>
            <div className="text-xs text-muted">{r.campaign || 'General'}</div>
          </div>
          <div className="text-right">
            <div className="font-medium text-ok">{fmtCurrency(r.amount_cents)}</div>
            <div className="text-xs text-muted">{new Date(r.created_at).toLocaleDateString()}</div>
          </div>
        </li>
      ))}
    </ul>
  )
}

function EntrepreneurStatusChart() {
  const [data, setData] = useState<Record<string, number>>({})
  useEffect(() => {
    supabase.from('entrepreneur_profiles').select('status').then(({ data }) => {
      const counts: Record<string, number> = {}
      data?.forEach((d) => { counts[d.status] = (counts[d.status] || 0) + 1 })
      setData(counts)
    })
  }, [])
  if (!Object.keys(data).length) return <p className="mt-4 text-sm text-muted">No data.</p>
  return (
    <div className="mt-4 space-y-2">
      {Object.entries(data).map(([status, count]) => (
        <div key={status} className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <StatusDot tone={status === 'ACTIVE' ? 'ok' : status === 'SUSPENDED' ? 'warn' : status === 'GRADUATED' ? 'info' : 'unknown'} />
            <span className="text-sm capitalize">{status.toLowerCase()}</span>
          </div>
          <span className="font-medium">{count}</span>
        </div>
      ))}
    </div>
  )
}

function ProgramCompletionChart() {
  const [data, setData] = useState<Array<{ name: string; total: number; completed: number; rate: number }>>([])
  useEffect(() => {
    supabase.from('program_enrollments').select('status,program_tracks(name)').then((result) => {
      const tracks: Record<string, { total: number; completed: number }> = {}
      const enrollments = (result.data as any[]) ?? []
      enrollments.forEach((d: any) => {
        const name = d.program_tracks?.name || 'Unknown'
        if (!tracks[name]) tracks[name] = { total: 0, completed: 0 }
        tracks[name].total++
        if (d.status === 'COMPLETED') tracks[name].completed++
      })
      setData(Object.entries(tracks).map(([name, v]) => ({ name, ...v, rate: v.total > 0 ? Math.round((v.completed / v.total) * 100) : 0 })))
    })
  }, [])
  if (!data.length) return <p className="mt-4 text-sm text-muted">No enrollment data.</p>
  return (
    <div className="mt-4 space-y-3">
      {data.map((d) => (
        <div key={d.name}>
          <div className="flex justify-between text-sm mb-1">
            <span>{d.name}</span>
            <span className="text-muted">{d.completed}/{d.total} ({d.rate}%)</span>
          </div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${d.rate}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}

function fmtCurrency(cents: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(cents / 100)
}