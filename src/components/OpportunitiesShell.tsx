import { NavLink, Outlet, Link, useLocation, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Container } from './ui'
import clsx from 'clsx'
import { useAuth } from '@/lib/auth'
import { isOpportunityAdmin } from '@/lib/opportunity-auth'
import {
  BookOpen, FileText, Building2, LayoutDashboard, DollarSign, MessageSquare, Settings, GraduationCap, Globe
} from 'lucide-react'

export function OpportunitiesShell() {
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
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted text-sm">Loading...</div>
      </div>
    )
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
      <OpportunitiesHeader />
      <div className="flex-1 flex">
        <OpportunitiesSidebar userRole={user?.role} />
        <main className="flex-1 min-w-0">
          <Container className="py-6 lg:py-8">
            <Outlet />
          </Container>
        </main>
      </div>
    </div>
  )
}

function OpportunitiesHeader() {
  const { user, signOut } = useAuth()
  return (
    <header className="sticky top-0 z-40 bg-bg/85 backdrop-blur border-b border-line/40">
      <Container className="h-14 flex items-center justify-between gap-4">
        <Link to="/opportunities" className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-secondary shadow-[0_0_10px_rgba(139,92,246,.7)]" />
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

function OpportunitiesSidebar({ userRole }: { userRole: string }) {
  const isAdmin = userRole === 'NONPROFIT_ADMIN' || userRole === 'NONPROFIT_STAFF' || userRole === 'CEO'
  
  const link = (to: string, label: string, Icon: any) => (
    <NavLink
      to={to}
      className={({ isActive }) => clsx(
        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
        isActive ? 'bg-white/5 text-hi' : 'text-muted hover:text-hi hover:bg-white/[0.02]'
      )}
    >
      <Icon size={16} />
      <span>{label}</span>
    </NavLink>
  )

  return (
    <aside className="hidden lg:block w-64 border-r border-line/40 p-4">
      <nav className="flex flex-col gap-1">
        {link('/opportunities/dashboard', 'Dashboard', LayoutDashboard)}
        {link('/opportunities/program', 'Entrepreneur Program', BookOpen)}
        {link('/opportunities/business-plan', 'Business Plan Builder', FileText)}
        {link('/opportunities/business-formation', 'Business Formation', Building2)}
        {link('/opportunities/resources', 'Local Resources', Globe)}
        {link('/opportunities/grants', 'Grants', DollarSign)}
        {link('/opportunities/messages', 'Messages', MessageSquare)}
        {link('/opportunities/settings', 'Settings', Settings)}
        {isAdmin && link('/opportunities/admin', 'Admin Dashboard', GraduationCap)}
      </nav>
    </aside>
  )
}

function Forbidden() {
  return (
    <div className="min-h-screen grid place-items-center px-6">
      <div className="metal-card rounded-2xl p-10 max-w-lg text-center">
        <div className="text-5xl chrome-text font-semibold">403</div>
        <p className="text-muted mt-3">You do not have access to the Entrepreneur Opportunities portal.</p>
        <Link to="/" className="btn-primary mt-6">Return home</Link>
      </div>
    </div>
  )
}
