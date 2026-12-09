import React from 'react';
import { Video } from 'lucide-react';

export default function VetTab({ setShowVetModal, activePet, petAppts, openVideoCall }) {
  return (
  <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
      <div>
        <h1 style={{ fontSize: '28px', margin: 0 }}>Tele-Vet Virtual Care & Appointments</h1>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: '4px' }}>Direct consultations with certified veterinarians and appointment scheduling.</p>
      </div>
      <div style={{ display: 'flex', gap: '12px' }}>
        <button className="btn-primary" onClick={() => setShowVetModal(true)} style={{ background: 'transparent', border: '1px solid var(--color-card-border)', color: '#FFF' }}>
          Schedule Visit
        </button>
        <button className="btn-primary" onClick={() => openVideoCall()}>
          Join Video Consultation
        </button>
      </div>
    </div>

    {/* Consultation Hero Card */}
    <div className="glass-panel" style={{ padding: '32px', marginBottom: '32px', background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.15), rgba(16, 185, 129, 0.1))', border: '1px solid rgba(14, 165, 233, 0.3)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span style={{ background: 'rgba(14, 165, 233, 0.2)', color: 'var(--color-secondary)', padding: '6px 14px', borderRadius: '20px', fontSize: '13px', fontWeight: 700 }}>
            TELE-VET ON DEMAND
          </span>
          <h2 style={{ fontSize: '28px', marginTop: '12px', marginBottom: '8px' }}>Dr. Priya Sharma, BVSc is Available</h2>
          <p style={{ color: 'var(--color-text-secondary)', maxWidth: '550px', lineHeight: 1.6 }}>
            Need quick medical advice regarding {activePet.name}? Launch a secure, encrypted video consultation with certified doctors directly from your browser.
          </p>
        </div>
        <button 
          onClick={() => openVideoCall()}
          style={{
            background: 'var(--color-secondary)',
            color: '#FFF',
            padding: '16px 32px',
            borderRadius: '16px',
            border: 'none',
            fontWeight: 700,
            fontSize: '16px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}
        >
          <Video size={20} />
          <span>Start Video Call</span>
        </button>
      </div>
    </div>

    {/* Upcoming Clinic Visits */}
    <div className="glass-panel" style={{ padding: '28px' }}>
      <h3 style={{ marginBottom: '20px' }}>Scheduled Clinic Appointments</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {petAppts.map(a => (
          <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 24px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '16px' }}>
            <div>
              <div style={{ fontSize: '18px', fontWeight: 700 }}>{a.clinic}</div>
              <div style={{ color: 'var(--color-text-secondary)', fontSize: '14px', marginTop: '4px' }}>
                Purpose: {a.purpose} • Doctor: {a.doctor}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{a.date}</div>
              <span style={{ fontSize: '12px', color: 'var(--color-success)', background: 'rgba(74, 222, 128, 0.1)', padding: '3px 10px', borderRadius: '12px' }}>
                ✓ Calendar Synced
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
  );
}
