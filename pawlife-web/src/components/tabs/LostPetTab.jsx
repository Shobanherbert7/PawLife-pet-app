import React from 'react';

export default function LostPetTab({ activePet }) {
  return (
  <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
      <div>
        <h1 style={{ fontSize: '28px', margin: 0, color: 'var(--color-warning)' }}>🚨 Emergency Lost Pet Hub</h1>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: '4px' }}>Instantly generate broadcast flyers and print physical posters.</p>
      </div>
      <button 
        onClick={() => window.print()}
        className="btn-primary" 
        style={{ background: 'var(--color-warning)', color: '#000' }}
      >
        Print / Download Flyer
      </button>
    </div>

    {/* Flyer Preview Card */}
    <div style={{ display: 'flex', gap: '32px' }}>
      {/* Form Controls */}
      <div className="glass-panel" style={{ flex: 1, padding: '28px' }}>
        <h3 style={{ marginBottom: '20px' }}>Flyer Information</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '6px' }}>Contact Phone Number</label>
            <input 
              defaultValue="+91 98401 23456" 
              style={{ width: '100%', padding: '12px', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--color-card-border)', color: '#FFF' }} 
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '6px' }}>Reward Amount</label>
            <input 
              defaultValue="₹5,000" 
              style={{ width: '100%', padding: '12px', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--color-card-border)', color: '#FFF' }} 
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '6px' }}>Microchip Registry ID</label>
            <input 
              defaultValue="985141002348123" 
              readOnly 
              style={{ width: '100%', padding: '12px', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--color-card-border)', color: 'var(--color-text-secondary)' }} 
            />
          </div>
        </div>
      </div>

      {/* Poster Preview */}
      <div style={{
        width: '380px',
        background: '#FFF3E0',
        color: '#000',
        padding: '32px',
        borderRadius: '16px',
        textAlign: 'center',
        boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
      }}>
        <div style={{ fontSize: '28px', fontWeight: 900, color: '#D32F2F', letterSpacing: '1px' }}>🚨 LOST PET 🚨</div>
        <img 
          src={activePet.photoUrl} 
          alt={activePet.name} 
          style={{ width: '160px', height: '160px', borderRadius: '50%', objectFit: 'cover', margin: '20px auto', border: '4px solid #D32F2F' }} 
        />
        <h2 style={{ fontSize: '32px', margin: '8px 0', color: '#000' }}>{activePet.name}</h2>
        <p style={{ fontSize: '16px', color: '#4B5563', margin: 0 }}>{activePet.breed} • {activePet.species}</p>
        <div style={{ background: '#E65100', color: '#FFF', padding: '8px 16px', borderRadius: '8px', fontWeight: 800, margin: '20px 0', fontSize: '18px' }}>
          REWARD: ₹5,000
        </div>
        <div style={{ fontSize: '14px', fontWeight: 700, color: '#374151' }}>Please Contact Owner:</div>
        <div style={{ fontSize: '20px', fontWeight: 900, color: '#000', marginTop: '4px' }}>📞 +91 98401 23456</div>
      </div>
    </div>
  </div>
  );
}
