import { Link } from 'react-router-dom'
import { Card, Container, Eyebrow, H1, H2 } from '@/components/ui'

export function LocationsIndexPage() {
  return (
    <>
      <section>
        <Container className="pt-20 pb-12">
          <Eyebrow>Locations</Eyebrow>
          <H1 className="mt-3 chrome-text">Technology services across the United States.</H1>
          <p className="mt-5 max-w-3xl text-lg text-muted leading-relaxed">
            MAI Corp serves businesses throughout all 50 states. Our website, application, ecommerce, and custom platform services are
            available to U.S. customers only. Explore our location pages to learn how we support businesses in each area.
          </p>
        </Container>
      </section>

      <section className="border-t border-line/30">
        <Container className="py-16">
          <Eyebrow>Texas</Eyebrow>
          <H2 className="mt-2 chrome-text">Featured location: Texas Panhandle.</H2>
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <H2 className="text-xl chrome-text">Amarillo, TX</H2>
              <p className="mt-3 text-sm text-muted leading-relaxed">
                Custom websites, web applications, ecommerce storefronts, customer portals, and business platforms for Amarillo businesses and creators.
              </p>
              <Link to="/locations/amarillo-tx" className="mt-5 inline-flex text-sm text-hi hover:underline">
                Explore Amarillo technology services <span className="ml-2" aria-hidden="true">→</span>
              </Link>
            </Card>
          </div>
        </Container>
      </section>
    </>
  )
}
