import { H1, Eyebrow, Card } from '@/components/ui'

export function AdminBusinessesPage() {
  return (
    <div className="space-y-8">
      <div><Eyebrow>People Management</Eyebrow><H1 className="mt-2 chrome-text">Businesses</H1></div>
      <Card><p className="text-muted">Business management - coming soon</p></Card>
    </div>
  )
}