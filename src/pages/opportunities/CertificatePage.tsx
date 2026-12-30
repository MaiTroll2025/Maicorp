import { useEffect, useState } from 'react'
import { Container, Card, H1, H2, H3, Eyebrow, Chip } from '@/components/ui'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'
import { Download, Award, ShieldCheck } from 'lucide-react'

export function CertificatePage() {
  const { user } = useAuth()
  const [certificate, setCertificate] = useState<any>(null)
  const [benefits, setBenefits] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const load = async () => {
      if (!user) { setLoading(false); return }
      const { data: ent } = await supabase.from('entrepreneur_profiles').select('id').eq('user_id', user.id).maybeSingle()
      if (!ent) { setLoading(false); return }

      const { data: cert } = await supabase.from('certificates').select('*').eq('entrepreneur_id', ent.id).maybeSingle()
      if (active) setCertificate(cert)

      const { data: bens } = await supabase.from('graduate_benefits').select('*').eq('entrepreneur_id', ent.id).eq('active', true)
      if (active) setBenefits(bens ?? [])
      setLoading(false)
    }
    load()
    return () => { active = false }
  }, [user])

  if (loading) {
    return (
      <Container className="py-16">
        <p className="text-muted">Loading certificate...</p>
      </Container>
    )
  }

  if (!certificate) {
    return (
      <Container className="py-16">
        <Eyebrow>Certificate</Eyebrow>
        <H1 className="mt-2 chrome-text">Your Certificate</H1>
        <Card className="mt-6 text-center py-12">
          <div className="text-4xl mb-4">🎓</div>
          <p className="text-muted">Complete the 14-day Entrepreneur Readiness Program to earn your certificate.</p>
          <a href="/opportunities/program" className="btn-primary mt-6">Start Program</a>
        </Card>
      </Container>
    )
  }

  return (
    <Container className="py-8">
      <Eyebrow>Program Graduate</Eyebrow>
      <H1 className="mt-2 chrome-text">Congratulations!</H1>
      
      <Card className="mt-6 border-2 border-primary/30">
        <div className="text-center py-8">
          <Award className="mx-auto text-accent mb-4" size={48} />
          <H2 className="text-2xl mb-2">MAI Opportunities</H2>
          <p className="text-muted text-sm tracking-widest uppercase">Entrepreneur Readiness Certificate</p>
          <div className="mt-6 text-lg font-semibold">{certificate.name}</div>
          <div className="mt-2 text-muted">This certifies that</div>
          <div className="mt-1 text-xl font-semibold brand-text">
            {user?.email}
          </div>
          <div className="mt-2 text-muted">has successfully completed the</div>
          <div className="mt-1 font-semibold">{certificate.program_name}</div>
          <div className="mt-2 text-sm text-muted">
            Completed on {new Date(certificate.completed_at).toLocaleDateString()}
          </div>
          <div className="mt-4 text-xs text-muted">
            Certificate ID: {certificate.certificate_id}
          </div>
          <div className="mt-2 text-xs text-muted flex items-center justify-center gap-2">
            <ShieldCheck size={14} /> Verification: {certificate.verification_token}
          </div>
        </div>
      </Card>

      <div className="mt-8">
        <H3 className="mb-4">Graduate Benefits</H3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {benefits.map((ben) => (
            <Card key={ben.id}>
              <div className="text-lg font-semibold">{ben.description}</div>
              <div className="text-sm text-muted mt-1 capitalize">{ben.benefit_type.replace(/_/g, ' ')}</div>
              {ben.discount_pct && (
                <Chip tone="ok" className="mt-2">{ben.discount_pct}% Discount</Chip>
              )}
            </Card>
          ))}
        </div>
      </div>

      <div className="mt-8 flex gap-3">
        <button className="btn-primary" onClick={() => window.print()}>
          <Download size={16} /> Download / Print Certificate
        </button>
      </div>
    </Container>
  )
}
