import React from 'react';
import { X, Shield, ExternalLink } from 'lucide-react';

export default function QrModal({ petPassport, setShowQrModal }) {
  return (
  <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 350, padding: '20px' }}>
    <div style={{ width: '440px', background: '#FFFFFF', color: '#0F172A', borderRadius: '24px', padding: '32px', textAlign: 'center', boxShadow: '0 24px 60px rgba(0,0,0,0.6)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Shield size={20} color="#059669" />
          <span style={{ fontWeight: 800, fontSize: '15px' }}>PawLife Verifiable Pass</span>
        </div>
        <button onClick={() => setShowQrModal(false)} style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer' }}>
          <X size={20} />
        </button>
      </div>

      {/* Simulated 21x21 QR Code Pattern */}
      <div style={{
        width: '210px',
        height: '210px',
        margin: '0 auto 16px',
        background: '#FFFFFF',
        border: '2px solid #E2E8F0',
        borderRadius: '16px',
        padding: '12px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between'
      }}>
        {/* Top Row: Finders */}
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          {/* Top-Left Finder */}
          <div style={{ width: '48px', height: '48px', border: '5px solid #000', borderRadius: '8px', padding: '5px', boxSizing: 'border-box' }}>
            <div style={{ width: '100%', height: '100%', background: '#000', borderRadius: '4px' }} />
          </div>
          {/* Center noise */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 6px)', gap: '4px', padding: '4px' }}>
            <div style={{ background: '#000' }} /><div /><div style={{ background: '#000' }} /><div />
            <div /><div style={{ background: '#000' }} /><div /><div style={{ background: '#000' }} />
            <div style={{ background: '#000' }} /><div /><div style={{ background: '#000' }} /><div />
          </div>
          {/* Top-Right Finder */}
          <div style={{ width: '48px', height: '48px', border: '5px solid #000', borderRadius: '8px', padding: '5px', boxSizing: 'border-box' }}>
            <div style={{ width: '100%', height: '100%', background: '#000', borderRadius: '4px' }} />
          </div>
        </div>

        {/* Middle Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: '4px', padding: '4px 8px' }}>
          <div style={{ height: '6px', background: '#000' }} /><div /><div style={{ height: '6px', background: '#000' }} /><div style={{ height: '6px', background: '#000' }} />
          <div /><div style={{ height: '6px', background: '#000' }} /><div /><div style={{ height: '6px', background: '#000' }} />
          <div style={{ height: '6px', background: '#000' }} /><div /><div /><div style={{ height: '6px', background: '#000' }} />
          <div style={{ height: '6px', background: '#000' }} /><div /><div style={{ height: '6px', background: '#000' }} /><div />
        </div>

        {/* Bottom Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          {/* Bottom-Left Finder */}
          <div style={{ width: '48px', height: '48px', border: '5px solid #000', borderRadius: '8px', padding: '5px', boxSizing: 'border-box' }}>
            <div style={{ width: '100%', height: '100%', background: '#000', borderRadius: '4px' }} />
          </div>
          {/* Noise */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 6px)', gap: '4px', padding: '4px' }}>
            <div style={{ background: '#000' }} /><div /><div style={{ background: '#000' }} /><div /><div style={{ background: '#000' }} />
            <div /><div style={{ background: '#000' }} /><div /><div style={{ background: '#000' }} /><div />
            <div style={{ background: '#000' }} /><div style={{ background: '#000' }} /><div /><div style={{ background: '#000' }} /><div style={{ background: '#000' }} />
          </div>
        </div>
      </div>

      <h3 style={{ margin: '0 0 2px', fontSize: '20px', color: '#0F172A' }}>{petPassport.petName}</h3>
      <div style={{ fontSize: '12px', color: '#64748B', fontFamily: 'monospace', fontWeight: 600 }}>
        Microchip: {petPassport.microchipId}
      </div>
      <p style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.5, margin: '8px 0 20px' }}>
        Scan with any smartphone camera to open the read-only public immunization pass.
      </p>

      <div style={{ display: 'flex', gap: '10px' }}>
        <button
          onClick={() => {
            navigator.clipboard?.writeText(petPassport.publicVerificationUrl);
            alert("Public QR Verification link copied to clipboard!");
          }}
          style={{ flex: 1, padding: '12px', borderRadius: '12px', background: '#F1F5F9', border: '1px solid #CBD5E1', color: '#0F172A', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
        >
          Copy Link
        </button>
        <a
          href={petPassport.publicVerificationUrl}
          target="_blank"
          rel="noreferrer"
          style={{ flex: 1, padding: '12px', borderRadius: '12px', background: '#0F172A', color: '#FFF', fontWeight: 700, fontSize: '13px', textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
        >
          <span>Open URL</span>
          <ExternalLink size={14} />
        </a>
      </div>
    </div>
  </div>
  );
}
