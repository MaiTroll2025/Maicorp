import { useEffect, useState } from 'react'
import { H1, H3, Eyebrow, Card, Chip, Skeleton } from '@/components/ui'
import { supabase } from '@/lib/supabase'
import { Search, Filter, FileSearch, Check, X, ArrowDown, DollarSign, Download, MoreHorizontal, Eye, Edit } from 'lucide-react'

interface GrantApplication {
  id: string
  entrepreneur_id: string
  program_id: string
  business_id: string | null
  business_plan_id: string | null
  status: string
  funding_request_cents: number | null
  use_of_funds: string | null
  supporting_documents: any
  assigned_reviewer: string | null
  score: number | null
  award_amount_cents: number | null
  reviewer_notes: string | null
  submitted_at: string | null
  reviewed_at: string | null
  awarded_at: string | null
  created_at: string
  entrepreneur_profiles: {
    user_id: string
    users: { full_name: string | null; email: string | null } | null
  } | null
  grant_programs: { name: string; max_award_amount_cents: number; min_award_amount_cents: number } | null
  businesses: { business_name: string | null } | null
}

export function AdminGrantsPage() {
  const [applications, setApplications] = useState<GrantApplication[]>([])
  const [filtered, setFiltered] = useState<GrantApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [programFilter, setProgramFilter] = useState<string>('all')
  const [selectedApp, setSelectedApp] = useState<GrantApplication | null>(null)
  const [reviewModal, setReviewModal] = useState<{ app: GrantApplication; action: 'approve' | 'deny' | 'request_info' } | null>(null)

  useEffect(() => {
    loadApplications()
  }, [])

  useEffect(() => {
    let result = applications
    if (search) {
      const s = search.toLowerCase()
      result = result.filter(a =>
        a.entrepreneur_profiles?.users?.full_name?.toLowerCase().includes(s) ||
        a.entrepreneur_profiles?.users?.email?.toLowerCase().includes(s) ||
        a.grant_programs?.name?.toLowerCase().includes(s)
      )
    }
    if (statusFilter !== 'all') result = result.filter(a => a.status === statusFilter)
    if (programFilter !== 'all') result = result.filter(a => a.program_id === programFilter)
    setFiltered(result)
  }, [applications, search, statusFilter, programFilter])

  async function loadApplications() {
    try {
      const { data } = await supabase.from('grant_applications').select(`
        *,
        entrepreneur_profiles!inner(
          user_id,
          users!inner(full_name, email)
        ),
        grant_programs(name, max_award_amount_cents, min_award_amount_cents),
        businesses(business_name)
      `).order('created_at', { ascending: false })
      setApplications((data ?? []) as GrantApplication[])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  async function bulkAction(action: 'approve' | 'deny', ids: string[]) {
    const updates = ids.map(id => supabase.from('grant_applications').update({
      status: action === 'approve' ? 'APPROVED' : 'DENIED',
      reviewed_at: new Date().toISOString()
    }).eq('id', id))
    await Promise.all(updates)
    loadApplications()
  }

  const statusCounts = applications.reduce((acc, a) => {
    acc[a.status] = (acc[a.status] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const programs = [...new Set(applications.map(a => a.grant_programs?.name).filter(Boolean))] as string[]

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow>Funding</Eyebrow>
          <H1 className="mt-2 chrome-text">Grant Applications</H1>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted size-4" />
            <input type="text" placeholder="Search applications..." className="input pl-10 pr-4 w-64" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="input text-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="INFO_REQUESTED">Info Requested</option>
            <option value="APPROVED">Approved</option>
            <option value="DENIED">Denied</option>
            <option value="AWARDED">Awarded</option>
            <option value="COMPLETED">Completed</option>
          </select>
          <select className="input text-sm" value={programFilter} onChange={(e) => setProgramFilter(e.target.value)}>
            <option value="all">All Programs</option>
            {programs.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <button className="btn-ghost text-xs flex items-center gap-1"><Download size={14} /> Export</button>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap text-xs text-muted">
        {Object.entries(statusCounts).map(([status, count]) => (
          <Chip key={status} tone={getStatusTone(status)}>
            {status} ({count})
          </Chip>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-7">
          <div className="flex items-center justify-between">
            <H3>Applications ({filtered.length})</H3>
          </div>
          <ApplicationsTable
            applications={filtered}
            loading={loading}
            onSelect={setSelectedApp}
            onBulkAction={bulkAction}
          />
        </Card>

        <Card className="lg:col-span-5">
          {selectedApp ? (
            <ApplicationDetail app={selectedApp} onClose={() => setSelectedApp(null)} onReview={(app, action) => setReviewModal({ app, action })} />
          ) : (
            <div className="h-96 flex items-center justify-center text-muted">Select an application to review</div>
          )}
        </Card>
      </div>

      {reviewModal && (
        <ReviewModal
          app={reviewModal.app}
          action={reviewModal.action}
          onClose={() => setReviewModal(null)}
          onSubmit={async (notes, score, awardAmount) => {
            await submitReview(reviewModal.app.id, reviewModal.action, notes, score, awardAmount)
            setReviewModal(null)
            loadApplications()
          }}
        />
      )}
    </div>
  )
}

function ApplicationsTable({
  applications,
  loading,
  onSelect,
  onBulkAction
}: {
  applications: GrantApplication[]
  loading: boolean
  onSelect: (a: GrantApplication) => void
  onBulkAction: (action: 'approve' | 'deny', ids: string[]) => Promise<void>
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  if (loading) return <Skeleton className="h-96 w-full" />
  if (!applications.length) return <p className="mt-8 text-center text-muted">No applications found.</p>

  const handleSelectAll = (checked: boolean) => {
    if (checked) setSelectedIds(applications.map(a => a.id))
    else setSelectedIds([])
  }

  const handleSelectOne = (id: string, checked: boolean) => {
    setSelectedIds(prev => checked ? [...prev, id] : prev.filter(i => i !== id))
  }

  return (
    <div className="mt-4">
      {selectedIds.length > 0 && (
        <div className="flex items-center gap-2 mb-3 p-3 bg-primary/10 rounded-lg border border-primary/20">
          <span className="text-sm">{selectedIds.length} selected</span>
          <button className="btn-ghost text-xs text-ok" onClick={() => onBulkAction('approve', selectedIds)}><Check size={14} /> Approve</button>
          <button className="btn-ghost text-xs text-crit" onClick={() => onBulkAction('deny', selectedIds)}><X size={14} /> Deny</button>
          <button className="btn-ghost text-xs ml-auto" onClick={() => setSelectedIds([])}>Clear</button>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-xs uppercase tracking-widest text-muted">
            <tr>
              <th className="text-left py-2 w-10"><input type="checkbox" onChange={(e) => handleSelectAll(e.target.checked)} /></th>
              <th>Applicant</th>
              <th>Program</th>
              <th className="text-right">Requested</th>
              <th className="text-right">Awarded</th>
              <th>Status</th>
              <th>Submitted</th>
              <th className="w-24">Actions</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((a) => (
              <tr key={a.id} className="table-row" onClick={() => onSelect(a)}>
                <td className="py-2">
                  <input type="checkbox" checked={selectedIds.includes(a.id)} onChange={(e) => handleSelectOne(a.id, e.target.checked)} onClick={(e) => e.stopPropagation()} />
                </td>
                <td className="font-medium">{a.entrepreneur_profiles?.users?.full_name || 'Unknown'}</td>
                <td className="text-xs text-muted max-w-[150px] truncate">{a.grant_programs?.name || '—'}</td>
                <td className="text-right font-mono">{a.funding_request_cents ? fmtCurrency(a.funding_request_cents) : '—'}</td>
                <td className="text-right font-mono text-ok">{a.award_amount_cents ? fmtCurrency(a.award_amount_cents) : '—'}</td>
                <td><Chip tone={getStatusTone(a.status)}>{a.status}</Chip></td>
                <td className="text-xs text-muted">{a.submitted_at ? new Date(a.submitted_at).toLocaleDateString() : 'Draft'}</td>
                <td>
                  <div className="flex items-center gap-1">
                    <button className="btn-ghost text-xs p-1.5" onClick={(e) => { e.stopPropagation(); onSelect(a) }} title="View"><Eye size={14} /></button>
                    <button className="btn-ghost text-xs p-1.5" onClick={(e) => { e.stopPropagation(); onSelect(a) }} title="Review"><Edit size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function ApplicationDetail({ app, onClose, onReview }: { app: GrantApplication; onClose: () => void; onReview: (app: GrantApplication, action: 'approve' | 'deny' | 'request_info') => void }) {
  return (
    <div className="space-y-4 h-96 overflow-y-auto">
      <div className="flex items-center justify-between">
        <h4 className="font-medium">{app.entrepreneur_profiles?.users?.full_name || 'Unknown'}</h4>
        <button className="btn-ghost text-xs" onClick={onClose}>Close</button>
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <div><span className="text-muted">Email:</span> <span className="ml-2">{app.entrepreneur_profiles?.users?.email}</span></div>
        <div><span className="text-muted">Program:</span> <span className="ml-2">{app.grant_programs?.name}</span></div>
        <div><span className="text-muted">Business:</span> <span className="ml-2">{app.businesses?.business_name || '—'}</span></div>
        <div><span className="text-muted">Requested:</span> <span className="ml-2 font-mono text-ok">{app.funding_request_cents ? fmtCurrency(app.funding_request_cents) : '—'}</span></div>
        <div><span className="text-muted">Awarded:</span> <span className="ml-2 font-mono text-ok">{app.award_amount_cents ? fmtCurrency(app.award_amount_cents) : '—'}</span></div>
        <div><span className="text-muted">Score:</span> <span className="ml-2 font-medium">{app.score !== null ? app.score : '—'}</span></div>
        <div className="col-span-2"><span className="text-muted">Use of Funds:</span> <p className="mt-1 text-sm">{app.use_of_funds || 'Not specified'}</p></div>
        <div className="col-span-2"><span className="text-muted">Reviewer Notes:</span> <p className="mt-1 text-sm">{app.reviewer_notes || 'None'}</p></div>
      </div>

      <div className="flex gap-2 pt-2 border-t border-line/30">
        <button className="btn-ghost text-xs flex-1" onClick={() => onReview(app, 'approve')}>
          <Check size={14} className="mr-1" /> Approve
        </button>
        <button className="btn-ghost text-xs flex-1" onClick={() => onReview(app, 'deny')}>
          <X size={14} className="mr-1" /> Deny
        </button>
        <button className="btn-ghost text-xs flex-1" onClick={() => onReview(app, 'request_info')}>
          Request Info
        </button>
      </div>
    </div>
  )
}

function ReviewModal({ app, action, onClose, onSubmit }: { app: GrantApplication; action: 'approve' | 'deny' | 'request_info'; onClose: () => void; onSubmit: (notes: string, score: number | null, awardAmount: number | null) => Promise<void> }) {
  const [notes, setNotes] = useState('')
  const [score, setScore] = useState<number | null>(null)
  const [awardAmount, setAwardAmount] = useState<number | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    setSubmitting(true)
    await onSubmit(notes, score, awardAmount)
    setSubmitting(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <Card className="w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <H3>Review Application</H3>
          <button className="btn-ghost text-xs" onClick={onClose}>✕</button>
        </div>
        <p className="text-sm text-muted mb-4">{app.entrepreneur_profiles?.users?.full_name} — {app.grant_programs?.name}</p>

        <div className="space-y-4">
          <div>
            <label className="text-sm text-muted">Score (0-100)</label>
            <input type="number" min={0} max={100} className="input mt-1" value={score ?? ''} onChange={(e) => setScore(e.target.value ? parseInt(e.target.value) : null)} />
          </div>
          {action === 'approve' && (
            <div>
              <label className="text-sm text-muted">Award Amount (cents)</label>
              <input type="number" className="input mt-1" value={awardAmount ?? ''} onChange={(e) => setAwardAmount(e.target.value ? parseInt(e.target.value) : null)} />
              <p className="text-xs text-muted mt-1">Min: {app.grant_programs?.min_award_amount_cents ? fmtCurrency(app.grant_programs.min_award_amount_cents) : '—'} | Max: {app.grant_programs?.max_award_amount_cents ? fmtCurrency(app.grant_programs.max_award_amount_cents) : '—'}</p>
            </div>
          )}
          <div>
            <label className="text-sm text-muted">Reviewer Notes</label>
            <textarea className="input mt-1 h-24" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Required for deny/info request" />
          </div>
        </div>

        <div className="flex gap-2 mt-6 justify-end">
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSubmit} disabled={submitting || (action !== 'approve' && !notes)}>
            {submitting ? 'Saving...' : action === 'approve' ? 'Approve & Award' : action === 'deny' ? 'Deny' : 'Request Info'}
          </button>
        </div>
      </Card>
    </div>
  )
}

async function submitReview(appId: string, action: 'approve' | 'deny' | 'request_info', notes: string, score: number | null, awardAmount: number | null) {
  const status = action === 'approve' ? 'APPROVED' : action === 'deny' ? 'DENIED' : 'INFO_REQUESTED'
  const updates: any = { status, reviewed_at: new Date().toISOString(), reviewer_notes: notes }
  if (score !== null) updates.score = score
  if (action === 'approve' && awardAmount !== null) {
    updates.award_amount_cents = awardAmount
    updates.status = 'AWARDED'
    updates.awarded_at = new Date().toISOString()
  }
  await supabase.from('grant_applications').update(updates).eq('id', appId)
}

function getStatusTone(status: string): 'ok' | 'warn' | 'err' | 'info' | 'default' {
  switch (status) {
    case 'APPROVED': case 'AWARDED': case 'COMPLETED': return 'ok'
    case 'DENIED': return 'err'
    case 'SUBMITTED': case 'UNDER_REVIEW': case 'INFO_REQUESTED': return 'warn'
    default: return 'default'
  }
}

function fmtCurrency(cents: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(cents / 100)
}