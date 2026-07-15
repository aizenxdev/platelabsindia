/**
 * Mock payment processor to represent Stripe / Razorpay / PayPal / Cosmofeed integrations.
 * Separates UI checkout logic from the payment gateway processing logic.
 */
export async function processPayment(orderData) {
  // Simulate payment gateway network request delay (2 seconds)
  await new Promise((resolve) => setTimeout(resolve, 2000));

  // Perform basic client-side validation simulating gateway error checks
  const { cardNumber, cardName, expiry, cvv } = orderData.paymentDetails || {};

  if (!cardName || cardName.trim().length < 3) {
    throw new Error('Invalid cardholder name. Please enter the name printed on the card.');
  }

  // Remove whitespace
  const cleanCardNumber = (cardNumber || '').replace(/\s+/g, '');
  if (!/^\d{16}$/.test(cleanCardNumber)) {
    throw new Error('Invalid card number. Must be a 16-digit number.');
  }

  if (!/^\d{2}\/\d{2}$/.test(expiry)) {
    throw new Error('Invalid expiry date. Must be in MM/YY format.');
  }

  if (!/^\d{3,4}$/.test(cvv)) {
    throw new Error('Invalid CVV. Must be 3 or 4 digits.');
  }

  // Return success response mimicking production gateway callbacks
  return {
    success: true,
    transactionId: 'TXN-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
    amount: orderData.amount,
    status: 'PAID',
    timestamp: new Date().toISOString()
  };
}
