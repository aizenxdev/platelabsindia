import React from 'react';

export default function HeroOverlay({ isLoaded, onEnter }) {
  return (
    <div className="hero-content">
      {/* Raw Hero Welcome Wrapper */}
      <div className="hero-card">
        <h1 className="hero-title">
          PlateLabs
        </h1>
        <p style={{
          fontSize: '1.1rem',
          fontWeight: '500',
          color: '#ffffff',
          opacity: 0.8,
          maxWidth: '600px',
          margin: '1.2rem auto 2.2rem auto',
          lineHeight: '1.6',
          fontFamily: "'Inter', sans-serif",
          textTransform: 'none'
        }}>
          Your build isn't finished until the plate is. Precision-crafted, custom US-spec plates for the automotive elite.
        </p>
 
        {!isLoaded ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              border: '2px solid rgba(255,255,255,0.15)',
              borderTopColor: '#fff',
              animation: 'spin 1s linear infinite'
            }} />
            <p style={{ fontSize: '0.75rem', letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.6, color: '#fff' }}>
              LOADING ENGINE ENVIRONMENT...
            </p>
            <style>{`
              @keyframes spin {
                to { transform: rotate(360deg); }
              }
            `}</style>
          </div>
        ) : (
          <button
            className="pill-btn"
            onClick={onEnter}
            style={{ cursor: 'pointer' }}
          >
            Enter Experience
          </button>
        )}
      </div>

      <div className="scroll-indicator">
        <span>Scroll to Explore</span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <polyline points="19 12 12 19 5 12"></polyline>
        </svg>
      </div>
    </div>
  );
}
