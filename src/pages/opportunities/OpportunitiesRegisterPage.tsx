import { useState } from 'react'
import { Container, Card, H1, Eyebrow, Chip } from '@/components/ui'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'

export function OpportunitiesRegisterPage() {
  const { user, refresh } = useAuth()
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    country: '',
    state: '',
    city: '',
    zip: '',
    business_idea: '',
    business_stage: 'IDEA',
  })
  const [err, setErr] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(null)
    setLoading(true)

    try {
      if (!user) {
        setErr('Please sign in to register for MAI Opportunities.')
        setLoading(false)
        return
      }

      const { data: profile, error: profileError } = await supabase
        .from('entrepreneur_profiles')
        .upsert({
          user_id: user.id,
          location_country: form.country,
          location_state: form.state,
          location_city: form.city,
          location_zip: form.zip,
          phone: form.phone,
          status: 'ACTIVE',
        })
        .select('id')
        .single()

      if (profileError) throw profileError

      const { data: track } = await supabase.from('program_tracks').select('id').eq('active', true).limit(1).single()
      if (!track) throw new Error('No active program track found')

      const { error: enrollError } = await supabase.from('program_enrollments').insert({
        entrepreneur_id: profile.id,
        track_id: track.id,
        status: 'ENROLLED',
        started_at: new Date().toISOString(),
      })
      if (enrollError) throw enrollError

      const { error: bizError } = await supabase.from('businesses').insert({
        entrepreneur_id: profile.id,
        user_id: user.id,
        business_idea: form.business_idea,
        business_stage: form.business_stage,
        status: 'DRAFT',
      })
      if (bizError) throw bizError

      await refresh()
      setSuccess(true)
    } catch (e: any) {
      setErr(e.message ?? 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen grid place-items-center px-5 py-16">
        <Container className="max-w-md w-full text-center">
          <div className="text-5xl mb-4">🎉</div>
          <H1 className="chrome-text">Welcome to MAI Opportunities</H1>
          <p className="mt-4 text-muted">Your entrepreneur profile has been created. Start your journey by exploring the program.</p>
          <a href="/opportunities/program" className="btn-primary mt-6">Start Your Journey</a>
        </Container>
      </div>
    )
  }

  return (
    <div className="min-h-screen grid place-items-center px-5 py-16">
      <Container className="max-w-xl w-full">
        <Eyebrow>Join MAI Opportunities</Eyebrow>
        <H1 className="mt-2 chrome-text">Create Your Entrepreneur Profile</H1>
        <Card className="mt-6">
          <form onSubmit={submit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Full Name</label>
                <input className="input" required value={form.full_name} onChange={(e) => update('full_name', e.target.value)} />
              </div>
              <div>
                <label className="label">Email</label>
                <input className="input" type="email" required value={form.email} onChange={(e) => update('email', e.target.value)} />
              </div>
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" type="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Country</label>
                <input className="input" value={form.country} onChange={(e) => update('country', e.target.value)} />
              </div>
              <div>
                <label className="label">State</label>
                <input className="input" value={form.state} onChange={(e) => update('state', e.target.value)} />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">City</label>
                <input className="input" value={form.city} onChange={(e) => update('city', e.target.value)} />
              </div>
              <div>
                <label className="label">ZIP Code</label>
                <input className="input" value={form.zip} onChange={(e) => update('zip', e.target.value)} />
              </div>
            </div>
            <div>
              <label className="label">Business Idea</label>
              <textarea className="input" rows={4} required value={form.business_idea} onChange={(e) => update('business_idea', e.target.value)} />
            </div>
            <div>
              <label className="label">Business Stage</label>
              <select className="input" value={form.business_stage} onChange={(e) => update('business_stage', e.target.value)}>
                <option value="IDEA">Idea Stage</option>
                <option value="PLANNING">Planning</option>
                <option value="FORMATION">Formation</option>
                <option value="OPERATING">Operating</option>
                <option value="SCALING">Scaling</option>
              </select>
            </div>
            {err && <Chip tone="err">{err}</Chip>}
            <button className="btn-primary w-full justify-center" disabled={loading || !user}>
              {loading ? 'Creating Profile…' : !user ? 'Sign In Required' : 'Create Profile & Start Program'}
            </button>
            {!user && <p className="text-xs text-muted text-center">You must be signed in to register.</p>}
          </form>
        </Card>
      </Container>
    </div>
  )
}
