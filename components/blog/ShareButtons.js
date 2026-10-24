'use client';
import { useState } from 'react';

const ICONS = {
  facebook: <path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8Z" fill="currentColor" />,
  x: <path d="M4 4l7.2 9.6L4.4 20H6l6-5.6 4.2 5.6H20l-7.6-10.1L18.8 4h-1.6l-5.5 5.1L7.9 4H4Z" fill="currentColor" />,
  linkedin: <path d="M6.5 8.5H3V20h3.5V8.5ZM4.8 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM20 13.4c0-3.1-1.7-5.1-4.4-5.1-1.5 0-2.5.8-3 1.6V8.5H9.2V20h3.5v-6c0-1.5.5-2.6 1.9-2.6s1.9 1.1 1.9 2.6v6H20v-6.6Z" fill="currentColor" />,
  link: <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
};
const Svg = ({ name }) => <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">{ICONS[name]}</svg>;

export default function ShareButtons({ url, title }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  return (
    <div className="bm-share-row">
      <span className="bm-share-label">Share this article:</span>
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${u}`} target="_blank" rel="noopener noreferrer" className="bm-share-btn" aria-label="Share on Facebook"><Svg name="facebook" /></a>
      <a href={`https://twitter.com/intent/tweet?url=${u}&text=${t}`} target="_blank" rel="noopener noreferrer" className="bm-share-btn" aria-label="Share on X"><Svg name="x" /></a>
      <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`} target="_blank" rel="noopener noreferrer" className="bm-share-btn" aria-label="Share on LinkedIn"><Svg name="linkedin" /></a>
      <button type="button" className="bm-share-btn" aria-label={copied ? 'Link copied' : 'Copy link'} title={copied ? 'Copied!' : 'Copy link'}
        onClick={() => navigator.clipboard?.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })}>
        <Svg name="link" />
      </button>
    </div>
  );
}
