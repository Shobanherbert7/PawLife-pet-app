import React from 'react';
import { Phone, Navigation } from 'lucide-react';

export default function NearbyMapTab({ nearbyPlaces, nearbyFilter, setNearbyFilter }) {
  return (
  <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h1 style={{ fontSize: '28px', margin: 0 }}>Nearby Dog Parks & 24/7 Emergency Vets</h1>
          <span style={{ background: 'rgba(14, 165, 233, 0.2)', color: 'var(--color-secondary)', padding: '4px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: 600 }}>
            Chennai Geolocation
          </span>
        </div>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: '6px' }}>
          Verified pet recreation grounds, off-leash dog trails, and accredited 24/7 emergency veterinary trauma hospitals.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '10px' }}>
        {["All", "Emergency Vet", "Dog Park", "Pet Cafe"].map(cat => (
          <button
            key={cat}
            onClick={() => setNearbyFilter(cat)}
            style={{
              padding: '8px 16px',
              borderRadius: '12px',
              background: nearbyFilter === cat ? 'var(--color-primary)' : 'rgba(255, 255, 255, 0.05)',
              color: nearbyFilter === cat ? '#000' : 'var(--color-text-secondary)',
              fontWeight: nearbyFilter === cat ? 700 : 500,
              border: nearbyFilter === cat ? 'none' : '1px solid var(--color-card-border)',
              cursor: 'pointer',
              fontSize: '13px',
              transition: 'all 0.2s ease'
            }}
          >
            {cat === 'Emergency Vet' ? '🚨 24/7 Vets' : cat === 'Dog Park' ? '🌳 Dog Parks' : cat === 'Pet Cafe' ? '☕ Pet Cafes' : 'All Places'}
          </button>
        ))}
      </div>
    </div>

    {/* Places Grid */}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
      {nearbyPlaces
        .filter(p => nearbyFilter === 'All' || p.category === nearbyFilter)
        .map(place => (
          <div 
            key={place.id}
            className="glass-panel"
            style={{
              padding: '28px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              border: place.is24Hours ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid var(--color-card-border)'
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '14px',
                    background: place.is24Hours ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                    color: place.is24Hours ? '#EF4444' : 'var(--color-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '22px'
                  }}>
                    {place.category === 'Emergency Vet' ? '🩺' : place.category === 'Dog Park' ? '🌳' : '☕'}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '18px', margin: 0 }}>{place.name}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px', fontSize: '12px' }}>
                      <span style={{ color: place.is24Hours ? '#EF4444' : 'var(--color-secondary)', fontWeight: 700 }}>
                        {place.category}
                      </span>
                      <span style={{ color: 'var(--color-text-secondary)' }}>•</span>
                      <span style={{ color: 'var(--color-text-secondary)' }}>{place.distanceKm} km away</span>
                    </div>
                  </div>
                </div>

                <span style={{ background: 'rgba(251, 191, 36, 0.15)', color: 'var(--color-warning)', padding: '4px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 700 }}>
                  ★ {place.rating}
                </span>
              </div>

              <div style={{ fontSize: '13px', color: place.is24Hours ? '#FCA5A5' : 'var(--color-primary)', fontWeight: 600, marginBottom: '6px' }}>
                {place.openTime}
              </div>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: '0 0 16px', lineHeight: 1.5 }}>
                📍 {place.address}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '10px', paddingTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
              <a
                href={`tel:${place.phone}`}
                style={{
                  flex: 1,
                  textDecoration: 'none',
                  padding: '10px',
                  borderRadius: '12px',
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid var(--color-card-border)',
                  color: '#FFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  fontSize: '13px',
                  fontWeight: 600
                }}
              >
                <Phone size={15} />
                <span>Call Clinic</span>
              </a>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.queryAddress)}`}
                target="_blank"
                rel="noreferrer"
                className="btn-primary"
                style={{
                  flex: 1.2,
                  textDecoration: 'none',
                  padding: '10px',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <Navigation size={15} />
                <span>Directions</span>
              </a>
            </div>
          </div>
        ))}
    </div>
  </div>
  );
}
