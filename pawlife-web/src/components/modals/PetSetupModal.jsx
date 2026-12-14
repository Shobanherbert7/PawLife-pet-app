import React, { useState } from 'react';
import { Sparkles, PawPrint, X } from 'lucide-react';

const SPECIES_OPTIONS = [
  { id: 'Dog', avatar: '🐕', defaultBreed: 'Golden Retriever' },
  { id: 'Cat', avatar: '🐈', defaultBreed: 'Persian' },
  { id: 'Bird', avatar: '🦜', defaultBreed: 'Cockatiel' },
  { id: 'Rabbit', avatar: '🐇', defaultBreed: 'Holland Lop' }
];

export default function PetSetupModal({
  currentUser,
  onSavePetProfile,
  onSkip
}) {
  const [ownerName, setOwnerName] = useState(currentUser?.displayName || '');
  const [petName, setPetName] = useState('');
  const [species, setSpecies] = useState('Dog');
  const [breed, setBreed] = useState('Golden Retriever');
  const [age, setAge] = useState('1 yr');
  const [weight, setWeight] = useState('10.0');
  const [error, setError] = useState('');

  const handleSpeciesChange = (opt) => {
    setSpecies(opt.id);
    if (!breed.trim() || SPECIES_OPTIONS.some((s) => s.defaultBreed === breed)) {
      setBreed(opt.defaultBreed);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!petName.trim()) {
      setError('Please enter your pet name.');
      return;
    }
    const parsedWeight = parseFloat(weight);
    if (Number.isNaN(parsedWeight) || parsedWeight <= 0) {
      setError('Please enter a valid positive weight (kg).');
      return;
    }

    const chosenSpecies = SPECIES_OPTIONS.find((s) => s.id === species) || SPECIES_OPTIONS[0];
    onSavePetProfile({
      ownerName: ownerName.trim() || currentUser?.displayName || 'Pet Parent',
      pet: {
        name: petName.trim(),
        species,
        breed: breed.trim() || chosenSpecies.defaultBreed,
        age: age.trim() || '1 yr',
        weight: parsedWeight,
        avatar: chosenSpecies.avatar
      }
    });
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 120,
      background: 'rgba(5, 8, 16, 0.82)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '480px',
        background: '#151C2C',
        border: '1px solid rgba(16, 185, 129, 0.35)',
        borderRadius: '22px',
        padding: '26px',
        boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
        color: '#F8FAFC'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '14px',
              background: 'rgba(16, 185, 129, 0.16)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <PawPrint color="#10B981" size={22} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 700 }}>Set Up Your Pet Profile</h3>
              <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#94A3B8' }}>
                Personalizes your dashboard & syncs across mobile and web
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSkip}
            title="Skip setup"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94A3B8',
              cursor: 'pointer',
              padding: '4px'
            }}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#94A3B8', marginBottom: '6px' }}>
              Your Name
            </label>
            <input
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="e.g. Shoban Herbert"
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '10px',
                background: '#0B0F19',
                border: '1px solid rgba(148, 163, 184, 0.25)',
                color: '#F8FAFC',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#94A3B8', marginBottom: '6px' }}>
              Pet Species
            </label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {SPECIES_OPTIONS.map((opt) => {
                const selected = species === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSpeciesChange(opt)}
                    style={{
                      flex: 1,
                      minWidth: '88px',
                      padding: '8px 10px',
                      borderRadius: '10px',
                      background: selected ? '#10B981' : '#0B0F19',
                      color: selected ? '#000' : '#E2E8F0',
                      border: `1px solid ${selected ? '#10B981' : 'rgba(148, 163, 184, 0.25)'}`,
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer'
                    }}
                  >
                    {opt.avatar} {opt.id}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#94A3B8', marginBottom: '6px' }}>
                Pet Name *
              </label>
              <input
                type="text"
                value={petName}
                onChange={(e) => { setPetName(e.target.value); setError(''); }}
                placeholder="e.g. Buddy"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  background: '#0B0F19',
                  border: '1px solid rgba(148, 163, 184, 0.25)',
                  color: '#F8FAFC',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#94A3B8', marginBottom: '6px' }}>
                Breed
              </label>
              <input
                type="text"
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
                placeholder="Golden Retriever"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  background: '#0B0F19',
                  border: '1px solid rgba(148, 163, 184, 0.25)',
                  color: '#F8FAFC',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#94A3B8', marginBottom: '6px' }}>
                Age
              </label>
              <input
                type="text"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="e.g. 2 yrs"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  background: '#0B0F19',
                  border: '1px solid rgba(148, 163, 184, 0.25)',
                  color: '#F8FAFC',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#94A3B8', marginBottom: '6px' }}>
                Weight (kg) *
              </label>
              <input
                type="number"
                step="0.1"
                value={weight}
                onChange={(e) => { setWeight(e.target.value); setError(''); }}
                placeholder="10.0"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  background: '#0B0F19',
                  border: '1px solid rgba(148, 163, 184, 0.25)',
                  color: '#F8FAFC',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>

          {error && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.14)',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              color: '#FCA5A5',
              fontSize: '12px',
              padding: '8px 12px',
              borderRadius: '10px'
            }}>
              {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
            <button
              type="button"
              onClick={onSkip}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: '12px',
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(148, 163, 184, 0.25)',
                color: '#CBD5E1',
                fontWeight: 600,
                fontSize: '14px',
                cursor: 'pointer'
              }}
            >
              Use Sample Pets
            </button>
            <button
              type="submit"
              style={{
                flex: 1.5,
                padding: '12px',
                borderRadius: '12px',
                background: '#10B981',
                border: 'none',
                color: '#000',
                fontWeight: 700,
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                cursor: 'pointer'
              }}
            >
              <Sparkles size={16} />
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
