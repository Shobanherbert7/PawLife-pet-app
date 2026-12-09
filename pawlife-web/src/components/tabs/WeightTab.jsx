import React from 'react';

export default function WeightTab({ setShowWeightModal, activePet, petWeights }) {
  return (
  <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
      <div>
        <h1 style={{ fontSize: '28px', margin: 0 }}>Weight Tracker & Growth Trends</h1>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: '4px' }}>Monitor {activePet.name}'s weight history and sync with phone in real time.</p>
      </div>
      <button className="btn-primary" onClick={() => setShowWeightModal(true)}>
        + Log New Weight
      </button>
    </div>

    {/* Weight Progression Card */}
    <div className="glass-panel" style={{ padding: '32px', marginBottom: '32px' }}>
      <h3 style={{ marginBottom: '20px' }}>Historical Weigh-Ins</h3>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '32px', height: '180px', paddingBottom: '20px', borderBottom: '1px solid var(--color-card-border)' }}>
        {petWeights.map(w => {
          const heightPercent = Math.min(100, Math.max(30, (w.weight / 35) * 100));
          return (
            <div key={w.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-primary)' }}>{w.weight} kg</div>
              <div style={{
                width: '44px',
                height: `${heightPercent}px`,
                background: 'linear-gradient(to top, var(--color-primary), #34D399)',
                borderRadius: '8px'
              }} />
              <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>{w.date}</div>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: '20px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        {petWeights.map(w => (
          <div key={w.id} style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
            • <strong>{w.date}:</strong> {w.notes} ({w.weight} kg)
          </div>
        ))}
      </div>
    </div>
  </div>
  );
}
