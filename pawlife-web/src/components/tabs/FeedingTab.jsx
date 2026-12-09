import React from 'react';
import { Camera } from 'lucide-react';

export default function FeedingTab({ setShowAiFoodModal, setShowMealModal, activePet, petMeals, handleRunAiFoodScan }) {
  return (
  <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
      <div>
        <h1 style={{ fontSize: '28px', margin: 0 }}>Feeding & Meal Logs for {activePet.name}</h1>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: '4px' }}>Track daily calorie intake, nutrition balance, and AI food vision scans synced with mobile.</p>
      </div>
      <div style={{ display: 'flex', gap: '12px' }}>
        <button 
          onClick={() => {
            handleRunAiFoodScan();
            setShowAiFoodModal(true);
          }}
          className="btn-primary" 
          style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'linear-gradient(135deg, #10B981, #059669)' }}
        >
          <Camera size={18} />
          <span>AI Vision Food Scan</span>
        </button>
        <button 
          className="btn-primary" 
          onClick={() => setShowMealModal(true)}
          style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid var(--color-card-border)', color: '#FFF' }}
        >
          + Manual Log
        </button>
      </div>
    </div>

    <div className="glass-panel" style={{ padding: '24px' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--color-card-border)', color: 'var(--color-text-secondary)', fontSize: '14px' }}>
            <th style={{ padding: '14px' }}>Food Product</th>
            <th style={{ padding: '14px' }}>Portion Size</th>
            <th style={{ padding: '14px' }}>Calories</th>
            <th style={{ padding: '14px' }}>Timestamp</th>
          </tr>
        </thead>
        <tbody>
          {petMeals.map(meal => (
            <tr key={meal.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
              <td style={{ padding: '16px', fontWeight: 600 }}>{meal.name}</td>
              <td style={{ padding: '16px' }}>{meal.portion}g</td>
              <td style={{ padding: '16px', color: 'var(--color-primary)', fontWeight: 600 }}>{meal.calories} kcal</td>
              <td style={{ padding: '16px', color: 'var(--color-text-secondary)' }}>{meal.time}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
  );
}
