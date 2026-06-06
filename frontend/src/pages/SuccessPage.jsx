import React from 'react';
export default function SuccessPage() {
  return (
    <div style={{maxWidth:480,margin:'80px auto',padding:'0 24px',textAlign:'center'}}>
      <div style={{fontSize:56,marginBottom:24}}>🎉</div>
      <h1 style={{fontSize:28,fontWeight:700,color:'#2d1b69'}}>Payment successful!</h1>
      <p style={{marginTop:14,color:'#6b6b8d',fontSize:16,lineHeight:1.6}}>
        Your download link is on its way to your inbox. Check your email in the next minute or two.
      </p>
      <a href="/" style={{
        display:'inline-block',marginTop:32,background:'#5b47d8',color:'#fff',
        padding:'12px 28px',borderRadius:10,textDecoration:'none',fontWeight:600,
      }}>Browse more products</a>
    </div>
  );
}
