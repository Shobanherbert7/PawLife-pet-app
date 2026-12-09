import React from 'react';
import { X } from 'lucide-react';

export default function WeightModal({ setShowWeightModal, newWeight, setNewWeight, newWeightNotes, setNewWeightNotes, activePet, handleLogWeight }) {
  return (
  <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
    <div className="glass-panel" style={{ width: '420px', padding: '32px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ margin: 0 }}>Log Weight for {activePet.name}</h3>
        <button onClick={() => setShowWeightModal(false)} style={{ background: 'none', border: 'none', color: '#FFF', cursor: 'pointer' }}><X size={20} /></button>
      </div>
      <form onSubmit={handleLogWeight} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '6px' }}>Weight (kg)</label>
          <input 
            type="number"
            step="0.1"
            required
            placeholder="e.g. 25.8"
            value={newWeight}
            onChange={e => setNewWeight(e.target.value)}
            style={{ width: '100%', padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--color-card-border)', color: '#FFF' }}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '6px' }}>Notes</label>
          <input 
            placeholder="e.g. Post-exercise morning weigh-in"
            value={newWeightNotes}
            onChange={e => setNewWeightNotes(e.target.value)}
            style={{ width: '100%', padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--color-card-border)', color: '#FFF' }}
          />
        </div>
        <button type="submit" className="btn-primary" style={{ marginTop: '10px' }}>
          Save Weight & Sync Cloud
        </button>
      </form>
    </div>
  </div>
  );
}
