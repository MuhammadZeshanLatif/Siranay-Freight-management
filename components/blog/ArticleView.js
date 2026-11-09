import Link from 'next/link';
import { SITE_ORIGIN, readMinutes, renderArticle } from '@/lib/blogMarkdown';
import { DEFAULT_BLOG_IMAGE, FOUNDER, blogPath, isFounder, postSchema } from '@/lib/blogPosts';
import { jsonLd } from '@/lib/seo';
import MagazineToc from './MagazineToc';
import ShareButtons from './ShareButtons';

export const formatPostDate = (iso) => (iso
  ? new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso))
  : '');

const truncate = (text, max = 48) => (text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`);

const Icon = ({ d, size = 14 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {[].concat(d).map((p) => <path key={p} d={p} />)}
  </svg>
);
const ICON = {
  back: 'M19 12H5m6-7-7 7 7 7',
  calendar: ['M8 2v4M16 2v4M3 10h18', 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z'],
  clock: ['M12 7v5l3 2', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z'],
  updated: ['M21 12a9 9 0 0 1-15.5 6.2L3 16', 'M3 12A9 9 0 0 1 18.5 5.8L21 8', 'M21 3v5h-5M3 21v-5h5'],
  check: ['M9 12l2 2 4-4', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z'],
  next: 'M5 12h14m-6-7 7 7-7 7',
  truck: ['M3 6h11v9H3z', 'M14 9h4l3 3v3h-7z', 'M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M18 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'],
};

// Article page in the same structure as the bail-bond magazine layout:
// back link · [TOC | article card | sidebar], breadcrumb, meta row, hero, body, tags + share, prev/next.
// Links to /blog/<slug>/ posts that aren't live yet (drafts, scheduled) render as plain text,
// so articles can link to each other before they're all published.
function unlinkDeadBlogLinks(html, liveSlugs) {
  return html.replace(/<a href="(?:https?:\/\/[^"/]+)?\/blog\/([a-z0-9-]+)\/?(?:#[^"]*)?"[^>]*>([\s\S]*?)<\/a>/g,
    (link, slug, text) => (liveSlugs.has(slug) ? link : text));
}

const DAY = 86400000;

export default function ArticleView({ post, related = [] }) {
  const rendered = renderArticle(post.content);
  const { toc, faqs } = rendered;
  const html = unlinkDeadBlogLinks(rendered.html, new Set([post.slug, ...related.map((p) => p.slug)]));
  const showUpdated = post.updatedAt && Date.parse(post.updatedAt) - Date.parse(post.publishedAt) > DAY;
  const hero = post.image || DEFAULT_BLOG_IMAGE;
  const founder = isFounder(post.author);
  const url = `${SITE_ORIGIN}${blogPath(post.slug)}`;
  const others = related.filter((p) => p.slug !== post.slug);
  const [prevPost, nextPost] = others;

  return (
    <div className="blog-magazine blog-post-page">
      <div className="bm-inner">
        <div className="bm-back">
          <Link href="/blog/"><Icon d={ICON.back} /> All Articles</Link>
        </div>

        <div className="bm-grid">
          <div className="bm-toc-col">
            <MagazineToc entries={toc} />
          </div>

          <div className="bm-center">
            <header className="bm-hero-block">
              <nav className="bm-breadcrumb" aria-label="Breadcrumb">
                <Link href="/">Home</Link>{' › '}<Link href="/blog/">Blog</Link>{' › '}<span>{post.category}</span>{' › '}<span aria-current="page">{truncate(post.title)}</span>
              </nav>

              <h1 className="bm-h1">{post.title}</h1>
              {post.excerpt && <p className="bm-subtitle">{post.excerpt}</p>}

              <div className="bm-meta-row">
                {founder && <img src={FOUNDER.image} alt={`${FOUNDER.name}, ${FOUNDER.role}`} className="bm-meta-avatar" width={32} height={32} />}
                <span className="bm-meta-item">By <strong>{post.author}</strong></span>
                {post.publishedAt && <span className="bm-meta-item"><Icon d={ICON.calendar} /><time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time></span>}
                <span className="bm-meta-item"><Icon d={ICON.clock} />{readMinutes(post.content)} min read</span>
                {showUpdated && <span className="bm-meta-item bm-meta-item--updated"><Icon d={ICON.updated} />Updated: <time dateTime={post.updatedAt}>{formatPostDate(post.updatedAt)}</time></span>}
              </div>

              <div className="bm-hero-image-wrap">
                <img src={hero} alt={post.imageAlt || post.title} className="bm-hero-img" width={1600} height={900} fetchPriority="high" />
              </div>
            </header>

            <article className="bm-article">
              <div className="bm-db-article blog-article-body" dangerouslySetInnerHTML={{ __html: html }} />

              <div className="bm-tags-share">
                {post.tags?.length > 0 && (
                  <div className="bm-tags-row">
                    <span className="bm-tags-label">Tags:</span>
                    {post.tags.map((tag) => <span key={tag} className="bm-tag-pill">{tag}</span>)}
                  </div>
                )}
                <ShareButtons url={url} title={post.title} />
              </div>

              <div className="bm-prev-next">
                <Link href={prevPost ? blogPath(prevPost.slug) : '/blog/'} className="bm-prev-card">
                  <p className="bm-nav-direction"><Icon d={ICON.back} />Previous Post</p>
                  <p className="bm-nav-title">{prevPost ? prevPost.title : 'Back to Blog'}</p>
                </Link>
                <Link href={nextPost ? blogPath(nextPost.slug) : '/blog/'} className="bm-next-card">
                  <p className="bm-nav-direction bm-nav-direction--right">Next Post<Icon d={ICON.next} /></p>
                  <p className="bm-nav-title">{nextPost ? nextPost.title : 'Browse All Articles'}</p>
                </Link>
              </div>
            </article>
          </div>

          <aside className="bm-sidebar" aria-label="Article sidebar">
            {founder && (
              <div className="bm-widget">
                <p className="bm-widget-label">About the Author</p>
                <img src={FOUNDER.image} alt={`${FOUNDER.name}, ${FOUNDER.role}`} className="bm-author-avatar" width={56} height={56} />
                <div className="bm-author-name"><Link href="/about/">{FOUNDER.name.toUpperCase()}</Link><span className="bm-icon-gold" aria-label="Verified"><Icon d={ICON.check} size={16} /></span></div>
                <p className="bm-author-role">{FOUNDER.role}</p>
                <p className="bm-author-bio">{FOUNDER.bio}</p>
              </div>
            )}

            {others.length > 0 && (
              <div className="bm-widget">
                <p className="bm-widget-label">Related Articles</p>
                {others.slice(0, 3).map((p) => (
                  <Link key={p.slug} href={blogPath(p.slug)} className="bm-related-link">
                    <img src={p.image || DEFAULT_BLOG_IMAGE} alt="" className="bm-related-thumb" width={56} height={56} loading="lazy" />
                    <div className="bm-related-body">
                      <p className="bm-related-title">{p.title}</p>
                      {p.excerpt && <p className="bm-related-date">{truncate(p.excerpt, 70)}</p>}
                    </div>
                  </Link>
                ))}
              </div>
            )}

            <div className="bm-consult-cta">
              <div className="bm-consult-icon-wrap"><Icon d={ICON.truck} size={22} /></div>
              <h3>Ready for Dependable Dispatch?</h3>
              <p>Owner-operators and small fleets: tell us about your equipment and lanes. We&apos;re onboarding carriers for January 2027.</p>
              <Link href="/carrier-inquiry/" className="bm-btn bm-btn--primary bm-btn--full">Start a Carrier Inquiry</Link>
            </div>
          </aside>
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(postSchema(post, faqs))} />
    </div>
  );
}
