import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Container, Card, H1, Eyebrow, Chip } from '@/components/ui'
import clsx from 'clsx'
import {
  MapPin, Search, Filter, Phone, Mail, Globe, Navigation, RefreshCw,
  Building2, Briefcase, Scale, Calculator, Users, Landmark, GraduationCap, Handshake
} from 'lucide-react'

const CATEGORIES = [
  { name: 'Funding', icon: Briefcase },
  { name: 'Mentoring', icon: Users },
  { name: 'Training', icon: GraduationCap },
  { name: 'Workspace', icon: Building2 },
  { name: 'Legal', icon: Scale },
  { name: 'Accounting', icon: Calculator },
  { name: 'Networking', icon: Handshake },
  { name: 'Government', icon: Landmark },
  { name: 'Grants', icon: Briefcase },
]

export function LocalResourcesPage() {
  const [resources, setResources] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [location, setLocation] = useState({ country: '', state: '', city: '', zip: '' })
  const [detectedLocation, setDetectedLocation] = useState('')
  const [showLocationForm, setShowLocationForm] = useState(false)

  useEffect(() => {
    loadData()
    detectLocation()
  }, [])

  const loadData = async () => {
    setLoading(true)
    const { data: cats } = await supabase.from('resource_categories').select('*').order('sort_order')
    if (cats) setCategories(cats)

    let query = supabase.from('local_resources').select('*, resource_categories(name)').order('featured', { ascending: false }).order('name')
    if (location.country) query = query.eq('country', location.country)
    if (location.state) query = query.eq('state', location.state)
    if (location.city) query = query.eq('city', location.city)
    if (location.zip) query = query.eq('zip', location.zip)
    if (categoryFilter) {
      const cat = categories.find(c => c.name === categoryFilter)
      if (cat) query = query.eq('category_id', cat.id)
    }

    const { data } = await query
    if (data) {
      const filtered = search ? data.filter((r: any) => r.name.toLowerCase().includes(search.toLowerCase()) || r.description?.toLowerCase().includes(search.toLowerCase())) : data
      setResources(filtered)
    }
    setLoading(false)
  }

  const detectLocation = async () => {
    try {
      const res = await fetch('https://ipapi.co/json/')
      const data = await res.json()
      const loc = { country: data.country_name || '', state: data.region || '', city: data.city || '', zip: data.postal || '' }
      setLocation(loc)
      setDetectedLocation([data.city, data.region, data.country_name].filter(Boolean).join(', '))
    } catch {
      setDetectedLocation('Unknown location')
    }
  }

  const updateLocation = async () => {
    setShowLocationForm(false)
    loadData()
  }

  const getCategoryIcon = (catName: string) => {
    const cat = CATEGORIES.find(c => c.name === catName)
    return cat ? cat.icon : Building2
  }

  return (
    <Container className="py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <Eyebrow>Resources</Eyebrow>
          <H1 className="chrome-text">Local Resources</H1>
        </div>
        <button onClick={() => setShowLocationForm(!showLocationForm)} className="btn-ghost text-xs px-3 py-1.5 flex items-center gap-2">
          <Navigation size={14} /> Change Location
        </button>
      </div>

      {detectedLocation && (
        <Card className="mb-6">
          <div className="flex items-center gap-2 text-sm text-muted">
            <MapPin size={16} className="text-primary" />
            <span>Detected: {detectedLocation}</span>
            <span className="text-xs">({location.country}{location.state ? `, ${location.state}` : ''}{location.city ? `, ${location.city}` : ''})</span>
          </div>
        </Card>
      )}

      {showLocationForm && (
        <Card className="mb-6">
          <h3 className="text-sm font-semibold text-hi mb-3">Update Location</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
            <div>
              <label className="text-xs text-muted block mb-1">Country</label>
              <input value={location.country} onChange={e => setLocation({ ...location, country: e.target.value })} placeholder="Country" className="input text-sm" />
            </div>
            <div>
              <label className="text-xs text-muted block mb-1">State</label>
              <input value={location.state} onChange={e => setLocation({ ...location, state: e.target.value })} placeholder="State" className="input text-sm" />
            </div>
            <div>
              <label className="text-xs text-muted block mb-1">City</label>
              <input value={location.city} onChange={e => setLocation({ ...location, city: e.target.value })} placeholder="City" className="input text-sm" />
            </div>
            <div>
              <label className="text-xs text-muted block mb-1">Zip</label>
              <input value={location.zip} onChange={e => setLocation({ ...location, zip: e.target.value })} placeholder="Zip" className="input text-sm" />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={updateLocation} className="btn-primary text-xs px-3 py-1.5">Update</button>
            <button onClick={() => setShowLocationForm(false)} className="btn-ghost text-xs px-3 py-1.5">Cancel</button>
          </div>
        </Card>
      )}

      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search resources..." className="input pl-9 text-sm" />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-muted" />
          <select value={categoryFilter} onChange={e => { setCategoryFilter(e.target.value); loadData() }} className="input text-sm w-auto">
            <option value="">All Categories</option>
            {CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
          </select>
        </div>
        <button onClick={loadData} className="btn-ghost text-xs px-3 py-1.5"><RefreshCw size={14} /></button>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {CATEGORIES.map(cat => (
          <button
            key={cat.name}
            onClick={() => { setCategoryFilter(categoryFilter === cat.name ? '' : cat.name); loadData() }}
            className={clsx('flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors', categoryFilter === cat.name ? 'bg-primary/20 text-primary border border-primary/30' : 'bg-ink/40 text-muted border border-line/40 hover:text-hi')}
          >
            <cat.icon size={12} /> {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center text-muted py-12">Loading resources...</div>
      ) : resources.length === 0 ? (
        <Card className="text-center py-12">
          <Building2 size={48} className="mx-auto text-muted mb-3 opacity-50" />
          <p className="text-muted">No resources found in your area.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {resources.map(resource => {
            const Icon = getCategoryIcon(resource.resource_categories?.name || '')
            return (
              <Card key={resource.id} className="hover:border-primary/30 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-ink/40 border border-line/30 flex items-center justify-center">
                      <Icon size={16} className="text-primary" />
                    </div>
                    <h3 className="text-sm font-semibold text-hi">{resource.name}</h3>
                  </div>
                  <Chip tone={resource.status === 'VERIFIED' ? 'ok' : resource.status === 'PENDING' ? 'warn' : 'err'} className="text-[10px]">{resource.status}</Chip>
                </div>
                <p className="text-xs text-muted mb-3 line-clamp-2">{resource.description}</p>
                {resource.services && resource.services.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {resource.services.slice(0, 3).map((svc: string, i: number) => (
                      <span key={i} className="chip text-[10px] py-0.5 px-2">{svc}</span>
                    ))}
                  </div>
                )}
                <div className="space-y-1 text-xs text-muted">
                  {resource.address && <div className="flex items-center gap-1"><MapPin size={10} /> {resource.address}</div>}
                  {resource.phone && <div className="flex items-center gap-1"><Phone size={10} /> {resource.phone}</div>}
                  {resource.email && <div className="flex items-center gap-1"><Mail size={10} /> {resource.email}</div>}
                  {resource.website && <div className="flex items-center gap-1"><Globe size={10} /> {resource.website}</div>}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </Container>
  )
}
