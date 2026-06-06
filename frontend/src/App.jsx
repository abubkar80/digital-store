import React, { useState, useEffect } from 'react';
import ProductCard from './components/ProductCard.jsx';
import CheckoutModal from './components/CheckoutModal.jsx';
import SuccessPage from './pages/SuccessPage.jsx';

const isSuccess = window.location.pathname === '/success';

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (isSuccess) return;
    fetch(`${import.meta.env.VITE_API_URL || ''}/api/products`)
      .then(r => r.json())
      .then(data => { setProducts(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (isSuccess) return <SuccessPage />;

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '48px 24px' }}>
      <header style={{ textAlign: 'center', marginBottom: 56 }}>
        <h1 style={{ fontSize: 36, fontWeight: 700, color: '#2d1b69' }}>Knowledge Store</h1>
        <p style={{ marginTop: 12, color: '#6b6b8d', fontSize: 17 }}>
          Blockchain guides, AI toolkits, and more — delivered to your inbox instantly.
        </p>
      </header>
      {loading ? (
        <p style={{ textAlign: 'center', color: '#aaa' }}>Loading products…</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 24 }}>
          {products.map(p => <ProductCard key={p.id} product={p} onBuy={() => setSelected(p)} />)}
        </div>
      )}
      {selected && <CheckoutModal product={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
