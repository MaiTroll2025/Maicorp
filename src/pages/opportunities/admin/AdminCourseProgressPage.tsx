import { H1, Eyebrow, Card } from '@/components/ui'

export function AdminCourseProgressPage() {
  return (
    <div className="space-y-8">
      <div><Eyebrow>Programs</Eyebrow><H1 className="mt-2 chrome-text">Course Progress</H1></div>
      <Card><p className="text-muted">Course progress tracking - coming soon</p></Card>
    </div>
  )
}