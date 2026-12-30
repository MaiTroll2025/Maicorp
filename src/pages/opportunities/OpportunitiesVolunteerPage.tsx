import { useState } from 'react'
import { Container, Card, H1, H2, H3, Eyebrow, Chip } from '@/components/ui'
import { supabase } from '@/lib/supabase'
import clsx from 'clsx'
import { Heart, Users, Briefcase, Megaphone, Calculator, Scale, Cpu, HandMetal } from 'lucide-react'

const INTERESTS = [
  { label: 'Mentoring', icon: Users },
  { label: 'Business Coaching', icon: Briefcase },
  { label: 'Workshops', icon: Megaphone },
  { label: 'Marketing', icon: Megaphone },
  { label: 'Accounting', icon: Calculator },
  { label: 'Legal Education', icon: Scale },
  { label: 'Technology', icon: Cpu },
  { label: 'Entrepreneurship', icon: HandMetal },
  { label: 'Community Outreach', icon: Heart },
]

export function OpportunitiesVolunteerPage() {
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    interests: [] as string[],
    availability: '',
    experience: '',
    motivation: '',
  })
  const [err, setErr] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const toggleInterest = (label: string) => {
    setForm((f) => ({
      ...f,
      interests: f.interests.includes(label) ? f.interests.filter((i) => i !== label) : [...f.interests, label],
    }))
  }

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(null)
    setLoading(true)
    try {
      const { error } = await supabase.from('volunteer_applications').insert({
        full_name: form.full_name,
        email: form.email,
        phone: form.phone,
        interests: form.interests,
        availability: form.availability,
        experience: form.experience,
        motivation: form.motivation,
        status: 'PENDING',
      })
      if (error) throw error
      setSuccess(true)
    } catch (e: any) {
      setErr(e.message ?? 'Submission failed')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen grid place-items-center px-5 py-16">
        <Container className="max-w-md w-full text-center">
          <div className="text-5xl mb-4">🙏</div>
          <H1 className="chrome-text">Thank You</H1>
          <p className="mt-4 text-muted">Your volunteer application has been submitted. We'll review it and get back to you soon.</p>
        </Container>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <Container className="py-16 max-w-3xl">
        <div className="text-center mb-12">
          <Eyebrow>Volunteer With MAI Opportunities</Eyebrow>
          <H1 className="mt-3">Make an Impact</H1>
          <p className="mt-4 text-muted max-w-2xl mx-auto">
            Join our community of mentors, coaches, and volunteers helping entrepreneurs succeed.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-3 mb-10">
          {INTERESTS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => toggleInterest(item.label)}
              className={clsx(
                'metal-card rounded-xl p-4 text-left transition-colors',
                form.interests.includes(item.label) ? 'border-primary/50 bg-primary/10' : ''
              )}
            >
              <item.icon size={18} className="mb-2 text-primary" />
              <div className="text-sm font-medium">{item.label}</div>
            </button>
          ))}
        </div>

        <Card>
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
            <div>
              <label className="label">Availability</label>
              <input className="input" placeholder="e.g., Evenings, Weekends" value={form.availability} onChange={(e) => update('availability', e.target.value)} />
            </div>
            <div>
              <label className="label">Relevant Experience</label>
              <textarea className="input" rows={3} value={form.experience} onChange={(e) => update('experience', e.target.value)} />
            </div>
            <div>
              <label className="label">Why do you want to volunteer?</label>
              <textarea className="input" rows={3} value={form.motivation} onChange={(e) => update('motivation', e.target.value)} />
            </div>
            {err && <Chip tone="err">{err}</Chip>}
            <button className="btn-primary w-full justify-center" disabled={loading || form.interests.length === 0}>
              {loading ? 'Submitting…' : 'Submit Application'}
            </button>
            {form.interests.length === 0 && <p className="text-xs text-muted text-center">Please select at least one area of interest.</p>}
          </form>
        </Card>
      </Container>
    </div>
  )
}
