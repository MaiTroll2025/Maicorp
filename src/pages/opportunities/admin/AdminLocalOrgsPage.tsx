import { useEffect, useState } from 'react'
import { H1, H3, Eyebrow, Card, Chip, Skeleton } from '@/components/ui'
import { supabase } from '@/lib/supabase'
import { Search, Building2, ShieldCheck, MapPin, Phone, Mail, Globe, Users } from 'lucide-react'

interface LocalOrg {
  id: string
  name: string
  description: string | null
  category_id: string | null
  website: string | null
  phone: string | null
  email: string | null
  address: string | null
  city: string | null
  state: string | null
  zip: string | null
  country: string | null
  services: any
  eligibility: string | null
  languages: string[]
  funding_programs: any
  events: any
  status: string
  featured: boolean
  created_at: string
  resource_categories: { name: string } | null
}

export function AdminLocalOrgsPage() {
  const [orgs, setOrgs] = useState<LocalOrg[]>([])
  const [filtered, setFiltered] = useState<LocalOrg[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  useEffect(() => { loadOrgs() }, [])
  useEffect(() => {
    let result = orgs
    if (search) {
      const s = search.toLowerCase()
      result = result.filter(o => o.name.toLowerCase().includes(s) || o.city?.toLowerCase().includes(s) || o.state?.toLowerCase().includes(s))
    }
    if (statusFilter !== 'all') result = result.filter(o => o.status === statusFilter)
    setFiltered(result)
  }, [orgs, search, statusFilter])

  async function loadOrgs() {
    try {
      const { data } = await supabase.from('local_resources').select('*, resource_categories(name)').order('created_at', { ascending: false })
      setOrgs((data ?? []) as LocalOrg[])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  async function updateStatus(org: LocalOrg, newStatus: string) {
    await supabase.from('local_resources').update({ status: newStatus }).eq('id', org.id)
    loadOrgs()
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><Eyebrow>Partners</Eyebrow><H1 className="mt-2 chrome-text">Local Organizations</H1></div>
        <div className="flex gap-2">
          <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted size-4" /><input type="text" placeholder="Search..." className="input pl-10 pr-4 w-64" value={search} onChange={e => setSearch(e.target.value)} /></div>
          <select className="input text-sm" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">All</option><option value="PENDING">Pending</option><option value="VERIFIED">Verified</option><option value="REJECTED">Rejected</option><option value="SUSPENDED">Suspended</option>
          </select>
        </div>
      </div>
      <div className="grid lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-6">
          <H3>Organizations ({filtered.length})</H3>
          <div className="mt-4 space-y-2 max-h-[70vh] overflow-y-auto">
            {loading ? <Skeleton className="h-96 w-full" /> : filtered.map(o => (
              <div key={o.id} className="p-3 rounded-lg hover:bg-white/5 cursor-pointer border border-line/30">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-medium">{o.name}</div>
                    <div className="text-xs text-muted">{o.resource_categories?.name || 'Uncategorized'} • {o.city}, {o.state}</div>
                  </div>
                  <Chip tone={o.status === 'VERIFIED' ? 'ok' : o.status === 'PENDING' ? 'warn' : o.status === 'REJECTED' ? 'err' : 'default'}>{o.status}</Chip>
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card className="lg:col-span-6">
          <H3>Details</H3>
          <p className="mt-4 text-muted">Select an organization</p>
        </Card>
      </div>
    </div>
  )
}