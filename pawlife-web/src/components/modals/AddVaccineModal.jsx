import React from 'react';
import { X, Shield } from 'lucide-react';

export default function AddVaccineModal({ setShowAddVaccineModal, newVaccineName, setNewVaccineName, newVaccineCategory, setNewVaccineCategory, newVaccineLot, setNewVaccineLot, newVaccineClinic, setNewVaccineClinic, newVaccineExpiry, setNewVaccineExpiry, handleAddVaccine }) {
  return (
  <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 350, padding: '20px' }}>
    <div className="glass-panel" style={{ width: '480px', padding: '32px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Shield size={22} color="var(--color-primary)" />
          <h3 style={{ margin: 0, fontSize: '18px' }}>Log Vaccine Booster</h3>
        </div>
        <button onClick={() => setShowAddVaccineModal(false)} style={{ background: 'none', border: 'none', color: '#FFF', cursor: 'pointer' }}>
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleAddVaccine} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-text-secondary)', marginBottom: '6px' }}>Vaccine Name</label>
          <input
            placeholder="e.g. Rabies 3-Year Inactivated Booster"
            value={newVaccineName}
            onChange={e => setNewVaccineName(e.target.value)}
            required
            style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--color-card-border)', color: '#FFF', fontSize: '13px' }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-text-secondary)', marginBottom: '6px' }}>Category</label>
            <select
              value={newVaccineCategory}
              onChange={e => setNewVaccineCategory(e.target.value)}
              style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', background: '#1E293B', border: '1px solid var(--color-card-border)', color: '#FFF', fontSize: '13px' }}
            >
              <option value="Core Canine">Core Canine</option>
              <option value="Lifestyle / Boarding">Lifestyle / Boarding</option>
              <option value="Preventive Parasite">Preventive Parasite</option>
              <option value="Feline Core">Feline Core</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-text-secondary)', marginBottom: '6px' }}>Batch / Lot #</label>
            <input
              placeholder="e.g. LOT-2026-X8"
              value={newVaccineLot}
              onChange={e => setNewVaccineLot(e.target.value)}
              style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--color-card-border)', color: '#FFF', fontSize: '13px' }}
            />
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-text-secondary)', marginBottom: '6px' }}>Veterinary Clinic</label>
          <input
            placeholder="e.g. Anna Nagar Pet Hospital"
            value={newVaccineClinic}
            onChange={e => setNewVaccineClinic(e.target.value)}
            style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--color-card-border)', color: '#FFF', fontSize: '13px' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-text-secondary)', marginBottom: '6px' }}>Expiry / Valid Until</label>
          <input
            placeholder="e.g. 15 Oct 2027"
            value={newVaccineExpiry}
            onChange={e => setNewVaccineExpiry(e.target.value)}
            style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--color-card-border)', color: '#FFF', fontSize: '13px' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
          <button
            type="button"
            onClick={() => setShowAddVaccineModal(false)}
            style={{ flex: 1, padding: '12px', borderRadius: '12px', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--color-card-border)', color: '#FFF', fontWeight: 600, cursor: 'pointer' }}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-primary"
            style={{ flex: 2, padding: '12px', fontSize: '14px' }}
          >
            Save & Sync to Passport
          </button>
        </div>
      </form>
    </div>
  </div>
  );
}
