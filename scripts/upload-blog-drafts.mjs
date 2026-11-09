// Uploads every article in content/blog/*.md (with front matter) to Supabase as a DRAFT,
// the same way the admin panel's "Save draft" does: hero image uploaded as WebP to the
// blog-images bucket, status 'draft', no publish date. Publishing later from /admin sets the date.
//
// - New slug: inserted as a draft.
// - Existing draft: content and settings updated, stays a draft.
// - Existing published post: left alone (use --update-published to refresh its content only;
//   its status and publish date are never changed).
//
// Needs BLOG_EDITOR_EMAIL / BLOG_EDITOR_PASSWORD (a 'full' admin) in .env.local.
// Usage: npm run blog:drafts            (add --dry-run to only check files)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dryRun = process.argv.includes('--dry-run');
const updatePublished = process.argv.includes('--update-published');
const CATEGORIES = ['Dispatch Tips', 'Owner-Operators', 'Small Fleets', 'Cross-Border', 'Paperwork & Compliance', 'Rates & Brokers', 'Company News'];

const env = {};
for (const file of ['.env', '.env.local']) {
  const p = path.join(root, file);
  if (!existsSync(p)) continue;
  for (const line of readFileSync(p, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

function parseArticle(file) {
  const raw = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const fm = raw.match(/^---\n([\s\S]*?)\n---\n/);
  if (!fm) return null;
  const meta = {};
  for (const line of fm[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  const body = raw.slice(fm[0].length).replace(/^\s*#\s+.+\n+/, '').trim();
  const list = (v) => (v || '').split(',').map((s) => s.trim()).filter(Boolean);
  const problems = [];
  for (const k of ['title', 'slug', 'category', 'excerpt', 'seo_title', 'seo_description', 'primary_keyword', 'image', 'image_alt']) if (!meta[k]) problems.push(`missing ${k}`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(meta.slug || '')) problems.push('bad slug');
  if (!CATEGORIES.includes(meta.category)) problems.push(`unknown category ${meta.category}`);
  if (meta.image && !existsSync(path.join(root, 'public', meta.image))) problems.push(`image not found ${meta.image}`);
  if (body.length < 100) problems.push('content too short');
  return {
    problems,
    row: {
      slug: meta.slug, title: meta.title, excerpt: meta.excerpt, content: body, category: meta.category,
      author: meta.author || 'Simone Harris', image_alt: meta.image_alt, seo_title: meta.seo_title,
      seo_description: meta.seo_description, social_description: meta.social_description || meta.excerpt.slice(0, 200),
      primary_keyword: meta.primary_keyword, secondary_keywords: list(meta.secondary_keywords), tags: list(meta.tags),
      og_image: null, canonical_url: null, featured: false,
    },
    localImage: meta.image,
  };
}

const dir = path.join(root, 'content/blog');
const articles = readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => ({ file: f, ...parseArticle(path.join(dir, f)) })).filter((a) => a.row);
const bad = articles.filter((a) => a.problems.length);
for (const a of bad) console.log(`✗ ${a.file}: ${a.problems.join(', ')}`);
console.log(`${articles.length} articles with front matter, ${bad.length} with problems`);
if (bad.length) process.exit(1);
if (dryRun) process.exit(0);

const url = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!env.BLOG_EDITOR_EMAIL || !env.BLOG_EDITOR_PASSWORD) throw new Error('Add BLOG_EDITOR_EMAIL and BLOG_EDITOR_PASSWORD to .env.local');
const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const { error: loginError } = await supabase.auth.signInWithPassword({ email: env.BLOG_EDITOR_EMAIL, password: env.BLOG_EDITOR_PASSWORD });
if (loginError) throw new Error(`Login failed: ${loginError.message}`);
const { data: role } = await supabase.rpc('siranay_admin_role');
if (role !== 'full') throw new Error(`Role is "${role}"; a 'full' admin is required.`);
console.log(`Signed in as ${env.BLOG_EDITOR_EMAIL}`);

const { data: existingRows, error: listError } = await supabase.from('blog_posts').select('id, slug, status, image');
if (listError) throw new Error(listError.message);
const existing = new Map(existingRows.map((r) => [r.slug, r]));
const month = new Date().toISOString().slice(0, 7);

async function uploadImage(local, slug) {
  const objectPath = `${month}/${slug}-${Date.now().toString(36)}.webp`;
  const { error } = await supabase.storage.from('blog-images').upload(objectPath, readFileSync(path.join(root, 'public', local)), { contentType: 'image/webp', cacheControl: '31536000' });
  if (error) throw new Error(`Image upload failed (${slug}): ${error.message}`);
  return supabase.storage.from('blog-images').getPublicUrl(objectPath).data.publicUrl;
}

const summary = { created: 0, updated: 0, skipped: 0 };
for (const a of articles) {
  const prev = existing.get(a.row.slug);
  if (prev?.status === 'published' && !updatePublished) { console.log(`- skip (published): ${a.row.slug}`); summary.skipped++; continue; }
  const image = prev?.image?.startsWith('http') ? prev.image : await uploadImage(a.localImage, a.row.slug);
  if (prev) {
    // Keep status and publish date exactly as they are.
    const { error } = await supabase.from('blog_posts').update({ ...a.row, image }).eq('id', prev.id);
    if (error) throw new Error(`Update failed (${a.row.slug}): ${error.message}`);
    console.log(`↻ updated (${prev.status}): ${a.row.slug}`); summary.updated++;
  } else {
    const { error } = await supabase.from('blog_posts').insert({ ...a.row, image, status: 'draft', published_at: null });
    if (error) throw new Error(`Insert failed (${a.row.slug}): ${error.message}`);
    console.log(`+ draft: ${a.row.slug}`); summary.created++;
  }
}

const { data: all } = await supabase.from('blog_posts').select('slug, status, published_at').order('status');
console.log(summary);
console.log(`In Supabase now: ${all.filter((r) => r.status === 'draft').length} drafts, ${all.filter((r) => r.status === 'published').length} published`);
await supabase.auth.signOut();
