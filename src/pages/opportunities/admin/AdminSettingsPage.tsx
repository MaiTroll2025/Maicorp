import { H1, Eyebrow, Card } from '@/components/ui'

export function AdminSettingsPage() {
  return (
    <div className="space-y-8">
      <div><Eyebrow>Settings</Eyebrow><H1 className="mt-2 chrome-text">Settings</H1></div>
      <Card><p className="text-muted">Settings - coming soon</p></Card>
    </div>
  )
}