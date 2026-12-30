import { useEffect, useState } from 'react'
import { Container, Card, Chip, Divider, H1, H2, H3, Eyebrow, GlassCard } from '@/components/ui'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'
import { CheckCircle2, ExternalLink, Info, MapPin } from 'lucide-react'

const STRUCTURES = [
  {
    type: 'Sole Proprietorship',
    description: 'A business owned and operated by one individual with no legal distinction between the owner and the business.',
    advantages: ['Simplest to establish', 'Complete control', 'All profits to owner', 'Minimal regulation', 'Easy to dissolve'],
    disadvantages: ['Unlimited personal liability', 'Hard to raise capital', 'Business income taxed on personal return', 'No continuity if owner leaves'],
  },
  {
    type: 'Limited Liability Company (LLC)',
    description: 'A hybrid structure that provides limited liability protection while allowing pass-through taxation.',
    advantages: ['Limited personal liability', 'Pass-through taxation', 'Flexible management', 'Less record-keeping than corporation', 'Credibility'],
    disadvantages: ['Self-employment taxes on all profits', 'Membership changes can dissolve LLC in some states', 'Not ideal for seeking venture capital', 'Formation costs vary by state'],
  },
  {
    type: 'Partnership',
    description: 'A business owned by two or more people who share profits, losses, and management responsibilities.',
    advantages: ['Easy to form', 'Shared financial commitment', 'Complementary skills', 'Pass-through taxation', 'Divided workload'],
    disadvantages: ['Joint and several liability', 'Disagreements can harm business', 'Profits shared', 'Partnership dissolves if partner leaves', 'Limited life'],
  },
  {
    type: 'Corporation',
    description: 'A separate legal entity owned by shareholders, offering the strongest protection from personal liability.',
    advantages: ['Limited liability', 'Ability to raise capital through stock', 'Perpetual existence', 'Tax advantages (S-Corp)', 'Professional image'],
    disadvantages: ['Expensive to form', 'Double taxation (C-Corp)', 'Extensive record-keeping', 'Subject to more regulations', 'Less flexibility'],
  },
]

const CHECKLIST = [
  { step: 1, title: 'Choose business structure', desc: 'Decide between Sole Proprietorship, LLC, Partnership, or Corporation based on your needs.' },
  { step: 2, title: 'Choose business name', desc: 'Select a unique name and check availability with your state secretary of state.' },
  { step: 3, title: 'State registration', desc: 'File formation documents with your state (Articles of Organization for LLC, Articles of Incorporation for Corporation).' },
  { step: 4, title: 'Articles of Organization / Incorporation', desc: 'Prepare and submit the formal documents that create your business entity.' },
  { step: 5, title: 'EIN', desc: 'Obtain an Employer Identification Number from the IRS for tax purposes.' },
  { step: 6, title: 'Registered agent', desc: 'Designate a registered agent with a physical address in your state to receive legal documents.' },
  { step: 7, title: 'Business licenses', desc: 'Apply for federal, state, and local business licenses required for your industry.' },
  { step: 8, title: 'Local permits', desc: 'Obtain zoning permits, health permits, or other local requirements based on your location and business type.' },
  { step: 9, title: 'Sales tax registration', desc: 'Register with your state to collect and remit sales tax if you sell taxable goods or services.' },
  { step: 10, title: 'Employer requirements', desc: 'If hiring employees, register for state unemployment insurance and workers compensation.' },
  { step: 11, title: 'Business bank account', desc: 'Open a dedicated business bank account to separate personal and business finances.' },
  { step: 12, title: 'Bookkeeping', desc: 'Set up accounting software or hire a bookkeeper to track income, expenses, and taxes.' },
  { step: 13, title: 'Insurance', desc: 'Purchase business insurance including general liability, professional liability, and property insurance.' },
  { step: 14, title: 'Basic compliance', desc: 'Review ongoing compliance requirements: annual reports, tax filings, and state renewals.' },
]

const RESOURCES = [
  { name: 'IRS Business Tax Center', url: 'https://www.irs.gov/businesses' },
  { name: 'SBA: Choose a Business Structure', url: 'https://www.sba.gov/business-guide/launch-your-business/choose-business-structure' },
  { name: 'SBA: Register Your Business', url: 'https://www.sba.gov/business-guide/launch-your-business/register-your-business' },
  { name: 'SBA: Licenses and Permits', url: 'https://www.sba.gov/business-guide/launch-your-business/get-federal-state-local-business-licenses-permits' },
]

export function BusinessFormationCenter() {
  const { user } = useAuth()
  const [location, setLocation] = useState<{ state?: string; city?: string }>({})

  useEffect(() => {
    if (!user) return
    supabase.from('entrepreneur_profiles').select('location_state, location_city').eq('user_id', user.id).maybeSingle().then(({ data }) => {
      if (data) setLocation({ state: data.location_state, city: data.location_city })
    })
  }, [user])

  return (
    <Container className="py-8">
      <Eyebrow>Business Formation Center</Eyebrow>
      <H1 className="chrome-text">Start Your Business</H1>
      <p className="text-muted mt-2 max-w-3xl">Learn about business structures, registration steps, and compliance requirements. This guide provides educational information only and is not legal advice. Consult a qualified attorney for your specific situation.</p>

      <Card className="mt-6 border border-line/40 bg-surface">
        <div className="flex items-start gap-3">
          <Info size={20} className="text-primary mt-0.5" />
          <div>
            <H3 className="text-base">Educational Disclaimer</H3>
            <p className="text-sm text-muted mt-1">The information provided here is for educational purposes only and does not constitute legal, tax, or financial advice. Business formation requirements vary significantly by state and industry. Always consult with a licensed attorney, accountant, or business advisor before making decisions.</p>
          </div>
        </div>
      </Card>

      {location.state && (
        <GlassCard className="mt-4 border border-line/40">
          <div className="flex items-center gap-2 text-sm">
            <MapPin size={16} className="text-primary" />
            <span className="text-muted">Showing guidance for:</span>
            <Chip tone="info">{location.city ? `${location.city}, ` : ''}{location.state}</Chip>
          </div>
        </GlassCard>
      )}

      <Divider />

      <H2 className="chrome-text mt-8">Business Structures</H2>
      <p className="text-muted text-sm mt-2 max-w-3xl">Choosing the right business structure is one of the most important decisions you will make. Each structure has different legal, tax, and operational implications.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        {STRUCTURES.map(s => (
          <Card key={s.type} className="border border-line/40">
            <H3 className="text-base">{s.type}</H3>
            <p className="text-sm text-muted mt-2">{s.description}</p>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div>
                <div className="text-xs font-medium text-ok mb-2">Advantages</div>
                <ul className="space-y-1">
                  {s.advantages.map(a => (
                    <li key={a} className="text-xs text-hi/80 flex items-start gap-2"><CheckCircle2 size={12} className="text-ok mt-0.5 shrink-0" />{a}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="text-xs font-medium text-err mb-2">Disadvantages</div>
                <ul className="space-y-1">
                  {s.disadvantages.map(d => (
                    <li key={d} className="text-xs text-hi/80 flex items-start gap-2"><span className="text-err mt-0.5 text-xs">-</span>{d}</li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Divider />

      <H2 className="chrome-text mt-8">Business Formation Checklist</H2>
      <p className="text-muted text-sm mt-2 max-w-3xl">Follow this checklist to properly form your business. Requirements vary by state and business type.</p>

      <div className="mt-6 space-y-3">
        {CHECKLIST.map(item => (
          <Card key={item.step} className="border border-line/40 flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center text-sm font-semibold text-primary shrink-0">
              {item.step}
            </div>
            <div>
              <H3 className="text-base">{item.title}</H3>
              <p className="text-sm text-muted mt-1">{item.desc}</p>
            </div>
          </Card>
        ))}
      </div>

      <Divider />

      <H2 className="chrome-text mt-8">Official Resources</H2>
      <p className="text-muted text-sm mt-2 max-w-3xl">Access official government resources for business formation, tax registration, and compliance.</p>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {RESOURCES.map(r => (
          <a key={r.url} href={r.url} target="_blank" rel="noopener noreferrer" className="block">
            <Card className="border border-line/40 h-full hover:bg-white/[0.03] transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{r.name}</span>
                <ExternalLink size={14} className="text-muted" />
              </div>
            </Card>
          </a>
        ))}
      </div>

      <Divider />

      <Card className="border border-line/40 bg-surface">
        <div className="flex items-start gap-3">
          <Info size={20} className="text-warn mt-0.5" />
          <div>
            <H3 className="text-base">Need Professional Help?</H3>
            <p className="text-sm text-muted mt-1">While this guide covers the basics, many entrepreneurs work with professionals to ensure compliance. Consider consulting with an attorney, CPA, or business formation service like LegalZoom, ZenBusiness, or your local Small Business Development Center (SBDC).</p>
          </div>
        </div>
      </Card>
    </Container>
  )
}
