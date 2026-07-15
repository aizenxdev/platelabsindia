import React from 'react';

const PLATE_TEMPLATES = [
  { 
    name: 'Maranello Style', 
    price: '₹1,299', 
    finish: 'Matte Anodized Obsidian Black',
    dimension: '12" x 6" Standard US Spec',
    layout: 'Modern Aggressive Borders',
    inlay: 'Maranello Slanted Italic font'
  },
  { 
    name: 'Heritage Style', 
    price: '₹1,299', 
    finish: 'Classic Vintage Cream Coat',
    dimension: '12" x 6" Standard US Spec',
    layout: 'Classic Heritage Double Border',
    inlay: 'California Script & Vintage Serif'
  },
  { 
    name: 'GT Carbon Style', 
    price: '₹1,499', 
    finish: 'Satin Carbon Charcoal Finish',
    dimension: '12" x 6" Standard US Spec',
    layout: 'Porsche Top/Bottom Horizontal Lines',
    inlay: 'Centered Logo & Tight Spaced Letters'
  },
  { 
    name: 'CSL Platinum Style', 
    price: '₹1,299', 
    finish: 'Bead-Blasted Platinum Silver',
    dimension: '12" x 6" Standard US Spec',
    layout: 'Clean Minimalist Borderless',
    inlay: 'Stretched Heavy Font & Corner Bolts'
  },
  { 
    name: 'Stealth Bull Style', 
    price: '₹1,399', 
    finish: 'Stealth Nero Carbon Pattern',
    dimension: '12" x 6" Standard US Spec',
    layout: 'Futuristic Grid Pattern Inlay',
    inlay: 'Sleek Syncopate Wide Typography'
  }
];

export default function CustomizerOverlay({ activePlateStyle, text, onTextChange, onSelectPlateStyle, onInitiateBuildOrder }) {
  const plate = PLATE_TEMPLATES[activePlateStyle] || PLATE_TEMPLATES[0];

  return (
    <aside className="customizer-overlay liquid-glass">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.2rem' }}>
        <div>
          <span style={{ fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.55)' }}>
            BESPOKE CONFIGURATION
          </span>
          <h3 style={{ fontSize: '1.5rem', margin: '0.2rem 0', fontWeight: 800, color: '#ffffff' }}>
            Plate Customizer
          </h3>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.55)', textTransform: 'uppercase' }}>
            Base Price
          </span>
          <div style={{ fontFamily: 'Space Grotesk', fontSize: '1.6rem', fontWeight: 'bold', color: '#ffffff', marginTop: '-0.2rem' }}>
            {plate.price}
          </div>
        </div>
      </div>

      <div className="customizer-container" style={{ gap: '1.2rem' }}>
        <div className="customizer-input-group">
          <label>PLATE INSCRIPTION (MAX 8 CHARS)</label>
          <input
            type="text"
            className="customizer-input"
            value={text}
            onChange={(e) => onTextChange(e.target.value.slice(0, 8).toUpperCase())}
            placeholder="SF90"
            maxLength={8}
          />
          <span className="mobile-hide" style={{ fontSize: '0.65rem', color: 'rgba(255, 255, 255, 0.5)', textAlign: 'center', marginTop: '0.1rem', letterSpacing: '0.02em' }}>
            CUSTOM INSCRIPTION IS CNC ENGRAVED DIRECTLY INTO ANODIZATION
          </span>
        </div>

        <div className="customizer-input-group">
          <label>SELECT LICENSE PLATE DESIGN STYLE</label>
          <div className="car-selector" style={{ gap: '0.5rem' }}>
            {PLATE_TEMPLATES.map((plateItem, idx) => (
              <button
                key={plateItem.name}
                className={`pill-btn ${activePlateStyle === idx ? 'active' : ''}`}
                onClick={() => onSelectPlateStyle(idx)}
                style={{ fontSize: '0.7rem', padding: '0.55rem 0.8rem' }}
              >
                {plateItem.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        <button 
          className="pill-btn btn-neon" 
          onClick={onInitiateBuildOrder}
          style={{
            width: '100%',
            marginTop: '0.2rem',
            cursor: 'pointer'
          }}
        >
          Initiate Build Order
        </button>
      </div>
    </aside>
  );
}
export { PLATE_TEMPLATES };
