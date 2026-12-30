import { Link } from 'react-router-dom'
import { Container, Card, H1, Eyebrow } from '@/components/ui'
import {
  PenSquare, FolderOpen, FileSignature, Globe, Handshake, Settings, ArrowRight
} from 'lucide-react'
import clsx from 'clsx'

const tools = [
  { title: 'Workspace', desc: 'Write, spreadsheets, presentations, and PDF tools', icon: PenSquare, href: '/opportunities', color: 'primary' },
  { title: 'My Files', desc: 'Manage documents, spreadsheets, and presentations', icon: FolderOpen, href: '/opportunities/files', color: 'secondary' },
  { title: 'Signatures', desc: 'Draw, type, or upload electronic signatures', icon: FileSignature, href: '/opportunities/signatures', color: 'accent' },
  { title: 'Local Resources', desc: 'Discover local funding, mentoring, and support', icon: Globe, href: '/opportunities/resources', color: 'primary' },
  { title: 'Partner Portal', desc: 'Connect with verified partner organizations', icon: Handshake, href: '/opportunities/partners', color: 'secondary' },
  { title: 'Settings', desc: 'Manage your profile and preferences', icon: Settings, href: '/opportunities/settings', color: 'default' },
]

export function OpportunitiesDashboard() {
  return (
    <Container className="py-6">
      <div className="mb-8">
        <Eyebrow>Opportunities</Eyebrow>
        <H1 className="chrome-text">Entrepreneur Workspace</H1>
        <p className="text-muted mt-2 max-w-xl">Productivity tools, file management, electronic signatures, and local resources to support your business journey.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tools.map(tool => (
          <Link key={tool.title} to={tool.href}>
            <Card className="h-full hover:border-primary/30 transition-colors cursor-pointer group">
              <div className="flex items-start justify-between mb-3">
                <div className={clsx('w-10 h-10 rounded-xl border flex items-center justify-center', {
                  'bg-primary/10 border-primary/30 text-primary': tool.color === 'primary',
                  'bg-secondary/10 border-secondary/30 text-secondary': tool.color === 'secondary',
                  'bg-accent/10 border-accent/30 text-accent': tool.color === 'accent',
                  'bg-white/5 border-line/40 text-muted': tool.color === 'default',
                })}>
                  <tool.icon size={20} />
                </div>
                <ArrowRight size={16} className="text-muted group-hover:text-hi transition-colors" />
              </div>
              <h3 className="text-sm font-semibold text-hi mb-1">{tool.title}</h3>
              <p className="text-xs text-muted">{tool.desc}</p>
            </Card>
          </Link>
        ))}
      </div>
    </Container>
  )
}
