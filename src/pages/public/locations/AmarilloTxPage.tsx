import { Container, H1, H2, H3, Card, Eyebrow, Chip } from '@/components/ui'
import { Link } from 'react-router-dom'

export function AmarilloTxPage() {
  return (
    <>
      <section>
        <Container className="pt-20 pb-12">
          <Eyebrow>Locations &bull; Texas</Eyebrow>
          <H1 className="mt-3 chrome-text">Technology services in Amarillo, TX.</H1>
          <p className="mt-5 max-w-2xl text-muted leading-relaxed">
            MAI Corp serves businesses and creators in Amarillo, Texas and across all 50 states with custom websites, web applications, ecommerce storefronts, customer portals, and business platforms built with human-led development. Services are available to U.S. customers only.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/studio" className="btn-primary">Start a Project <span className="ml-2">&#8594;</span></Link>
            <Link to="/contact" className="btn-ghost">Contact Us <span className="ml-2">&#8594;</span></Link>
          </div>
          <Link to="/locations" className="mt-6 inline-flex text-sm text-muted hover:text-hi">
            View all locations
          </Link>
        </Container>
      </section>

      <section className="border-t border-line/30">
        <Container className="py-16">
          <Eyebrow>What we build for Amarillo businesses</Eyebrow>
          <H2 className="mt-2 chrome-text">Platforms built for local growth.</H2>
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              ['Websites & Brand Sites', 'Premium marketing sites and landing pages for Amarillo businesses.'],
              ['Web Applications', 'Internal tools, dashboards, and customer portals built for Texas teams.'],
              ['E-Commerce', 'End-to-end storefronts with cart, checkout, and order management.'],
              ['Customer Portals', 'Secure authenticated areas for clients, vendors, and members.'],
              ['Booking Platforms', 'Scheduling, reservations, and confirmation flows.'],
              ['Custom Platforms', 'Operations platforms, inventory, CRM, and custom internal systems.'],
            ].map(([title, body]) => (
              <Card key={title}>
                <H3 className="mt-1">{title}</H3>
                <p className="mt-2 text-sm text-muted leading-relaxed">{body}</p>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-t border-line/30">
        <Container className="py-16 text-center">
          <Chip tone="info">Amarillo, TX</Chip>
          <Chip tone="info">Texas Panhandle</Chip>
          <Chip tone="info">Potter & Randall Counties</Chip>
          <div className="mt-6 text-sm text-muted">MAI Corp — Technology Built With AI by Humans.</div>
        </Container>
      </section>
    </>
  )
}
