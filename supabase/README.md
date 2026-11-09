# Supabase setup

Admin panel: **`/admin`** (Dashboard, Blog Posts, Carrier Inquiries, Contact Messages).

## 1. Tables, security and image bucket (once)

Supabase Dashboard → **SQL Editor → New query** → paste all of `supabase/schema.sql` → **Run**.

It creates `admin_users`, `carrier_inquiries`, `contact_messages`, `blog_posts` and the `blog-images` storage bucket, plus RLS policies. It is safe to re-run, and it upgrades the tables from the older `setup.sql` without losing data.

## 2. Admin login (once)

1. **Authentication → Users → Add user**: email `admin@siranayfreight.com` (or your own), a strong password, and tick "Auto confirm user".
2. Set the email and role at the top of `supabase/register-admin.sql`, then run it in the SQL Editor. Run it once per admin.
   - `full`: sees everything, including Blog Posts.
   - `contacts`: sees Dashboard, Carrier Inquiries and Contact Messages only. The blog is hidden and blocked in the database too.

Only users listed in `admin_users` can open the admin. Also turn off **Authentication → Sign In / Providers → Allow new users to sign up**, because nobody needs to sign up on this site.

## 3. Keys

**Project Settings → API**: copy the **Project URL** and the **anon / publishable** key into `.env`:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...  (old anon key name NEXT_PUBLIC_SUPABASE_ANON_KEY also works)
```

Never use the `service_role` / secret key here. These values are baked into the site when it builds, so run `npm run build` again after you change them and upload the new `out/` folder. If you deploy on Vercel or Netlify, add the same two variables in their environment settings.

## 4. First blog post (once)

Run `supabase/first-blog-post.sql` in the SQL Editor. It publishes "How Much Does a Truck Dispatcher Charge?" (source: `content/blog/how-much-does-a-truck-dispatcher-charge.md`, images in `public/images/blog/`). It then shows in `/admin` → Blog Posts like any other post. After editing the Markdown file, run `node scripts/build-blog-seed.cjs` to regenerate the SQL.

## 5. Auto-deploy when a post is published (once)

Open `supabase/auto-deploy-on-publish.sql`, follow the steps at the top to create a GitHub fine-grained token (Contents: Read and write, this repo only), paste it in, and Run. From then on, publishing, updating a live post, or unpublishing triggers the GitHub "Build & Deploy to Hostinger" workflow, so the post gets its static page within a few minutes. The workflow also runs every 6 hours, which picks up scheduled posts.

Until that rebuild finishes, the post is still reachable: Hostinger serves `/blog/<slug>/` through the live-article page (status 200), and `/sitemap.xml` (via `sitemap.php`) already lists every live post.

## 6. Blog articles as drafts

Articles live in `content/blog/*.md` (front matter + Markdown). `npm run blog:drafts` uploads them to Supabase as drafts, the same way the admin's "Save draft" does (needs `BLOG_EDITOR_EMAIL` / `BLOG_EDITOR_PASSWORD` of a full admin in `.env.local`). Published posts are never changed. Publish each one from `/admin` → Blog Posts; the publish date is the moment you click Publish.
## How it works

- **Forms**: Carrier Inquiry → `carrier_inquiries`, Contact → `contact_messages`. The public site can only insert rows. It cannot read them.
- **Admin**: view, search, filter by status, change status, open details, edit, delete, and add entries by hand. Internal notes are only visible in the admin.
- **Blog**: Save draft (hidden), Publish now, or Schedule (it goes live by itself at that time, no cron job needed). You can write in Markdown or HTML, or import a `.md` / `.html` file. Images are converted to WebP and uploaded to the `blog-images` bucket.
- **Blog on the site**: `/blog` loads live posts from Supabase, so a new post shows up straight away. Post pages that were live at build time are prerendered with full SEO. A post published after the last build still opens through the 404 fallback, but you should rebuild and redeploy now and then so new posts get proper static pages and are added to the sitemap.
- **Apache / Hostinger**: `public/.htaccess` points 404s at `/404.html`, which the fallback needs.
