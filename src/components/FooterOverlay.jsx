import React from 'react';

export default function FooterOverlay({ onShopNow }) {
  return (
    <div className="footer-content" style={{ textAlign: 'center', maxWidth: '500px', background: 'transparent' }}>
      <h2 className="footer-thanks" style={{ color: '#ffffff', margin: '0 0 1rem 0' }}>READY TO UPGRADE YOUR BUILD?</h2>
      <p style={{
        fontSize: '0.95rem',
        color: 'rgba(255, 255, 255, 0.8)',
        maxWidth: '400px',
        margin: '0 auto 2rem auto',
        lineHeight: 1.6
      }}>
        Experience the intersection of luxury automotive design and premium metal craftsmanship.
      </p>
      
      <button
        className="pill-btn-footer"
        onClick={onShopNow}
      >
        Shop Collection Now
      </button>
    </div>
  );
}
