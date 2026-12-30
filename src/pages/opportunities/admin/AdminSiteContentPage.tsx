import { H1, Eyebrow, Card } from '@/components/ui'

export function AdminSiteContentPage() {
  return (
    <div className="space-y-8">
      <div><Eyebrow>Settings</Eyebrow><H1 className="mt-2 chrome-text">Site Content</H1></div>
      <Card><p className="text-muted">Site content management - coming soon</p></Card>
    </div>
  )
}