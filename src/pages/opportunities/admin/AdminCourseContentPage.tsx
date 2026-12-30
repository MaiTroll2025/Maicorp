import { H1, Eyebrow, Card } from '@/components/ui'

export function AdminCourseContentPage() {
  return (
    <div className="space-y-8">
      <div><Eyebrow>Programs</Eyebrow><H1 className="mt-2 chrome-text">Course Content</H1></div>
      <Card><p className="text-muted">Course content management - coming soon</p></Card>
    </div>
  )
}