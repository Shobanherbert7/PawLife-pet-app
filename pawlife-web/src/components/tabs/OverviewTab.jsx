import React from 'react';
import { Sparkles, Heart, Compass, Battery, MapPin, Zap, Printer, ShoppingBag, ShoppingCart } from 'lucide-react';

export default function OverviewTab({ setActiveTab, collarTelemetry, activeWalk, aiTriageReports, pantryLevel, marketplaceItems, setShowMealModal, activePet, petMeals, petAppts, handleOpenVetReport, handleAddToCart }) {
  return (
  <div>
    {/* Pet Banner */}
    <div className="glass-panel" style={{ padding: '32px', marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
        <img 
          src={activePet.photoUrl} 
          alt={activePet.name} 
          style={{ width: '96px', height: '96px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--color-primary)' }} 
        />
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <h1 style={{ fontSize: '32px', margin: 0 }}>{activePet.name}</h1>
            <span style={{ background: 'rgba(74, 222, 128, 0.15)', color: 'var(--color-success)', padding: '4px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: 600 }}>
              {activePet.status}
            </span>
          </div>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: '6px', fontSize: '16px' }}>
            {activePet.breed} • {activePet.age} • {activePet.weight} kg
          </p>
        </div>
      </div>

      {/* Health Score Pill */}
      <div style={{ textAlign: 'center', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '16px 28px', borderRadius: '20px' }}>
        <div style={{ fontSize: '36px', fontWeight: 800, color: 'var(--color-primary)' }}>{activePet.healthScore}%</div>
        <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', fontWeight: 600 }}>Overall Health Index</div>
      </div>
    </div>

    {/* Smart Collar Live Telemetry & GPS Walk Widget */}
    <div className="glass-panel" style={{ padding: '24px', marginBottom: '32px', border: activeWalk.isActive ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid var(--color-card-border)', background: activeWalk.isActive ? 'rgba(16, 185, 129, 0.05)' : 'rgba(21, 28, 44, 0.6)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div className="live-beacon" style={{ background: collarTelemetry.isConnected ? 'var(--color-primary)' : 'var(--color-text-secondary)' }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>{collarTelemetry.deviceName || "PawLife Collar BLE-89X"}</span>
              <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '12px', background: collarTelemetry.isConnected ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255,255,255,0.1)', color: collarTelemetry.isConnected ? 'var(--color-primary)' : 'var(--color-text-secondary)' }}>
                {collarTelemetry.isConnected ? 'BLE Connected' : 'Offline'}
              </span>
            </div>
            <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
              Real-Time Collar Telemetry • Android BLE & GPS Live Stream
            </div>
          </div>
        </div>

        <button 
          onClick={() => setActiveTab('collar')}
          className="btn-primary" 
          style={{ padding: '8px 16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <Compass size={16} />
          <span>Open Live GPS Walk Map</span>
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        {/* Heart Rate */}
        <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Live Heart Rate</span>
            <Heart size={16} className="heart-beat" color="#FB7185" fill="#FB7185" />
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#FB7185' }}>
            {collarTelemetry.heartRateBpm || 84} <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)', fontWeight: 500 }}>BPM</span>
          </div>
          <div style={{ fontSize: '11px', color: (collarTelemetry.heartRateBpm || 84) > 100 ? 'var(--color-warning)' : 'var(--color-success)', marginTop: '4px' }}>
            {(collarTelemetry.heartRateBpm || 84) > 100 ? '🔥 Active / Walking' : '💚 Resting Zone'}
          </div>
        </div>

        {/* Steps Walked */}
        <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Collar Steps</span>
            <Zap size={16} color="var(--color-secondary)" />
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--color-secondary)' }}>
            {collarTelemetry.stepCount?.toLocaleString() || '1,420'}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
            Goal: 10k ({Math.min(100, Math.round(((collarTelemetry.stepCount || 1420) / 10000) * 100))}%)
          </div>
        </div>

        {/* Collar Battery */}
        <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Collar Battery</span>
            <Battery size={16} color="var(--color-success)" />
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--color-success)' }}>
            {collarTelemetry.batteryLevel || 92}%
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
            ~4 days battery left
          </div>
        </div>

        {/* Walk Status */}
        <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>GPS Walk Status</span>
            <MapPin size={16} color={activeWalk.isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)'} />
          </div>
          <div style={{ fontSize: '20px', fontWeight: 800, color: activeWalk.isActive ? 'var(--color-primary)' : 'var(--color-text-primary)' }}>
            {activeWalk.isActive ? `${((activeWalk.distanceMeters || 0) / 1000).toFixed(2)} km` : "Standby"}
          </div>
          <div style={{ fontSize: '11px', color: activeWalk.isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)', marginTop: '4px' }}>
            {activeWalk.isActive ? `⏱️ Active (${Math.round((activeWalk.durationSeconds || 0) / 60)}m)` : 'Ready for daily walk'}
          </div>
        </div>
      </div>
    </div>

    {/* Metric Cards Grid */}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '36px' }}>
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ color: 'var(--color-text-secondary)', fontSize: '14px', marginBottom: '8px' }}>Today's Nutrition</div>
        <div style={{ fontSize: '28px', fontWeight: 700 }}>
          {petMeals.reduce((acc, m) => acc + (m.calories || 0), 0)} <span style={{ fontSize: '16px', color: 'var(--color-text-secondary)' }}>kcal</span>
        </div>
        <div style={{ marginTop: '12px', fontSize: '13px', color: 'var(--color-primary)' }}>
          ✓ {petMeals.length} Meals recorded (Cloud Synced)
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ color: 'var(--color-text-secondary)', fontSize: '14px', marginBottom: '8px' }}>Weight Status</div>
        <div style={{ fontSize: '28px', fontWeight: 700 }}>
          {activePet.weight} <span style={{ fontSize: '16px', color: 'var(--color-text-secondary)' }}>kg</span>
        </div>
        <div style={{ marginTop: '12px', fontSize: '13px', color: 'var(--color-success)' }}>
          ✓ Ideal target range
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ color: 'var(--color-text-secondary)', fontSize: '14px', marginBottom: '8px' }}>Upcoming Vet Care</div>
        <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--color-warning)' }}>
          {petAppts[0]?.purpose || "All vaccinations up to date"}
        </div>
        <div style={{ marginTop: '12px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
          {petAppts[0]?.date || "Next checkup in 3 months"}
        </div>
      </div>
    </div>

    {/* Sprint 4 Highlights: Smart Pantry Alert & AI Diagnostic Summary */}
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
      {/* Smart Pantry Low Food Warning Card */}
      <div className="glass-panel" style={{ padding: '24px', border: pantryLevel.remainingGrams < 1000 ? '1px solid rgba(251, 191, 36, 0.4)' : '1px solid var(--color-card-border)', background: pantryLevel.remainingGrams < 1000 ? 'rgba(251, 191, 36, 0.04)' : 'rgba(21, 28, 44, 0.6)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(251, 191, 36, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-warning)' }}>
              <ShoppingBag size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '16px' }}>Smart Pantry Inventory</div>
              <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                {pantryLevel.foodName}
              </div>
            </div>
          </div>
          <span style={{
            fontSize: '11px',
            fontWeight: 700,
            padding: '4px 10px',
            borderRadius: '10px',
            background: pantryLevel.remainingGrams < 1000 ? 'rgba(251, 191, 36, 0.2)' : 'rgba(16, 185, 129, 0.2)',
            color: pantryLevel.remainingGrams < 1000 ? 'var(--color-warning)' : 'var(--color-primary)'
          }}>
            {pantryLevel.remainingGrams < 1000 ? '⚠️ LOW STOCK' : 'IN STOCK'}
          </span>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
            <span style={{ color: 'var(--color-text-secondary)' }}>Kibble Remaining:</span>
            <strong>{pantryLevel.remainingGrams}g / {pantryLevel.totalCapacityGrams}g ({Math.round((pantryLevel.remainingGrams / pantryLevel.totalCapacityGrams) * 100)}%)</strong>
          </div>
          <div style={{ width: '100%', height: '8px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{
              width: `${Math.round((pantryLevel.remainingGrams / pantryLevel.totalCapacityGrams) * 100)}%`,
              height: '100%',
              background: pantryLevel.remainingGrams < 1000 ? 'linear-gradient(90deg, #F59E0B, #EF4444)' : 'linear-gradient(90deg, #10B981, #059669)',
              borderRadius: '4px'
            }} />
          </div>
          <div style={{ fontSize: '12px', color: pantryLevel.remainingGrams < 1000 ? 'var(--color-warning)' : 'var(--color-text-secondary)', marginTop: '6px' }}>
            ~{pantryLevel.daysLeft} days of food remaining at current daily feeding rate
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={() => {
              handleAddToCart(marketplaceItems[0]);
              setActiveTab('marketplace');
            }}
            className="btn-primary" 
            style={{ flex: 1, padding: '10px', fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
          >
            <ShoppingCart size={15} />
            <span>1-Click Auto Refill</span>
          </button>
          <button 
            onClick={() => setActiveTab('marketplace')}
            style={{ padding: '10px 14px', borderRadius: '12px', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--color-card-border)', color: '#FFF', fontSize: '13px', cursor: 'pointer' }}
          >
            Store
          </button>
        </div>
      </div>

      {/* AI Diagnostic Triage Summary Card */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)' }}>
              <Sparkles size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '16px' }}>AI Clinical Triage</div>
              <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                Multi-Modal Symptom & Exam Analysis
              </div>
            </div>
          </div>
          <span style={{
            fontSize: '11px',
            fontWeight: 700,
            padding: '4px 10px',
            borderRadius: '10px',
            background: aiTriageReports[0]?.urgency === 'EMERGENCY' ? 'rgba(239, 68, 68, 0.2)' : aiTriageReports[0]?.urgency === 'MODERATE' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(16, 185, 129, 0.2)',
            color: aiTriageReports[0]?.urgency === 'EMERGENCY' ? '#EF4444' : aiTriageReports[0]?.urgency === 'MODERATE' ? '#F59E0B' : 'var(--color-primary)'
          }}>
            {aiTriageReports[0]?.urgency || 'MILD'} URGENCY
          </span>
        </div>

        <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.5, marginBottom: '16px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          <strong>Latest Assessment:</strong> {aiTriageReports[0]?.findings || 'Normal healthy physical baseline. Vital signs within expected range.'}
        </p>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={() => handleOpenVetReport(aiTriageReports[0])}
            className="btn-primary" 
            style={{ flex: 1, padding: '10px', fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
          >
            <Printer size={15} />
            <span>Export Clinical Vet PDF</span>
          </button>
          <button 
            onClick={() => setActiveTab('ai_triage')}
            style={{ padding: '10px 14px', borderRadius: '12px', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--color-card-border)', color: '#FFF', fontSize: '13px', cursor: 'pointer' }}
          >
            Scan Symptoms
          </button>
        </div>
      </div>
    </div>

    {/* Recent Activity Timeline */}
    <div className="glass-panel" style={{ padding: '28px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <h3 style={{ fontSize: '20px', margin: 0 }}>Recent Activity Stream</h3>
          <span style={{ fontSize: '11px', color: 'var(--color-primary)', background: 'rgba(16, 185, 129, 0.1)', padding: '2px 8px', borderRadius: '6px' }}>Real-Time Stream</span>
        </div>
        <button className="btn-primary" onClick={() => setShowMealModal(true)} style={{ padding: '8px 16px', fontSize: '14px' }}>
          + Quick Log Meal
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {petMeals.slice(0, 5).map(meal => (
          <div key={meal.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ background: 'rgba(16, 185, 129, 0.15)', color: 'var(--color-primary)', width: '38px', height: '38px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                🍲
              </div>
              <div>
                <div style={{ fontWeight: 600 }}>{meal.name}</div>
                <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>Portion: {meal.portion}g • {meal.calories} kcal</div>
              </div>
            </div>
            <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>{meal.time}</div>
          </div>
        ))}
        {petMeals.length === 0 && (
          <div style={{ color: 'var(--color-text-secondary)', textAlign: 'center', padding: '24px' }}>No meals logged yet today.</div>
        )}
      </div>
    </div>
  </div>
  );
}
