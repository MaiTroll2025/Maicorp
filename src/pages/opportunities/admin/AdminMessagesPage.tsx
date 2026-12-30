import { H1, Eyebrow, Card } from '@/components/ui'

export function AdminMessagesPage() {
  return (
    <div className="space-y-8">
      <div><Eyebrow>Communications</Eyebrow><H1 className="mt-2 chrome-text">Messages</H1></div>
      <Card><p className="text-muted">Messages - coming soon</p></Card>
    </div>
  )
}