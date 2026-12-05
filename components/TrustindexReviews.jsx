'use client';

import React, { useEffect, useRef } from 'react';
import { REVIEWS } from '@/lib/data';

const GOOGLE_PROFILE_URL = 'https://share.google/IpwMJEo79aMTk0fXO';

export default function TrustindexReviews() {
  const containerRef = useRef(null);
  const rawWidget =
    process.env.NEXT_PUBLIC_TRUSTINDEX_WIDGET_ID?.trim() || '5c2f28f8797720342806d520906';

  const scriptSrc = rawWidget
    ? rawWidget.startsWith('http')
      ? rawWidget
      : `https://cdn.trustindex.io/loader.js?${rawWidget}`
    : '';

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !scriptSrc) return;

    container.innerHTML = '';
    const script = document.createElement('script');
    script.src = scriptSrc;
    script.async = true;
    script.defer = true;
    container.appendChild(script);

    return () => {
      container.innerHTML = '';
    };
  }, [scriptSrc]);

  if (scriptSrc) {
    return <div ref={containerRef} className="trustindex-widget-container" />;
  }

  return (
    <div>
      {/* Google Rating Summary Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          background: '#ffffff',
          border: '1px solid #E2E8F0',
          borderRadius: '16px',
          padding: '1.25rem 1.75rem',
          marginBottom: '2rem',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '1.75rem', fontWeight: 800, color: '#002D59' }}>5.0</span>
          <div>
            <div style={{ color: '#F59E0B', fontSize: '1.15rem', lineHeight: 1.1 }}>★★★★★</div>
            <div style={{ fontSize: '0.85rem', color: '#64748B', marginTop: '0.2rem' }}>
              Google Verified Rating • KCS Tours
            </div>
          </div>
        </div>

        <a
          href={GOOGLE_PROFILE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary"
        >
          View All Google Reviews &rarr;
        </a>
      </div>

      {/* Review Cards Grid */}
      <div className="reviews-grid">
        {REVIEWS.map((rev, idx) => (
          <div key={idx} className="review-card">
            <div className="review-header">
              <img src={rev.avatar} alt={rev.name} className="reviewer-avatar" />
              <div>
                <h4 className="reviewer-name">{rev.name}</h4>
                <div className="reviewer-country">
                  {rev.flag} {rev.country} • <span style={{ color: '#64748B' }}>{rev.date}</span>
                </div>
              </div>
            </div>
            <div style={{ color: 'var(--accent-gold)', fontSize: '1.1rem', marginBottom: '0.6rem' }}>
              ★★★★★
            </div>
            <h5 style={{ fontSize: '1.05rem', marginBottom: '0.5rem', color: '#002D59' }}>
              &ldquo;{rev.title}&rdquo;
            </h5>
            <p className="review-quote">{rev.comment}</p>
            <div style={{ marginTop: 'auto' }}>
              <span className="review-tour-tag">Booked: {rev.tour}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
