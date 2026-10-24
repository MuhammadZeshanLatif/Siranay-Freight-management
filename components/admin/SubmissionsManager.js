'use client';
import { useState } from 'react';
import {
  CARRIER_TABLE,
  CONTACT_TABLE,
  adminAddSubmission,
  adminDeleteSubmission,
  adminUpdateSubmission,
} from '@/lib/supabase';

export const STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'archived', label: 'Archived' },
];

const OPERATION_TYPES = ['Owner-Operator', 'Small Fleet', 'New Carrier', 'Cross-Border Carrier'];

export function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

function formatStatusLabel(status) {
  return String(status || '')
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function getInitials(name) {
  return String(name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

const list = (value) => (Array.isArray(value) ? value.join(', ') : value || '');

// Per-table setup: table columns, modal fields and detail rows.
export const SUBMISSION_CONFIGS = {
  carriers: {
    table: CARRIER_TABLE,
    title: 'Carrier Inquiry Submissions',
    singular: 'Carrier Inquiry',
    searchPlaceholder: 'Search name, company, email, phone, lanes…',
    search: (r) => `${r.full_name} ${r.company_name} ${r.email} ${r.phone} ${r.operation_type} ${list(r.equipment)} ${r.preferred_lanes} ${r.needs}`,
    grid: '1.3fr 1.3fr 1fr 1fr 1.1fr 1.5fr 1.1fr 1fr 1.4fr',
    minWidth: 1200,
    headings: ['Name', 'Contact', 'Operation', 'Equipment', 'Lanes', 'Needs', 'Received', 'Status', 'Actions'],
    cells: (r) => [
      <span key="op">{r.operation_type || '—'}</span>,
      <span key="eq" className="bbadmin-message-cell">{list(r.equipment) || '—'}</span>,
      <span key="lanes" className="bbadmin-message-cell">{r.preferred_lanes || '—'}</span>,
      <span key="needs" className="bbadmin-message-cell">{r.needs || '—'}</span>,
    ],
    fields: [
      { name: 'full_name', label: 'Full Name', required: true, placeholder: 'Enter full name' },
      { name: 'company_name', label: 'Company Name', placeholder: 'Trucking company name' },
      { name: 'phone', label: 'Phone', type: 'tel', placeholder: '(555) 555-5555' },
      { name: 'email', label: 'Email', type: 'email', placeholder: 'name@example.com' },
      { name: 'operation_type', label: 'Type of Operation', type: 'select', options: OPERATION_TYPES },
      { name: 'equipment', label: 'Equipment (comma separated)', type: 'list', placeholder: 'Dry Van, Reefer' },
      { name: 'preferred_lanes', label: 'Preferred Lanes / Regions', full: true, placeholder: 'Northeast, Midwest, U.S.–Canada…' },
      { name: 'status', label: 'Status', type: 'status' },
      { name: 'consent', label: 'Agreed to be contacted', type: 'checkbox' },
      { name: 'needs', label: 'Needs', type: 'textarea', full: true, placeholder: 'Lanes, start date, goals…' },
      { name: 'admin_notes', label: 'Internal Notes', type: 'textarea', full: true, placeholder: 'Only visible in the admin dashboard' },
    ],
    detail: (r) => [
      ['Full Name', r.full_name],
      ['Company', r.company_name],
      ['Phone', r.phone],
      ['Email', r.email],
      ['Type of Operation', r.operation_type],
      ['Equipment', list(r.equipment)],
      ['Preferred Lanes', r.preferred_lanes],
      ['Contact Consent', r.consent ? 'Agreed' : 'No'],
      ['Status', formatStatusLabel(r.status)],
      ['Source', formatStatusLabel(r.source)],
      ['Received On', formatDate(r.created_at)],
    ],
    longText: [['Needs', 'needs'], ['Internal Notes', 'admin_notes']],
  },
  contacts: {
    table: CONTACT_TABLE,
    title: 'Contact Form Submissions',
    singular: 'Contact Message',
    searchPlaceholder: 'Search name, email, phone, subject…',
    search: (r) => `${r.full_name} ${r.email} ${r.phone} ${r.subject} ${r.message}`,
    grid: '1.3fr 1.3fr 1.1fr 1.8fr 1.1fr 1fr 1.4fr',
    minWidth: 1040,
    headings: ['Name', 'Contact', 'Subject', 'Message', 'Received', 'Status', 'Actions'],
    cells: (r) => [
      <span key="subject">{r.subject || '—'}</span>,
      <span key="message" className="bbadmin-message-cell">{r.message || '—'}</span>,
    ],
    fields: [
      { name: 'full_name', label: 'Full Name', required: true, placeholder: 'Enter full name' },
      { name: 'phone', label: 'Phone', type: 'tel', placeholder: '(555) 555-5555' },
      { name: 'email', label: 'Email', type: 'email', placeholder: 'name@example.com' },
      { name: 'subject', label: 'Subject', placeholder: 'Reason for contact' },
      { name: 'status', label: 'Status', type: 'status' },
      { name: 'message', label: 'Message', type: 'textarea', full: true, placeholder: 'Message / details' },
      { name: 'admin_notes', label: 'Internal Notes', type: 'textarea', full: true, placeholder: 'Only visible in the admin dashboard' },
    ],
    detail: (r) => [
      ['Full Name', r.full_name],
      ['Phone', r.phone],
      ['Email', r.email],
      ['Subject', r.subject],
      ['Status', formatStatusLabel(r.status)],
      ['Source', formatStatusLabel(r.source)],
      ['Received On', formatDate(r.created_at)],
    ],
    longText: [['Message', 'message'], ['Internal Notes', 'admin_notes']],
  },
};

function readFields(form, fields) {
  const data = new FormData(form);
  const row = {};
  for (const field of fields) {
    const value = data.get(field.name);
    if (field.type === 'checkbox') row[field.name] = value === 'on';
    else if (field.type === 'list') row[field.name] = String(value || '').split(',').map((item) => item.trim()).filter(Boolean);
    else if (field.name === 'admin_notes') row[field.name] = String(value || '');
    else row[field.name] = String(value || '').trim() || null;
  }
  return row;
}

export default function SubmissionsManager({ config, records, loading, loadError, onReload, onRecordsChange }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [formMode, setFormMode] = useState({ kind: 'closed' }); // 'closed' | 'add' | {kind:'edit', record}
  const [detail, setDetail] = useState(null);
  const [savedMessage, setSavedMessage] = useState('');

  async function saveEntry(event) {
    event.preventDefault();
    const row = readFields(event.currentTarget, config.fields);
    try {
      if (formMode.kind === 'add') {
        await adminAddSubmission(config.table, row);
        setSavedMessage('Submission added successfully.');
      } else if (formMode.kind === 'edit') {
        await adminUpdateSubmission(config.table, formMode.record.id, row);
        setSavedMessage('Submission updated successfully.');
      }
      await onReload();
      window.setTimeout(() => {
        setFormMode({ kind: 'closed' });
        setSavedMessage('');
      }, 800);
    } catch (err) {
      setSavedMessage(err.message || 'Could not save. Please try again.');
    }
  }

  async function changeStatus(id, status) {
    try {
      await adminUpdateSubmission(config.table, id, { status });
      onRecordsChange(records.map((r) => (r.id === id ? { ...r, status } : r)));
    } catch {
      setError('Could not update status.');
    }
  }

  async function deleteRecord(id, name) {
    if (!window.confirm(`Delete submission from ${name || 'this contact'}? This cannot be undone.`)) return;
    try {
      await adminDeleteSubmission(config.table, id);
      if (detail?.id === id) setDetail(null);
      await onReload();
    } catch {
      setError('Could not delete submission.');
    }
  }

  const total = records.length;
  const newCount = records.filter((r) => r.status === 'new').length;
  const resolvedCount = records.filter((r) => r.status === 'resolved').length;

  const filtered = records.filter((r) => {
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (search && !config.search(r).toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const gridStyle = { gridTemplateColumns: config.grid };

  return (
    <div className="bbadmin-shell bbadmin-shell--embedded">
      <div className="bbadmin-topbar__actions bbadmin-section-actions">
        <button type="button" className="bbadmin-btn-ghost" onClick={onReload}>↻ Refresh</button>
        <button type="button" className="bbadmin-btn-primary" onClick={() => setFormMode({ kind: 'add' })}>+ Add Entry</button>
      </div>

      <div className="bbadmin-content">
        {(error || loadError) && <p className="bbadmin-banner-error">{error || loadError}</p>}

        <section className="bbadmin-stats" aria-label="Overview">
          <div className="bbadmin-stat">
            <span className="bbadmin-stat__icon">📥</span>
            <div><span>Total Submissions</span><strong>{total}</strong></div>
          </div>
          <div className="bbadmin-stat bbadmin-stat--gold">
            <span className="bbadmin-stat__icon">🆕</span>
            <div><span>New / Unread</span><strong>{newCount}</strong></div>
          </div>
          <div className="bbadmin-stat bbadmin-stat--green">
            <span className="bbadmin-stat__icon">✅</span>
            <div><span>Resolved</span><strong>{resolvedCount}</strong></div>
          </div>
        </section>

        <div className="bbadmin-toolbar">
          <input className="bbadmin-search" type="search" placeholder={config.searchPlaceholder} value={search} onChange={(e) => setSearch(e.target.value)} />
          <div className="bbadmin-filter">
            <button type="button" className={statusFilter === 'all' ? 'active' : ''} onClick={() => setStatusFilter('all')}>All</button>
            {STATUS_OPTIONS.map((s) => (
              <button key={s.value} type="button" className={statusFilter === s.value ? 'active' : ''} onClick={() => setStatusFilter(s.value)}>{s.label}</button>
            ))}
          </div>
        </div>

        <article className="bbadmin-card">
          <header className="bbadmin-card__head">
            <h2>{config.title}</h2>
            <p>{filtered.length} record{filtered.length === 1 ? '' : 's'}</p>
          </header>

          {loading && <p className="bbadmin-loading">Loading submissions…</p>}

          <div className="bbadmin-table-scroll">
            <div className="bbadmin-table" style={{ minWidth: config.minWidth }}>
              <div className="bbadmin-table__head" style={gridStyle}>
                {config.headings.map((heading) => <span key={heading}>{heading}</span>)}
              </div>
              {!loading && filtered.length === 0 ? (
                <p className="bbadmin-empty">No submissions found.</p>
              ) : (
                filtered.map((r, index) => (
                  <div className="bbadmin-table__row" style={gridStyle} key={r.id}>
                    <span className={`bbadmin-person bbadmin-person--${(index % 4) + 1}`}>
                      <b>{getInitials(r.full_name)}</b>
                      <span className="bbadmin-stacked">
                        <span className="bbadmin-person__name">{r.full_name || '—'}</span>
                        {r.company_name && <small>{r.company_name}</small>}
                      </span>
                    </span>
                    <span className="bbadmin-stacked">
                      <a href={r.phone ? `tel:${r.phone}` : undefined}>{r.phone || '—'}</a>
                      <small>{r.email ? <a href={`mailto:${r.email}`}>{r.email}</a> : '—'}</small>
                    </span>
                    {config.cells(r)}
                    <span>{formatDate(r.created_at)}</span>
                    <span>
                      <select
                        className={`bbadmin-status-select bbadmin-status--${r.status}`}
                        value={r.status}
                        onChange={(e) => changeStatus(r.id, e.target.value)}
                        aria-label="Change status"
                      >
                        {STATUS_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                    </span>
                    <span className="bbadmin-row-actions">
                      <button type="button" onClick={() => setDetail(r)}>Detail</button>
                      <button type="button" onClick={() => setFormMode({ kind: 'edit', record: r })}>Edit</button>
                      <button type="button" className="danger" onClick={() => deleteRecord(r.id, r.full_name)}>Delete</button>
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </article>
      </div>

      {formMode.kind !== 'closed' && (
        <EntryModal
          config={config}
          mode={formMode}
          savedMessage={savedMessage}
          onClose={() => { setFormMode({ kind: 'closed' }); setSavedMessage(''); }}
          onSubmit={saveEntry}
        />
      )}

      {detail && <DetailModal config={config} record={detail} onClose={() => setDetail(null)} />}
    </div>
  );
}

function Field({ label, children, full = false }) {
  return (
    <label className={full ? 'bbadmin-modal__field--full' : undefined}>
      <span>{label}</span>
      {children}
    </label>
  );
}

function FieldInput({ field, record }) {
  const value = record?.[field.name];
  if (field.type === 'status') {
    return (
      <select name={field.name} defaultValue={value || 'new'}>
        {STATUS_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
      </select>
    );
  }
  if (field.type === 'select') {
    return (
      <select name={field.name} defaultValue={value || ''}>
        <option value="">Select one</option>
        {[...new Set([...field.options, ...(value ? [value] : [])])].map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    );
  }
  if (field.type === 'textarea') return <textarea name={field.name} rows={4} placeholder={field.placeholder} defaultValue={value || ''} />;
  if (field.type === 'checkbox') return <input name={field.name} type="checkbox" className="bbadmin-checkbox" defaultChecked={record ? Boolean(value) : true} />;
  if (field.type === 'list') return <input name={field.name} placeholder={field.placeholder} defaultValue={list(value)} />;
  return <input name={field.name} type={field.type || 'text'} placeholder={field.placeholder} defaultValue={value || ''} required={field.required} />;
}

function EntryModal({ config, mode, savedMessage, onClose, onSubmit }) {
  const isEdit = mode.kind === 'edit';
  const r = isEdit ? mode.record : null;

  return (
    <div className="bbadmin-modal" role="dialog" aria-modal="true">
      <button className="bbadmin-modal__backdrop" type="button" aria-label="Close form" onClick={onClose} />
      <form className="bbadmin-modal__panel" onSubmit={onSubmit} key={r?.id || 'new'}>
        <header>
          <div>
            <small>{isEdit ? 'UPDATE RECORD' : 'NEW RECORD'}</small>
            <h2>{isEdit ? `Edit ${config.singular}` : `Add ${config.singular}`}</h2>
          </div>
          <button type="button" aria-label="Close form" onClick={onClose}>×</button>
        </header>

        <div className="bbadmin-modal__grid">
          {config.fields.map((field) => (
            <Field key={field.name} label={field.label} full={field.full}>
              <FieldInput field={field} record={r} />
            </Field>
          ))}
        </div>

        {savedMessage && <p className="bbadmin-modal__success">{savedMessage}</p>}

        <footer>
          <button type="button" onClick={onClose}>Cancel</button>
          <button type="submit">{isEdit ? 'Save Changes' : 'Add Submission'}</button>
        </footer>
      </form>
    </div>
  );
}

function DetailModal({ config, record, onClose }) {
  return (
    <div className="bbadmin-modal" role="dialog" aria-modal="true">
      <button className="bbadmin-modal__backdrop" type="button" aria-label="Close details" onClick={onClose} />
      <div className="bbadmin-modal__panel">
        <header>
          <div>
            <small>{config.singular.toUpperCase()}</small>
            <h2>{record.full_name || 'Unnamed'}</h2>
          </div>
          <button type="button" aria-label="Close details" onClick={onClose}>×</button>
        </header>

        <div className="bbadmin-detail-grid">
          {config.detail(record).map(([label, value]) => (
            <div className="bbadmin-detail-item" key={label}>
              <span>{label}</span>
              <strong>{value || '—'}</strong>
            </div>
          ))}
          {config.longText.map(([label, key]) => (
            <div className="bbadmin-detail-item bbadmin-detail-item--full" key={key}>
              <span>{label}</span>
              <div className="bbadmin-detail-scroll"><p>{record[key] || '—'}</p></div>
            </div>
          ))}
        </div>

        <footer>
          <button type="button" onClick={onClose}>Close</button>
        </footer>
      </div>
    </div>
  );
}
