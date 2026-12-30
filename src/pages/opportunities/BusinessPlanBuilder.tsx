import { useEffect, useState, useMemo, useRef, useCallback } from 'react'
import { Container, Card, Chip, Divider, H1, H3, Eyebrow, GlassCard } from '@/components/ui'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'
import { Download, Sparkles, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react'
import clsx from 'clsx'

const SECTIONS = [
  { key: 'executive_summary', title: 'Executive Summary' },
  { key: 'business_idea', title: 'Business Idea' },
  { key: 'problem', title: 'Problem' },
  { key: 'solution', title: 'Solution' },
  { key: 'target_customers', title: 'Target Customers' },
  { key: 'market_research', title: 'Market Research' },
  { key: 'industry', title: 'Industry' },
  { key: 'competition', title: 'Competition' },
  { key: 'competitive_advantage', title: 'Competitive Advantage' },
  { key: 'products_services', title: 'Products / Services' },
  { key: 'business_model', title: 'Business Model' },
  { key: 'marketing_strategy', title: 'Marketing Strategy' },
  { key: 'sales_strategy', title: 'Sales Strategy' },
  { key: 'operations', title: 'Operations' },
  { key: 'management', title: 'Management' },
  { key: 'legal_structure', title: 'Legal Structure' },
  { key: 'startup_costs', title: 'Startup Costs' },
  { key: 'pricing', title: 'Pricing' },
  { key: 'revenue_model', title: 'Revenue Model' },
  { key: 'funding_requirements', title: 'Funding Requirements' },
  { key: 'use_of_funds', title: 'Use of Funds' },
  { key: '12_month_goals', title: '12-Month Goals' },
  { key: 'risk_analysis', title: 'Risk Analysis' },
  { key: 'final_business_plan', title: 'Final Business Plan' },
] as const

interface SectionData {
  id: string
  business_plan_id: string
  section_key: string
  title: string
  content: string
  word_count: number
  sort_order: number
}

interface BusinessPlan {
  id: string
  title: string
  status: string
  overall_completion_pct: number
}

export function BusinessPlanBuilder() {
  const { user } = useAuth()
  const [plan, setPlan] = useState<BusinessPlan | null>(null)
  const [sections, setSections] = useState<Map<string, SectionData>>(new Map())
  const [activeKey, setActiveKey] = useState<string>(SECTIONS[0].key)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [generating, setGenerating] = useState(false)
  const saveTimer = useRef<number | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const loadPlan = useCallback(async () => {
    setLoading(true)
    if (!user) { setLoading(false); return }
    const ent = await supabase.from('entrepreneur_profiles').select('id').eq('user_id', user.id).maybeSingle()
    const entId = (ent.data as any)?.id
    if (!entId) { setLoading(false); return }

    let bp = await supabase.from('business_plans').select('*').eq('entrepreneur_id', entId).maybeSingle()
    if (!bp.data) {
      const { data: created } = await supabase.from('business_plans').insert({
        entrepreneur_id: entId,
        title: 'My Business Plan',
        status: 'DRAFT',
      }).select().maybeSingle()
      bp = { data: created } as any
    }
    if (!bp.data) { setLoading(false); return }
    setPlan(bp.data as BusinessPlan)

    const { data: secs } = await supabase
      .from('business_plan_sections')
      .select('*')
      .eq('business_plan_id', bp.data.id)
      .order('sort_order')

    const map = new Map<string, SectionData>()
    ;(secs ?? []).forEach(s => map.set(s.section_key, s as SectionData))
    setSections(map)
    setLoading(false)
  }, [user])

  useEffect(() => {
    loadPlan()
  }, [loadPlan])

  const activeSection = useMemo(() => {
    return sections.get(activeKey) ?? null
  }, [sections, activeKey])

  const activeIndex = useMemo(() => SECTIONS.findIndex(s => s.key === activeKey), [activeKey])

  const completionPct = useMemo(() => {
    if (sections.size === 0) return 0
    let completed = 0
    sections.forEach(s => { if (s.content && s.content.trim().length > 0) completed++ })
    return Math.round((completed / SECTIONS.length) * 100)
  }, [sections])

  function updateContent(content: string) {
    if (!plan) return
    setSections(prev => {
      const next = new Map(prev)
      const existing = next.get(activeKey)
      const updated: SectionData = {
        id: existing?.id ?? crypto.randomUUID(),
        business_plan_id: plan.id,
        section_key: activeKey,
        title: SECTIONS.find(s => s.key === activeKey)?.title ?? activeKey,
        content,
        word_count: content.trim() ? content.trim().split(/\s+/).length : 0,
        sort_order: SECTIONS.findIndex(s => s.key === activeKey),
      }
      next.set(activeKey, updated)
      return next
    })
    if (saveTimer.current) window.clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(() => autoSave(), 800)
  }

  async function autoSave() {
    if (!plan || saving) return
    setSaving(true)
    const sec = sections.get(activeKey)
    if (!sec) { setSaving(false); return }
    if (sec.id) {
      await supabase.from('business_plan_sections').update({ content: sec.content, word_count: sec.word_count }).eq('id', sec.id)
    } else {
      await supabase.from('business_plan_sections').insert({
        business_plan_id: plan.id,
        section_key: activeKey,
        title: sec.title,
        content: sec.content,
        sort_order: sec.sort_order,
      })
    }
    await supabase.from('business_plans').update({ overall_completion_pct: completionPct }).eq('id', plan.id)
    setSaving(false)
  }

  useEffect(() => {
    return () => { if (saveTimer.current) window.clearTimeout(saveTimer.current) }
  }, [])

  async function generateBusinessPlan() {
    setGenerating(true)
    const parts: string[] = []
    for (const sec of SECTIONS) {
      const data = sections.get(sec.key)
      if (data && data.content.trim()) {
        parts.push(`## ${sec.title}\n\n${data.content.trim()}`)
      }
    }
    const full = parts.join('\n\n---\n\n')
    const blob = new Blob([full], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${plan?.title ?? 'business-plan'}.md`
    a.click()
    URL.revokeObjectURL(url)
    setGenerating(false)
  }

  if (loading) {
    return (
      <Container className="py-16">
        <p className="text-muted">Loading business plan...</p>
      </Container>
    )
  }

  return (
    <Container className="py-8">
      <Eyebrow>Business Plan Builder</Eyebrow>
      <div className="flex items-center justify-between flex-wrap gap-4 mt-2">
        <H1 className="chrome-text">Build Your Business Plan</H1>
        <div className="flex items-center gap-2">
          <Chip tone={completionPct >= 80 ? 'ok' : completionPct > 0 ? 'warn' : 'default'}>{completionPct}% Complete</Chip>
          <button onClick={generateBusinessPlan} disabled={generating} className="btn-primary text-xs">
            <Sparkles size={14} /> {generating ? 'Generating...' : 'Generate Business Plan'}
          </button>
          <button onClick={generateBusinessPlan} className="btn-ghost text-xs">
            <Download size={14} /> Export
          </button>
        </div>
      </div>
      <p className="text-muted mt-2 text-sm">Complete each section to build a comprehensive business plan. Your progress is auto-saved.</p>

      <Divider />

      <div className="flex gap-6">
        <aside className="hidden xl:block w-72 shrink-0">
          <Card className="p-4 space-y-1 border border-line/40">
            {SECTIONS.map((sec, _idx) => {
              const secData = sections.get(sec.key)
              const done = secData && secData.content.trim().length > 0
              return (
                <button
                  key={sec.key}
                  onClick={() => setActiveKey(sec.key)}
                  className={clsx(
                    'w-full text-left flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors',
                    activeKey === sec.key ? 'bg-white/5 text-hi' : 'text-muted hover:text-hi hover:bg-white/[0.02]'
                  )}
                >
                  {done ? <CheckCircle2 size={14} className="text-ok" /> : <span className="w-3.5" />}
                  <span className="truncate">{sec.title}</span>
                </button>
              )
            })}
          </Card>
        </aside>

        <div className="flex-1 min-w-0 space-y-4">
          <GlassCard className="p-6 border border-line/40">
            <div className="flex items-center justify-between">
              <div>
                <H3>{SECTIONS[activeIndex].title}</H3>
                <p className="text-xs text-muted mt-1">Section {activeIndex + 1} of {SECTIONS.length}</p>
              </div>
              <div className="flex items-center gap-2">
                {saving && <span className="text-xs text-muted">Saving...</span>}
                <Chip tone="info">{SECTIONS[activeIndex].title}</Chip>
              </div>
            </div>
            <Divider />
            <textarea
              ref={textareaRef}
              value={activeSection?.content ?? ''}
              onChange={e => updateContent(e.target.value)}
              placeholder="Write your business plan content here..."
              className="input min-h-[300px] resize-y font-mono text-sm leading-relaxed"
            />
            <div className="flex items-center justify-between mt-4">
              <button
                onClick={() => setActiveKey(SECTIONS[Math.max(0, activeIndex - 1)].key)}
                disabled={activeIndex === 0}
                className="btn-ghost text-xs"
              >
                <ChevronLeft size={14} /> Previous
              </button>
              <button
                onClick={() => setActiveKey(SECTIONS[Math.min(SECTIONS.length - 1, activeIndex + 1)].key)}
                disabled={activeIndex === SECTIONS.length - 1}
                className="btn-ghost text-xs"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </GlassCard>
        </div>
      </div>
    </Container>
  )
}
