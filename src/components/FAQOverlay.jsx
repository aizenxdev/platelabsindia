import React, { useState } from 'react';

const FAQS = [
  {
    question: "ARE THESE PLATES LEGAL FOR STREET USE?",
    answer: "These are custom showroom and aesthetic plates designed for vehicle exhibitions, track events, and luxury garages. Street legality varies by jurisdiction—always check your local DMV regulations."
  },
  {
    question: "WHAT MATERIALS ARE UTILIZED?",
    answer: "CNC-machined from 6061-T6 aerospace-grade aluminum. We apply a fine bead-blasted texture, anodize with high-density pigments, and seal with a weather-resistant protective lacquer."
  },
  {
    question: "WHAT IS THE FITTING CONFIGURATION?",
    answer: "All plates are manufactured to strict US mounting dimensions (12\" x 6\") with standard pre-drilled bolt slots, aligning seamlessly with factory bumper mounts."
  },
  {
    question: "HOW LONG DOES HAND-CRAFTING TAKE?",
    answer: "Because each order undergoes specialized milling and finishing, production requires 5-7 business days prior to carbon-neutral express dispatch."
  }
];

export default function FAQOverlay() {
  const [activeIndex, setActiveIndex] = useState(null);

  const toggleFaq = (idx) => {
    setActiveIndex(activeIndex === idx ? null : idx);
  };

  return (
    <div className="liquid-glass" style={{ maxWidth: '500px' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <span style={{ fontSize: '0.75rem', letterSpacing: '0.15em', textTransform: 'uppercase', opacity: 0.5 }}>
          CUSTOMER SERVICE
        </span>
        <h2 style={{ fontSize: '2rem', margin: '0.2rem 0', fontWeight: 800 }}>
          BUILD FAQS
        </h2>
      </div>

      <div className="faq-list">
        {FAQS.map((faq, idx) => (
          <div key={idx} className={`faq-item ${activeIndex === idx ? 'active' : ''}`}>
            <div className="faq-question" onClick={() => toggleFaq(idx)}>
              <span>{faq.question}</span>
              <span className="faq-arrow">▼</span>
            </div>
            <div className="faq-answer">
              {faq.answer}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
