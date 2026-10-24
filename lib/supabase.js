import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
// Accepts the newer "publishable" key name as well as the legacy anon key name.
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const configured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

let cachedClient = null;

export function getSupabase() {
  if (!configured) {
    throw new Error('Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env and rebuild.');
  }
  if (!cachedClient) {
    cachedClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: typeof window !== 'undefined',
        autoRefreshToken: typeof window !== 'undefined',
        storageKey: 'siranay-admin-auth',
      },
    });
  }
  return cachedClient;
}

export const CARRIER_TABLE = 'carrier_inquiries';
export const CONTACT_TABLE = 'contact_messages';

// ------------------------------------------------------------
// PUBLIC — website forms
// ------------------------------------------------------------
export function carrierPayload(formData) {
  return {
    full_name: formData.get('Full Name'),
    company_name: formData.get('Company Name') || null,
    phone: formData.get('Phone Number'),
    email: formData.get('Email Address'),
    operation_type: formData.get('Type of Operation'),
    equipment: formData.getAll('Equipment'),
    preferred_lanes: formData.get('Preferred Lanes / Regions'),
    needs: formData.get('Needs'),
    consent: formData.get('Contact consent') === 'Agreed',
  };
}

export function contactPayload(formData) {
  return {
    full_name: formData.get('Name'),
    email: formData.get('Email'),
    phone: formData.get('Phone') || null,
    subject: formData.get('Subject'),
    message: formData.get('Message'),
  };
}

async function publicInsert(table, row) {
  const { error } = await getSupabase().from(table).insert(row);
  if (error) {
    console.error(`${table} insert:`, error.message);
    throw new Error('Could not send your details. Please try again or email us directly.');
  }
}

export const submitCarrier = (form) => publicInsert(CARRIER_TABLE, carrierPayload(new FormData(form)));
export const submitContact = (form) => publicInsert(CONTACT_TABLE, contactPayload(new FormData(form)));

// ------------------------------------------------------------
// ADMIN — auth
// ------------------------------------------------------------
// 'full' (everything incl. blog), 'contacts' (no blog) or null (not an admin).
async function getAdminRole() {
  const { data, error } = await getSupabase().rpc('siranay_admin_role');
  return !error && (data === 'full' || data === 'contacts') ? data : null;
}

export async function adminSignIn(email, password) {
  const supabase = getSupabase();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, error: error.message || 'Incorrect email or password.' };
  const role = await getAdminRole();
  if (!role) {
    await supabase.auth.signOut();
    return { ok: false, error: 'This account does not have administrator access. Run supabase/register-admin.sql for it.' };
  }
  return { ok: true, role };
}

export async function adminSignOut() {
  await getSupabase().auth.signOut();
}

export async function getAdminSession() {
  if (!configured) return null;
  const { data } = await getSupabase().auth.getSession();
  if (!data.session) return null;
  const role = await getAdminRole();
  return role ? { ...data.session, role } : null;
}

// ------------------------------------------------------------
// ADMIN — submissions CRUD (carrier_inquiries / contact_messages)
// ------------------------------------------------------------
export async function fetchSubmissions(table) {
  const { data, error } = await getSupabase().from(table).select('*').order('created_at', { ascending: false }).limit(1000);
  if (error) {
    const missing = error.code === 'PGRST205' || error.code === '42P01';
    throw new Error(missing ? 'Table not found. Run supabase/schema.sql in the Supabase SQL Editor once.' : 'Could not load submissions.');
  }
  return data || [];
}

export async function adminAddSubmission(table, row) {
  const { error } = await getSupabase().from(table).insert({ ...row, source: 'admin_manual' });
  if (error) throw new Error(error.message || 'Could not add submission.');
}

export async function adminUpdateSubmission(table, id, row) {
  const { error } = await getSupabase().from(table).update(row).eq('id', id);
  if (error) throw new Error(error.message || 'Could not update submission.');
}

export async function adminDeleteSubmission(table, id) {
  const { error } = await getSupabase().from(table).delete().eq('id', id);
  if (error) throw new Error(error.message || 'Could not delete submission.');
}
