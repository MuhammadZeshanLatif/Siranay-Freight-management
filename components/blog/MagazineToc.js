'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';

// Numbered table of contents with scroll-spy (same structure as the bail-bond magazine TOC).
export default function MagazineToc({ entries }) {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState(entries[0]?.id);

  const onScrollSpy = useCallback(() => {
    // The header stays pinned on blog pages, so measure from its bottom edge.
    const offset = (document.getElementById('siranay-header')?.getBoundingClientRect().bottom || 0) + 40;
    let current = entries[0]?.id;
    for (const { id } of entries) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= offset) current = id;
    }
    if (current) setActiveId(current);
  }, [entries]);

  useEffect(() => {
    onScrollSpy();
    window.addEventListener('scroll', onScrollSpy, { passive: true });
    return () => window.removeEventListener('scroll', onScrollSpy);
  }, [onScrollSpy]);

  function go(event, id) {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.replaceState(null, '', `#${id}`);
    setOpen(false);
  }

  return (
    <>
      <button type="button" className="bm-toc-toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        Table of contents
        <svg className={`bm-chevron${open ? ' bm-chevron--open' : ''}`} viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
      </button>
      <div className={`bm-toc${open ? ' bm-toc--open' : ''}`}>
        <p className="bm-toc-title">Table of Contents</p>
        {entries.length > 0 ? (
          <ol className="bm-toc-list">
            {entries.map((entry, index) => (
              <li key={entry.id}>
                <a href={`#${entry.id}`} className={activeId === entry.id ? 'bm-toc-link--active' : undefined} onClick={(e) => go(e, entry.id)}>
                  <span className="bm-toc-prefix">{index + 1}.</span>{entry.label}
                </a>
              </li>
            ))}
          </ol>
        ) : <p className="bm-toc-empty">Read the full article below.</p>}
        <div className="bm-notsure-cta">
          <h4>Need Dispatch Support?</h4>
          <p>Tell us about your truck, lanes and goals. Our team will follow up.</p>
          <Link href="/carrier-inquiry/" className="bm-notsure-btn">Start a Carrier Inquiry →</Link>
        </div>
      </div>
    </>
  );
}
