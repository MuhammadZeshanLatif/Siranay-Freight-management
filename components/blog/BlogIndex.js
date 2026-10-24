'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { readMinutes } from '@/lib/blogMarkdown';
import { DEFAULT_BLOG_IMAGE, blogPath, fetchLivePosts } from '@/lib/blogPosts';
import { formatPostDate } from './ArticleView';

const POSTS_PER_PAGE = 6;

// Blog index in the bail-bond layout: card grid + pagination, sidebar with search, categories,
// recent posts and a CTA. Starts with the posts live at build time, then refreshes from Supabase.
export default function BlogIndex({ initialPosts }) {
  const [posts, setPosts] = useState(initialPosts);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchLivePosts().then((live) => { if (live.length || initialPosts.length === 0) setPosts(live); });
  }, [initialPosts]);

  useEffect(() => { setPage(1); }, [search, category]);

  const ordered = useMemo(
    () => [...posts].sort((a, b) => Number(b.featured) - Number(a.featured) || Date.parse(b.publishedAt) - Date.parse(a.publishedAt)),
    [posts],
  );
  const categories = ordered.reduce((acc, p) => ({ ...acc, [p.category]: (acc[p.category] || 0) + 1 }), {});
  const q = search.trim().toLowerCase();
  const filtered = ordered.filter((p) => (!category || p.category === category) && (!q || `${p.title} ${p.excerpt}`.toLowerCase().includes(q)));
  const totalPages = Math.max(1, Math.ceil(filtered.length / POSTS_PER_PAGE));
  const first = (page - 1) * POSTS_PER_PAGE;
  const current = filtered.slice(first, first + POSTS_PER_PAGE);

  return (
    <div className="blog-layout">
      <div className="blog-main">
        {current.length === 0 ? (
          <div className="blog-empty">
            <h2>{posts.length ? 'No articles match your search.' : 'Articles are on the way.'}</h2>
            <p>{posts.length ? 'Try another search term or category.' : 'We are preparing practical guides for owner-operators and small fleets. Check back soon.'}</p>
          </div>
        ) : (
          <div className="blog-grid">
            {current.map((post) => (
              <article key={post.slug} className="blog-card">
                <Link href={blogPath(post.slug)} className="blog-card-image-link" tabIndex={-1} aria-hidden="true">
                  <img src={post.image || DEFAULT_BLOG_IMAGE} alt="" className="blog-card-image" loading="lazy" width={800} height={450} />
                </Link>
                <div className="blog-card-content">
                  <span className="blog-card-category">{post.category}</span>
                  <h2 className="blog-card-title"><Link href={blogPath(post.slug)}>{post.title}</Link></h2>
                  <p className="blog-card-excerpt">{post.excerpt}</p>
                  <div className="blog-card-meta">
                    <span>{readMinutes(post.content)} min read</span>
                    <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav className="pagination-wrapper" aria-label="Blog pages">
            <div className="pagination">
              <button type="button" className="pagination-btn" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>‹ Previous</button>
              <div className="pagination-numbers">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                  <button key={n} type="button" className={`pagination-number${page === n ? ' active' : ''}`} aria-current={page === n ? 'page' : undefined} onClick={() => setPage(n)}>{n}</button>
                ))}
              </div>
              <button type="button" className="pagination-btn" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>Next ›</button>
            </div>
            <p className="pagination-info">Showing {first + 1}-{Math.min(first + POSTS_PER_PAGE, filtered.length)} of {filtered.length} posts</p>
          </nav>
        )}
      </div>

      <aside className="blog-sidebar" aria-label="Blog sidebar">
        <div className="sidebar-widget">
          <h3>Search</h3>
          <input type="search" className="search-input" placeholder="Search articles..." aria-label="Search articles" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        <div className="sidebar-widget">
          <h3>Categories</h3>
          <ul className="category-list">
            <li><button type="button" className={category === '' ? 'active' : ''} onClick={() => setCategory('')}>All Categories <span>({posts.length})</span></button></li>
            {Object.entries(categories).map(([name, count]) => (
              <li key={name}><button type="button" className={category === name ? 'active' : ''} onClick={() => setCategory(name)}>{name} <span>({count})</span></button></li>
            ))}
          </ul>
        </div>

        {ordered.length > 0 && (
          <div className="sidebar-widget">
            <h3>Recent Posts</h3>
            <div className="recent-posts-list">
              {ordered.slice(0, 5).map((post) => (
                <Link key={post.slug} href={blogPath(post.slug)} className="recent-post-link">
                  <img src={post.image || DEFAULT_BLOG_IMAGE} alt="" className="recent-post-image" loading="lazy" width={72} height={54} />
                  <div className="recent-post-content">
                    <p className="recent-post-title">{post.title}</p>
                    <span className="recent-post-date">{formatPostDate(post.publishedAt)}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="sidebar-widget cta-widget">
          <h3>Need Dispatch Support?</h3>
          <p>Owner-operators and small fleets: tell us about your equipment, lanes and goals.</p>
          <Link href="/carrier-inquiry/" className="btn btn-gold cta-widget-btn">Carrier Inquiry →</Link>
          <Link href="/contact/" className="cta-widget-secondary">Contact Our Team</Link>
          <p className="cta-widget-note">U.S. &amp; Canada · English / French</p>
        </div>
      </aside>
    </div>
  );
}
