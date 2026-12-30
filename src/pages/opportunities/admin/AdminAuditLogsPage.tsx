import { useEffect, useState } from 'react'
import { H1, H3, Eyebrow, Card, Chip, Skeleton } from '@/components/ui'
import { supabase } from '@/lib/supabase'
import { Search, Filter, Download, Calendar, User, FileText, Shield, Clock } from 'lucide-react'

interface AuditLog {
  id: string
  actor_id: string | null
  action: string
  target_type: string
  target_id: string | null
  changes: Record<string, any>
  ip_address: string | null
  user_agent: string | null
  created_at: string
  users: { full_name: string | null; email: string | null } | null
}

export function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [filtered, setFiltered] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [actorFilter, setActorFilter] = useState<string>('all')
  const [actionFilter, setActionFilter] = useState<string>('all')
  const [targetFilter, setTargetFilter] = useState<string>('all')
  const [dateRange, setDateRange] = useState<{ from: Date | null; to: Date | null }>({ from: null, to: null })
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null)

  useEffect(() => {
    loadLogs()
  }, [])

  useEffect(() => {
    let result = logs
    if (search) {
      const s = search.toLowerCase()
      result = result.filter(l =>
        l.action.toLowerCase().includes(s) ||
        l.target_type.toLowerCase().includes(s) ||
        l.users?.full_name?.toLowerCase().includes(s) ||
        l.users?.email?.toLowerCase().includes(s) ||
        l.ip_address?.includes(s)
      )
    }
    if (actorFilter !== 'all') result = result.filter(l => l.actor_id === actorFilter)
    if (actionFilter !== 'all') result = result.filter(l => l.action === actionFilter)
    if (targetFilter !== 'all') result = result.filter(l => l.target_type === targetFilter)
    if (dateRange.from) result = result.filter(l => new Date(l.created_at) >= dateRange.from!)
    if (dateRange.to) result = result.filter(l => new Date(l.created_at) <= dateRange.to!)
    setFiltered(result)
  }, [logs, search, actorFilter, actionFilter, targetFilter, dateRange])

  async function loadLogs() {
    try {
      const { data } = await supabase.from('opportunity_audit_logs').select(`
        *,
        users(full_name, email)
      `).order('created_at', { ascending: false }).limit(1000)
      setLogs((data ?? []) as AuditLog[])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const actors = [...new Set(logs.map(l => l.actor_id).filter(Boolean))] as string[]
  const actions = [...new Set(logs.map(l => l.action))] as string[]
  const targets = [...new Set(logs.map(l => l.target_type))] as string[]

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow>Security & Compliance</Eyebrow>
          <H1 className="mt-2 chrome-text">Audit Logs</H1>
        </div>
        <div className="flex gap-2 flex-wrap">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted size-4" />
            <input type="text" placeholder="Search logs..." className="input pl-10 pr-4 w-64" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <DateRangePicker range={dateRange} onChange={setDateRange} />
          <select className="input text-sm" value={actorFilter} onChange={(e) => setActorFilter(e.target.value)}>
            <option value="all">All Actors</option>
            {actors.map(id => <option key={id} value={id}>{logs.find(l => l.actor_id === id)?.users?.full_name || id.slice(0, 8)}</option>)}
          </select>
          <select className="input text-sm" value={actionFilter} onChange={(e) => setActionFilter(e.target.value)}>
            <option value="all">All Actions</option>
            {actions.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
          <select className="input text-sm" value={targetFilter} onChange={(e) => setTargetFilter(e.target.value)}>
            <option value="all">All Targets</option>
            {targets.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <button className="btn-ghost text-xs flex items-center gap-1"><Download size={14} /> Export</button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-8">
          <div className="flex items-center justify-between">
            <H3>Logs ({filtered.length} of {logs.length})</H3>
          </div>
          <AuditLogsTable logs={filtered} loading={loading} onSelect={setSelectedLog} />
        </Card>

        <Card className="lg:col-span-4">
          {selectedLog ? <LogDetail log={selectedLog} onClose={() => setSelectedLog(null)} /> : (
            <div className="h-96 flex flex-col items-center justify-center text-muted">
              <Shield className="text-4xl mb-4 opacity-30" />
              <p>Select a log entry to view details</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

function AuditLogsTable({ logs, loading, onSelect }: { logs: AuditLog[]; loading: boolean; onSelect: (l: AuditLog) => void }) {
  if (loading) return <Skeleton className="h-96 w-full" />
  if (!logs.length) return <p className="mt-8 text-center text-muted">No audit logs found.</p>

  return (
    <div className="mt-4 overflow-x-auto max-h-[70vh]">
      <table className="w-full text-sm">
        <thead className="text-xs uppercase tracking-widest text-muted sticky top-0 bg-bg/80 backdrop-blur">
          <tr>
            <th className="text-left py-2">Time</th>
            <th>Actor</th>
            <th>Action</th>
            <th>Target</th>
            <th>IP</th>
            <th className="w-24">Details</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((l) => (
            <tr key={l.id} className="table-row cursor-pointer" onClick={() => onSelect(l)}>
              <td className="py-2 text-xs text-muted whitespace-nowrap">{new Date(l.created_at).toLocaleString()}</td>
              <td className="text-sm">
                <div className="flex items-center gap-1">
                  <User size={12} className="text-muted" />
                  <span>{l.users?.full_name || 'System'}</span>
                </div>
                <div className="text-xs text-muted">{l.users?.email || l.actor_id?.slice(0, 8) || '—'}</div>
              </td>
              <td className="font-mono text-xs">{l.action}</td>
              <td className="text-xs text-muted">{l.target_type} {l.target_id ? `#${l.target_id.slice(0, 8)}` : ''}</td>
              <td className="text-xs text-muted font-mono">{l.ip_address || '—'}</td>
              <td className="text-center text-muted">View</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function LogDetail({ log, onClose }: { log: AuditLog; onClose: () => void }) {
  return (
    <div className="space-y-4 h-96 overflow-y-auto">
      <div className="flex items-center justify-between">
        <h4 className="font-medium">Log Details</h4>
        <button className="btn-ghost text-xs" onClick={onClose}>Close</button>
      </div>

      <div className="space-y-3 text-sm">
        <DetailRow label="ID" value={log.id} />
        <DetailRow label="Time" value={new Date(log.created_at).toLocaleString()} icon={<Clock size={14} />} />
        <DetailRow label="Actor" value={log.users?.full_name || 'System'} subValue={log.users?.email} icon={<User size={14} />} />
        <DetailRow label="Action" value={log.action} icon={<FileText size={14} />} />
        <DetailRow label="Target Type" value={log.target_type} icon={<Shield size={14} />} />
        {log.target_id && <DetailRow label="Target ID" value={log.target_id} />}
        {log.ip_address && <DetailRow label="IP Address" value={log.ip_address} />}
        {log.user_agent && <DetailRow label="User Agent" value={log.user_agent} />}
      </div>

      {Object.keys(log.changes).length > 0 && (
        <div className="pt-4 border-t border-line/30">
          <h5 className="text-sm font-medium text-muted mb-2">Changes</h5>
          <pre className="text-xs text-muted bg-white/5 p-3 rounded max-h-40 overflow-auto">
            {JSON.stringify(log.changes, null, 2)}
          </pre>
        </div>
      )}
    </div>
  )
}

function DetailRow({ label, value, subValue, icon }: { label: string; value: string; subValue?: string; icon?: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      {icon && <span className="text-muted mt-0.5">{icon}</span>}
      <div className="flex-1 min-w-0">
        <div className="text-xs text-muted">{label}</div>
        <div className="font-medium truncate">{value}</div>
        {subValue && <div className="text-xs text-muted truncate">{subValue}</div>}
      </div>
    </div>
  )
}

function DateRangePicker({ range, onChange }: { range: { from: Date | null; to: Date | null }; onChange: (r: { from: Date | null; to: Date | null }) => void }) {
  return (
    <div className="flex items-center gap-2">
      <input type="date" className="input text-sm w-36" value={range.from ? range.from.toISOString().split('T')[0] : ''} onChange={(e) => onChange({ ...range, from: e.target.value ? new Date(e.target.value) : null })} />
      <span className="text-muted">–</span>
      <input type="date" className="input text-sm w-36" value={range.to ? range.to.toISOString().split('T')[0] : ''} onChange={(e) => onChange({ ...range, to: e.target.value ? new Date(e.target.value) : null })} />
    </div>
  )
}