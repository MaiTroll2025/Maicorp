import { useState } from 'react'
import { Container, Card, H1, H2, H3, Eyebrow, Chip } from '@/components/ui'
import { supabase } from '@/lib/supabase'
import clsx from 'clsx'
import { Heart, Handshake, DollarSign, Users, Building2 } from 'lucide-react'

const DONATION_AMOUNTS = [25, 50, 100, 250, 500, 1000]

export function OpportunitiesDonatePage() {
  const [amount, setAmount] = useState<number | null>(100)
  const [customAmount, setCustomAmount] = useState('')
  const [frequency, setFrequency] = useState<'ONE_TIME' | 'MONTHLY'>('ONE_TIME')
  const [donorType, setDonorType] = useState<'INDIVIDUAL' | 'ORGANIZATION' | 'CORPORATE'>('INDIVIDUAL')
  const [sponsorAnEntrepreneur, setSponsorAnEntrepreneur] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const displayAmount = amount ?? (customAmount ? parseInt(customAmount) : 0)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (displayAmount <= 0) return
    setLoading(true)
    try {
      const { error } = await supabase.from('donations').insert({
        donor_type: donorType,
        amount_cents: displayAmount * 100,
        currency: 'USD',
        frequency,
        campaign: sponsorAnEntrepreneur ? 'SPONSOR_AN_ENTREPRENEUR' : 'GENERAL',
        sponsor_an_entrepreneur: sponsorAnEntrepreneur,
        message,
        status: 'PENDING',
      })
      if (error) throw error
      setSuccess(true)
    } catch (e: any) {
      console.error('Donation error', e)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen grid place-items-center px-5 py-16">
        <Container className="max-w-md w-full text-center">
          <div className="text-5xl mb-4">❤️</div>
          <H1 className="chrome-text">Thank You</H1>
          <p className="mt-4 text-muted">Your support helps entrepreneurs succeed. We'll be in touch soon.</p>
        </Container>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <Container className="py-16 max-w-4xl">
        <div className="text-center mb-12">
          <Eyebrow>Support MAI Opportunities</Eyebrow>
          <H1 className="mt-3">Make a Difference</H1>
          <p className="mt-4 text-muted max-w-2xl mx-auto">
            Your support helps aspiring entrepreneurs receive education, business planning assistance, local resources, and startup support.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <Card>
            <H3 className="mb-4">Make a Donation</H3>
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="label">Donor Type</label>
                <div className="flex gap-2">
                  {(['INDIVIDUAL', 'ORGANIZATION', 'CORPORATE'] as const).map((type) => (
                    <button key={type} type="button" onClick={() => setDonorType(type)} className={clsx('btn-ghost text-xs flex-1', donorType === type ? 'border-primary/50 bg-primary/10' : '')}>
                      {type === 'INDIVIDUAL' ? 'Individual' : type === 'ORGANIZATION' ? 'Organization' : 'Corporate'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">Amount (USD)</label>
                <div className="grid grid-cols-3 gap-2 mb-2">
                  {DONATION_AMOUNTS.map((amt) => (
                    <button key={amt} type="button" onClick={() => { setAmount(amt); setCustomAmount('') }} className={clsx('btn-ghost text-sm', amount === amt ? 'border-primary/50 bg-primary/10' : '')}>
                      ${amt}
                    </button>
                  ))}
                </div>
                <input className="input" placeholder="Custom amount" value={customAmount} onChange={(e) => { setCustomAmount(e.target.value); setAmount(null) }} />
              </div>

              <div>
                <label className="label">Frequency</label>
                <div className="flex gap-2">
                  {([['ONE_TIME', 'One-Time'], ['MONTHLY', 'Monthly']] as const).map(([val, label]) => (
                    <button key={val} type="button" onClick={() => setFrequency(val)} className={clsx('btn-ghost text-xs flex-1', frequency === val ? 'border-primary/50 bg-primary/10' : '')}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={sponsorAnEntrepreneur} onChange={(e) => setSponsorAnEntrepreneur(e.target.checked)} className="rounded" />
                  <span className="text-sm">Sponsor an Entrepreneur</span>
                </label>
              </div>

              <div>
                <label className="label">Message (optional)</label>
                <textarea className="input" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} />
              </div>

              <button className="btn-primary w-full justify-center" disabled={loading || displayAmount <= 0}>
                {loading ? 'Processing…' : `Donate $${displayAmount}`}
              </button>
            </form>
          </Card>

          <div className="space-y-6">
            <Card>
              <div className="flex items-start gap-3">
                <Heart className="text-accent mt-1" size={20} />
                <div>
                  <H3 className="text-lg">Sponsor an Entrepreneur</H3>
                  <p className="text-sm text-muted mt-1">Your support can help an aspiring entrepreneur receive education, business planning assistance, local resources, and startup support.</p>
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex items-start gap-3">
                <Handshake className="text-primary mt-1" size={20} />
                <div>
                  <H3 className="text-lg">Corporate Sponsorship</H3>
                  <p className="text-sm text-muted mt-1">Organizations can sponsor programs, entrepreneurs, or provide grant funding. Contact us to discuss partnership opportunities.</p>
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex items-start gap-3">
                <DollarSign className="text-secondary mt-1" size={20} />
                <div>
                  <H3 className="text-lg">Program Sponsorship</H3>
                  <p className="text-sm text-muted mt-1">Fund specific programs or cohorts. Help us reach more entrepreneurs in your community.</p>
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex items-start gap-3">
                <Building2 className="text-ok mt-1" size={20} />
                <div>
                  <H3 className="text-lg">Community Partnership</H3>
                  <p className="text-sm text-muted mt-1">Partner with us to provide resources, mentorship, and support to entrepreneurs in your area.</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </Container>
    </div>
  )
}
