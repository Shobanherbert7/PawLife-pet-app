import React from 'react';
import { CheckCircle, Shield, Compass } from 'lucide-react';

export default function AnalyticsTab({ setActiveTab, wellnessTrends, activePet }) {
  return (
  <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h1 style={{ fontSize: '28px', margin: 0 }}>Longitudinal Health & Biometric Analytics</h1>
          <span style={{ background: 'rgba(16, 185, 129, 0.2)', color: 'var(--color-primary)', padding: '4px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: 600 }}>
            Predictive Vitals Engine
          </span>
        </div>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: '6px' }}>
          Multi-variable correlations linking physical activity, caloric nutrition balance, and resting heart rate trends.
        </p>
      </div>

      <button 
        onClick={() => setActiveTab('collar')}
        className="btn-primary" 
        style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
      >
        <Compass size={18} />
        <span>View Live Collar</span>
      </button>
    </div>

    {/* 4 Metric Summary Cards */}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '32px' }}>
      <div className="glass-panel" style={{ padding: '20px' }}>
        <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>7-Day Walk Average</div>
        <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--color-primary)', margin: '6px 0 2px' }}>2.84 km</div>
        <div style={{ fontSize: '11px', color: 'var(--color-success)' }}>↑ 15% increase vs last week</div>
      </div>

      <div className="glass-panel" style={{ padding: '20px' }}>
        <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>Daily Caloric Burn</div>
        <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--color-secondary)', margin: '6px 0 2px' }}>554 kcal</div>
        <div style={{ fontSize: '11px', color: 'var(--color-success)' }}>✓ Ideal metabolic equilibrium</div>
      </div>

      <div className="glass-panel" style={{ padding: '20px' }}>
        <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>Resting Heart Rate</div>
        <div style={{ fontSize: '28px', fontWeight: 800, color: '#FB7185', margin: '6px 0 2px' }}>81.5 BPM</div>
        <div style={{ fontSize: '11px', color: 'var(--color-success)' }}>💚 Calm canine resting baseline</div>
      </div>

      <div className="glass-panel" style={{ padding: '20px' }}>
        <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>Health Index Forecast</div>
        <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--color-warning)', margin: '6px 0 2px' }}>96%</div>
        <div style={{ fontSize: '11px', color: 'var(--color-warning)' }}>Predicted +2% next month</div>
      </div>
    </div>

    {/* Multi-Series Visual Trend Chart */}
    <div className="glass-panel" style={{ padding: '32px', marginBottom: '32px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h3 style={{ fontSize: '20px', margin: 0 }}>7-Day Exercise (km) vs Caloric Nutrition (kcal)</h3>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '13px', margin: '4px 0 0' }}>
            Daily correlation between distance covered and energy consumed
          </p>
        </div>

        <div style={{ display: 'flex', gap: '16px', fontSize: '13px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: '12px', height: '12px', background: 'var(--color-primary)', borderRadius: '3px' }} />
            <span>Walk Distance (km)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: '12px', height: '12px', background: 'var(--color-secondary)', borderRadius: '3px' }} />
            <span>Calories (kcal / 10)</span>
          </div>
        </div>
      </div>

      {/* Bar Graph */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '200px', borderBottom: '1px solid var(--color-card-border)', paddingBottom: '16px' }}>
        {wellnessTrends.map((t, idx) => (
          <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '150px' }}>
              {/* Walk bar */}
              <div style={{
                width: '18px',
                height: `${Math.round((t.walkKm / 5) * 140)}px`,
                background: 'linear-gradient(to top, var(--color-primary), #34D399)',
                borderRadius: '6px'
              }} title={`${t.walkKm} km`} />

              {/* Calories bar */}
              <div style={{
                width: '18px',
                height: `${Math.round((t.calories / 800) * 140)}px`,
                background: 'linear-gradient(to top, var(--color-secondary), #38BDF8)',
                borderRadius: '6px'
              }} title={`${t.calories} kcal`} />
            </div>
            <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', fontWeight: 600 }}>{t.day}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '16px', fontSize: '12px', color: 'var(--color-text-secondary)' }}>
        {wellnessTrends.map((t, idx) => (
          <div key={idx} style={{ textAlign: 'center' }}>
            <div>{t.walkKm} km</div>
            <div style={{ color: 'var(--color-secondary)' }}>{t.calories} kcal</div>
          </div>
        ))}
      </div>
    </div>

    {/* AI Predictive Diagnosis & Anomaly Detection */}
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
      <div className="glass-panel" style={{ padding: '24px', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <CheckCircle size={22} color="var(--color-primary)" />
          <h3 style={{ margin: 0, fontSize: '18px' }}>AI Predictive Trajectory</h3>
        </div>
        <p style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--color-text-secondary)', margin: 0 }}>
          Based on 14 days of telemetry, {activePet.name}'s daily 2.8 km average pace combined with 550 kcal balanced feeding maintains optimal canine cardiovascular tone. Projected health index remains steady at <strong>96%</strong> with minimal risk of joint degeneration.
        </p>
      </div>

      <div className="glass-panel" style={{ padding: '24px', background: 'rgba(14, 165, 233, 0.05)', border: '1px solid rgba(14, 165, 233, 0.3)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <Shield size={22} color="var(--color-secondary)" />
          <h3 style={{ margin: 0, fontSize: '18px' }}>Anomaly & Vital Guard</h3>
        </div>
        <p style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--color-text-secondary)', margin: 0 }}>
          Continuous resting heart rate analysis shows zero tachycardia spikes (&gt;130 BPM while resting) and zero lethargy drops (&lt;60 BPM). Safe zone perimeter integrity: <strong>100% compliant</strong> today.
        </p>
      </div>
    </div>
  </div>
  );
}
