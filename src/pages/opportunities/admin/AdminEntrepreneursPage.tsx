import { useEffect, useState } from 'react'
import { H1, H3, Eyebrow, Card, Chip, Skeleton, StatusDot } from '@/components/ui'
import { supabase } from '@/lib/supabase'
import { Search, Filter, UserPlus, Eye, MoreVertical, Mail, Phone, MapPin, BriefcaseBusiness, GraduationCap, Gift, FileText, DollarSign } from 'lucide-react'

interface Entrepreneur {
  id: string
  user_id: string
  status: string
  location_city: string | null
  location_state: string | null
  location_country: string | null
  bio: string | null
  phone: string | null
  preferred_contact: string | null
  created_at: string
  users: {
    id: string
    email: string
    full_name: string | null
    role: string
    account_status: string
  } | null
  businesses: Array<{
    id: string
    business_name: string | null
    business_stage: string | null
    status: string
  }> | null
  program_enrollments: Array<{
    id: string
    status: string
    track_id: string
    program_tracks: { name: string } | null
  }> | null
  grant_applications: Array<{
    id: string
    status: string
    award_amount_cents: number | null
  }> | null
}

export function AdminEntrepreneursPage() {
  const [entrepreneurs, setEntrepreneurs] = useState<Entrepreneur[]>([])
  const [filtered, setFiltered] = useState<Entrepreneur[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [selectedEntrepreneur, setSelectedEntrepreneur] = useState<Entrepreneur | null>(null)
  const [detailView, setDetailView] = useState<'profile' | 'business' | 'progress' | 'grants'>('profile')

  useEffect(() => {
    loadEntrepreneurs()
  }, [])

  useEffect(() => {
    let result = entrepreneurs
    if (search) {
      const s = search.toLowerCase()
      result = result.filter(e =>
        e.users?.full_name?.toLowerCase().includes(s) ||
        e.users?.email?.toLowerCase().includes(s) ||
        e.location_city?.toLowerCase().includes(s) ||
        e.location_state?.toLowerCase().includes(s)
      )
    }
    if (statusFilter !== 'all') {
      result = result.filter(e => e.status === statusFilter)
    }
    setFiltered(result)
  }, [entrepreneurs, search, statusFilter])

  async function loadEntrepreneurs() {
    try {
      const { data } = await supabase.from('entrepreneur_profiles').select(`
        *,
        users!inner(id, email, full_name, role, account_status),
        businesses(id, business_name, business_stage, status),
        program_enrollments(id, status, track_id, program_tracks(name)),
        grant_applications(id, status, award_amount_cents)
      `).order('created_at', { ascending: false })
      setEntrepreneurs((data ?? []) as Entrepreneur[])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  function handleStatusChange(entrepreneur: Entrepreneur, newStatus: string) {
    supabase.from('entrepreneur_profiles').update({ status: newStatus }).eq('id', entrepreneur.id)
      .then(() => {
        setEntrepreneurs(prev => prev.map(e => e.id === entrepreneur.id ? { ...e, status: newStatus } : e))
        loadEntrepreneurs()
      })
  }

  const statusCounts = entrepreneurs.reduce((acc, e) => {
    acc[e.status] = (acc[e.status] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow>People Management</Eyebrow>
          <H1 className="mt-2 chrome-text">Entrepreneurs</H1>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted size-4" />
            <input
              type="text"
              placeholder="Search entrepreneurs..."
              className="input pl-10 pr-4 w-64"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="input text-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="GRADUATED">Graduated</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap text-xs text-muted">
        {Object.entries(statusCounts).map(([status, count]) => (
          <Chip key={status} tone={status === 'ACTIVE' ? 'ok' : status === 'SUSPENDED' ? 'warn' : status === 'GRADUATED' ? 'info' : 'default'}>
            {status} ({count})
          </Chip>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-5">
          <div className="flex items-center justify-between">
            <H3>Entrepreneurs ({filtered.length})</H3>
          </div>
          <EntrepreneurList
            entrepreneurs={filtered}
            loading={loading}
            selected={selectedEntrepreneur}
            onSelect={setSelectedEntrepreneur}
            onStatusChange={handleStatusChange}
          />
        </Card>

        <Card className="lg:col-span-7">
          {selectedEntrepreneur ? (
            <EntrepreneurDetail
              entrepreneur={selectedEntrepreneur}
              activeView={detailView}
              setActiveView={setDetailView}
            />
          ) : (
            <div className="h-96 flex items-center justify-center text-muted">
              Select an entrepreneur to view details
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

function EntrepreneurList({
  entrepreneurs,
  loading,
  selected,
  onSelect,
  onStatusChange
}: {
  entrepreneurs: Entrepreneur[]
  loading: boolean
  selected: Entrepreneur | null
  onSelect: (e: Entrepreneur) => void
  onStatusChange: (e: Entrepreneur, status: string) => void
}) {
  if (loading) return <Skeleton className="h-96 w-full" />
  if (!entrepreneurs.length) return <p className="mt-8 text-center text-muted">No entrepreneurs found.</p>

  return (
    <div className="mt-4 space-y-2 max-h-[70vh] overflow-y-auto">
      {entrepreneurs.map((e) => (
        <div
          key={e.id}
          className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
            selected?.id === e.id ? 'bg-white/5 border border-line/60' : 'hover:bg-white/5'
          }`}
          onClick={() => onSelect(e)}
        >
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-medium">
            {e.users?.full_name?.[0] || 'E'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 truncate">
              <span className="font-medium truncate">{e.users?.full_name || 'Unknown'}</span>
              <StatusDot tone={e.status === 'ACTIVE' ? 'ok' : e.status === 'SUSPENDED' ? 'warn' : e.status === 'GRADUATED' ? 'info' : 'unknown'} />
            </div>
            <div className="text-xs text-muted truncate">{e.users?.email}</div>
            <div className="text-xs text-muted">{e.location_city}, {e.location_state}</div>
          </div>
          <Chip tone={e.status === 'ACTIVE' ? 'ok' : e.status === 'SUSPENDED' ? 'warn' : 'info'} className="text-xs">
            {e.status}
          </Chip>
        </div>
      ))}
    </div>
  )
}

function EntrepreneurDetail({
  entrepreneur,
  activeView,
  setActiveView
}: {
  entrepreneur: Entrepreneur
  activeView: 'profile' | 'business' | 'progress' | 'grants'
  setActiveView: (v: 'profile' | 'business' | 'progress' | 'grants') => void
}) {
  const tabs = [
    { id: 'profile', label: 'Profile', icon: UserPlus },
    { id: 'business', label: 'Business', icon: BriefcaseBusiness },
    { id: 'progress', label: 'Program Progress', icon: GraduationCap },
    { id: 'grants', label: 'Grants', icon: Gift },
  ] as const

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-line/30 pb-2">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold">
            {entrepreneur.users?.full_name?.[0] || 'E'}
          </div>
          <div>
            <div className="font-semibold">{entrepreneur.users?.full_name || 'Unknown'}</div>
            <div className="text-sm text-muted">{entrepreneur.users?.email}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Chip tone={entrepreneur.status === 'ACTIVE' ? 'ok' : entrepreneur.status === 'SUSPENDED' ? 'warn' : entrepreneur.status === 'GRADUATED' ? 'info' : 'default'}>
            {entrepreneur.status}
          </Chip>
          <select
            className="input text-sm w-36"
            value={entrepreneur.status}
            onChange={(e) => {
              const newStatus = e.target.value as 'ACTIVE' | 'SUSPENDED' | 'GRADUATED' | 'INACTIVE'
              if (newStatus !== entrepreneur.status) {
                supabase.from('entrepreneur_profiles').update({ status: newStatus }).eq('id', entrepreneur.id)
                  .then(() => {
                    entrepreneur.status = newStatus
                  })
              }
            }}
          >
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspend</option>
            <option value="GRADUATED">Graduate</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </div>

      <nav className="flex gap-1 border-b border-line/30">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveView(tab.id)}
            className={`flex items-center gap-1.5 px-3 py-2 text-sm border-b-2 transition-colors ${
              activeView === tab.id ? 'border-primary text-hi' : 'border-transparent text-muted hover:text-hi'
            }`}
          >
            <tab.icon size={14} />
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-4 space-y-4">
        {activeView === 'profile' && <ProfileTab entrepreneur={entrepreneur} />}
        {activeView === 'business' && <BusinessTab entrepreneur={entrepreneur} />}
        {activeView === 'progress' && <ProgressTab entrepreneur={entrepreneur} />}
        {activeView === 'grants' && <GrantsTab entrepreneur={entrepreneur} />}
      </div>
    </div>
  )
}

function ProfileTab({ entrepreneur }: { entrepreneur: Entrepreneur }) {
  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-muted uppercase tracking-wider">Contact</h4>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted"><Mail size={14} /> {entrepreneur.users?.email}</div>
          <div className="flex items-center gap-2 text-muted"><Phone size={14} /> {entrepreneur.phone || '—'}</div>
          <div className="flex items-center gap-2 text-muted"><MapPin size={14} /> {entrepreneur.location_city}, {entrepreneur.location_state} {entrepreneur.location_country}</div>
          <div className="flex items-center gap-2 text-muted">Preferred: {entrepreneur.preferred_contact || 'Email'}</div>
        </div>
      </div>
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-muted uppercase tracking-wider">Bio</h4>
        <p className="text-sm text-muted">{entrepreneur.bio || 'No bio provided'}</p>
      </div>
      <div className="space-y-3 md:col-span-2">
        <h4 className="text-sm font-medium text-muted uppercase tracking-wider">Account</h4>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div><span className="text-muted">Role:</span> <span className="ml-2 font-medium">{entrepreneur.users?.role}</span></div>
          <div><span className="text-muted">Account Status:</span> <span className="ml-2 font-medium">{entrepreneur.users?.account_status}</span></div>
          <div><span className="text-muted">Joined:</span> <span className="ml-2 font-medium">{new Date(entrepreneur.created_at).toLocaleDateString()}</span></div>
        </div>
      </div>
    </div>
  )
}

function BusinessTab({ entrepreneur }: { entrepreneur: Entrepreneur }) {
  const businesses = entrepreneur.businesses || []
  if (!businesses.length) return <p className="text-sm text-muted">No business registered yet.</p>

  return (
    <div className="space-y-3">
      {businesses.map((b) => (
        <Card key={b.id} className="p-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="font-medium">{b.business_name || 'Unnamed Business'}</div>
              <div className="text-sm text-muted">{b.business_stage}</div>
            </div>
            <Chip tone={b.status === 'LAUNCHED' ? 'ok' : b.status === 'ACTIVE' ? 'info' : b.status === 'DRAFT' ? 'warn' : 'default'}>
              {b.status}
            </Chip>
          </div>
        </Card>
      ))}
    </div>
  )
}

function ProgressTab({ entrepreneur }: { entrepreneur: Entrepreneur }) {
  const enrollments = entrepreneur.program_enrollments || []
  if (!enrollments.length) return <p className="text-sm text-muted">No program enrollments.</p>

  return (
    <div className="space-y-3">
      {enrollments.map((e) => (
        <Card key={e.id} className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium">{e.program_tracks?.name || 'Unknown Program'}</div>
              <div className="text-sm text-muted">Track ID: {e.track_id.slice(0, 8)}</div>
            </div>
            <Chip tone={e.status === 'COMPLETED' ? 'ok' : e.status === 'IN_PROGRESS' ? 'info' : e.status === 'DROPPED' ? 'err' : 'warn'}>
              {e.status}
            </Chip>
          </div>
        </Card>
      ))}
    </div>
  )
}

function GrantsTab({ entrepreneur }: { entrepreneur: Entrepreneur }) {
  const grants = entrepreneur.grant_applications || []
  if (!grants.length) return <p className="text-sm text-muted">No grant applications.</p>

  return (
    <div className="space-y-3">
      {grants.map((g) => (
        <Card key={g.id} className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium">Grant Application</div>
              <div className="text-sm text-muted">Award: {g.award_amount_cents ? fmtCurrency(g.award_amount_cents) : 'Not awarded'}</div>
            </div>
            <Chip tone={g.status === 'AWARDED' ? 'ok' : g.status === 'APPROVED' ? 'info' : g.status === 'DENIED' ? 'err' : 'warn'}>
              {g.status}
            </Chip>
          </div>
        </Card>
      ))}
    </div>
  )
}

function fmtCurrency(cents: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(cents / 100)
}