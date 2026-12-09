import React from 'react';
import { X } from 'lucide-react';

export default function MealModal({ setShowMealModal, newMealName, setNewMealName, newMealPortion, setNewMealPortion, newMealCalories, setNewMealCalories, activePet, handleLogMeal }) {
  return (
  <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
    <div className="glass-panel" style={{ width: '440px', padding: '32px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ margin: 0 }}>Log Meal for {activePet.name}</h3>
        <button onClick={() => setShowMealModal(false)} style={{ background: 'none', border: 'none', color: '#FFF', cursor: 'pointer' }}><X size={20} /></button>
      </div>
      <form onSubmit={handleLogMeal} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '6px' }}>Food Product Name</label>
          <input 
            required
            placeholder="e.g. Royal Canin Adult Kibble"
            value={newMealName}
            onChange={e => setNewMealName(e.target.value)}
            style={{ width: '100%', padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--color-card-border)', color: '#FFF' }}
          />
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '6px' }}>Portion (grams)</label>
            <input 
              type="number"
              value={newMealPortion}
              onChange={e => setNewMealPortion(e.target.value)}
              style={{ width: '100%', padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--color-card-border)', color: '#FFF' }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '6px' }}>Calories (kcal)</label>
            <input 
              type="number"
              value={newMealCalories}
              onChange={e => setNewMealCalories(e.target.value)}
              style={{ width: '100%', padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--color-card-border)', color: '#FFF' }}
            />
          </div>
        </div>
        <button type="submit" className="btn-primary" style={{ marginTop: '10px' }}>
          Save Meal Log & Sync Cloud
        </button>
      </form>
    </div>
  </div>
  );
}
