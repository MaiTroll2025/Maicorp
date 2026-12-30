import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Container, Card, Chip, Divider, H1, H3, Eyebrow } from '@/components/ui'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'
import { sendOpportunityEmail } from '@/lib/opportunity-email'
import clsx from 'clsx'
import { CheckCircle2, Lock, Trophy, Sparkles, FileText, ArrowRight, BookOpen, Award } from 'lucide-react'

interface Lesson {
  id: string
  title: string
  content: string
  day_number: number
  lesson_type: string
  sort_order: number
}

interface Module {
  id: string
  title: string
  description: string
  sort_order: number
  lessons: Lesson[]
}

interface Enrollment {
  id: string
  status: string
}

export function EntrepreneurProgramPage() {
  const { user } = useAuth()
  const [modules, setModules] = useState<Module[]>([])
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null)
  const [progress, setProgress] = useState<Map<string, string>>(new Map())
  const [loading, setLoading] = useState(true)
  const [activeDay, setActiveDay] = useState<number | null>(null)
  const [completing, setCompleting] = useState(false)
  const [certificate, setCertificate] = useState<any>(null)
  const [benefits, setBenefits] = useState<any[]>([])

  const loadProgram = useCallback(async () => {
    setLoading(true)
    const { data: track } = await supabase
      .from('program_tracks')
      .select('id')
      .eq('name', 'Entrepreneur Readiness Program')
      .maybeSingle()
    if (!track) { setLoading(false); return }

    const { data: mods } = await supabase
      .from('program_modules')
      .select('*')
      .eq('track_id', track.id)
      .order('sort_order')

    if (!mods || mods.length === 0) { setLoading(false); return }

    const moduleIds = mods.map(m => m.id)
    const { data: lessons } = await supabase
      .from('program_lessons')
      .select('*')
      .in('module_id', moduleIds)
      .order('sort_order')

    const lessonsByModule = new Map<string, Lesson[]>()
    ;(lessons ?? []).forEach(l => {
      const arr = lessonsByModule.get(l.module_id) ?? []
      arr.push(l as Lesson)
      lessonsByModule.set(l.module_id, arr)
    })

    const enriched = mods.map(m => ({
      ...m,
      lessons: lessonsByModule.get(m.id) ?? [],
    })) as Module[]

    setModules(enriched)

    if (!user) { setLoading(false); return }
    const { data: ent } = await supabase
      .from('entrepreneur_profiles')
      .select('id')
      .eq('user_id', user.id)
      .maybeSingle()

    let enrId: string | null = null
    if (ent) {
      const { data: existing } = await supabase
        .from('program_enrollments')
        .select('*')
        .eq('entrepreneur_id', ent.id)
        .eq('track_id', track.id)
        .maybeSingle()
      if (existing) {
        setEnrollment(existing as Enrollment)
        enrId = existing.id
      } else {
        const { data: created } = await supabase
          .from('program_enrollments')
          .insert({ entrepreneur_id: ent.id, track_id: track.id, status: 'ENROLLED', started_at: new Date().toISOString() })
          .select()
          .maybeSingle()
        if (created) {
          setEnrollment(created as Enrollment)
          enrId = created.id
        }
      }
    }

    if (enrId) {
      const { data: prog } = await supabase
        .from('lesson_progress')
        .select('lesson_id, status')
        .eq('enrollment_id', enrId)
      const map = new Map<string, string>()
      ;(prog ?? []).forEach((p: any) => map.set(p.lesson_id, p.status))
      setProgress(map)
    }

    const { data: cert } = await supabase
      .from('certificates')
      .select('*')
      .eq('entrepreneur_id', ent?.id ?? '')
      .eq('program_name', 'Entrepreneur Readiness Program')
      .maybeSingle()
    if (cert) setCertificate(cert)

    if (ent) {
      const { data: bens } = await supabase
        .from('graduate_benefits')
        .select('*')
        .eq('entrepreneur_id', ent.id)
      setBenefits(bens ?? [])
    }

    setLoading(false)
  }, [user, supabase])

  useEffect(() => {
    loadProgram()
  }, [loadProgram])

  function getDayStatus(dayNumber: number): 'completed' | 'current' | 'locked' {
    if (!enrollment) return dayNumber === 1 ? 'current' : 'locked'
    const mod = modules.find(m => m.sort_order === dayNumber)
    if (!mod) return 'locked'
    const allDone = mod.lessons.every(l => progress.get(l.id) === 'COMPLETED')
    if (allDone) return 'completed'
    const prevMod = modules.find(m => m.sort_order === dayNumber - 1)
    const prevDone = prevMod ? prevMod.lessons.every(l => progress.get(l.id) === 'COMPLETED') : dayNumber === 1
    if (prevDone || dayNumber === 1) return 'current'
    return 'locked'
  }

  function getCurrentDay(): number | null {
    for (let i = 1; i <= 14; i++) {
      if (getDayStatus(i) === 'current') return i
    }
    return null
  }

  async function completeDay(dayNumber: number) {
    if (!enrollment || !user) return
    setCompleting(true)
    const mod = modules.find(m => m.sort_order === dayNumber)
    if (!mod) { setCompleting(false); return }

    const ent = await supabase.from('entrepreneur_profiles').select('id').eq('user_id', user.id).maybeSingle()
    const entId = (ent.data as any)?.id

    const updates = mod.lessons.map(l => ({
      enrollment_id: enrollment.id,
      lesson_id: l.id,
      status: 'COMPLETED',
      completed_at: new Date().toISOString(),
    }))

    for (const u of updates) {
      await supabase.from('lesson_progress').upsert(u, { onConflict: 'enrollment_id,lesson_id' })
    }

    const allProgress = new Map(progress)
    mod.lessons.forEach(l => allProgress.set(l.id, 'COMPLETED'))
    setProgress(allProgress)

    const allCompleted = modules.every(m => m.lessons.every(l => allProgress.get(l.id) === 'COMPLETED'))
    if (allCompleted && entId) {
      await supabase.from('program_enrollments').update({ 
        status: 'COMPLETED', 
        completed_at: new Date().toISOString(),
        next_available_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString()
      }).eq('id', enrollment.id)
      const certId = `CERT-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
      const token = `tok-${Date.now()}-${Math.random().toString(36).slice(2, 16)}`
      await supabase.from('certificates').insert({
        entrepreneur_id: entId,
        enrollment_id: enrollment.id,
        certificate_id: certId,
        name: 'Entrepreneur Readiness Program Graduate',
        program_name: 'Entrepreneur Readiness Program',
        verification_token: token,
      })
      await supabase.from('graduate_benefits').insert({
        entrepreneur_id: entId,
        benefit_type: 'GRANT_ELIGIBLE',
        description: 'Eligible for MAI Corp grant programs',
      })
      await supabase.from('graduate_benefits').insert({
        entrepreneur_id: entId,
        benefit_type: 'RESOURCE_ACCESS',
        description: 'Access to MAI Corp partner resources and mentorship',
      })
      await supabase.from('graduate_benefits').insert({
        entrepreneur_id: entId,
        benefit_type: 'MAI_CORP_DISCOUNT',
        description: '10% discount on MAI Corp services',
        discount_pct: 10,
        eligible_services: ['Website Development', 'Application Development', 'Consulting'],
      })
      await supabase.from('notifications').insert({
        user_id: user.id,
        kind: 'program',
        title: 'Congratulations! Program Completed',
        body: 'You have completed the 14-day Entrepreneur Readiness Program. Your certificate and benefits are now available.',
      })
      sendOpportunityEmail(user.id, 'PROGRAM_COMPLETED', { day_number: 14, title: 'Entrepreneur Readiness Program' })
      loadProgram()
    } else {
      const nextDay = dayNumber + 1
      if (nextDay <= 14) {
        await supabase.from('notifications').insert({
          user_id: user.id,
          kind: 'program',
          title: `Day ${nextDay} Unlocked`,
          body: `You have completed Day ${dayNumber}. Day ${nextDay} is now available.`,
        })
        const nextLesson = modules.find(m => m.sort_order === nextDay)?.lessons[0]
        if (nextLesson) {
          sendOpportunityEmail(user.id, 'COURSE_AVAILABLE', { day_number: nextDay, title: nextLesson.title })
        }
      }
    }
    setCompleting(false)
  }

  const currentDay = getCurrentDay()
  const allCompleted = modules.length > 0 && modules.every(m => m.lessons.every(l => progress.get(l.id) === 'COMPLETED'))

  if (loading) {
    return (
      <Container className="py-16">
        <p className="text-muted">Loading program...</p>
      </Container>
    )
  }

  return (
    <Container className="py-8">
      <Eyebrow>Entrepreneur Readiness Program</Eyebrow>
      <H1 className="mt-2 chrome-text">14-Day Journey to Launch</H1>
      <p className="mt-2 text-muted max-w-2xl">Transform your business idea into a launch-ready plan through daily lessons, assignments, and hands-on activities.</p>

      {certificate && (
        <Card className="mt-6 border border-ok/30 bg-ok/5">
          <div className="flex items-start gap-4">
            <Award className="text-ok mt-1" size={24} />
            <div>
              <H3 className="text-ok">Program Completed</H3>
              <p className="text-sm text-muted mt-1">You have earned your certificate. Graduates are eligible for MAI grant programs, partner resources, and service discounts.</p>
            </div>
          </div>
        </Card>
      )}

      {benefits.length > 0 && (
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {benefits.map(b => (
            <Card key={b.id} className="border border-line/40">
              <div className="flex items-center gap-2">
                <Trophy size={16} className="text-secondary" />
                <span className="text-sm font-medium capitalize">{b.benefit_type.replace(/_/g, ' ')}</span>
              </div>
              <p className="text-xs text-muted mt-1">{b.description}</p>
            </Card>
          ))}
        </div>
      )}

      <Divider />

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 mt-6">
        {Array.from({ length: 14 }, (_, i) => i + 1).map(day => {
          const status = getDayStatus(day)
          return (
            <button
              key={day}
              onClick={() => status !== 'locked' && setActiveDay(day)}
              disabled={status === 'locked'}
              className={clsx(
                'relative rounded-xl p-3 text-center transition-all border',
                status === 'completed' && 'border-ok/40 bg-ok/5 cursor-pointer hover:bg-ok/10',
                status === 'current' && 'border-primary/40 bg-primary/5 cursor-pointer hover:bg-primary/10 animate-pulseSoft',
                status === 'locked' && 'border-white/5 bg-white/[0.01] opacity-50 cursor-not-allowed'
              )}
            >
              <div className="text-xs text-muted mb-1">Day</div>
              <div className="text-lg font-semibold chrome-text">{day}</div>
              {status === 'completed' && <CheckCircle2 size={16} className="text-ok mx-auto mt-1" />}
              {status === 'current' && <Sparkles size={16} className="text-primary mx-auto mt-1" />}
              {status === 'locked' && <Lock size={16} className="text-muted mx-auto mt-1" />}
            </button>
          )
        })}
      </div>

      <Divider />

      {activeDay ? (
        <DayContent
          dayNumber={activeDay}
          modules={modules}
          progress={progress}
          onBack={() => setActiveDay(null)}
          onComplete={() => completeDay(activeDay)}
          completing={completing}
          isLocked={getDayStatus(activeDay) === 'locked'}
        />
      ) : (
        <div className="text-center py-12">
          {allCompleted ? (
            <div className="space-y-4">
              <Trophy size={48} className="text-secondary mx-auto" />
              <H3>Congratulations, Graduate!</H3>
              <p className="text-muted max-w-lg mx-auto">You have completed all 14 days of the Entrepreneur Readiness Program. You are now eligible for grants, resources, and MAI Corp benefits.</p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link to="/opportunities/business-plan" className="btn-primary">Build Your Business Plan <ArrowRight size={16} /></Link>
                <Link to="/opportunities/business-formation" className="btn-ghost">Business Formation Center</Link>
              </div>
            </div>
          ) : currentDay ? (
            <div className="space-y-4">
              <BookOpen size={40} className="text-primary mx-auto" />
              <H3>Ready for Day {currentDay}?</H3>
              <p className="text-muted max-w-lg mx-auto">Select a day above to view your lessons and assignments. Complete each day to unlock the next.</p>
              <button onClick={() => setActiveDay(currentDay)} className="btn-primary">Start Day {currentDay}</button>
            </div>
          ) : (
            <div className="space-y-4">
              <Lock size={40} className="text-muted mx-auto" />
              <H3>Program Locked</H3>
              <p className="text-muted">Complete previous days to continue.</p>
            </div>
          )}
        </div>
      )}
    </Container>
  )
}

function DayContent({
  dayNumber,
  modules,
  progress,
  onBack,
  onComplete,
  completing,
  isLocked,
}: {
  dayNumber: number
  modules: Module[]
  progress: Map<string, string>
  onBack: () => void
  onComplete: () => void
  completing: boolean
  isLocked: boolean
}) {
  const mod = modules.find(m => m.sort_order === dayNumber)
  if (!mod) return null

  const allLessonsDone = mod.lessons.every(l => progress.get(l.id) === 'COMPLETED')
  const hasAssignment = mod.lessons.some(l => l.lesson_type === 'ASSIGNMENT')

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="btn-ghost text-xs px-3 py-1.5">Back to Overview</button>
        <span className="text-xs text-muted">Day {dayNumber} of 14</span>
      </div>

      <Card className="border border-line/40">
        <H3 className="chrome-text">{mod.title}</H3>
        <p className="text-muted mt-2 text-sm">{mod.description}</p>
      </Card>

      <div className="space-y-4">
        {mod.lessons.map((lesson, idx) => (
          <Card key={lesson.id} className={clsx('border', progress.get(lesson.id) === 'COMPLETED' ? 'border-ok/30 bg-ok/5' : 'border-line/40')}>
            <div className="flex items-start gap-3">
              <div className="mt-1">
                {progress.get(lesson.id) === 'COMPLETED' ? (
                  <CheckCircle2 size={20} className="text-ok" />
                ) : lesson.lesson_type === 'ASSIGNMENT' ? (
                  <FileText size={20} className="text-secondary" />
                ) : (
                  <BookOpen size={20} className="text-primary" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted">{idx + 1}.</span>
                  <H3 className="text-base">{lesson.title}</H3>
                  {lesson.lesson_type === 'ASSIGNMENT' && <Chip tone="purp">Assignment</Chip>}
                </div>
                <div className="mt-3 text-sm text-hi/90 leading-relaxed" dangerouslySetInnerHTML={{ __html: lesson.content }} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="flex items-center justify-between pt-4">
        <div>
          {hasAssignment && (
            <span className="text-xs text-muted">This day includes an assignment. Complete all lessons to finish the day.</span>
          )}
        </div>
        <button
          onClick={onComplete}
          disabled={!allLessonsDone || completing || isLocked}
          className={clsx(
            'btn-primary',
            (!allLessonsDone || isLocked) && 'opacity-50 cursor-not-allowed'
          )}
        >
          {completing ? 'Saving...' : allLessonsDone ? `Complete Day ${dayNumber}` : 'Complete All Lessons First'}
        </button>
      </div>
    </div>
  )
}
