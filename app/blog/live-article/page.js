import LivePostFallback from '@/components/blog/LivePostFallback';
import '../blog.css';

// Shell for blog posts published after the last build. public/.htaccess rewrites unknown
// /blog/<slug>/ URLs here (status 200); the post loads from Supabase until the next deploy
// prerenders it. The shell itself is not linked or listed in the sitemap.
export const metadata = { title: { absolute: 'Blog | Siranay Freight Management' }, robots: { index: false, follow: true } };

export default function LiveArticlePage() {
  return <LivePostFallback />;
}
