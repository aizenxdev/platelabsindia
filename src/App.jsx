import React, { useState, useRef, useEffect } from 'react';
import Header from './components/Header';
import GarageScene from './components/GarageScene';
import HeroOverlay from './components/HeroOverlay';
import CustomizerOverlay, { PLATE_TEMPLATES } from './components/CustomizerOverlay';
import FAQOverlay from './components/FAQOverlay';
import ReviewsOverlay from './components/ReviewsOverlay';
import FooterOverlay from './components/FooterOverlay';
import CheckoutOverlay from './components/CheckoutOverlay';
import OrderSuccessOverlay from './components/OrderSuccessOverlay';

export default function App() {
  const [activeSection, setActiveSection] = useState(0);
  const [activePlateStyle, setActivePlateStyle] = useState(0); // Selected plate design style (0 to 4)
  const [text, setText] = useState('SF90'); // Plate Inscription Text
  const [isLoaded, setIsLoaded] = useState(false);
  const [view, setView] = useState('storefront'); // 'storefront' | 'checkout' | 'success'
  const [orderDetails, setOrderDetails] = useState(null);

  // Monitor scroll positioning inside .ui-scroll-layer to update active section index (0 to 4)
  useEffect(() => {
    const scrollContainer = document.querySelector('.ui-scroll-layer');
    if (!scrollContainer) return;

    const sections = scrollContainer.querySelectorAll('.viewport-section, .specs-section, .solid-content-section');
    const observerOptions = {
      root: scrollContainer,
      rootMargin: '0px',
      threshold: 0.35 // Trigger when 35% of the section is visible
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          let idx = 0;
          if (id === 'hero') idx = 0;
          else if (id === 'customizer') idx = 1;
          else if (id === 'reviews') idx = 2; // Three-quarter front high angle camera focus
          else if (id === 'faq') idx = 3;     // Flank profile view camera focus
          else if (id === 'footer') idx = 4;  // Bumper rear focus
          setActiveSection(idx);
        }
      });
    }, observerOptions);

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [isLoaded]);

  // Programmatically scroll the scrollable layer
  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="app-root">
      {/* Layer 1: Fixed WebGL Background */}
      <div className="canvas-container">
        <GarageScene 
          activeSection={activeSection}
          activePlateStyle={activePlateStyle}
          text={text}
          isLoaded={isLoaded}
          setIsLoaded={setIsLoaded}
        />
        <div className="vignette-overlay" style={{ opacity: isLoaded ? 1 : 0 }} />
      </div>

      {/* Layer 2: Natural Scrolling DOM */}
      <div className={`ui-scroll-layer ${view !== 'storefront' ? 'no-scroll' : ''}`}>
        {/* Luxury sticky Header */}
        {isLoaded && <Header />}

        {/* Hero Section Welcome Screen */}
        <section id="hero" className="viewport-section">
          <HeroOverlay 
            isLoaded={isLoaded} 
            onEnter={() => scrollToSection('customizer')} 
          />
        </section>

        {/* Customizer Overlay Screen */}
        <main id="customizer" className="viewport-section customizer-section">
          {/* Left side: Technical Specs of the selected plate template */}
          <div className="customizer-details-left">
            <div className="liquid-glass" style={{ width: '100%', maxWidth: '440px', pointerEvents: 'auto' }}>
              <div style={{ marginBottom: '1.2rem' }}>
                <span style={{ fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.55)' }}>
                  PLATE SPECIFICATIONS
                </span>
                <h3 style={{ fontSize: '1.5rem', margin: '0.2rem 0', fontWeight: 800, color: '#ffffff' }}>
                  {PLATE_TEMPLATES[activePlateStyle]?.name || 'Maranello Style'}
                </h3>
              </div>
              
              <div className="customizer-spec-row">
                <span className="customizer-spec-label">Base Metal Alloy</span>
                <span className="customizer-spec-value">Premium 6061-T6 Aluminum</span>
              </div>
              <div className="customizer-spec-row">
                <span className="customizer-spec-label">Form Factor Spec</span>
                <span className="customizer-spec-value">{PLATE_TEMPLATES[activePlateStyle]?.dimension || '12" x 6" Standard US Spec'}</span>
              </div>
              <div className="customizer-spec-row">
                <span className="customizer-spec-label">Design Layout</span>
                <span className="customizer-spec-value">{PLATE_TEMPLATES[activePlateStyle]?.layout}</span>
              </div>
              <div className="customizer-spec-row">
                <span className="customizer-spec-label">Engraving Detail</span>
                <span className="customizer-spec-value">{PLATE_TEMPLATES[activePlateStyle]?.inlay}</span>
              </div>
              <div className="customizer-spec-row" style={{ border: 'none', paddingBottom: 0, marginBottom: 0 }}>
                <span className="customizer-spec-label">Plate Polish Finish</span>
                <span className="customizer-spec-value">{PLATE_TEMPLATES[activePlateStyle]?.finish}</span>
              </div>
            </div>
          </div>
          
          {/* Mobile middle spacer to show the zoomed 3D plate bumper */}
          <div className="customizer-mobile-spacer mobile-show"></div>
          
          {/* Right side: Configurators */}
          <div className={`overlay-wrapper ${activeSection >= 1 ? 'visible' : ''}`} style={{ width: '100%' }}>
            <CustomizerOverlay 
              activePlateStyle={activePlateStyle}
              text={text}
              onTextChange={setText}
              onSelectPlateStyle={setActivePlateStyle}
              onInitiateBuildOrder={() => setView('checkout')}
            />
          </div>
        </main>

        {/* Section 4: Reviews */}
        <section id="reviews" className="solid-content-section">
          <div className="section-content right">
            <ReviewsOverlay />
          </div>
        </section>

        {/* Section 5: FAQ */}
        <section id="faq" className="solid-content-section">
          <div className="section-content left">
            <FAQOverlay />
          </div>
        </section>

        {/* Section 6: Footer */}
        <section id="footer" className="solid-content-section" style={{ paddingBottom: '80px' }}>
          <div className="section-content center" style={{ position: 'relative' }}>
            <FooterOverlay 
              onShopNow={() => scrollToSection('customizer')} 
            />
          </div>

          {/* Horizontally aligned links flat at the very bottom edge of screen */}
          <div className="footer-nav-container">
            <div className="footer-nav">
              <a href="#terms" onClick={(e) => e.preventDefault()}>TERMS</a>
              <a href="#privacy" onClick={(e) => e.preventDefault()}>PRIVACY</a>
              <a href="#shipping" onClick={(e) => e.preventDefault()}>SHIPPING</a>
              <a href="#returns" onClick={(e) => e.preventDefault()}>RETURNS</a>
              <a href="#press" onClick={(e) => e.preventDefault()}>PRESS KIT</a>
            </div>
          </div>
        </section>
      </div>

      {/* Checkout Screen Overlay */}
      {view === 'checkout' && (
        <CheckoutOverlay 
          text={text}
          activePlateStyle={activePlateStyle}
          onCancel={() => setView('storefront')}
          onOrderComplete={(details) => {
            setOrderDetails(details);
            setView('success');
          }}
        />
      )}

      {/* Success Receipt Screen Overlay */}
      {view === 'success' && orderDetails && (
        <OrderSuccessOverlay 
          orderDetails={orderDetails}
          onContinue={() => {
            setView('storefront');
            setOrderDetails(null);
            scrollToSection('customizer');
          }}
        />
      )}
    </div>
  );
}
