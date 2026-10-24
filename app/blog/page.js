import BlogIndex from '@/components/blog/BlogIndex';
import { fetchLivePosts } from '@/lib/blogPosts';
import { breadcrumbSchema, jsonLd, pageMeta } from '@/lib/seo';
import { site } from '@/lib/site';
import './blog.css';

export const metadata = pageMeta({
  title: 'Trucking & Dispatch Blog for Owner-Operators | Siranay',
  description: 'Practical guides on truck dispatch, broker rates, paperwork and U.S.–Canada freight for owner-operators and small fleets, from the Siranay dispatch team.',
  path: '/blog'
});

export default async function BlogPage() {
  const posts = await fetchLivePosts();
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbSchema([['Home', '/'], ['Blog', '/blog/']]),
      {
        '@type': 'Blog',
        '@id': `${site.url}/blog/#blog`,
        name: 'Siranay Freight Management Blog',
        url: `${site.url}/blog/`,
        inLanguage: 'en-US',
        publisher: { '@id': `${site.url}/#organization` },
        blogPost: posts.slice(0, 20).map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: `${site.url}/blog/${p.slug}/`, datePublished: p.publishedAt }))
      }
    ]
  };
  return <div className="blog-magazine-index">
    <section className="blog-hero">
      <div className="blog-hero-inner">
        <div className="gold-divider" aria-hidden="true" />
        <h1>Trucking &amp; Dispatch Resources</h1>
        <p>Practical guides for owner-operators and small fleets on dispatch, brokers, rates, paperwork and U.S.–Canada lanes.</p>
      </div>
    </section>
    <section className="blog-index-section"><div className="blog-index-wrap"><BlogIndex initialPosts={posts}/></div></section>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />
  </div>;
}
