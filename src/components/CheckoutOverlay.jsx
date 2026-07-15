import React, { useState } from 'react';
import { PLATE_TEMPLATES } from './CustomizerOverlay';
import { processPayment } from '../services/payment';

export default function CheckoutOverlay({ text, activePlateStyle, onCancel, onOrderComplete }) {
  const plateItem = PLATE_TEMPLATES[activePlateStyle] || PLATE_TEMPLATES[0];
  const priceNumber = parseInt(plateItem.price.replace(/[^\d]/g, ''), 10);

  // Checkout Form State
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [zip, setZip] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [shippingMethod, setShippingMethod] = useState('standard'); // 'standard' (Free) or 'express' (₹150)

  // Payment Form State
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  // UI Flow State
  const [quantity, setQuantity] = useState(1);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Pricing calculations
  const subtotal = priceNumber * quantity;
  const shippingFee = shippingMethod === 'express' ? 150 : 0;
  const gst = Math.round(subtotal * 0.18); // 18% GST
  const grandTotal = subtotal + shippingFee + gst;

  // Handle card number formatting (add spaces every 4 digits)
  const handleCardNumberChange = (value) => {
    const clean = value.replace(/\D/g, '').slice(0, 16);
    const formatted = clean.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formatted);
  };

  // Handle expiry date formatting (MM/YY)
  const handleExpiryChange = (value) => {
    const clean = value.replace(/\D/g, '').slice(0, 4);
    if (clean.length >= 3) {
      setExpiry(`${clean.slice(0, 2)}/${clean.slice(2, 4)}`);
    } else {
      setExpiry(clean);
    }
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    // Pre-validations
    if (!email || !phone || !fullName || !address || !city || !stateName || !zip) {
      setErrorMsg('Please fill in all required shipping and contact details.');
      return;
    }
    if (!agreeTerms) {
      setErrorMsg('You must accept the terms and conditions to complete your order.');
      return;
    }

    setIsProcessing(true);

    const orderData = {
      plateText: text,
      plateStyle: plateItem.name,
      plateStyleIndex: activePlateStyle,
      finish: plateItem.finish,
      quantity,
      shipping: {
        fullName,
        email,
        phone,
        address,
        city,
        state: stateName,
        zip,
        deliveryNotes,
        method: shippingMethod
      },
      paymentDetails: {
        cardName,
        cardNumber,
        expiry,
        cvv
      },
      amount: grandTotal
    };

    try {
      const response = await processPayment(orderData);
      
      // Pass complete order details up to parent orchestrator
      onOrderComplete({
        ...orderData,
        transactionId: response.transactionId,
        paymentStatus: response.status,
        timestamp: response.timestamp,
        gst,
        shippingFee
      });
    } catch (err) {
      setErrorMsg(err.message || 'Payment processing failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Render CSS-based visual preview replica of the plate design style inside checkout
  const renderPlatePreviewReplica = () => {
    const plateText = text || 'SF90';

    switch (activePlateStyle) {
      case 0: // MARANELLO Style (Obsidian Black)
        return (
          <div className="checkout-plate-replica maranello-replica">
            <div className="replica-border-corners"></div>
            <div className="replica-brand-label">MARANELLO</div>
            <div className="replica-main-text">{plateText}</div>
          </div>
        );
      case 1: // HERITAGE Style (Vintage Cream)
        return (
          <div className="checkout-plate-replica heritage-replica">
            <div className="replica-inner-stroke"></div>
            <div className="replica-brand-label-italic">California</div>
            <div className="replica-main-text">{plateText}</div>
          </div>
        );
      case 2: // GT CARBON Style (Satin Carbon)
        return (
          <div className="checkout-plate-replica carbon-replica">
            <div className="replica-top-bottom-lines"></div>
            <div className="replica-brand-label">PORSCHE</div>
            <div className="replica-main-text">{plateText}</div>
          </div>
        );
      case 3: // CSL PLATINUM Style (Silver)
        return (
          <div className="checkout-plate-replica platinum-replica">
            <div className="replica-bolt bolt-tl"></div>
            <div className="replica-bolt bolt-tr"></div>
            <div className="replica-bolt bolt-bl"></div>
            <div className="replica-bolt bolt-br"></div>
            <div className="replica-main-text">{plateText}</div>
          </div>
        );
      case 4: // STEALTH BULL Style (Stealth Charcoal Grid)
        return (
          <div className="checkout-plate-replica stealth-replica">
            <div className="replica-grid-mesh"></div>
            <div className="replica-grid-headers">
              <span>LP-744</span>
              <span>BULL.IND</span>
            </div>
            <div className="replica-main-text">{plateText}</div>
          </div>
        );
      default:
        return (
          <div className="checkout-plate-replica">
            <div className="replica-main-text">{plateText}</div>
          </div>
        );
    }
  };

  return (
    <div className="checkout-overlay-wrapper">
      <div className="checkout-container liquid-glass">
        
        {/* Header bar inside Card */}
        <div className="checkout-header-bar">
          <div>
            <span className="checkout-badge">SECURE CHECKOUT</span>
            <h2 className="checkout-title">Initiate Build Order</h2>
          </div>
          <button className="btn-neon checkout-cancel-btn" onClick={onCancel} disabled={isProcessing}>
            Back to Configurator
          </button>
        </div>

        {errorMsg && (
          <div className="checkout-error-banner">
            <span className="error-icon">⚠️</span>
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleCheckoutSubmit} className="checkout-grid-layout">
          
          {/* Left Column: Input Forms */}
          <div className="checkout-inputs-panel">
            
            {/* Contact Details Section */}
            <div className="checkout-section-card">
              <h3 className="checkout-section-title">1. Contact Information</h3>
              <div className="checkout-form-row">
                <div className="checkout-form-group">
                  <label htmlFor="checkout-email">EMAIL ADDRESS *</label>
                  <input
                    id="checkout-email"
                    type="email"
                    required
                    placeholder="name@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="checkout-form-group">
                  <label htmlFor="checkout-phone">CONTACT PHONE *</label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    placeholder="+91 XXXXX XXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Shipping Address Section */}
            <div className="checkout-section-card">
              <h3 className="checkout-section-title">2. Shipping Details</h3>
              <div className="checkout-form-group">
                <label htmlFor="checkout-name">FULL NAME *</label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="checkout-form-group">
                <label htmlFor="checkout-address">STREET ADDRESS *</label>
                <input
                  id="checkout-address"
                  type="text"
                  required
                  placeholder="Flat No, Building, Street Name"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
              <div className="checkout-form-row">
                <div className="checkout-form-group">
                  <label htmlFor="checkout-city">CITY *</label>
                  <input
                    id="checkout-city"
                    type="text"
                    required
                    placeholder="Mumbai"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
                <div className="checkout-form-group">
                  <label htmlFor="checkout-state">STATE *</label>
                  <input
                    id="checkout-state"
                    type="text"
                    required
                    placeholder="Maharashtra"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                  />
                </div>
                <div className="checkout-form-group">
                  <label htmlFor="checkout-zip">ZIP / POSTAL CODE *</label>
                  <input
                    id="checkout-zip"
                    type="text"
                    required
                    placeholder="400001"
                    value={zip}
                    onChange={(e) => setZip(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="checkout-form-group">
                <label htmlFor="checkout-notes">DELIVERY NOTES (OPTIONAL)</label>
                <textarea
                  id="checkout-notes"
                  placeholder="Gate code, landmark, or delivery requests..."
                  rows={2}
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                />
              </div>

              {/* Shipping Method Selector */}
              <div className="shipping-method-selector">
                <label className="shipping-method-label">SHIPPING METHOD</label>
                <div className="shipping-options-grid">
                  <div 
                    className={`shipping-option-card ${shippingMethod === 'standard' ? 'selected' : ''}`}
                    onClick={() => setShippingMethod('standard')}
                  >
                    <div className="shipping-option-radio">
                      <span className="radio-circle"></span>
                      <div>
                        <span className="shipping-option-title">Standard Insured Delivery</span>
                        <span className="shipping-option-eta">Estimated delivery: 5 - 7 business days</span>
                      </div>
                    </div>
                    <span className="shipping-option-price">FREE</span>
                  </div>

                  <div 
                    className={`shipping-option-card ${shippingMethod === 'express' ? 'selected' : ''}`}
                    onClick={() => setShippingMethod('express')}
                  >
                    <div className="shipping-option-radio">
                      <span className="radio-circle"></span>
                      <div>
                        <span className="shipping-option-title">Express Secure Delivery</span>
                        <span className="shipping-option-eta">Estimated delivery: 2 - 3 business days</span>
                      </div>
                    </div>
                    <span className="shipping-option-price">₹150</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Modular Payment Details Section */}
            <div className="checkout-section-card">
              <h3 className="checkout-section-title">3. Secure Card Payment</h3>
              <div className="checkout-form-group">
                <label htmlFor="payment-name">CARDHOLDER NAME *</label>
                <input
                  id="payment-name"
                  type="text"
                  required
                  placeholder="Name as printed on card"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                />
              </div>
              <div className="checkout-form-group">
                <label htmlFor="payment-number">CARD NUMBER *</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="payment-number"
                    type="text"
                    required
                    placeholder="XXXX XXXX XXXX XXXX"
                    value={cardNumber}
                    onChange={(e) => handleCardNumberChange(e.target.value)}
                  />
                  <span className="payment-card-badge">🔒 SECURE</span>
                </div>
              </div>
              <div className="checkout-form-row">
                <div className="checkout-form-group">
                  <label htmlFor="payment-expiry">EXPIRY DATE *</label>
                  <input
                    id="payment-expiry"
                    type="text"
                    required
                    placeholder="MM/YY"
                    value={expiry}
                    onChange={(e) => handleExpiryChange(e.target.value)}
                  />
                </div>
                <div className="checkout-form-group">
                  <label htmlFor="payment-cvv">CVV CODE *</label>
                  <input
                    id="payment-cvv"
                    type="password"
                    required
                    placeholder="123"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Order Review, Preview, Pricing Breakdown */}
          <div className="checkout-summary-panel">
            
            {/* Visual Build Preview */}
            <div className="checkout-section-card summary-preview-card">
              <h3 className="checkout-section-title" style={{ marginBottom: '1rem' }}>Bespoke Configuration</h3>
              {renderPlatePreviewReplica()}
              <div className="checkout-plate-specs-list">
                <div className="plate-spec-item">
                  <span className="spec-dot"></span>
                  <div>
                    <span className="spec-title">Inscription Inlay:</span>
                    <span className="spec-val">"{text || 'SF90'}" (CNC Milled)</span>
                  </div>
                </div>
                <div className="plate-spec-item">
                  <span className="spec-dot"></span>
                  <div>
                    <span className="spec-title">Design Template:</span>
                    <span className="spec-val">{plateItem.name}</span>
                  </div>
                </div>
                <div className="plate-spec-item">
                  <span className="spec-dot"></span>
                  <div>
                    <span className="spec-title">Finish Polish:</span>
                    <span className="spec-val">{plateItem.finish}</span>
                  </div>
                </div>
                <div className="plate-spec-item">
                  <span className="spec-dot"></span>
                  <div>
                    <span className="spec-title">Alloy Spec:</span>
                    <span className="spec-val">{plateItem.dimension}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quantity and Pricing Breakdowns */}
            <div className="checkout-section-card pricing-breakdown-card">
              <h3 className="checkout-section-title">Order Summary</h3>
              
              {/* Quantity Selector */}
              <div className="checkout-qty-row">
                <span>Quantity Selected</span>
                <div className="qty-picker-container">
                  <button 
                    type="button" 
                    className="qty-btn"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={isProcessing}
                  >
                    -
                  </button>
                  <span className="qty-value">{quantity}</span>
                  <button 
                    type="button" 
                    className="qty-btn"
                    onClick={() => setQuantity(quantity + 1)}
                    disabled={isProcessing}
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Price Details */}
              <div className="pricing-rows-container">
                <div className="pricing-row">
                  <span>Plate Subtotal</span>
                  <span>₹{(subtotal).toLocaleString('en-IN')}</span>
                </div>
                <div className="pricing-row">
                  <span>CNC Laser Engraving</span>
                  <span className="green-text">INCLUDED</span>
                </div>
                <div className="pricing-row">
                  <span>Shipping Fee</span>
                  <span>{shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}</span>
                </div>
                <div className="pricing-row">
                  <span>GST / Taxes (18%)</span>
                  <span>₹{gst.toLocaleString('en-IN')}</span>
                </div>
                <div className="pricing-row grand-total-row">
                  <span>GRAND TOTAL</span>
                  <span>₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Review & Complete Order */}
            <div className="checkout-section-card complete-order-card">
              <h3 className="checkout-section-title">Review & Submit</h3>
              
              <label className="terms-checkbox-label">
                <input 
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  disabled={isProcessing}
                />
                <span className="checkbox-custom"></span>
                <span className="terms-text">
                  I agree to the terms of service, custom-product non-refund policies, and manufacturing timelines.
                </span>
              </label>

              <button 
                type="submit" 
                className="pill-btn btn-neon submit-order-btn"
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <span className="loading-spinner-container">
                    <span className="loading-spinner"></span>
                    <span>Processing Secure Payment...</span>
                  </span>
                ) : (
                  <span>COMPLETE SECURE BUILD ORDER</span>
                )}
              </button>
              
              <p className="secure-checkout-footer-notes">
                🔐 256-Bit SSL Encrypted Payment Gateways.
              </p>
            </div>

          </div>

        </form>

      </div>
    </div>
  );
}
