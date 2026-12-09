import React from 'react';
import { Camera, X, RefreshCw, Utensils } from 'lucide-react';

export default function AiFoodModal({ setShowAiFoodModal, aiFoodState, setAiFoodState, isScanningFood, handleRunAiFoodScan, handleLogAiFood }) {
  return (
  <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 300, padding: '20px' }}>
    <div className="glass-panel" style={{ width: '560px', padding: '32px', maxHeight: '92vh', overflowY: 'auto', border: '1px solid rgba(16, 185, 129, 0.4)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)' }}>
            <Camera size={22} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '18px' }}>AI Vision Meal Scanner</h3>
            <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
              CameraX & Multi-Modal Ingredient Classification
            </div>
          </div>
        </div>
        <button onClick={() => setShowAiFoodModal(false)} style={{ background: 'none', border: 'none', color: '#FFF', cursor: 'pointer' }}>
          <X size={20} />
        </button>
      </div>

      {/* Simulated Camera Viewfinder */}
      <div style={{
        position: 'relative',
        height: '190px',
        borderRadius: '16px',
        background: 'radial-gradient(circle at center, rgba(16, 185, 129, 0.15), rgba(10, 15, 29, 0.95))',
        border: '2px dashed rgba(16, 185, 129, 0.4)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '20px',
        overflow: 'hidden'
      }}>
        {/* Corner reticle guides */}
        <div style={{ position: 'absolute', top: '12px', left: '12px', width: '20px', height: '20px', borderTop: '2px solid var(--color-primary)', borderLeft: '2px solid var(--color-primary)' }} />
        <div style={{ position: 'absolute', top: '12px', right: '12px', width: '20px', height: '20px', borderTop: '2px solid var(--color-primary)', borderRight: '2px solid var(--color-primary)' }} />
        <div style={{ position: 'absolute', bottom: '12px', left: '12px', width: '20px', height: '20px', borderBottom: '2px solid var(--color-primary)', borderLeft: '2px solid var(--color-primary)' }} />
        <div style={{ position: 'absolute', bottom: '12px', right: '12px', width: '20px', height: '20px', borderBottom: '2px solid var(--color-primary)', borderRight: '2px solid var(--color-primary)' }} />

        <div style={{ fontSize: '48px', marginBottom: '8px' }}>
          {aiFoodState.icon || '🍲'}
        </div>
        <div style={{ fontWeight: 700, fontSize: '15px', color: '#FFF', textAlign: 'center', maxWidth: '85%' }}>
          {aiFoodState.name}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
          <span style={{ fontSize: '11px', background: 'rgba(16, 185, 129, 0.25)', color: 'var(--color-primary)', padding: '2px 10px', borderRadius: '12px', fontWeight: 700 }}>
            ✓ {aiFoodState.confidencePercent}% Vision Match
          </span>
          <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>
            {aiFoodState.category}
          </span>
        </div>

        {isScanningFood && (
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(11, 15, 25, 0.85)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
            <RefreshCw size={24} className="spin" color="var(--color-primary)" />
            <div style={{ fontSize: '13px', color: 'var(--color-primary)', fontWeight: 600 }}>Analyzing Bowl Pixels & Density...</div>
          </div>
        )}
      </div>

      {/* Candidate Food Presets */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>
          Quick Food Presets
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
          {[
            { name: "Royal Canin Adult Kibble", category: "Dry Extruded Kibble", kcalPer100g: 365, proteinPercent: 26, fatPercent: 14, icon: "🍲" },
            { name: "Pedigree Chicken Gravy", category: "Canned Gravy Loaf", kcalPer100g: 115, proteinPercent: 9.5, fatPercent: 5.0, icon: "🥣" },
            { name: "Fresh Lean Beef Bowl", category: "Raw / Cooked Fresh Meal", kcalPer100g: 175, proteinPercent: 21, fatPercent: 8.5, icon: "🥩" },
            { name: "Salmon & Pumpkin Topper", category: "Nutritional Digestive Topper", kcalPer100g: 95, proteinPercent: 8, fatPercent: 4, icon: "🐟" }
          ].map(item => (
            <button
              key={item.name}
              onClick={() => handleRunAiFoodScan(item)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 12px',
                borderRadius: '10px',
                background: aiFoodState.name.includes(item.name.slice(0, 10)) ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                border: aiFoodState.name.includes(item.name.slice(0, 10)) ? '1px solid var(--color-primary)' : '1px solid var(--color-card-border)',
                color: '#FFF',
                fontSize: '12px',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              <span>{item.icon}</span>
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Portion Slider */}
      <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '16px', borderRadius: '12px', marginBottom: '20px', border: '1px solid var(--color-card-border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)', fontWeight: 600 }}>Adjust Scanned Portion:</span>
          <span style={{ fontSize: '18px', fontWeight: 800, color: 'var(--color-primary)' }}>
            {aiFoodState.portionGrams} <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>grams</span>
          </span>
        </div>
        <input
          type="range"
          min="20"
          max="400"
          step="10"
          value={aiFoodState.portionGrams}
          onChange={e => setAiFoodState(prev => ({ ...prev, portionGrams: Number(e.target.value) }))}
          style={{ width: '100%', accentColor: 'var(--color-primary)', cursor: 'pointer' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          <span>Light Snack (20g)</span>
          <span>Normal Bowl (120g)</span>
          <span>Full Feast (400g)</span>
        </div>
      </div>

      {/* Macros Breakdown HUD */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '24px' }}>
        <div style={{ background: 'rgba(255, 255, 255, 0.04)', padding: '12px', borderRadius: '10px', textAlign: 'center' }}>
          <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>Estimated Energy</div>
          <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--color-primary)', marginTop: '2px' }}>
            {Math.round((aiFoodState.portionGrams * aiFoodState.kcalPer100g) / 100)} <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>kcal</span>
          </div>
        </div>
        <div style={{ background: 'rgba(255, 255, 255, 0.04)', padding: '12px', borderRadius: '10px', textAlign: 'center' }}>
          <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>Crude Protein</div>
          <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--color-secondary)', marginTop: '2px' }}>
            {aiFoodState.proteinPercent}%
          </div>
        </div>
        <div style={{ background: 'rgba(255, 255, 255, 0.04)', padding: '12px', borderRadius: '10px', textAlign: 'center' }}>
          <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>Crude Fat</div>
          <div style={{ fontSize: '18px', fontWeight: 800, color: '#F59E0B', marginTop: '2px' }}>
            {aiFoodState.fatPercent}%
          </div>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '12px' }}>
        <button
          onClick={() => setShowAiFoodModal(false)}
          style={{ flex: 1, padding: '12px', borderRadius: '12px', background: 'rgba(255, 255, 255, 0.06)', border: '1px solid var(--color-card-border)', color: '#FFF', fontWeight: 600, cursor: 'pointer' }}
        >
          Cancel
        </button>
        <button
          onClick={handleLogAiFood}
          className="btn-primary"
          style={{ flex: 2, padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '14px' }}
        >
          <Utensils size={16} />
          <span>Log Meal & Deduct Pantry ({aiFoodState.portionGrams}g)</span>
        </button>
      </div>
    </div>
  </div>
  );
}
