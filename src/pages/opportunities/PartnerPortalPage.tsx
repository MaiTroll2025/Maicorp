import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Container, Card, H1, Eyebrow, Chip } from '@/components/ui'
import { useAuth } from '@/lib/auth'
import {
  Building2, Plus, Mail, Phone, Globe, MapPin, AlertTriangle, Send
} from 'lucide-react'

type PartnerStatus = 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED'

export function PartnerPortalPage() {
  const { user } = useAuth()
  const [partners, setPartners] = useState<any[]>([])
  const [myOrg, setMyOrg] = useState<any>(null)
  const [showApply, setShowApply] = useState(false)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({
    organization_name: '',
    description: '',
    website: '',
    contact_name: '',
    contact_email: '',
    contact_phone: '',
    address: '',
    service_area: '',
    services: '',
    eligibility_requirements: '',
  })

  useEffect(() => {
    loadPartners()
    loadMyOrg()
  }, [])

  const loadPartners = async () => {
    setLoading(true)
    const { data } = await supabase.from('partner_organizations').select('*').order('created_at', { ascending: false })
    if (data) setPartners(data)
    setLoading(false)
  }

  const loadMyOrg = async () => {
    const { data } = await supabase.from('partner_organizations').select('*').eq('user_id', user?.id).maybeSingle()
    if (data) setMyOrg(data)
  }

  const submitApplication = async () => {
    const servicesArr = form.services.split(',').map(s => s.trim()).filter(Boolean)
    const { error } = await supabase.from('partner_organizations').insert({
      ...form,
      services: servicesArr,
      user_id: user?.id,
    })
    if (!error) {
      setShowApply(false)
      setForm({
        organization_name: '', description: '', website: '', contact_name: '', contact_email: '',
        contact_phone: '', address: '', service_area: '', services: '', eligibility_requirements: ''
      })
      loadPartners()
      loadMyOrg()
    }
  }

  const getStatusColor = (status: PartnerStatus) => {
    switch (status) {
      case 'VERIFIED': return 'ok'
      case 'PENDING': return 'warn'
      case 'REJECTED': return 'err'
      case 'SUSPENDED': return 'crit'
    }
  }

  return (
    <Container className="py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <Eyebrow>Partners</Eyebrow>
          <H1 className="chrome-text">Partner Portal</H1>
        </div>
        {!myOrg && (
          <button onClick={() => setShowApply(true)} className="btn-primary text-xs px-3 py-1.5"><Plus size={14} className="mr-1" /> Apply to Become Partner</button>
        )}
      </div>

      {myOrg && (
        <Card className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-hi">My Organization</h2>
            <Chip tone={getStatusColor(myOrg.status as PartnerStatus)}>{myOrg.status}</Chip>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="text-sm text-hi font-medium mb-1">{myOrg.organization_name}</div>
              <p className="text-xs text-muted mb-3">{myOrg.description}</p>
              <div className="space-y-1 text-xs text-muted">
                {myOrg.website && <div className="flex items-center gap-1"><Globe size={10} /> {myOrg.website}</div>}
                {myOrg.contact_email && <div className="flex items-center gap-1"><Mail size={10} /> {myOrg.contact_email}</div>}
                {myOrg.contact_phone && <div className="flex items-center gap-1"><Phone size={10} /> {myOrg.contact_phone}</div>}
                {myOrg.address && <div className="flex items-center gap-1"><MapPin size={10} /> {myOrg.address}</div>}
              </div>
            </div>
            <div>
              <div className="text-xs text-muted mb-1">Services</div>
              <div className="flex flex-wrap gap-1">
                {myOrg.services?.map((svc: string, i: number) => <span key={i} className="chip text-[10px] py-0.5 px-2">{svc}</span>)}
              </div>
              {myOrg?.eligibility_requirements && (
                <div className="mt-3">
                  <div className="text-xs text-muted mb-1">Eligibility</div>
                  <p className="text-xs text-muted">{myOrg.eligibility_requirements}</p>
                </div>
              )}
            </div>
          </div>
          {myOrg.status === 'REJECTED' && myOrg.rejection_reason && (
            <div className="mt-4 p-3 rounded-lg bg-err/10 border border-err/30 text-xs text-err">
              <AlertTriangle size={14} className="inline mr-1" /> {myOrg.rejection_reason}
            </div>
          )}
        </Card>
      )}

      {showApply && (
        <Card className="mb-6">
          <h3 className="text-lg font-semibold text-hi mb-4">Apply to Become a Partner</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-muted block mb-1">Organization Name</label>
              <input value={form.organization_name} onChange={e => setForm({ ...form, organization_name: e.target.value })} className="input text-sm" />
            </div>
            <div>
              <label className="text-xs text-muted block mb-1">Website</label>
              <input value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} className="input text-sm" />
            </div>
            <div>
              <label className="text-xs text-muted block mb-1">Contact Name</label>
              <input value={form.contact_name} onChange={e => setForm({ ...form, contact_name: e.target.value })} className="input text-sm" />
            </div>
            <div>
              <label className="text-xs text-muted block mb-1">Contact Email</label>
              <input value={form.contact_email} onChange={e => setForm({ ...form, contact_email: e.target.value })} type="email" className="input text-sm" />
            </div>
            <div>
              <label className="text-xs text-muted block mb-1">Contact Phone</label>
              <input value={form.contact_phone} onChange={e => setForm({ ...form, contact_phone: e.target.value })} className="input text-sm" />
            </div>
            <div>
              <label className="text-xs text-muted block mb-1">Service Area</label>
              <input value={form.service_area} onChange={e => setForm({ ...form, service_area: e.target.value })} className="input text-sm" />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs text-muted block mb-1">Description</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="input h-24 resize-none text-sm" />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs text-muted block mb-1">Services (comma-separated)</label>
              <input value={form.services} onChange={e => setForm({ ...form, services: e.target.value })} className="input text-sm" placeholder="e.g. Mentoring, Training, Funding" />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs text-muted block mb-1">Eligibility Requirements</label>
              <textarea value={form.eligibility_requirements} onChange={e => setForm({ ...form, eligibility_requirements: e.target.value })} className="input h-20 resize-none text-sm" />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={submitApplication} className="btn-primary text-xs px-3 py-1.5"><Send size={14} className="mr-1" /> Submit Application</button>
            <button onClick={() => setShowApply(false)} className="btn-ghost text-xs px-3 py-1.5">Cancel</button>
          </div>
        </Card>
      )}

      <h2 className="text-xl font-semibold text-hi mb-4">Verified Partners</h2>
      {loading ? (
        <div className="text-center text-muted py-12">Loading partners...</div>
      ) : partners.filter(p => p.status === 'VERIFIED').length === 0 ? (
        <Card className="text-center py-12">
          <Building2 size={48} className="mx-auto text-muted mb-3 opacity-50" />
          <p className="text-muted">No verified partners yet.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {partners.filter(p => p.status === 'VERIFIED').map(partner => (
            <Card key={partner.id} className="hover:border-primary/30 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-xl bg-ink/40 border border-line/30 flex items-center justify-center">
                    <Building2 size={20} className="text-primary" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-hi">{partner.organization_name}</h3>
                    <Chip tone="ok" className="text-[10px] mt-1">Verified Partner</Chip>
                  </div>
                </div>
              </div>
              <p className="text-xs text-muted mb-3 line-clamp-2">{partner.description}</p>
              {partner.services && partner.services.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {partner.services.slice(0, 3).map((svc: string, i: number) => (
                    <span key={i} className="chip text-[10px] py-0.5 px-2">{svc}</span>
                  ))}
                </div>
              )}
              <div className="space-y-1 text-xs text-muted">
                {partner.website && <div className="flex items-center gap-1"><Globe size={10} /> {partner.website}</div>}
                {partner.contact_email && <div className="flex items-center gap-1"><Mail size={10} /> {partner.contact_email}</div>}
                {partner.contact_phone && <div className="flex items-center gap-1"><Phone size={10} /> {partner.contact_phone}</div>}
                {partner.address && <div className="flex items-center gap-1"><MapPin size={10} /> {partner.address}</div>}
              </div>
            </Card>
          ))}
        </div>
      )}
    </Container>
  )
}
