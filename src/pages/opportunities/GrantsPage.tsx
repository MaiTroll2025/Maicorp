import { Container, Card, H1, H2, Eyebrow } from '@/components/ui'
import { DollarSign, FileSearch, Gift, ArrowRight } from 'lucide-react'

export function GrantsPage() {
  return (
    <Container className="py-8">
      <Eyebrow>Grants</Eyebrow>
      <H1 className="mt-2 chrome-text">Business Launch Grants</H1>
      <Card className="mt-6">
        <div className="flex items-start gap-3">
          <DollarSign className="text-accent mt-1" size={24} />
          <div>
            <H2 className="text-xl">Up to $1,000 in Business Launch Assistance</H2>
            <p className="text-muted mt-2">
              Complete the 14-day Entrepreneur Readiness Program to become eligible to apply for a Business Launch Grant.
              Grants help with legitimate startup expenses including business formation fees, licenses, permits, insurance, domain, website, marketing, and equipment.
            </p>
            <p className="text-muted mt-2 text-sm">
              Program completion makes you eligible to apply — it does not guarantee approval. All applications are reviewed by our grant committee.
            </p>
            <div className="mt-4 flex gap-3">
              <a href="/opportunities/program" className="btn-primary">Start the Program</a>
              <a href="/opportunities/dashboard" className="btn-ghost">Go to Dashboard</a>
            </div>
          </div>
        </div>
      </Card>
    </Container>
  )
}
