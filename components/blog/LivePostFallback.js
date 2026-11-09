'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchLivePostBySlug, fetchLivePosts } from '@/lib/blogPosts';
import ArticleView from './ArticleView';

// The static site only contains posts that were live at the last build. When a newer post's URL
// lands on the 404 page, load it from Supabase and show it in place. Rebuild to prerender it for SEO.
export default function LivePostFallback() {
  const [state, setState] = useState({ kind: 'missing' });

  useEffect(() => {
    const slug = window.location.pathname.match(/^\/blog\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/)?.[1];
    if (!slug) return;
    setState({ kind: 'loading' });
    const setMeta = (selector, create, attr, value) => {
      let el = document.head.querySelector(selector);
      if (!el) { el = create(); document.head.appendChild(el); }
      el.setAttribute(attr, value);
    };
    Promise.all([fetchLivePostBySlug(slug), fetchLivePosts()]).then(([post, related]) => {
      if (!post) {
        // Unknown slug served by the live-article shell: keep it out of search results.
        setMeta('meta[name="robots"]', () => Object.assign(document.createElement('meta'), { name: 'robots' }), 'content', 'noindex');
        setState({ kind: 'missing' });
        return;
      }
      document.title = post.seoTitle || `${post.title} | Siranay`;
      setMeta('meta[name="description"]', () => Object.assign(document.createElement('meta'), { name: 'description' }), 'content', post.seoDescription || post.excerpt);
      setMeta('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' }), 'href', post.canonicalUrl || `${window.location.origin}/blog/${post.slug}/`);
      document.querySelector('meta[name="robots"]')?.remove();
      setState({ kind: 'post', post, related });
    });
  }, []);

  if (state.kind === 'post') return <ArticleView post={state.post} related={state.related} />;
  if (state.kind === 'loading') return <section className="legal-page"><div className="container narrow"><p>Loading article…</p></div></section>;
  return (
    <section className="legal-page">
      <div className="container narrow">
        <span className="eyebrow">404</span>
        <h1>Page Not Found</h1>
        <p>The page you requested could not be found.</p>
        <Link href="/" className="btn btn-gold">Back to Home →</Link>
      </div>
    </section>
  );
}
