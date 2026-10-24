'use client';
import { useCallback, useEffect, useState } from 'react';
import {
  CARRIER_TABLE,
  CONTACT_TABLE,
  adminSignIn,
  adminSignOut,
  configured,
  fetchSubmissions,
  getAdminSession,
} from '@/lib/supabase';
import { adminFetchPosts, postState } from '@/lib/blogPosts';
import AdminWorkspace, { ADMIN_SECTIONS } from './AdminWorkspace';
import BlogManager from './BlogManager';
import SubmissionsManager, { SUBMISSION_CONFIGS, formatDate } from './SubmissionsManager';
import '@/app/blog/blog.css';

const sectionFromPath = () => {
  const id = window.location.pathname.replace(/^\/admin\/?/, '').split('/')[0];
  return ADMIN_SECTIONS.some((s) => s.id === id) ? id : 'dashboard';
};

export default function AdminPortal() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [carriers, setCarriers] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [section, setSection] = useState('dashboard');
  const [adminEmail, setAdminEmail] = useState('');
  const [role, setRole] = useState(null);
  const [blogPosts, setBlogPosts] = useState([]);

  const loadData = useCallback(async (canBlog) => {
    setLoadingData(true);
    setLoadError('');
    try {
      const [carrierRows, contactRows] = await Promise.all([fetchSubmissions(CARRIER_TABLE), fetchSubmissions(CONTACT_TABLE)]);
      setCarriers(carrierRows);
      setContacts(contactRows);
    } catch (err) {
      setLoadError(err.message || 'Could not load submissions.');
    } finally {
      setLoadingData(false);
    }
    if (canBlog) adminFetchPosts().then(setBlogPosts).catch(() => setBlogPosts([]));
    else setBlogPosts([]);
  }, []);

  useEffect(() => {
    setSection(sectionFromPath());
    getAdminSession()
      .then((session) => {
        if (session) {
          setAuthenticated(true);
          setAdminEmail(session.user?.email || '');
          setRole(session.role);
          loadData(session.role === 'full');
        }
      })
      .catch(() => {})
      .finally(() => setCheckingSession(false));
  }, [loadData]);

  useEffect(() => {
    const onPop = () => setSection(sectionFromPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  function changeSection(id) {
    const path = id === 'dashboard' ? '/admin/' : `/admin/${id}/`;
    if (window.location.pathname !== path) window.history.pushState({}, '', path);
    setSection(id);
  }

  async function login(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result = await adminSignIn(email, password);
      if (!result.ok) {
        setError(result.error || 'Incorrect email or password.');
        return;
      }
      setAuthenticated(true);
      setRole(result.role);
      getAdminSession().then((session) => setAdminEmail(session?.user?.email || email));
      await loadData(result.role === 'full');
    } catch (err) {
      setError(err.message || 'Could not sign in.');
    } finally {
      setSubmitting(false);
    }
  }

  async function logout() {
    await adminSignOut();
    setAuthenticated(false);
    setRole(null);
    setEmail('');
    setPassword('');
    setCarriers([]);
    setContacts([]);
    setBlogPosts([]);
  }

  if (checkingSession) {
    return (
      <div className="bbadmin-boot">
        <span className="bbadmin-boot__spinner" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="bbadmin-login">
        <div className="bbadmin-login__glow bbadmin-login__glow--one" />
        <div className="bbadmin-login__glow bbadmin-login__glow--two" />
        <form className="bbadmin-login__card" onSubmit={login}>
          <div className="bbadmin-login__brand">
            <span className="bbadmin-login__mark">SF</span>
            <span>
              SIRANAY <strong>FREIGHT MANAGEMENT</strong>
            </span>
          </div>
          <span className="bbadmin-login__eyebrow">SECURE ADMIN PORTAL</span>
          <h1>Welcome back</h1>
          <p>Sign in with your Supabase admin account.</p>

          <label htmlFor="sfadmin-email">Admin email</label>
          <input
            id="sfadmin-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@siranayfreight.com"
            autoComplete="username"
            required
          />
          <label htmlFor="sfadmin-password">Password</label>
          <input
            id="sfadmin-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />
          {!configured && <span className="bbadmin-login__error">Supabase is not configured yet. Add the keys to .env and rebuild the site.</span>}
          {error && <span className="bbadmin-login__error">{error}</span>}
          <button type="submit" disabled={submitting || !configured}>
            {submitting ? 'SIGNING IN…' : <>LOGIN TO DASHBOARD <span aria-hidden>→</span></>}
          </button>
          <small>Authorized personnel only</small>
        </form>
      </div>
    );
  }

  const newCarriers = carriers.filter((c) => c.status === 'new').length;
  const newContacts = contacts.filter((c) => c.status === 'new').length;
  const canBlog = role === 'full';
  const sections = canBlog ? ADMIN_SECTIONS : ADMIN_SECTIONS.filter((s) => s.id !== 'blog');
  const active = sections.some((s) => s.id === section) ? section : 'dashboard';

  return (
    <AdminWorkspace
      sections={sections}
      activeSection={active}
      onSectionChange={changeSection}
      email={adminEmail}
      roleLabel={canBlog ? 'Administrator' : 'Inquiries Manager'}
      onSignOut={logout}
      counts={{ carriers: newCarriers, contacts: newContacts }}
    >
      {active === 'dashboard' && (
        <DashboardOverview canBlog={canBlog} carriers={carriers} contacts={contacts} posts={blogPosts} onOpen={changeSection} />
      )}
      {active === 'blog' && <BlogManager onPostsChange={setBlogPosts} />}
      {active === 'carriers' && (
        <SubmissionsManager
          config={SUBMISSION_CONFIGS.carriers}
          records={carriers}
          loading={loadingData}
          loadError={loadError}
          onReload={() => loadData(canBlog)}
          onRecordsChange={setCarriers}
        />
      )}
      {active === 'contacts' && (
        <SubmissionsManager
          config={SUBMISSION_CONFIGS.contacts}
          records={contacts}
          loading={loadingData}
          loadError={loadError}
          onReload={() => loadData(canBlog)}
          onRecordsChange={setContacts}
        />
      )}
    </AdminWorkspace>
  );
}

function DashboardOverview({ canBlog, carriers, contacts, posts, onOpen }) {
  const counts = posts.reduce((acc, p) => { acc[postState(p)] += 1; return acc; }, { draft: 0, scheduled: 0, published: 0 });
  const upcoming = posts
    .filter((p) => postState(p) === 'scheduled')
    .sort((a, b) => Date.parse(a.publishedAt) - Date.parse(b.publishedAt))
    .slice(0, 5);
  const newCarriers = carriers.filter((c) => c.status === 'new').length;
  const newContacts = contacts.filter((c) => c.status === 'new').length;

  return (
    <>
      <section className={`aw-overview${canBlog ? '' : ' aw-overview--short'}`} aria-label="Overview">
        {canBlog && <>
          <div className="aw-overview-card aw-overview-card--gold"><span>Published posts</span><strong>{counts.published}</strong></div>
          <div className="aw-overview-card"><span>Scheduled posts</span><strong>{counts.scheduled}</strong></div>
          <div className="aw-overview-card"><span>Drafts</span><strong>{counts.draft}</strong></div>
        </>}
        <div className={`aw-overview-card${canBlog ? '' : ' aw-overview-card--gold'}`}><span>New carrier inquiries</span><strong>{newCarriers}</strong></div>
        <div className="aw-overview-card"><span>New contact messages</span><strong>{newContacts}</strong></div>
        {!canBlog && <>
          <div className="aw-overview-card"><span>Total carrier inquiries</span><strong>{carriers.length}</strong></div>
          <div className="aw-overview-card"><span>Total contact messages</span><strong>{contacts.length}</strong></div>
        </>}
      </section>
      <section className="aw-panel">
        {canBlog ? <>
          <h2>Coming up</h2>
          <p>Scheduled posts go live on the blog automatically at their publish time.</p>
          {upcoming.length ? (
            <ul className="aw-upcoming">
              {upcoming.map((p) => <li key={p.id}><span>{p.title}</span><small>{formatDate(p.publishedAt)}</small></li>)}
            </ul>
          ) : <p>No scheduled posts.</p>}
        </> : <>
          <h2>Inquiries</h2>
          <p>New submissions from the website forms appear here. Mark them In Progress or Resolved as you follow up.</p>
        </>}
        <div className="aw-quick-actions">
          {canBlog && <button type="button" className="bbadmin-btn-primary" onClick={() => onOpen('blog')}>Manage blog posts</button>}
          <button type="button" className={canBlog ? 'bbadmin-btn-ghost' : 'bbadmin-btn-primary'} onClick={() => onOpen('carriers')}>View carrier inquiries ({carriers.length})</button>
          <button type="button" className="bbadmin-btn-ghost" onClick={() => onOpen('contacts')}>View contact messages ({contacts.length})</button>
        </div>
      </section>
    </>
  );
}
