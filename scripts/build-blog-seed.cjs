// Builds supabase/first-blog-post.sql from content/blog/how-much-does-a-truck-dispatcher-charge.md.
// Usage: node scripts/build-blog-seed.cjs
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const md = fs.readFileSync(path.join(root, 'content/blog/how-much-does-a-truck-dispatcher-charge.md'), 'utf8').replace(/\r\n/g, '\n');
const title = md.match(/^#\s+(.+)$/m)[1].trim();
const content = md.replace(/^#\s+.+\n+/, '').trim();

const post = {
  slug: 'how-much-does-a-truck-dispatcher-charge',
  title,
  excerpt: 'What owner-operators really pay for truck dispatch: percentage, flat weekly and per-load fees, the math on a real week, hidden charges and the red flags to check before you sign.',
  category: 'Rates & Brokers',
  author: 'Simone Harris',
  image: '/images/blog/truck-dispatcher-cost-guide.webp',
  image_alt: 'Truck dispatcher planning loads across U.S. lanes on two route-map monitors',
  seo_title: 'How Much Does a Truck Dispatcher Charge? (2026 Fees)',
  seo_description: 'Most truck dispatchers charge owner-operators 5% to 10% of the gross load rate. Compare flat and per-load fees, real-week math and hidden costs to watch for.',
  social_description: 'Dispatch fees explained for owner-operators: typical rates, what a fair fee looks like on a real week, and the extras that make a cheap rate expensive.',
  primary_keyword: 'how much does a truck dispatcher charge',
  secondary_keywords: ['truck dispatcher cost', 'dispatch fee percentage', 'owner operator dispatch service', 'truck dispatch services', 'how much do dispatchers charge per load'],
  tags: ['Truck Dispatch', 'Owner-Operators', 'Dispatch Fees', 'Broker Rates'],
};

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const arr = (a) => `array[${a.map(q).join(', ')}]::text[]`;
const TAG = '$siranay_post$';
if (content.includes(TAG)) throw new Error('Content contains the dollar-quote tag');

const sql = `-- First blog post: "${title}"
-- Run in Supabase -> SQL Editor (after schema.sql). Safe to re-run: it updates the same post.
-- It is published immediately and appears in /admin -> Blog Posts, where you can edit,
-- unpublish, reschedule or delete it like any other post.
insert into public.blog_posts
  (slug, title, excerpt, content, category, author, image, image_alt, seo_title, seo_description,
   social_description, primary_keyword, secondary_keywords, tags, featured, status, published_at)
values (
  ${q(post.slug)},
  ${q(post.title)},
  ${q(post.excerpt)},
  ${TAG}${content}
${TAG},
  ${q(post.category)},
  ${q(post.author)},
  ${q(post.image)},
  ${q(post.image_alt)},
  ${q(post.seo_title)},
  ${q(post.seo_description)},
  ${q(post.social_description)},
  ${q(post.primary_keyword)},
  ${arr(post.secondary_keywords)},
  ${arr(post.tags)},
  true,
  'published',
  now()
)
on conflict (slug) do update set
  title = excluded.title, excerpt = excluded.excerpt, content = excluded.content, category = excluded.category,
  author = excluded.author, image = excluded.image, image_alt = excluded.image_alt, seo_title = excluded.seo_title,
  seo_description = excluded.seo_description, social_description = excluded.social_description,
  primary_keyword = excluded.primary_keyword, secondary_keywords = excluded.secondary_keywords, tags = excluded.tags,
  featured = excluded.featured, status = excluded.status;

select slug, status, published_at from public.blog_posts where slug = ${q(post.slug)};
`;
fs.writeFileSync(path.join(root, 'supabase/first-blog-post.sql'), sql);
module.exports = { post, content };
console.log(`Wrote supabase/first-blog-post.sql (${content.split(/\s+/).length} words)`);
