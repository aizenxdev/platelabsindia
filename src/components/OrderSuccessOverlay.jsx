import React from 'react';

export default function OrderSuccessOverlay({ orderDetails, onContinue }) {
  const {
    transactionId,
    amount,
    plateText,
    plateStyle,
    finish,
    quantity,
    shipping,
    timestamp
  } = orderDetails;

  // Calculate delivery date estimates based on standard/express shipping choice
  const orderDate = new Date(timestamp || Date.now());
  
  const getEtaRange = () => {
    const minDays = shipping.method === 'express' ? 2 : 5;
    const maxDays = shipping.method === 'express' ? 3 : 7;
    
    const minDate = new Date(orderDate);
    minDate.setDate(orderDate.getDate() + minDays);
    
    const maxDate = new Date(orderDate);
    maxDate.setDate(orderDate.getDate() + maxDays);

    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return `${minDate.toLocaleDateString('en-IN', options)} - ${maxDate.toLocaleDateString('en-IN', options)}`;
  };

  const getProductionDate = () => {
    const prodDate = new Date(orderDate);
    prodDate.setDate(orderDate.getDate() + 3); // 3 days for CNC Laser custom engraving
    return prodDate.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="checkout-overlay-wrapper">
      <div className="checkout-container liquid-glass success-container" style={{ maxWidth: '680px' }}>
        
        {/* Animated Checkmark Circle */}
        <div className="success-checkmark-circle">
          <div className="checkmark-stem"></div>
          <div className="checkmark-kick"></div>
        </div>

        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <span className="checkout-badge success-badge">BUILD COMMISSIONED</span>
          <h2 className="success-title">Order Confirmed</h2>
          <p className="success-subtitle">Your custom SF90 build order is officially processing</p>
        </div>

        {/* Core Order Information */}
        <div className="success-content-layout">
          
          {/* Order Details & Summary Card */}
          <div className="success-section-card">
            <h3 className="success-section-title">Commission Specifications</h3>
            
            <div className="success-spec-table">
              <div className="success-spec-row">
                <span className="success-label">Order Transaction ID</span>
                <span className="success-value highlight-text">{transactionId}</span>
              </div>
              <div className="success-spec-row">
                <span className="success-label">Plate Inscription Text</span>
                <span className="success-value">"{plateText}" (CNC Custom Engraved)</span>
              </div>
              <div className="success-spec-row">
                <span className="success-label">Base Design Template</span>
                <span className="success-value">{plateStyle}</span>
              </div>
              <div className="success-spec-row">
                <span className="success-label">Anodization Polish</span>
                <span className="success-value">{finish}</span>
              </div>
              <div className="success-spec-row">
                <span className="success-label">Commission Quantity</span>
                <span className="success-value">{quantity} Unit(s)</span>
              </div>
              <div className="success-spec-row" style={{ borderBottom: 'none' }}>
                <span className="success-label">Grand Total Paid</span>
                <span className="success-value price-highlight">₹{amount.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Delivery Timelines */}
          <div className="success-section-card timeline-card">
            <h3 className="success-section-title">Manufacturing & Logistics Timeline</h3>
            <div className="timeline-grid">
              <div className="timeline-item">
                <span className="timeline-dot dot-active"></span>
                <div className="timeline-details">
                  <span className="timeline-phase">CNC Milling & Engraving Finish</span>
                  <span className="timeline-date">Est. Completion: {getProductionDate()}</span>
                  <span className="timeline-desc">Plate alloy is custom milled via multi-axis CNC machines.</span>
                </div>
              </div>
              <div className="timeline-item">
                <span className="timeline-dot"></span>
                <div className="timeline-details">
                  <span className="timeline-phase">Logistics Transit & Dispatch</span>
                  <span className="timeline-date">Est. Delivery window: {getEtaRange()}</span>
                  <span className="timeline-desc">Secured priority transit via insured courier service.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Customer & Address Details */}
          <div className="success-section-card">
            <h3 className="success-section-title">Shipping & Contact Details</h3>
            <div className="success-grid-details">
              <div>
                <span className="detail-header">SHIPPING ADDRESS</span>
                <p className="detail-body">
                  <strong>{shipping.fullName}</strong><br />
                  {shipping.address}<br />
                  {shipping.city}, {shipping.state} - {shipping.zip}
                </p>
              </div>
              <div>
                <span className="detail-header">CONTACT INFORMATION</span>
                <p className="detail-body">
                  {shipping.email}<br />
                  {shipping.phone}
                </p>
              </div>
            </div>
            {shipping.deliveryNotes && (
              <div style={{ marginTop: '1rem', paddingTop: '0.8rem', borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <span className="detail-header">DELIVERY NOTES</span>
                <p className="detail-body italic" style={{ fontSize: '0.8rem' }}>"{shipping.deliveryNotes}"</p>
              </div>
            )}
          </div>

          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <button 
              type="button" 
              className="pill-btn btn-neon success-continue-btn"
              onClick={onContinue}
              style={{ width: '100%', maxWidth: '300px', height: '48px' }}
            >
              Continue Designing
            </button>
            <p className="success-support-text">
              A copy of this build commission invoice has been sent to <strong>{shipping.email}</strong>.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}
