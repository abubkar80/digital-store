import React, { useState } from 'react';

export default function CheckoutModal({ product, onClose }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const validateEmail = () => {
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return false;
    }
    setError('');
    return true;
  };

  const handleStripe = async () => {
    if (!validateEmail()) return;
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/create-checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product.id, customerEmail: email }),
      });
      const data = await res.json();
      if (data.url) { window.location.href = data.url; }
      else { setError(data.error || 'Something went wrong.'); setLoading(false); }
    } catch { setError('Could not reach the server.'); setLoading(false); }
  };

  const handlePaystack = async () => {
    if (!validateEmail()) return;
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/paystack/initialize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product.id, customerEmail: email }),
      });
      const data = await res.json();
      if (data.url) { window.location.href = data.url; }
      else { setError(data.error || 'Something went wrong.'); setLoading(false); }
    } catch { setError('Could not reach the server.'); setLoading(false); }
  };

  const fmt = (cents) => `$${(cents / 100).toFixed(2)}`;
  const fmtNGN = (kobo) => `₦${(kobo / 100).toLocaleString()}`;

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
    }} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{
        background: '#fff', borderRadius: 20, padding: '36px 32px',
        width: '100%', maxWidth: 460, boxShadow: '0 24px 64px rgba(0,0,0,0.18)',
      }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: '#1a1a2e' }}>Complete your purchase</h2>
        <p style={{ marginTop: 8, color: '#6b6b8d', fontSize: 14 }}>{product.name}</p>

        <div style={{ marginTop: 24 }}>
          <label style={{ fontSize: 13, fontWeight: 500, color: '#444', display: 'block', marginBottom: 6 }}>
            Email (download link sent here)
          </label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com"
            style={{
              width: '100%', padding: '11px 14px', borderRadius: 10,
              border: '1.5px solid #e0daf7', fontSize: 15, outline: 'none',
            }}
            onFocus={e => e.target.style.borderColor = '#5b47d8'}
            onBlur={e => e.target.style.borderColor = '#e0daf7'}
          />
        </div>

        {error && <p style={{ color: '#d63939', fontSize: 13, marginTop: 10 }}>{error}</p>}

        {/* Divider */}
        <div style={{ margin: '24px 0 16px', textAlign: 'center', color: '#aaa', fontSize: 13 }}>
          Choose payment method
        </div>

        {/* Stripe button */}
        <button onClick={handleStripe} disabled={loading} style={{
          width: '100%', background: loading ? '#a99de8' : '#5b47d8',
          color: '#fff', border: 'none', borderRadius: 10, padding: '13px',
          fontSize: 15, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
          marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        }}>
          <span>💳</span>
          <span>{loading ? 'Redirecting…' : `Pay with Card (Stripe) — ${fmt(product.price)}`}</span>
        </button>

        {/* Paystack button */}
        <button onClick={handlePaystack} disabled={loading} style={{
          width: '100%', background: loading ? '#aaa' : '#011B33',
          color: '#fff', border: 'none', borderRadius: 10, padding: '13px',
          fontSize: 15, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        }}>
          <span>🇳🇬</span>
          <span>{loading ? 'Redirecting…' : `Pay with Paystack (NGN) — ${fmtNGN(product.price * 100)}`}</span>
        </button>

        <p style={{ marginTop: 12, fontSize: 11, color: '#aaa', textAlign: 'center' }}>
          Paystack supports cards, bank transfer, USSD & mobile money
        </p>

        <button onClick={onClose} style={{
          marginTop: 12, width: '100%', background: 'none', border: 'none',
          color: '#aaa', fontSize: 14, cursor: 'pointer', padding: '8px',
        }}>Cancel</button>
      </div>
    </div>
  );
}
