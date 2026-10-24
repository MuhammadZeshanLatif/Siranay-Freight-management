// Publishes the first blog post to Supabase the same way the admin panel does:
// signs in as a 'full' admin, uploads the WebP images to the blog-images bucket,
// then saves the post as published.
//
// Needs in .env.local (git-ignored, never committed):
//   BLOG_EDITOR_EMAIL=your full-admin email
//   BLOG_EDITOR_PASSWORD=its password
// Usage: npm run blog:publish
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

const env = {};
for (const file of ['.env', '.env.local']) {
  const p = path.join(root, file);
  if (!existsSync(p)) continue;
  for (const line of readFileSync(p, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const { BLOG_EDITOR_EMAIL: email, BLOG_EDITOR_PASSWORD: password } = env;
if (!url || !key) throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env');
if (!email || !password) throw new Error('Add BLOG_EDITOR_EMAIL and BLOG_EDITOR_PASSWORD (a full admin) to .env.local');

const { post, content } = require('./build-blog-seed.cjs');
const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
if (loginError) throw new Error(`Login failed: ${loginError.message}`);
const { data: role } = await supabase.rpc('siranay_admin_role');
if (role !== 'full') throw new Error(`${email} has role "${role}". Blog publishing needs a 'full' admin.`);
console.log(`Signed in as ${email} (full admin)`);

// Upload every /images/blog/*.webp the post uses, like the admin image upload does.
const localImages = [...new Set([post.image, ...[...content.matchAll(/\]\((\/images\/blog\/[^)\s]+\.webp)\)/g)].map((m) => m[1])])];
const month = new Date().toISOString().slice(0, 7);
const uploaded = {};
for (const local of localImages) {
  const bytes = readFileSync(path.join(root, 'public', local));
  const base = path.basename(local, '.webp');
  const objectPath = `${month}/${base}-${Date.now().toString(36)}.webp`;
  const { error } = await supabase.storage.from('blog-images').upload(objectPath, bytes, { contentType: 'image/webp', cacheControl: '31536000' });
  if (error) throw new Error(`Image upload failed for ${local}: ${error.message}`);
  uploaded[local] = supabase.storage.from('blog-images').getPublicUrl(objectPath).data.publicUrl;
  console.log(`Uploaded ${local} -> ${uploaded[local]}`);
}

let body = content;
for (const [local, remote] of Object.entries(uploaded)) body = body.split(`(${local})`).join(`(${remote})`);

const { data: existing } = await supabase.from('blog_posts').select('id, published_at').eq('slug', post.slug).maybeSingle();
const row = {
  ...(existing ? { id: existing.id } : {}),
  slug: post.slug,
  title: post.title,
  excerpt: post.excerpt,
  content: body,
  category: post.category,
  author: post.author,
  image: uploaded[post.image] || post.image,
  image_alt: post.image_alt,
  og_image: null,
  seo_title: post.seo_title,
  seo_description: post.seo_description,
  social_description: post.social_description,
  primary_keyword: post.primary_keyword,
  secondary_keywords: post.secondary_keywords,
  tags: post.tags,
  canonical_url: null,
  featured: true,
  status: 'published',
  published_at: existing?.published_at || new Date().toISOString(),
};
const { data: saved, error } = await supabase.from('blog_posts').upsert(row).select('slug, status, published_at').single();
if (error) throw new Error(`Saving the post failed: ${error.message}`);
console.log(`Published: /blog/${saved.slug}/ (status ${saved.status}, ${saved.published_at})`);

// Confirm the public site can see it (anonymous read, like a visitor).
const visitor = createClient(url, key, { auth: { persistSession: false } });
const { data: live } = await visitor.from('blog_posts').select('slug').eq('slug', post.slug).maybeSingle();
console.log(live ? 'Visible to website visitors: yes' : 'WARNING: not visible to visitors yet');
await supabase.auth.signOut();
