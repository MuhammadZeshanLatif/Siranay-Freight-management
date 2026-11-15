import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import Hero from '@/components/Hero';
import SectionTitle from '@/components/SectionTitle';
import ProcessSteps from '@/components/ProcessSteps';
import AudienceGrid from '@/components/AudienceGrid';
import FAQ from '@/components/FAQ';
import { services, site } from '@/lib/site';
import { ORG_ID, breadcrumbSchema, jsonLd, pageMeta } from '@/lib/seo';

const serviceSeo = {
  'dispatch-services': {
    title: 'Truck Dispatch Services for Owner-Operators | Siranay',
    description: 'Get truck dispatch support for owner-operators and small fleets. Siranay helps source loads, speak with brokers, coordinate appointments, and manage paperwork.'
  },
  'carrier-setup-assistance': {
    title: 'Carrier Setup Assistance for New Truckers | Siranay',
    description: 'Get organized for freight work with carrier setup help. Siranay assists with broker packets, paperwork, operating preferences, and practical onboarding steps.'
  },
  'billing-invoicing-support': {
    title: 'Trucking Billing & Invoicing Support Services | Siranay',
    description: 'Keep freight paperwork organized with billing and invoicing support. We help track load documents, invoice details, and payment follow-up for your operation.'
  },
  'broker-communication': {
    title: 'Broker Communication for Truck Carriers | Siranay',
    description: 'Stay informed on every load. Siranay supports broker and shipper communication, confirms details, helps with rate conversations, and follows up during trips.'
  },
  'route-coordination': {
    title: 'Freight Route & Appointment Coordination | Siranay',
    description: 'Plan freight routes and appointments with practical dispatch support. We help coordinate pickup windows, delivery timing, equipment needs, and preferred lanes.'
  },
  'cross-border-support': {
    title: 'U.S.–Canada Cross-Border Dispatch Support | Siranay',
    description: 'Move freight across U.S.–Canada lanes with bilingual English/French carrier support, documentation coordination, broker communication, and trip follow-up.'
  },
  'load-sourcing-coordination': {
    title: 'Freight Load Sourcing for Owner-Operators | Siranay',
    description: 'Find freight opportunities aligned with your equipment, preferred lanes, schedule, and goals. Siranay supports load sourcing and broker coordination.'
  },
  'carrier-support': {
    title: 'Ongoing Truck Carrier Support & Dispatch | Siranay',
    description: 'Get ongoing carrier support from pickup to delivery. Siranay helps with appointment updates, broker communication, load changes, and routine follow-up.'
  },
  'bilingual-communication': {
    title: 'Bilingual Freight Communication Services | Siranay',
    description: 'Keep U.S.–Canada freight moving with English and French communication support for carriers, drivers, brokers, and customers on both sides of the border.'
  },
  'small-fleet-support': {
    title: 'Truck Dispatch Support for Small Fleets | Siranay',
    description: 'Support your growing trucking fleet with dispatch coordination, broker communication, load planning, paperwork organization, and responsive trip follow-up.'
  }
};
const serviceDescription = (service) => serviceSeo[service.slug].description;

export function generateStaticParams(){ return services.map(s=>({slug:s.slug})); }

export async function generateMetadata({params}){
  const { slug } = await params;
  const service = services.find(s=>s.slug===slug);
  if(!service) return {};
  return pageMeta({ title: serviceSeo[slug].title, description: serviceDescription(service), path:`/services/${service.slug}/`, image:{ url:service.image, alt:service.title } });
}

const content = {
  'dispatch-services': ['Dispatch that keeps your operation moving','From load sourcing and rate conversations to confirmations, appointment details, and trip support, our dispatch service is structured around clear communication and practical execution.'],
  'carrier-setup-assistance': ['Start organized and road-ready','We help new and existing carriers organize setup information, broker packets, operational preferences, and the documents commonly needed to begin working efficiently.'],
  'billing-invoicing-support': ['Keep paperwork from slowing your cash flow','We help organize invoicing details, payment follow-up information, load documentation, and internal tracking so administrative work stays clear and consistent.'],
  'broker-communication': ['Professional communication on your behalf','We coordinate with brokers and shippers, confirm important load details, support rate conversations, and help resolve routine communication issues quickly and professionally.'],
  'route-coordination': ['Better planning. Fewer avoidable delays.','We support route and appointment coordination around pickup windows, delivery timing, equipment requirements, and your preferred operating lanes.'],
  'cross-border-support': ['Bilingual support for U.S.–Canada operations','Cross-border freight can require tighter communication and more moving parts. We support carriers with bilingual communication, documentation coordination, and clear operational follow-up.'],
  'load-sourcing-coordination': ['Loads aligned with your equipment and goals','We help identify freight opportunities based on your equipment, preferred lanes, schedule, and operating strategy rather than treating every load as a fit.'],
  'carrier-support': ['Support that stays with you through the trip','When load details change or questions come up, we provide responsive communication and follow-up so you are not left handling every operational issue alone.'],
  'bilingual-communication': ['English and French communication without the friction','We provide bilingual communication support for carriers and partners operating between the United States and Canada.'],
  'small-fleet-support': ['Flexible support for owner-operators and growing fleets','Our workflow is designed to scale from one truck to small multi-truck operations while keeping communication personal and organized.']
};

export default async function ServicePage({params}){
  const { slug } = await params;
  const service = services.find(s=>s.slug===slug);
  if(!service) notFound();
  const [headline,body] = content[slug] || [service.title, service.summary];
  const faqs = [[`Is ${service.title.toLowerCase()} available for owner-operators?`,'Yes. Siranay is designed to support owner-operators as well as small fleets.'],['Do you support U.S.–Canada operations?','Yes. Cross-border support is a core part of our service focus, including bilingual English/French communication.'],['How do I get started?','Complete the carrier inquiry form with your authority, equipment, lanes, and contact details. We will review the information and follow up.']];
  const url = `${site.url}/services/${service.slug}/`;
  const schema = { '@context':'https://schema.org','@graph':[
    { '@type':'Service', '@id':`${url}#service`, name:service.title, serviceType:service.title, description:serviceDescription(service), provider:{'@id':ORG_ID}, areaServed:[{'@type':'Country',name:'United States'},{'@type':'Country',name:'Canada'}], audience:{'@type':'BusinessAudience',audienceType:'Owner-operators and small trucking fleets'}, url },
    breadcrumbSchema([['Home','/'],['Services','/services/'],[service.title,`/services/${service.slug}/`]]),
    { '@type':'FAQPage', mainEntity:faqs.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}})) }
  ]};
  return <>
    <Hero compact eyebrow="SIRANAY SERVICE" title={`${service.title.split(' ').slice(0,-1).join(' ')} {accent}`} accent={service.title.split(' ').slice(-1)[0]} text={service.summary} image={service.image} primary="Carrier Inquiry" primaryHref="/carrier-inquiry/" secondary="All Services" secondaryHref="/services/" />
    <section className="section"><div className="container service-detail-layout"><div className="service-detail-image"><Image src={service.contentImage || service.image} alt={service.title} fill sizes="(max-width:900px) 100vw, 45vw"/></div><div><span className="eyebrow">HOW WE HELP</span><h2>{headline}</h2><p>{body}</p><p>Every carrier has different equipment, lane preferences, operating authority, availability, and business goals. We begin by understanding those details, then build a support workflow around the parts of your operation where clear communication and coordination can create the most value.</p><Link href="/carrier-inquiry/" className="btn btn-gold">Start a Carrier Inquiry →</Link></div></div></section>
    <section className="section section-muted"><div className="container"><SectionTitle eyebrow="OUR PROCESS" title="A Clear, Carrier-Focused Process" text="Simple steps, responsive communication, and practical support from inquiry through ongoing dispatch."/><ProcessSteps variant="services"/></div></section>
    <section className="section"><div className="container"><SectionTitle eyebrow="WHO WE SUPPORT" title="Built for Independent Carriers and Small Fleets"/><AudienceGrid/></div></section>
    <section className="section section-muted"><div className="container"><SectionTitle title={`${service.title} FAQs`} align="left"/><FAQ items={faqs}/></div></section>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />
  </>
}
