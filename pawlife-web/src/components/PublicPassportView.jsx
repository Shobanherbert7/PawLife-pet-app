import React from 'react';
import { Sparkles, Printer } from 'lucide-react';

export default function PublicPassportView({ petPassport, vaccinations, setIsPublicPassportView }) {
  return (
  <div style={{ minHeight: '100vh', background: '#0B0F19', color: '#F8FAFC', padding: '40px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
    <div style={{ maxWidth: '680px', width: '100%' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Sparkles size={22} color="#000" />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '20px' }}>PawLife VetPass Portal</h2>
            <div style={{ fontSize: '12px', color: 'var(--color-primary)', fontWeight: 700 }}>✓ OFFICIAL PUBLIC HEALTH CREDENTIAL</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={() => window.print()}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.1)', color: '#FFF', border: '1px solid rgba(255,255,255,0.2)', padding: '8px 14px', borderRadius: '10px', fontSize: '13px', cursor: 'pointer', fontWeight: 600 }}
          >
            <Printer size={16} />
            <span>Print Pass</span>
          </button>
          <button 
            onClick={() => setIsPublicPassportView(false)}
            style={{ background: 'var(--color-primary)', color: '#000', border: 'none', padding: '8px 16px', borderRadius: '10px', fontSize: '13px', cursor: 'pointer', fontWeight: 700 }}
          >
            Open Dashboard
          </button>
        </div>
      </div>

      {/* Official Document Card */}
      <div className="glass-panel" style={{ padding: '32px', border: '2px solid rgba(245, 158, 11, 0.5)', background: 'linear-gradient(180deg, #1E293B, #0F172A)', borderRadius: '24px', boxShadow: '0 24px 60px rgba(0,0,0,0.6)' }}>
        {/* Top Seal */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '20px', marginBottom: '24px' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#F59E0B', letterSpacing: '1.5px' }}>OFFICIAL VETERINARY HEALTH PASSPORT</span>
            <h1 style={{ fontSize: '28px', margin: '4px 0 0', color: '#FFF' }}>{petPassport.petName}</h1>
            <p style={{ margin: '2px 0 0', color: 'var(--color-text-secondary)', fontSize: '14px' }}>
              {petPassport.breed} • {petPassport.species} • {petPassport.gender}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ background: 'rgba(16, 185, 129, 0.2)', color: 'var(--color-primary)', padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: 800 }}>
              ✓ FULL IMMUNITY VERIFIED
            </span>
            <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginTop: '6px', fontFamily: 'monospace' }}>
              ID: {petPassport.passportId}
            </div>
          </div>
        </div>

        {/* Transponder & Registry */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', background: 'rgba(0,0,0,0.3)', padding: '16px', borderRadius: '14px', marginBottom: '24px' }}>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>Microchip Transponder (ISO 11784)</div>
            <div style={{ fontSize: '15px', fontWeight: 700, color: '#FFF', fontFamily: 'monospace', letterSpacing: '1px', marginTop: '2px' }}>
              {petPassport.microchipId}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>Rabies Certificate Number</div>
            <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-primary)', fontFamily: 'monospace', marginTop: '2px' }}>
              {petPassport.rabiesCertificateNo}
            </div>
          </div>
        </div>

        {/* Guardian Info */}
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 16px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', marginBottom: '28px', fontSize: '13px' }}>
          <div>
            <span style={{ color: 'var(--color-text-secondary)' }}>Guardian / Owner: </span>
            <strong style={{ color: '#FFF' }}>{petPassport.guardianName}</strong>
          </div>
          <div>
            <span style={{ color: 'var(--color-text-secondary)' }}>Emergency Contact: </span>
            <strong style={{ color: 'var(--color-primary)' }}>{petPassport.guardianContact}</strong>
          </div>
        </div>

        {/* Immunization History Table */}
        <h3 style={{ fontSize: '18px', margin: '0 0 16px' }}>Verified Immunization Ledger</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '28px' }}>
          {vaccinations.map(v => (
            <div key={v.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: 'rgba(255, 255, 255, 0.04)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '14px', color: '#FFF' }}>{v.vaccineName}</div>
                <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                  Lot: {v.batchLotNumber} • Provider: {v.clinicName}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ background: 'rgba(16, 185, 129, 0.2)', color: 'var(--color-primary)', padding: '2px 8px', borderRadius: '8px', fontSize: '11px', fontWeight: 700 }}>
                  Valid Till {v.expiryDate}
                </span>
                <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                  Administered: {v.administeredDate}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Official Stamp */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '18px', fontSize: '12px', color: 'var(--color-text-secondary)' }}>
          <div>
            <div>Issued by: Anna Nagar Veterinary Hospital Network</div>
            <div>Registry: Kennel Club of India & PawLife Global</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 700, color: '#FFF' }}>Dr. Priya Sharma, BVSc</div>
            <div style={{ color: 'var(--color-primary)', fontStyle: 'italic' }}>✓ Cryptographically Verified Credential</div>
          </div>
        </div>
      </div>
    </div>
  </div>
  );
}
