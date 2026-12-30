import { useEffect, useState } from 'react'
import { H1, H3, Eyebrow, Card, Chip, Skeleton, StatusDot } from '@/components/ui'
import { supabase } from '@/lib/supabase'
import { DollarSign, TrendingUp, TrendingDown, CreditCard, Gift, ArrowDown, ArrowUp, Filter, Download, Calendar, Clock, Heart, Building2, BriefcaseBusiness, Handshake } from 'lucide-react'

interface GrantDisbursement {
  id: string
  grant_application_id: string
  amount_cents: number
  method: string | null
  reference: string | null
  receipt_url: string | null
  notes: string | null
  disbursed_at: string
  created_by: string | null
  grant_applications: {
    id: string
    entrepreneur_id: string
    program_id: string
    award_amount_cents: number | null
    status: string
    entrepreneur_profiles: {
      user_id: string
      users: { full_name: string | null } | null
    } | null
    grant_programs: { name: string } | null
  } | null
}

interface Donation {
  id: string
  donor_name: string | null
  donor_email: string | null
  donor_type: string
  amount_cents: number
  currency: string
  frequency: string
  campaign: string | null
  sponsor_an_entrepreneur: boolean
  message: string | null
  payment_provider: string | null
  payment_id: string | null
  receipt_url: string | null
  status: string
  created_at: string
}

interface FinancialSummary {
  totalRaised: number
  totalDisbursed: number
  totalAwarded: number
  netPosition: number
  fundsAvailable: number
}

export function AdminFinancialPage() {
  const [disbursements, setDisbursements] = useState<GrantDisbursement[]>([])
  const [donations, setDonations] = useState<Donation[]>([])
  const [summary, setSummary] = useState<FinancialSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState<{ from: Date | null; to: Date | null }>({ from: null, to: null })
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [entrepreneurFilter, setEntrepreneurFilter] = useState<string>('all')

  useEffect(() => {
    loadFinancialData()
  }, [dateRange, statusFilter, entrepreneurFilter])

  async function loadFinancialData() {
    setLoading(true)
    try {
      const [disbursementsRes, donationsRes, summaryRes] = await Promise.all([
        fetchDisbursements(),
        fetchDonations(),
        fetchSummary(),
      ])
      setDisbursements(disbursementsRes)
      setDonations(donationsRes)
      setSummary(summaryRes)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  async function fetchDisbursements(): Promise<GrantDisbursement[]> {
    let query = supabase.from('grant_disbursements').select(`
      *,
      grant_applications!inner(
        id,
        entrepreneur_id,
        program_id,
        award_amount_cents,
        status,
        entrepreneur_profiles!inner(
          user_id,
          users!inner(full_name)
        ),
        grant_programs(name)
      )
    `).order('disbursed_at', { ascending: false })

    if (dateRange.from) query = query.gte('disbursed_at', dateRange.from.toISOString())
    if (dateRange.to) query = query.lte('disbursed_at', dateRange.to.toISOString())

    const { data } = await query
    return (data ?? []) as GrantDisbursement[]
  }

  async function fetchDonations(): Promise<Donation[]> {
    let query = supabase.from('donations').select('*').order('created_at', { ascending: false })

    if (dateRange.from) query = query.gte('created_at', dateRange.from.toISOString())
    if (dateRange.to) query = query.lte('created_at', dateRange.to.toISOString())
    if (statusFilter !== 'all') query = query.eq('status', statusFilter)

    const { data } = await query
    return (data ?? []) as Donation[]
  }

  async function fetchSummary(): Promise<FinancialSummary> {
    const [disbursed, awarded, donations] = await Promise.all([
      supabase.from('grant_disbursements').select('amount_cents'),
      supabase.from('grant_applications').select('award_amount_cents').eq('status', 'AWARDED'),
      supabase.from('donations').select('amount_cents').eq('status', 'COMPLETED'),
    ])

    const totalDisbursed = disbursed.data?.reduce((sum, d) => sum + (d.amount_cents || 0), 0) || 0
    const totalAwarded = awarded.data?.reduce((sum, g) => sum + (g.award_amount_cents || 0), 0) || 0
    const totalRaised = donations.data?.reduce((sum, d) => sum + (d.amount_cents || 0), 0) || 0

    return {
      totalRaised,
      totalDisbursed,
      totalAwarded,
      netPosition: totalRaised - totalDisbursed,
      fundsAvailable: totalRaised - totalDisbursed,
    }
  }

  const totalDisbursed = disbursements.reduce((sum, d) => sum + d.amount_cents, 0)
  const totalDonationsReceived = donations.filter(d => d.status === 'COMPLETED').reduce((sum, d) => sum + d.amount_cents, 0)
  const oneTimeDonations = donations.filter(d => d.frequency === 'ONE_TIME' && d.status === 'COMPLETED').reduce((sum, d) => sum + d.amount_cents, 0)
  const recurringDonations = donations.filter(d => d.frequency === 'MONTHLY' && d.status === 'COMPLETED').reduce((sum, d) => sum + d.amount_cents, 0)
  const individualDonations = donations.filter(d => d.donor_type === 'INDIVIDUAL' && d.status === 'COMPLETED').reduce((sum, d) => sum + d.amount_cents, 0)
  const orgDonations = donations.filter(d => d.donor_type === 'ORGANIZATION' && d.status === 'COMPLETED').reduce((sum, d) => sum + d.amount_cents, 0)
  const corporateDonations = donations.filter(d => d.donor_type === 'CORPORATE' && d.status === 'COMPLETED').reduce((sum, d) => sum + d.amount_cents, 0)
  const sponsorDonations = donations.filter(d => d.donor_type === 'SPONSOR' && d.status === 'COMPLETED').reduce((sum, d) => sum + d.amount_cents, 0)

  const pendingDisbursements = disbursements.filter(d => d.grant_applications?.status !== 'COMPLETED').length
  const completedDisbursements = disbursements.filter(d => d.grant_applications?.status === 'COMPLETED').length

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow>Financial Management</Eyebrow>
          <H1 className="mt-2 chrome-text">Financial Overview</H1>
        </div>
        <div className="flex gap-2">
          <DateRangePicker range={dateRange} onChange={setDateRange} />
          <select
            className="input text-sm"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="COMPLETED">Completed</option>
            <option value="PENDING">Pending</option>
            <option value="FAILED">Failed</option>
            <option value="REFUNDED">Refunded</option>
          </select>
          <button className="btn-ghost text-xs flex items-center gap-1">
            <Download size={14} /> Export
          </button>
        </div>
      </div>

      <FinancialSummaryCards summary={summary} loading={loading} />

      <div className="grid lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-7">
          <div className="flex items-center justify-between">
            <H3>Grants OUT — Disbursements</H3>
            <span className="text-xs text-muted">{disbursements.length} disbursements • {fmtCurrency(totalDisbursed)} total</span>
          </div>
          <DisbursementsTable disbursements={disbursements} loading={loading} />
        </Card>

        <Card className="lg:col-span-5">
          <div className="flex items-center justify-between">
            <H3>Disbursement Status</H3>
          </div>
          <DisbursementStatusChart pending={pendingDisbursements} completed={completedDisbursements} />
        </Card>

        <Card className="lg:col-span-7">
          <div className="flex items-center justify-between">
            <H3>Donations IN</H3>
            <span className="text-xs text-muted">{donations.length} donations • {fmtCurrency(totalDonationsReceived)} total</span>
          </div>
          <DonationsTable donations={donations} loading={loading} />
        </Card>

        <Card className="lg:col-span-5">
          <div className="flex items-center justify-between">
            <H3>Donation Breakdown</H3>
          </div>
          <DonationBreakdown
            oneTime={oneTimeDonations}
            recurring={recurringDonations}
            individual={individualDonations}
            org={orgDonations}
            corporate={corporateDonations}
            sponsor={sponsorDonations}
          />
        </Card>

        <Card className="lg:col-span-12">
          <div className="flex items-center justify-between">
            <H3>Monthly Trend</H3>
          </div>
          <MonthlyTrendChart disbursements={disbursements} donations={donations} />
        </Card>
      </div>
    </div>
  )
}

function FinancialSummaryCards({ summary, loading }: { summary: FinancialSummary | null; loading: boolean }) {
  if (loading || !summary) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        {[...Array(6)].map((_, i) => <Card key={i}><Skeleton className="h-20 w-full" /></Card>)}
      </div>
    )
  }

  const cards = [
    { label: 'Total Funds Raised', value: fmtCurrency(summary.totalRaised), icon: TrendingUp, tone: 'ok' as const },
    { label: 'Total Grants Awarded', value: fmtCurrency(summary.totalAwarded), icon: Gift, tone: 'default' as const },
    { label: 'Total Disbursed (Grants OUT)', value: fmtCurrency(summary.totalDisbursed), icon: ArrowDown, tone: 'crit' as const },
    { label: 'Net Position', value: fmtCurrency(summary.netPosition), icon: DollarSign, tone: summary.netPosition >= 0 ? 'ok' : 'crit' },
    { label: 'Funds Available', value: fmtCurrency(summary.fundsAvailable), icon: CreditCard, tone: 'info' as const },
    { label: 'Pending Disbursement', value: fmtCurrency(summary.totalAwarded - summary.totalDisbursed), icon: Clock, tone: 'warn' as const },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
      {cards.map((c) => (
        <Card key={c.label}>
          <div className="flex items-center justify-between text-muted text-xs tracking-[0.25em] uppercase">
            <span>{c.label}</span>
            <c.icon size={16} />
          </div>
          <div className={`mt-3 text-2xl font-semibold ${c.tone === 'crit' ? 'text-crit' : c.tone === 'warn' ? 'text-warn' : c.tone === 'ok' ? 'text-ok' : c.tone === 'info' ? 'text-primary' : 'chrome-text'}`}>
            {c.value}
          </div>
        </Card>
      ))}
    </div>
  )
}

function DisbursementsTable({ disbursements, loading }: { disbursements: GrantDisbursement[]; loading: boolean }) {
  if (loading) return <Skeleton className="h-60 w-full" />
  if (!disbursements.length) return <p className="mt-8 text-center text-muted">No disbursements found.</p>

  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-xs uppercase tracking-widest text-muted">
          <tr>
            <th className="text-left py-2">Date</th>
            <th>Entrepreneur</th>
            <th>Grant Program</th>
            <th className="text-right">Amount</th>
            <th>Method</th>
            <th>Status</th>
            <th>Reference</th>
          </tr>
        </thead>
        <tbody>
          {disbursements.map((d) => (
            <tr key={d.id} className="table-row">
              <td className="py-2 text-xs text-muted whitespace-nowrap">{new Date(d.disbursed_at).toLocaleDateString()}</td>
              <td className="font-medium">{d.grant_applications?.entrepreneur_profiles?.users?.full_name || 'Unknown'}</td>
              <td className="text-xs text-muted max-w-[150px] truncate">{d.grant_applications?.grant_programs?.name || '—'}</td>
              <td className="text-right font-mono text-ok">{fmtCurrency(d.amount_cents)}</td>
              <td className="text-xs capitalize">{d.method || '—'}</td>
              <td><Chip tone={d.grant_applications?.status === 'COMPLETED' ? 'ok' : 'warn'}>{d.grant_applications?.status || '—'}</Chip></td>
              <td className="text-xs text-muted font-mono">{d.reference || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function DonationsTable({ donations, loading }: { donations: Donation[]; loading: boolean }) {
  if (loading) return <Skeleton className="h-60 w-full" />
  if (!donations.length) return <p className="mt-8 text-center text-muted">No donations found.</p>

  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-xs uppercase tracking-widest text-muted">
          <tr>
            <th className="text-left py-2">Date</th>
            <th>Donor</th>
            <th>Type</th>
            <th className="text-right">Amount</th>
            <th>Frequency</th>
            <th>Campaign</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {donations.map((d) => (
            <tr key={d.id} className="table-row">
              <td className="py-2 text-xs text-muted whitespace-nowrap">{new Date(d.created_at).toLocaleDateString()}</td>
              <td className="font-medium">{d.donor_name || 'Anonymous'}</td>
              <td className="text-xs capitalize">{d.donor_type.toLowerCase()}</td>
              <td className="text-right font-mono {d.status === 'COMPLETED' ? 'text-ok' : 'text-crit'}">{fmtCurrency(d.amount_cents)}</td>
              <td className="text-xs">{d.frequency === 'ONE_TIME' ? 'One-time' : 'Monthly'}</td>
              <td className="text-xs text-muted max-w-[120px] truncate">{d.campaign || 'General'}</td>
              <td><Chip tone={d.status === 'COMPLETED' ? 'ok' : d.status === 'FAILED' ? 'err' : 'info'}>{d.status}</Chip></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function DisbursementStatusChart({ pending, completed }: { pending: number; completed: number }) {
  const total = pending + completed
  if (total === 0) return <p className="mt-8 text-center text-muted">No disbursement data.</p>

  return (
    <div className="mt-6 space-y-4">
      <div>
        <div className="flex justify-between text-sm mb-1">
          <span>Completed</span>
          <span className="font-medium">{completed} ({total > 0 ? Math.round((completed / total) * 100) : 0}%)</span>
        </div>
        <div className="h-3 bg-white/5 rounded-full overflow-hidden">
          <div className="h-full bg-ok rounded-full" style={{ width: `${total > 0 ? (completed / total) * 100 : 0}%` }} />
        </div>
      </div>
      <div>
        <div className="flex justify-between text-sm mb-1">
          <span>Pending</span>
          <span className="font-medium">{pending} ({total > 0 ? Math.round((pending / total) * 100) : 0}%)</span>
        </div>
        <div className="h-3 bg-white/5 rounded-full overflow-hidden">
          <div className="h-full bg-warn rounded-full" style={{ width: `${total > 0 ? (pending / total) * 100 : 0}%` }} />
        </div>
      </div>
    </div>
  )
}

function DonationBreakdown({
  oneTime, recurring, individual, org, corporate, sponsor
}: { oneTime: number; recurring: number; individual: number; org: number; corporate: number; sponsor: number }) {
  const byFrequency = [
    { label: 'One-time', value: oneTime, icon: CreditCard },
    { label: 'Monthly Recurring', value: recurring, icon: Gift },
  ]
  const byType = [
    { label: 'Individual', value: individual, icon: Heart },
    { label: 'Organization', value: org, icon: Building2 },
    { label: 'Corporate', value: corporate, icon: BriefcaseBusiness },
    { label: 'Sponsor', value: sponsor, icon: Handshake },
  ]

  return (
    <div className="mt-6 space-y-6">
      <div>
        <div className="text-xs uppercase tracking-widest text-muted mb-3">By Frequency</div>
        <div className="space-y-2">
          {byFrequency.map((item) => (
            <div key={item.label} className="flex items-center justify-between text-sm">
              <span>{item.label}</span>
              <span className="font-medium text-ok">{fmtCurrency(item.value)}</span>
            </div>
          ))}
        </div>
      </div>
      <div>
        <div className="text-xs uppercase tracking-widest text-muted mb-3">By Donor Type</div>
        <div className="space-y-2">
          {byType.map((item) => (
            <div key={item.label} className="flex items-center justify-between text-sm">
              <span>{item.label}</span>
              <span className="font-medium text-ok">{fmtCurrency(item.value)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function MonthlyTrendChart({ disbursements, donations }: { disbursements: GrantDisbursement[]; donations: Donation[] }) {
  const monthlyData: Record<string, { in: number; out: number }> = {}

  disbursements.forEach(d => {
    const month = new Date(d.disbursed_at).toISOString().slice(0, 7)
    if (!monthlyData[month]) monthlyData[month] = { in: 0, out: 0 }
    monthlyData[month].out += d.amount_cents
  })

  donations.filter(d => d.status === 'COMPLETED').forEach(d => {
    const month = new Date(d.created_at).toISOString().slice(0, 7)
    if (!monthlyData[month]) monthlyData[month] = { in: 0, out: 0 }
    monthlyData[month].in += d.amount_cents
  })

  const sortedMonths = Object.entries(monthlyData).sort(([a], [b]) => a.localeCompare(b)).slice(-12)

  if (!sortedMonths.length) return <p className="mt-8 text-center text-muted">No trend data available.</p>

  return (
    <div className="mt-6 h-64">
      <canvas id="trend-chart" className="w-full h-full" />
      <script dangerouslySetInnerHTML={{
        __html: `
          (function() {
            const ctx = document.getElementById('trend-chart');
            if (!ctx) return;
            const data = ${JSON.stringify(sortedMonths.map(([month, v]) => ({ month, in: v.in / 100, out: v.out / 100 })))};
            new Chart(ctx, {
              type: 'bar',
              data: {
                labels: data.map(d => d.month),
                datasets: [
                  { label: 'Donations IN', data: data.map(d => d.in), backgroundColor: 'rgba(16, 185, 129, 0.6)', borderColor: 'rgb(16, 185, 129)', borderWidth: 1 },
                  { label: 'Grants OUT', data: data.map(d => d.out), backgroundColor: 'rgba(239, 68, 68, 0.6)', borderColor: 'rgb(239, 68, 68)', borderWidth: 1 }
                ]
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { labels: { color: '#9ca3af' } } },
                scales: {
                  x: { ticks: { color: '#9ca3af' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                  y: { ticks: { color: '#9ca3af', callback: v => '$' + v }, grid: { color: 'rgba(255,255,255,0.05)' } }
                }
              }
            });
          })();
        `
      }} />
    </div>
  )
}

function DateRangePicker({ range, onChange }: { range: { from: Date | null; to: Date | null }; onChange: (r: { from: Date | null; to: Date | null }) => void }) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="date"
        className="input text-sm w-36"
        value={range.from ? range.from.toISOString().split('T')[0] : ''}
        onChange={(e) => onChange({ ...range, from: e.target.value ? new Date(e.target.value) : null })}
      />
      <span className="text-muted">–</span>
      <input
        type="date"
        className="input text-sm w-36"
        value={range.to ? range.to.toISOString().split('T')[0] : ''}
        onChange={(e) => onChange({ ...range, to: e.target.value ? new Date(e.target.value) : null })}
      />
    </div>
  )
}

function fmtCurrency(cents: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(cents / 100)
}