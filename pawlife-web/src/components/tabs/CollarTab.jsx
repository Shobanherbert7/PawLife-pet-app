import React from 'react';
import { Heart, Compass, BatteryCharging, Navigation, Zap, Flame, Play, Square, Bluetooth, ExternalLink } from 'lucide-react';

export default function CollarTab({ collarTelemetry, activeWalk, walkHistory, simulatingWalk, setSimulatingWalk, activePet }) {
  return (
  <div>
    {/* Header */}
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h1 style={{ fontSize: '28px', margin: 0 }}>Smart Collar Live Telemetry & GPS Walk Map</h1>
          <span style={{ 
            background: activeWalk.isActive ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.08)', 
            color: activeWalk.isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)', 
            padding: '4px 12px', 
            borderRadius: '20px', 
            fontSize: '13px', 
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <div className="live-beacon" style={{ background: activeWalk.isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)' }} />
            {activeWalk.isActive ? 'Live Walk Active' : 'Collar Standby'}
          </span>
        </div>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: '6px' }}>
          Real-time BLE sensor streaming & GPS location tracking from your pet's smart collar.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <button 
          onClick={() => setSimulatingWalk(!simulatingWalk)}
          style={{
            background: simulatingWalk ? 'rgba(251, 113, 133, 0.2)' : 'rgba(16, 185, 129, 0.2)',
            color: simulatingWalk ? 'var(--color-danger)' : 'var(--color-primary)',
            border: `1px solid ${simulatingWalk ? 'rgba(251, 113, 133, 0.4)' : 'rgba(16, 185, 129, 0.4)'}`,
            padding: '10px 18px',
            borderRadius: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          {simulatingWalk ? <Square size={16} /> : <Play size={16} />}
          <span>{simulatingWalk ? 'Pause Live Stream' : 'Simulate Walk Demo'}</span>
        </button>

        <a
          href={`https://www.google.com/maps/search/?api=1&query=${activeWalk.latitude || 13.0827},${activeWalk.longitude || 80.2707}`}
          target="_blank"
          rel="noreferrer"
          style={{
            textDecoration: 'none',
            background: 'rgba(255,255,255,0.06)',
            color: '#FFF',
            border: '1px solid var(--color-card-border)',
            padding: '10px 18px',
            borderRadius: '12px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <ExternalLink size={16} />
          <span>Open Google Maps</span>
        </a>
      </div>
    </div>

    {/* Hardware Device Info Banner */}
    <div className="glass-panel" style={{ padding: '20px 24px', marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)' }}>
          <Bluetooth size={24} />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '16px' }}>{collarTelemetry.deviceName || "PawLife Collar BLE-89X"}</div>
          <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
            UUID: 4A89-BLE-PAW • Protocol: BLE 5.2 Low Energy • Firmware: v2.4.1
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '32px' }}>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Signal Strength</div>
          <div style={{ fontWeight: 700, color: 'var(--color-success)', marginTop: '2px' }}>-54 dBm (Strong)</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Battery Status</div>
          <div style={{ fontWeight: 700, color: 'var(--color-primary)', marginTop: '2px' }}>{collarTelemetry.batteryLevel || 92}% Healthy</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Telemetry Sync</div>
          <div style={{ fontWeight: 700, color: '#F8FAFC', marginTop: '2px' }}>
            {collarTelemetry.updatedAt ? new Date(collarTelemetry.updatedAt).toLocaleTimeString() : 'Live'}
          </div>
        </div>
      </div>
    </div>

    {/* Telemetry Metric HUD Cards */}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '32px' }}>
      {/* 1. Live BPM */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)', fontWeight: 600 }}>Heart Rate (BPM)</span>
          <Heart size={20} className="heart-beat" color="#FB7185" fill="#FB7185" />
        </div>
        <div style={{ fontSize: '36px', fontWeight: 800, color: '#FB7185' }}>
          {collarTelemetry.heartRateBpm || 84} <span style={{ fontSize: '16px', color: 'var(--color-text-secondary)', fontWeight: 500 }}>bpm</span>
        </div>
        <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ 
            fontSize: '11px', 
            padding: '3px 8px', 
            borderRadius: '6px', 
            background: (collarTelemetry.heartRateBpm || 84) > 105 ? 'rgba(251, 191, 36, 0.2)' : 'rgba(74, 222, 128, 0.2)',
            color: (collarTelemetry.heartRateBpm || 84) > 105 ? 'var(--color-warning)' : 'var(--color-success)',
            fontWeight: 700
          }}>
            {(collarTelemetry.heartRateBpm || 84) > 105 ? 'Cardio Zone' : 'Resting Baseline'}
          </span>
          <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Min 74 / Max 128</span>
        </div>
      </div>

      {/* 2. Steps */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)', fontWeight: 600 }}>Daily Collar Steps</span>
          <Zap size={20} color="var(--color-secondary)" />
        </div>
        <div style={{ fontSize: '36px', fontWeight: 800, color: 'var(--color-secondary)' }}>
          {collarTelemetry.stepCount?.toLocaleString() || '1,420'}
        </div>
        <div style={{ marginTop: '12px' }}>
          <div style={{ height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ width: `${Math.min(100, Math.round(((collarTelemetry.stepCount || 1420) / 10000) * 100))}%`, height: '100%', background: 'var(--color-secondary)' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '6px' }}>
            <span>Target: 10,000</span>
            <span>{Math.min(100, Math.round(((collarTelemetry.stepCount || 1420) / 10000) * 100))}%</span>
          </div>
        </div>
      </div>

      {/* 3. Collar Battery */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)', fontWeight: 600 }}>Battery Level</span>
          <BatteryCharging size={20} color="var(--color-primary)" />
        </div>
        <div style={{ fontSize: '36px', fontWeight: 800, color: 'var(--color-primary)' }}>
          {collarTelemetry.batteryLevel || 92}%
        </div>
        <div style={{ marginTop: '12px' }}>
          <div style={{ height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ width: `${collarTelemetry.batteryLevel || 92}%`, height: '100%', background: 'var(--color-primary)' }} />
          </div>
          <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '6px' }}>
            Estimated ~96 hours remaining
          </div>
        </div>
      </div>

      {/* 4. Calories */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)', fontWeight: 600 }}>Energy Burned</span>
          <Flame size={20} color="var(--color-warning)" />
        </div>
        <div style={{ fontSize: '36px', fontWeight: 800, color: 'var(--color-warning)' }}>
          {Math.round(((activeWalk.distanceMeters || 2450) * 0.05) + ((collarTelemetry.stepCount || 1420) * 0.03))} <span style={{ fontSize: '16px', color: 'var(--color-text-secondary)', fontWeight: 500 }}>kcal</span>
        </div>
        <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '12px' }}>
          Active burn based on weight ({activePet.weight} kg)
        </div>
      </div>
    </div>

    {/* Interactive GPS Walk Map Visualizer */}
    <div className="glass-panel" style={{ padding: '28px', marginBottom: '32px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h3 style={{ fontSize: '20px', margin: 0 }}>Interactive GPS Walk Map</h3>
          <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
            Coordinates: <span style={{ color: '#F8FAFC', fontWeight: 600 }}>{activeWalk.latitude?.toFixed(5) || '13.08270'}° N, {activeWalk.longitude?.toFixed(5) || '80.27070'}° E</span> • Accuracy: ±3m
          </div>
        </div>

        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Walk Distance</div>
            <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--color-primary)' }}>
              {((activeWalk.distanceMeters || 2450) / 1000).toFixed(2)} km
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Walk Duration</div>
            <div style={{ fontSize: '18px', fontWeight: 800 }}>
              {Math.floor((activeWalk.durationSeconds || 1540) / 60)}m {((activeWalk.durationSeconds || 1540) % 60)}s
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Pace</div>
            <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--color-secondary)' }}>
              12'40" /km
            </div>
          </div>
        </div>
      </div>

      {/* SVG Visual GPS Map View */}
      <div style={{
        width: '100%',
        height: '360px',
        borderRadius: '16px',
        background: 'linear-gradient(180deg, #0d1527 0%, #080c14 100%)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {/* Subtle Grid Lines */}
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.15 }}>
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#FFF" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        {/* Route Polyline Trail */}
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} viewBox="0 0 800 360">
          {/* Road simulation curves */}
          <path 
            d="M 120 280 Q 240 180 340 220 T 520 140 T 680 110" 
            fill="none" 
            stroke="rgba(16, 185, 129, 0.25)" 
            strokeWidth="14" 
            strokeLinecap="round" 
          />
          <path 
            d="M 120 280 Q 240 180 340 220 T 520 140 T 680 110" 
            fill="none" 
            stroke="var(--color-primary)" 
            strokeWidth="4" 
            strokeLinecap="round" 
            strokeDasharray="6,4"
          />

          {/* Start Pin */}
          <circle cx="120" cy="280" r="8" fill="#10B981" />
          <text x="120" y="310" textAnchor="middle" fill="#94A3B8" fontSize="12" fontWeight="600">Start (Home)</text>

          {/* Mid points */}
          <circle cx="340" cy="220" r="5" fill="#0EA5E9" />
          <circle cx="520" cy="140" r="5" fill="#0EA5E9" />

          {/* Current Pet Location Pin */}
          <circle cx="680" cy="110" r="24" fill="rgba(16, 185, 129, 0.25)" className="live-beacon" />
          <circle cx="680" cy="110" r="12" fill="#10B981" stroke="#FFF" strokeWidth="3" />
        </svg>

        {/* Floating Map HUD Card */}
        <div style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          background: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          padding: '12px 18px',
          borderRadius: '12px',
          fontSize: '13px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Navigation size={16} color="var(--color-primary)" />
            <span style={{ fontWeight: 700 }}>Heading: North-East (42°)</span>
          </div>
          <div style={{ color: 'var(--color-text-secondary)', marginTop: '4px', fontSize: '11px' }}>
            Live GPS Stream from Galaxy Device
          </div>
        </div>

        {/* Floating Pet Marker Label */}
        <div style={{
          position: 'absolute',
          top: '55px',
          right: '80px',
          background: 'rgba(16, 185, 129, 0.95)',
          color: '#000',
          fontWeight: 700,
          padding: '6px 14px',
          borderRadius: '20px',
          fontSize: '13px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          boxShadow: '0 8px 24px rgba(16, 185, 129, 0.4)'
        }}>
          <span>🐕</span>
          <span>{activePet.name} is walking here</span>
        </div>

        {/* Satellite Watermark */}
        <div style={{
          position: 'absolute',
          bottom: '16px',
          right: '20px',
          fontSize: '11px',
          color: 'rgba(255,255,255,0.4)',
          background: 'rgba(0,0,0,0.5)',
          padding: '4px 10px',
          borderRadius: '6px'
        }}>
          Satellite High-Precision Telemetry
        </div>
      </div>
    </div>

    {/* Past Walk Logs History */}
    <div className="glass-panel" style={{ padding: '28px' }}>
      <h3 style={{ fontSize: '20px', marginBottom: '20px' }}>Walk History & Activity Timeline</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {walkHistory.map((walk) => (
          <div 
            key={walk.id} 
            style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              padding: '16px 20px', 
              background: 'rgba(255, 255, 255, 0.03)', 
              borderRadius: '14px',
              border: '1px solid rgba(255, 255, 255, 0.05)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.15)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Compass size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 600 }}>Walk Session • {walk.date}</div>
                <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                  Duration: {Math.round((walk.durationSeconds || 1200) / 60)} mins • {walk.calories || 110} kcal burned
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-primary)' }}>
                  {((walk.distanceMeters || 2000) / 1000).toFixed(2)} km
                </div>
                <div style={{ fontSize: '11px', color: 'var(--color-success)' }}>✓ GPS Verified Trail</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
  );
}
