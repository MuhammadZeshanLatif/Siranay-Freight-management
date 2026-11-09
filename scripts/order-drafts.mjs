// Orders posts in /admin → Blog Posts (sorted by last update, newest first) to match the
// publishing plan: #1 at the top. Touches each post in reverse order; nothing else changes.
// Usage: npm run blog:order
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

// Publishing plan agreed with the client: educational topics first, rates/pricing last.
export const PLAN = [
  // Weeks 1–8: dispatch services, working with brokers, bilingual U.S.–Canada
  'truck-dispatch-services-for-owner-operators',
  'bilingual-dispatch-quebec-freight',
  'freight-broker-vs-dispatcher',
  'hauling-freight-into-canada-checklist',
  'how-to-choose-a-truck-dispatch-company',
  'broker-carrier-packet-documents',
  'aci-emanifest-for-us-carriers',
  'how-to-get-loads-with-new-authority',
  'pars-vs-paps',
  'self-dispatch-vs-dispatch-service',
  'double-brokering-warning-signs',
  'ace-emanifest-canadian-carriers',
  'dispatch-services-for-small-fleets',
  'canada-vs-us-hours-of-service',
  'how-to-read-a-rate-confirmation',
  'first-load-checklist-new-authority',
  // Weeks 9–23: second batch, rotating brokers / cross-border / dispatch
  'how-to-vet-a-freight-broker',
  'fast-card-for-truck-drivers',
  'what-to-tell-your-dispatcher',
  'cbsa-carrier-code',
  'bill-of-lading-explained',
  'check-calls-trucking',
  'customs-broker-cross-border-trucking',
  'proof-of-delivery-pod',
  'driver-dispatcher-communication',
  'french-phrases-for-truck-drivers',
  'broker-carrier-agreement-clauses',
  'drop-and-hook-vs-live-load',
  'busiest-us-canada-border-crossings-trucks',
  'mc-number-vs-dot-number',
  'shipping-appointments-fcfs',
  'quebec-french-road-signs-truckers',
  'build-relationships-with-freight-brokers',
  'us-hours-of-service-rules',
  'cabotage-rules-us-canada',
  'load-tracking-apps-brokers',
  'home-time-planning-owner-operators',
  'plan-round-trip-us-canada-freight',
  'boc-3-filing-explained',
  'partial-loads-multi-stop-freight',
  'metric-guide-us-truckers-canada',
  'cargo-claims-osd',
  'power-only-trucking',
  'dui-truck-driver-enter-canada',
  'protect-mc-number-identity-theft',
  'csa-scores-explained',
  // Later: other educational topics
  'truck-dispatch-agreement',
  'how-to-reduce-deadhead-miles',
  'best-load-boards-for-owner-operators',
  'ifta-irp-ucr-explained',
  'dry-van-vs-reefer-vs-flatbed',
  'how-to-grow-from-owner-operator-to-small-fleet',
  // On hold: rates and pricing
  'is-a-truck-dispatcher-worth-it',
  'how-to-negotiate-freight-rates-with-brokers',
  'trucking-cost-per-mile',
  'detention-layover-tonu-lumper-pay',
  'freight-factoring-recourse-vs-non-recourse',
  'how-much-does-a-truck-dispatcher-charge',
];

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const env = {};
for (const file of ['.env', '.env.local']) {
  const p = path.join(root, file);
  if (!existsSync(p)) continue;
  for (const line of readFileSync(p, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false } });
const { error } = await supabase.auth.signInWithPassword({ email: env.BLOG_EDITOR_EMAIL, password: env.BLOG_EDITOR_PASSWORD });
if (error) throw new Error(`Login failed: ${error.message}`);

const { data: rows } = await supabase.from('blog_posts').select('id, slug, title, status');
const bySlug = new Map(rows.map((r) => [r.slug, r]));
const missing = PLAN.filter((s) => !bySlug.has(s));
if (missing.length) console.log('Not in Supabase:', missing.join(', '));

// Reverse order: the last post touched becomes the newest, so #1 ends up at the top.
for (const slug of [...PLAN].reverse()) {
  const row = bySlug.get(slug);
  if (!row) continue;
  const { error: e } = await supabase.from('blog_posts').update({ title: row.title }).eq('id', row.id);
  if (e) throw new Error(`${slug}: ${e.message}`);
  await new Promise((r) => setTimeout(r, 250));
}

const { data: ordered } = await supabase.from('blog_posts').select('slug, status').order('updated_at', { ascending: false });
ordered.forEach((r, i) => console.log(`${String(i + 1).padStart(2)}. [${r.status}] ${r.slug}`));
await supabase.auth.signOut();
