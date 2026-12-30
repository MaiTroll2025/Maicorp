import { NavLink, Outlet, Link, useLocation, Navigate } from 'react-router-dom'
import { Container, StatusDot } from './ui'
import clsx from 'clsx'
import { useAuth } from '@/lib/auth'
import { isOpportunityAdmin } from '@/lib/opportunity-auth'
import { useEffect, useState } from 'react'
import {
  LayoutDashboard, FolderOpen, FileSignature, Globe, DollarSign, MessageSquare, Settings, GraduationCap, BookOpen, FileText, Building2
} from 'lucide-react'

export function EntrepreneurShell() {
  const { user, loading, initialized } = useAuth()
  const loc = useLocation()

  useEffect(() => {
    document.title = `MAI OPPORTUNITIES — Entrepreneur Portal`
  }, [])

  const [adminCheck, setAdminCheck] = useState(false)

  useEffect(() => {
    let active = true
    if (user) {
      isOpportunityAdmin(user.id).then((admin) => {
        if (active) setAdminCheck(admin)
      })
    }
    return () => { active = false }
  }, [user?.id])

  if (!initialized || loading) {
    return <CenterLoading />
  }
  if (!user) {
    return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname)}`} replace />
  }

  const allowedRoles = ['ENTREPRENEUR', 'NONPROFIT_ADMIN', 'NONPROFIT_STAFF', 'PARTNER', 'VOLUNTEER']
  const isAllowed = allowedRoles.includes(user.role) || adminCheck
  if (!isAllowed) {
    return <Forbidden />
  }

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      <EntrepreneurHeader />
      <div className="flex-1 flex">
        <EntrepreneurSidebar userRole={user.role} />
        <main className="flex-1 min-w-0">
          <Container className="py-6 lg:py-8">
            <Outlet />
          </Container>
        </main>
      </div>
    </div>
  )
}

function EntrepreneurHeader() {
  const { user, signOut } = useAuth()
  return (
    <header className="sticky top-0 z-40 bg-bg/85 backdrop-blur border-b border-line/40">
      <Container className="h-14 flex items-center justify-between gap-4">
        <Link to="/opportunities/dashboard" className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-accent shadow-[0_0_10px_rgba(191,0,255,.7)]" />
          <span className="text-sm font-semibold tracking-widest chrome-text">MAI OPPORTUNITIES</span>
        </Link>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-muted hidden sm:inline">{user?.email}</span>
          <Link to="/" className="text-muted hover:text-hi">Public site</Link>
          <button className="btn-ghost text-xs px-3 py-1.5" onClick={() => signOut()}>Sign out</button>
        </div>
      </Container>
    </header>
  )
}

function EntrepreneurSidebar({ userRole }: { userRole: string }) {
  const isAdmin = userRole === 'NONPROFIT_ADMIN' || userRole === 'NONPROFIT_STAFF' || userRole === 'CEO'
  
  const groups = [
    {
      title: 'Program',
      links: [
        ['Dashboard', '/opportunities/dashboard', LayoutDashboard],
        ['Entrepreneur Program', '/opportunities/program', BookOpen],
        ['Business Plan Builder', '/opportunities/business-plan', FileText],
        ['Business Formation', '/opportunities/business-formation', Building2],
      ],
    },
    {
      title: 'Workspace',
      links: [
        ['Workspace', '/opportunities/workspace', LayoutDashboard],
        ['My Files', '/opportunities/files', FolderOpen],
        ['Signatures', '/opportunities/signatures', FileSignature],
      ],
    },
    {
      title: 'Opportunities',
      links: [
        ['Local Resources', '/opportunities/resources', Globe],
        ['Grants', '/opportunities/grants', DollarSign],
        ['Messages', '/opportunities/messages', MessageSquare],
      ],
    },
    {
      title: 'Account',
      links: [
        ['Settings', '/opportunities/settings', Settings],
      ],
    },
  ]

  if (isAdmin) {
    groups.push({
      title: 'Administration',
      links: [
        ['Admin Dashboard', '/opportunities/admin', GraduationCap],
      ],
    })
  }

  return (
    <aside className="hidden lg:block w-72 border-r border-line/40 bg-bg/40">
      <div className="px-4 py-5 sticky top-14 max-h-[calc(100vh-3.5rem)] overflow-y-auto">
        {groups.map((g) => (
          <div key={g.title} className="mb-6">
            <div className="text-[10px] tracking-[0.25em] uppercase text-muted mb-2 px-2">{g.title}</div>
            <nav className="space-y-0.5">
              {g.links.map((entry) => {
                const label = entry[0] as string
                const href = entry[1] as string
                const Icon = entry[2] as any
                return (
                  <NavLink
                    key={label}
                    to={href as any}
                    end={href === '/opportunities/dashboard'}
                    className={({ isActive }) =>
                      clsx(
                        'flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors',
                        isActive ? 'text-hi bg-white/5 border border-line/60' : 'text-muted hover:text-hi hover:bg-white/5',
                      )
                    }
                  >
                    {Icon ? <Icon size={15} className="opacity-80" /> : null}
                    <span>{label}</span>
                  </NavLink>
                )
              })}
            </nav>
          </div>
        ))}
        <div className="px-2 pt-4 border-t border-line/40 text-[11px] text-muted flex items-center gap-2">
          <StatusDot tone="ok" /> System ready
        </div>
      </div>
    </aside>
  )
}

function CenterLoading() {
  return (
    <div className="min-h-screen grid place-items-center">
      <div className="flex items-center gap-3 text-muted">
        <span className="w-3 h-3 rounded-full bg-accent animate-pulseSoft" />
        Loading…
      </div>
    </div>
  )
}

function Forbidden() {
  return (
    <div className="min-h-screen grid place-items-center">
      <div className="metal-card rounded-2xl p-8 max-w-md text-center">
        <div className="text-5xl mb-3">⛔</div>
        <h2 className="text-2xl font-semibold mb-2">Access denied</h2>
        <p className="text-muted text-sm">
          You do not have permission to view this area.
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <Link to="/" className="btn-ghost">Public site</Link>
          <Link to="/login" className="btn-primary">Sign in</Link>
        </div>
      </div>
    </div>
  )
}
