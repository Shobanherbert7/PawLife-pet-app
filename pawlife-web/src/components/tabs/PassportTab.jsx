import React from 'react';
import { Plus, Shield, ExternalLink, Printer, QrCode } from 'lucide-react';

export default function PassportTab({ petPassport, vaccinations, setShowQrModal, setShowAddVaccineModal }) {
  return (
  <div>
    {/* Header */}
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h1 style={{ fontSize: '28px', margin: 0 }}>Digital Pet Health Passport</h1>
          <span style={{ 
            background: 'rgba(245, 158, 11, 0.2)', 
            color: 'var(--color-warning)', 
            padding: '4px 12px', 
            borderRadius: '20px', 
            fontSize: '13px', 
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <Shield size={14} />
            <span>ISO 11784/11785 Verified</span>
          </span>
        </div>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: '6px' }}>
          Tamper-evident clinical passport, microchip transponder registry, and scan-to-verify public QR credentials.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <button 
          onClick={() => setShowQrModal(true)}
          className="btn-primary" 
          style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'linear-gradient(135deg, #10B981, #059669)' }}
        >
          <QrCode size={18} />
          <span>Show QR Pass</span>
        </button>

        <button 
          onClick={() => setShowAddVaccineModal(true)}
          style={{
            background: 'rgba(255,255,255,0.06)',
            color: '#FFF',
            border: '1px solid var(--color-card-border)',
            padding: '10px 18px',
            borderRadius: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Plus size={16} />
          <span>Log Vaccine Booster</span>
        </button>

        <button 
          onClick={() => window.print()}
          style={{
            background: 'rgba(255,255,255,0.06)',
            color: '#FFF',
            border: '1px solid var(--color-card-border)',
            padding: '10px 18px',
            borderRadius: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Printer size={16} />
          <span>Print Travel Pass</span>
        </button>
      </div>
    </div>

    {/* Passport Official Card */}
    <div className="glass-panel" style={{
      padding: '32px',
      marginBottom: '32px',
      border: '2px solid rgba(245, 158, 11, 0.4)',
      background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.9), rgba(15, 23, 42, 0.95))',
      borderRadius: '24px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '24px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <div style={{
            width: '84px',
            height: '84px',
            borderRadius: '50%',
            background: '#334155',
            border: '3px solid #F59E0B',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '44px',
            boxShadow: '0 8px 24px rgba(245, 158, 11, 0.25)'
          }}>
            🐕
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#F59E0B', letterSpacing: '1.2px', textTransform: 'uppercase' }}>
                REPUBLIC OF PETS • GLOBAL PASSPORT
              </span>
              <span style={{ background: 'rgba(16, 185, 129, 0.2)', color: 'var(--color-primary)', padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 700 }}>
                ✓ VET VERIFIED
              </span>
            </div>
            <h1 style={{ fontSize: '32px', margin: '4px 0 2px' }}>{petPassport.petName}</h1>
            <div style={{ color: 'var(--color-text-secondary)', fontSize: '14px' }}>
              {petPassport.breed} • {petPassport.species} • {petPassport.gender} • Born {petPassport.birthDate}
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>Passport Number</div>
          <div style={{ fontSize: '18px', fontWeight: 800, color: '#FFF', fontFamily: 'monospace', letterSpacing: '1px', marginTop: '2px' }}>
            {petPassport.passportId}
          </div>
          <div style={{ fontSize: '12px', color: '#10B981', fontWeight: 600, marginTop: '4px' }}>
            KCI Registry Registered
          </div>
        </div>
      </div>

      {/* Microchip Transponder & Rabies Barcode Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', background: 'rgba(0, 0, 0, 0.35)', padding: '20px 24px', borderRadius: '16px', marginBottom: '24px', border: '1px solid rgba(255,255,255,0.06)' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)', textTransform: 'uppercase', fontWeight: 700 }}>
              ISO 11784/11785 Microchip Transponder
            </span>
            <span style={{ fontSize: '11px', color: 'var(--color-primary)', background: 'rgba(16, 185, 129, 0.15)', padding: '2px 8px', borderRadius: '6px' }}>
              134.2 kHz FDX-B
            </span>
          </div>

          {/* Barcode graphic */}
          <div style={{ display: 'flex', gap: '3px', height: '36px', alignItems: 'center', background: '#FFF', padding: '6px 12px', borderRadius: '8px', marginBottom: '8px' }}>
            {[4, 2, 3, 1, 4, 1, 2, 3, 1, 4, 2, 1, 3, 2, 4, 1, 3, 2, 1, 4, 2, 3, 1, 4, 2, 1, 3, 4, 2, 1, 3].map((w, i) => (
              <div key={i} style={{ width: `${w}px`, height: '100%', background: '#000' }} />
            ))}
          </div>

          <div style={{ fontSize: '14px', fontWeight: 800, color: '#FFF', fontFamily: 'monospace', letterSpacing: '2px' }}>
            {petPassport.microchipId}
          </div>
        </div>

        <div style={{ borderLeft: '1px solid rgba(255,255,255,0.1)', paddingLeft: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>Rabies Immunization</div>
          <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--color-primary)', marginTop: '2px' }}>
            {petPassport.rabiesCertificateNo}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--color-success)', marginTop: '4px' }}>
            ✓ Valid until Oct 14, 2027
          </div>
        </div>
      </div>

      {/* Guardian & Emergency Deep Link */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
        <div>
          <span>Primary Guardian: </span>
          <strong style={{ color: '#FFF' }}>{petPassport.guardianName}</strong> • {petPassport.guardianCity}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div>
            <span>Contact: </span>
            <strong style={{ color: 'var(--color-primary)' }}>{petPassport.guardianContact}</strong>
          </div>
          <a 
            href={petPassport.publicVerificationUrl}
            target="_blank"
            rel="noreferrer"
            style={{ color: 'var(--color-secondary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}
          >
            <ExternalLink size={14} />
            <span>Test Public QR URL</span>
          </a>
        </div>
      </div>
    </div>

    {/* Quick Immunity Metrics Cards */}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '32px' }}>
      <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid var(--color-primary)' }}>
        <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Rabies Protection Status</div>
        <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--color-primary)', marginTop: '4px' }}>
          Active (3-Yr Booster)
        </div>
        <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          Valid until Oct 14, 2027 • 0 Days Overdue
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid var(--color-secondary)' }}>
        <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Boarding & Travel Clearance</div>
        <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--color-secondary)', marginTop: '4px' }}>
          Eligible for Kennels
        </div>
        <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          DHPPi & Bordetella up to date
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid #10B981' }}>
        <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Parasite Prevention</div>
        <div style={{ fontSize: '20px', fontWeight: 800, color: '#10B981', marginTop: '4px' }}>
          Quarterly Dewormed
        </div>
        <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          Next Dose Due: Jan 01, 2027
        </div>
      </div>
    </div>

    {/* Verified Immunization History Ledger */}
    <div className="glass-panel" style={{ padding: '28px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h3 style={{ fontSize: '20px', margin: 0 }}>Verified Immunization Ledger</h3>
          <p style={{ margin: '4px 0 0', color: 'var(--color-text-secondary)', fontSize: '13px' }}>
            Cryptographically recorded vaccination history synced across Android & Web.
          </p>
        </div>
        <button 
          onClick={() => setShowAddVaccineModal(true)}
          className="btn-primary" 
          style={{ padding: '8px 16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <Plus size={16} />
          <span>Add Vaccine Record</span>
        </button>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--color-card-border)', color: 'var(--color-text-secondary)', fontSize: '13px' }}>
            <th style={{ padding: '12px 16px' }}>Vaccine / Booster</th>
            <th style={{ padding: '12px 16px' }}>Category</th>
            <th style={{ padding: '12px 16px' }}>Batch / Lot #</th>
            <th style={{ padding: '12px 16px' }}>Veterinary Provider</th>
            <th style={{ padding: '12px 16px' }}>Administered</th>
            <th style={{ padding: '12px 16px' }}>Valid Until</th>
            <th style={{ padding: '12px 16px' }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {vaccinations.map(v => (
            <tr key={v.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
              <td style={{ padding: '16px', fontWeight: 600, color: '#FFF' }}>{v.vaccineName}</td>
              <td style={{ padding: '16px', color: 'var(--color-text-secondary)', fontSize: '13px' }}>{v.category}</td>
              <td style={{ padding: '16px', fontFamily: 'monospace', fontSize: '12px', color: 'var(--color-text-secondary)' }}>{v.batchLotNumber}</td>
              <td style={{ padding: '16px', fontSize: '13px' }}>{v.clinicName}</td>
              <td style={{ padding: '16px', color: 'var(--color-text-secondary)', fontSize: '13px' }}>{v.administeredDate}</td>
              <td style={{ padding: '16px', color: 'var(--color-primary)', fontWeight: 600, fontSize: '13px' }}>{v.expiryDate}</td>
              <td style={{ padding: '16px' }}>
                <span style={{
                  background: v.status === 'VALID' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                  color: v.status === 'VALID' ? 'var(--color-primary)' : '#EF4444',
                  padding: '4px 10px',
                  borderRadius: '10px',
                  fontSize: '11px',
                  fontWeight: 700
                }}>
                  {v.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
  );
}
