import React from 'react';
import { X } from 'lucide-react';

export default function VetModal({ setShowVetModal, newClinic, setNewClinic, newPurpose, setNewPurpose, handleBookAppointment }) {
  return (
  <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
    <div className="glass-panel" style={{ width: '460px', padding: '32px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ margin: 0 }}>Book Vet Appointment</h3>
        <button onClick={() => setShowVetModal(false)} style={{ background: 'none', border: 'none', color: '#FFF', cursor: 'pointer' }}><X size={20} /></button>
      </div>
      <form onSubmit={handleBookAppointment} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '6px' }}>Select Clinic</label>
          <select 
            value={newClinic} 
            onChange={e => setNewClinic(e.target.value)}
            style={{ width: '100%', padding: '12px', borderRadius: '10px', background: '#1E293B', border: '1px solid var(--color-card-border)', color: '#FFF' }}
          >
            <option value="Anna Nagar Pet Hospital">Anna Nagar Pet Hospital</option>
            <option value="Happy Paws Clinic - T Nagar">Happy Paws Clinic - T Nagar</option>
            <option value="Blue Cross Hospital - Guindy">Blue Cross Hospital - Guindy</option>
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '6px' }}>Visit Purpose</label>
          <input 
            required
            placeholder="e.g. Vaccination / Microchip check"
            value={newPurpose}
            onChange={e => setNewPurpose(e.target.value)}
            style={{ width: '100%', padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--color-card-border)', color: '#FFF' }}
          />
        </div>
        <button type="submit" className="btn-primary" style={{ marginTop: '10px' }}>
          Confirm Booking & Sync Calendar
        </button>
      </form>
    </div>
  </div>
  );
}
