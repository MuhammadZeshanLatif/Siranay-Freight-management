import { notFound } from 'next/navigation';
import ArticleView from '@/components/blog/ArticleView';
import { DEFAULT_BLOG_IMAGE, blogPath, fetchLivePosts } from '@/lib/blogPosts';
import '../blog.css';

export const dynamicParams = false;

// Posts live at build time are prerendered here. Newer posts are shown by the 404 fallback until the next build.
export async function generateStaticParams() {
  livePosts ??= fetchLivePosts();
  const posts = await livePosts;
  // Static export needs at least one path; this placeholder renders the 404 page.
  return posts.length ? posts.map((post) => ({ slug: post.slug })) : [{ slug: 'coming-soon' }];
}

let livePosts;
async function findPost(slug) {
  livePosts ??= fetchLivePosts();
  return (await livePosts).find((post) => post.slug === slug) || null;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await findPost(slug);
  if (!post) return { title: 'Blog', robots: { index: false, follow: true } };
  const description = post.seoDescription || post.excerpt;
  const image = post.ogImage || post.image || DEFAULT_BLOG_IMAGE;
  // SEO title is used as written (the admin counts it against 60 characters); otherwise add a short brand.
  return {
    title: { absolute: post.seoTitle || `${post.title} | Siranay` },
    description,
    keywords: [post.primaryKeyword, ...post.secondaryKeywords, ...post.tags].filter(Boolean),
    alternates: { canonical: post.canonicalUrl || blogPath(post.slug) },
    openGraph: {
      type: 'article',
      title: post.seoTitle || post.title,
      description: post.socialDescription || description,
      url: blogPath(post.slug),
      siteName: 'Siranay Freight Management',
      locale: 'en_US',
      section: post.category,
      tags: post.tags,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt || post.publishedAt,
      authors: [post.author],
      images: [{ url: image, alt: post.imageAlt || post.title }]
    },
    twitter: { card: 'summary_large_image', title: post.seoTitle || post.title, description: post.socialDescription || description, images: [image] }
  };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = await findPost(slug);
  if (!post) notFound();
  return <ArticleView post={post} related={await livePosts} />;
}
