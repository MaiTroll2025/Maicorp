import { H1, Eyebrow, Card } from '@/components/ui'

export function AdminAnalyticsPage() {
  return (
    <div className="space-y-8">
      <div><Eyebrow>Reports</Eyebrow><H1 className="mt-2 chrome-text">Analytics</H1></div>
      <Card><p className="text-muted">Analytics - coming soon</p></Card>
    </div>
  )
}