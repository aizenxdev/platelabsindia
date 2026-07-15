import React, { useState } from 'react';

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);

  return (
    <header className="brand-header">
      <div className="header-logo">
        PLATELABS<span className="logo-dot">.</span>
      </div>

      {/* Mobile Hamburger Toggle Button */}
      <button 
        className="mobile-hamburger-btn" 
        onClick={toggleMenu} 
        aria-label="Toggle Menu"
        style={{ pointerEvents: 'auto' }}
      >
        <span className={`bar ${isOpen ? 'open' : ''}`}></span>
        <span className={`bar ${isOpen ? 'open' : ''}`}></span>
        <span className={`bar ${isOpen ? 'open' : ''}`}></span>
      </button>

      <nav className={`header-nav-menu ${isOpen ? 'mobile-open' : ''}`}>
        <a href="#customizer" className="nav-link" onClick={() => setIsOpen(false)}>Customizer</a>
        <a href="#specs" className="nav-link" onClick={() => setIsOpen(false)}>Specifications</a>
        <a href="#reviews" className="nav-link" onClick={() => setIsOpen(false)}>Reviews</a>
        <a href="#customizer" className="btn-neon" onClick={() => setIsOpen(false)}>Build Plate</a>
      </nav>
    </header>
  );
}
