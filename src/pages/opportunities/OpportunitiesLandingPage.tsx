import { Link } from 'react-router-dom'
import { Container, Section, Card, H1, H2, H3, Eyebrow, Chip } from '@/components/ui'
import { ArrowRight, Heart, Handshake, BookOpen, Target, Users, Lightbulb, Rocket, GraduationCap, DollarSign, Cpu, FileText, Building2, Globe } from 'lucide-react'
import clsx from 'clsx'

const PROGRAMS = [
  { name: 'Entrepreneur Readiness Program', desc: '14-day intensive program to transform your idea into a launch-ready business plan.', icon: GraduationCap },
  { name: 'Business Planning', desc: 'Guided business plan builder with all essential sections.', icon: FileText },
  { name: 'Business Formation Education', desc: 'Learn about LLCs, corporations, sole proprietorships, and formation requirements.', icon: Building2 },
  { name: 'Local Resource Connections', desc: 'Connect with local business resources, mentors, and organizations.', icon: Globe },
  { name: 'Funding Assistance', desc: 'Learn about funding options and prepare for grant applications.', icon: DollarSign },
  { name: 'Business Launch Grants', desc: 'Eligible graduates can apply for up to $1,000 in Business Launch Assistance.', icon: Rocket },
  { name: 'Technology Support', desc: 'Access free workspace tools and MAI Corp graduate benefits.', icon: Cpu },
]

const HOW_IT_WORKS = [
  { step: '01', title: 'Create Account', desc: 'Sign up with your MAI account or create a new profile.' },
  { step: '02', title: 'Share Your Idea', desc: 'Tell us about your business idea and goals.' },
  { step: '03', title: 'Complete the Program', desc: 'Finish the 14-day Entrepreneur Readiness Program.' },
  { step: '04', title: 'Build Your Plan', desc: 'Create a professional business plan with guided tools.' },
  { step: '05', title: 'Connect Locally', desc: 'Find and connect with local business resources.' },
  { step: '06', title: 'Prepare to Launch', desc: 'Learn business formation, licensing, and compliance.' },
  { step: '07', title: 'Apply for Grants', desc: 'Become eligible to apply for Business Launch Grants.' },
  { step: '08', title: 'Launch & Grow', desc: 'Launch your business and access ongoing support.' },
]

const GET_INVOLVED = [
  { label: 'Entrepreneurs', desc: 'Start your journey today', href: '/opportunities/register' },
  { label: 'Mentors', desc: 'Share your expertise', href: '/opportunities/volunteer' },
  { label: 'Volunteers', desc: 'Help us empower others', href: '/opportunities/volunteer' },
  { label: 'Organizations', desc: 'Become a partner', href: '/opportunities/partners' },
  { label: 'Sponsors', desc: 'Support the mission', href: '/opportunities/donate' },
  { label: 'Donors', desc: 'Make a difference', href: '/opportunities/donate' },
]

export function OpportunitiesLandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-40 right-[-10%] w-[700px] h-[700px] rounded-full blur-3xl opacity-30" style={{ background: 'radial-gradient(circle, #8B5CF6, transparent 60%)' }} />
          <div className="absolute -bottom-40 left-[-10%] w-[700px] h-[700px] rounded-full blur-3xl opacity-25" style={{ background: 'radial-gradient(circle, #00BFFF, transparent 60%)' }} />
        </div>
        <Container className="relative pt-20 pb-16 lg:pt-32 lg:pb-24">
          <Eyebrow>MAI OPPORTUNITIES · Nonprofit</Eyebrow>
          <H1 className="mt-5 max-w-5xl">
            <div className="brand-text">Empowering Entrepreneurs.</div>
            <div className="brand-text">Creating Opportunities.</div>
            <div className="brand-text">Building Futures.</div>
          </H1>
          <p className="mt-6 max-w-2xl text-lg text-muted leading-relaxed">
            MAI Opportunities helps aspiring entrepreneurs turn ideas into real opportunities through education, business planning, local connections, and startup support.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/opportunities/register" className="btn-primary">
              Start Your Journey <ArrowRight size={16} />
            </Link>
            <Link to="/opportunities/program" className="btn-ghost">
              Explore the Program
            </Link>
            <Link to="/opportunities/donate" className="btn-ghost">
              Donate
            </Link>
            <Link to="/opportunities/partners" className="btn-ghost">
              Partner With Us
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-3 text-xs tracking-[0.25em] uppercase">
            <div className="metal-card rounded-xl px-5 py-4 text-center">Learn</div>
            <div className="metal-card rounded-xl px-5 py-4 text-center">Plan</div>
            <div className="metal-card rounded-xl px-5 py-4 text-center">Form</div>
            <div className="metal-card rounded-xl px-5 py-4 text-center">Launch</div>
            <div className="metal-card rounded-xl px-5 py-4 text-center">Grow</div>
          </div>
        </Container>
      </section>

      {/* MISSION */}
      <Section className="bg-gradient-to-b from-transparent to-white/[0.02]">
        <Container className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <Eyebrow>Our Mission</Eyebrow>
            <H2 className="mt-3">Why We Exist</H2>
            <p className="mt-4 text-muted leading-relaxed">
              MAI Opportunities exists to bridge the gap between having a business idea and having a real, legitimate, launch-ready business. Too many aspiring entrepreneurs never get the education, resources, or support they need to succeed.
            </p>
            <p className="mt-4 text-muted leading-relaxed">
              We provide free education, business planning tools, local resource connections, and startup funding assistance to help entrepreneurs move from idea to launch.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              ['Free Education', '14-day Entrepreneur Readiness Program'],
              ['Business Planning', 'Guided business plan builder'],
              ['Local Resources', 'Connect with organizations near you'],
              ['Funding', 'Up to $1,000 Business Launch Grants'],
            ].map(([title, desc]) => (
              <Card key={title} className="text-center">
                <div className="text-2xl mb-2">{title === 'Free Education' ? '🎓' : title === 'Business Planning' ? '📋' : title === 'Local Resources' ? '🌐' : '💰'}</div>
                <div className="text-sm font-semibold">{title}</div>
                <div className="text-xs text-muted mt-1">{desc}</div>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      {/* WHO WE HELP */}
      <Section>
        <Container>
          <div className="text-center mb-12">
            <Eyebrow>Who We Help</Eyebrow>
            <H2 className="mt-3">Supporting Aspiring Entrepreneurs</H2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              ['New Entrepreneurs', 'Just starting your entrepreneurial journey'],
              ['Aspiring Business Owners', 'Have an idea but need guidance'],
              ['Early-Stage Businesses', 'Ready to formalize and launch'],
              ['Idea Stage', 'Need help turning an idea into a structured plan'],
            ].map(([title, desc]) => (
              <Card key={title}>
                <div className="text-3xl mb-3">👤</div>
                <div className="font-semibold">{title}</div>
                <div className="text-sm text-muted mt-1">{desc}</div>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      {/* HOW IT WORKS */}
      <Section className="bg-gradient-to-b from-transparent to-white/[0.02]">
        <Container>
          <div className="text-center mb-12">
            <Eyebrow>How It Works</Eyebrow>
            <H2 className="mt-3">Your Path to Launch</H2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {HOW_IT_WORKS.map((item) => (
              <Card key={item.step}>
                <div className="text-3xl font-bold brand-text mb-2">{item.step}</div>
                <div className="font-semibold">{item.title}</div>
                <div className="text-sm text-muted mt-1">{item.desc}</div>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      {/* PROGRAMS */}
      <Section>
        <Container>
          <div className="text-center mb-12">
            <Eyebrow>Programs</Eyebrow>
            <H2 className="mt-3">What We Offer</H2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PROGRAMS.map((prog) => (
              <Card key={prog.name}>
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary">
                    <prog.icon size={20} />
                  </div>
                  <div>
                    <div className="font-semibold">{prog.name}</div>
                    <div className="text-sm text-muted mt-1">{prog.desc}</div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      {/* SUCCESS STORIES */}
      <Section className="bg-gradient-to-b from-transparent to-white/[0.02]">
        <Container>
          <div className="text-center mb-12">
            <Eyebrow>Success Stories</Eyebrow>
            <H2 className="mt-3">Entrepreneurs We've Supported</H2>
            <p className="text-muted mt-2">Coming soon — check back after program completion.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 opacity-60">
            {[1,2,3].map((i) => (
              <Card key={i} className="text-center py-10">
                <div className="text-4xl mb-3">🏢</div>
                <div className="text-muted text-sm">Success story #{i}</div>
                <div className="text-xs text-muted mt-1">Coming soon</div>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      {/* GET INVOLVED */}
      <Section>
        <Container>
          <div className="text-center mb-12">
            <Eyebrow>Get Involved</Eyebrow>
            <H2 className="mt-3">Join the Movement</H2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {GET_INVOLVED.map((item) => (
              <Link key={item.label} to={item.href} className={clsx('metal-card rounded-2xl p-6 text-center transition-colors hover:border-primary/40')}>
                <div className="text-2xl mb-2">✨</div>
                <div className="font-semibold">{item.label}</div>
                <div className="text-sm text-muted mt-1">{item.desc}</div>
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      {/* DONATE CTA */}
      <Section className="bg-gradient-to-b from-transparent to-primary/5">
        <Container>
          <Card className="text-center max-w-3xl mx-auto">
            <div className="text-4xl mb-4">❤️</div>
            <H2 className="mb-3">Support MAI Opportunities</H2>
            <p className="text-muted max-w-xl mx-auto">
              Your support helps aspiring entrepreneurs receive education, business planning assistance, local resources, and startup support. Every donation makes a difference.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link to="/opportunities/donate" className="btn-primary">
                Donate Now <Heart size={16} />
              </Link>
              <Link to="/opportunities/partners" className="btn-ghost">
                Sponsor an Entrepreneur
              </Link>
            </div>
          </Card>
        </Container>
      </Section>
    </div>
  )
}
