import React from 'react';

const REVIEWS = [
  {
    author: "MARCUS K. (PORSCHE 911 OWNER)",
    rating: "★★★★★",
    text: "Immaculate CNC machining. The matte black anodized finish matches my GT3RS carbon fiber rear diffuser perfectly. Incredible visual presence."
  },
  {
    author: "SARAH T. (BMW M4 OWNER)",
    rating: "★★★★★",
    text: "The industrial titanium bolts on the corners give it a rugged, mechanical aesthetics. The custom engraving is perfectly sharp. Top-tier build quality."
  },
  {
    author: "JULIAN V. (ASTON MARTIN DBS OWNER)",
    rating: "★★★★★",
    text: "Truly a work of art. The classic script logo engraving fits the heritage of the DBS beautifully. It's the ultimate garage display piece."
  }
];

export default function ReviewsOverlay() {
  return (
    <div className="liquid-glass" style={{ maxWidth: '500px' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <span style={{ fontSize: '0.75rem', letterSpacing: '0.15em', textTransform: 'uppercase', opacity: 0.5 }}>
          COMMUNITY FEEDBACK
        </span>
        <h2 style={{ fontSize: '2rem', margin: '0.2rem 0', fontWeight: 800 }}>
          CLIENT REVIEWS
        </h2>
      </div>

      <div className="reviews-container">
        {REVIEWS.map((rev, idx) => (
          <div key={idx} className="review-card">
            <div className="review-header">
              <span className="review-author">{rev.author}</span>
              <span className="review-stars">{rev.rating}</span>
            </div>
            <p className="review-text">
              "{rev.text}"
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
