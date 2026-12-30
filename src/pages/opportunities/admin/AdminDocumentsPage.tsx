import { H1, Eyebrow, Card } from '@/components/ui'

export function AdminDocumentsPage() {
  return (
    <div className="space-y-8">
      <div><Eyebrow>Programs</Eyebrow><H1 className="mt-2 chrome-text">Documents</H1></div>
      <Card><p className="text-muted">Document management - coming soon</p></Card>
    </div>
  )
}