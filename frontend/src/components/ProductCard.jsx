import React from 'react';
const fmt = c => `$${(c/100).toFixed(2)}`;
const ICONS = { 'web3-starter-guide': '🔗', 'ai-prompt-pack': '🤖', 'blockchain-explainer': '📊' };

export default function ProductCard({ product, onBuy }) {
  return (
    <div style={{
      background:'#fff', border:'1px solid #e8e4ff', borderRadius:16,
      padding:28, display:'flex', flexDirection:'column', gap:16,
      boxShadow:'0 2px 12px rgba(91,71,216,0.06)', transition:'box-shadow 0.2s',
    }}
    onMouseEnter={e=>e.currentTarget.style.boxShadow='0 4px 24px rgba(91,71,216,0.14)'}
    onMouseLeave={e=>e.currentTarget.style.boxShadow='0 2px 12px rgba(91,71,216,0.06)'}
    >
      <div style={{
        width:48,height:48,borderRadius:12,
        background:'linear-gradient(135deg,#7c67ee,#5b47d8)',
        display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,
      }}>{ICONS[product.id] || '📦'}</div>
      <div>
        <h2 style={{fontSize:18,fontWeight:600,color:'#1a1a2e'}}>{product.name}</h2>
        <p style={{marginTop:6,color:'#6b6b8d',fontSize:14,lineHeight:1.5}}>{product.description}</p>
      </div>
      <div style={{marginTop:'auto',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <span style={{fontSize:22,fontWeight:700,color:'#2d1b69'}}>{fmt(product.price)}</span>
        <button onClick={onBuy} style={{
          background:'#5b47d8',color:'#fff',border:'none',
          borderRadius:10,padding:'10px 22px',fontSize:14,fontWeight:600,cursor:'pointer',
        }}
        onMouseEnter={e=>e.currentTarget.style.background='#4836c0'}
        onMouseLeave={e=>e.currentTarget.style.background='#5b47d8'}
        >Buy now</button>
      </div>
    </div>
  );
}
