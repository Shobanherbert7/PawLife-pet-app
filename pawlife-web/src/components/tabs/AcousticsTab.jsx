import React from 'react';
import { Sparkles, Activity, Clock, Mic, MicOff, Heart, Play, Square, Volume2 } from 'lucide-react';

export default function AcousticsTab({ isMicListening, setIsMicListening, ambientDecibels, spectrogramBars, latestAcousticEpisode, acousticEvents, activeTherapyTrackId, playTherapyTone, stopTherapyTone, handleSimulateBark }) {
  return (
  <div>
    {/* Header */}
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h1 style={{ fontSize: '28px', margin: 0, fontWeight: 800 }}>PawAcoustics AI • Acoustic Mood Classifier</h1>
          <span style={{
            background: isMicListening ? 'rgba(16, 185, 129, 0.2)' : 'rgba(148, 163, 184, 0.2)',
            color: isMicListening ? 'var(--color-primary)' : 'var(--color-text-secondary)',
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '13px',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: isMicListening ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              boxShadow: isMicListening ? '0 0 8px var(--color-primary)' : 'none'
            }} />
            {isMicListening ? 'LIVE AUDIO SAMPLING' : 'MIC STANDBY'}
          </span>
        </div>
        <p style={{ color: 'var(--color-text-secondary)', margin: '6px 0 0', fontSize: '15px' }}>
          Real-time canine vocal spectrogram, AI emotional triage, collar BPM correlation & anti-anxiety sound therapy
        </p>
      </div>

      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        <button
          onClick={() => setIsMicListening(!isMicListening)}
          className="btn"
          style={{
            background: isMicListening ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
            color: isMicListening ? '#EF4444' : 'var(--color-primary)',
            border: `1px solid ${isMicListening ? 'rgba(239, 68, 68, 0.3)' : 'rgba(16, 185, 129, 0.3)'}`,
            padding: '10px 18px',
            borderRadius: '12px',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer'
          }}
        >
          {isMicListening ? <MicOff size={18} /> : <Mic size={18} />}
          <span>{isMicListening ? 'Pause Mic' : 'Resume Mic'}</span>
        </button>
        <div style={{
          padding: '8px 16px',
          borderRadius: '12px',
          background: ambientDecibels > 75 ? 'rgba(239, 68, 68, 0.15)' : 'rgba(14, 165, 233, 0.15)',
          border: `1px solid ${ambientDecibels > 75 ? 'rgba(239, 68, 68, 0.3)' : 'rgba(14, 165, 233, 0.3)'}`,
          color: ambientDecibels > 75 ? '#EF4444' : 'var(--color-secondary)',
          fontWeight: 700,
          fontSize: '14px'
        }}>
          {ambientDecibels} dB SPL
        </div>
      </div>
    </div>

    {/* Grid 1: Spectrogram Waveform & Emotional Triage */}
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))',
      gap: '24px',
      marginBottom: '28px'
    }}>
      {/* 24-Band Spectrogram Canvas */}
      <div className="card" style={{
        padding: '24px',
        borderRadius: '20px',
        background: 'rgba(21, 28, 44, 0.75)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255, 255, 255, 0.08)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Activity size={20} color="var(--color-secondary)" />
            <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700 }}>24-Band Acoustic Frequency Spectrogram</h3>
          </div>
          <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>44.1 kHz • PCM Stream</span>
        </div>

        {/* Equalizer Bars Container */}
        <div style={{
          height: '140px',
          background: 'rgba(11, 15, 25, 0.85)',
          borderRadius: '16px',
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: '6px',
          border: '1px solid rgba(255, 255, 255, 0.05)',
          boxShadow: 'inset 0 2px 10px rgba(0, 0, 0, 0.5)'
        }}>
          {spectrogramBars.map((amp, idx) => {
            const heightPercent = Math.max(12, Math.min(100, Math.round(amp * 100)));
            const barColor = amp > 0.75 
              ? '#FB7185' 
              : amp > 0.45 
                ? '#0EA5E9' 
                : '#10B981';
            return (
              <div key={idx} style={{
                flex: 1,
                height: `${heightPercent}%`,
                background: `linear-gradient(to top, ${barColor}99, ${barColor})`,
                borderRadius: '4px',
                transition: 'height 0.12s ease-in-out',
                boxShadow: `0 0 6px ${barColor}44`
              }} />
            );
          })}
        </div>

        {/* Frequency Labels */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: '10px',
          fontSize: '11px',
          color: 'var(--color-text-secondary)',
          fontWeight: 600
        }}>
          <span>60 Hz</span>
          <span>250 Hz</span>
          <span>1 kHz</span>
          <span>4 kHz</span>
          <span>12 kHz</span>
          <span>20 kHz</span>
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '14px',
          padding: '10px 14px',
          background: 'rgba(255, 255, 255, 0.03)',
          borderRadius: '12px',
          fontSize: '12px'
        }}>
          <span style={{ color: 'var(--color-text-secondary)' }}>Status: {isMicListening ? 'Actively analyzing pitch signatures' : 'Microphone paused'}</span>
          <span style={{
            fontWeight: 700,
            color: ambientDecibels > 75 ? '#FB7185' : 'var(--color-primary)'
          }}>
            {ambientDecibels > 75 ? 'Barking Burst Detected' : 'Resting Baseline Sound'}
          </span>
        </div>
      </div>

      {/* AI Emotional Triage Hero Card */}
      <div className="card" style={{
        padding: '24px',
        borderRadius: '20px',
        background: 'rgba(21, 28, 44, 0.75)',
        backdropFilter: 'blur(16px)',
        border: '1.5px solid rgba(16, 185, 129, 0.3)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: '16px',
              background: 'rgba(255, 255, 255, 0.06)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '30px',
              boxShadow: '0 4px 14px rgba(0,0,0,0.2)'
            }}>
              {latestAcousticEpisode.emoji}
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 800 }}>
                {latestAcousticEpisode.moodLabel}
              </h3>
              <div style={{
                display: 'inline-block',
                color: 'var(--color-primary)',
                fontSize: '12px',
                fontWeight: 700,
                marginTop: '2px'
              }}>
                AI Confidence {Math.round(latestAcousticEpisode.confidenceScore * 100)}% Match
              </div>
            </div>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            borderRadius: '12px',
            background: 'rgba(245, 158, 11, 0.15)',
            border: '1px solid rgba(245, 158, 11, 0.3)',
            color: '#F59E0B',
            fontSize: '13px',
            fontWeight: 700
          }}>
            <Heart size={14} />
            <span>{latestAcousticEpisode.collarHeartRateBpm} BPM</span>
          </div>
        </div>

        {/* Summary & Clinical Advice */}
        <div style={{
          padding: '14px 16px',
          borderRadius: '14px',
          background: 'rgba(11, 15, 25, 0.7)',
          border: '1px solid rgba(255, 255, 255, 0.06)',
          marginBottom: '16px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <Sparkles size={16} color="var(--color-secondary)" />
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-secondary)' }}>
              AI Canine Behaviorist Triage
            </span>
          </div>
          <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.5, color: 'var(--color-text-primary)' }}>
            {latestAcousticEpisode.summary}
          </p>
        </div>

        {/* Stress Level & Fundamental Pitch Gauges */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
            Physiological Stress Index: <strong>{latestAcousticEpisode.stressIndex}/100</strong>
          </span>
          <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
            Pitch: <strong>{latestAcousticEpisode.fundamentalPitchHz} Hz</strong>
          </span>
        </div>

        <div style={{
          width: '100%',
          height: '8px',
          background: 'rgba(255, 255, 255, 0.08)',
          borderRadius: '4px',
          overflow: 'hidden'
        }}>
          <div style={{
            width: `${latestAcousticEpisode.stressIndex}%`,
            height: '100%',
            background: latestAcousticEpisode.stressIndex > 70 
              ? 'linear-gradient(to right, #F59E0B, #EF4444)' 
              : latestAcousticEpisode.stressIndex > 40 
                ? 'linear-gradient(to right, #10B981, #F59E0B)' 
                : '#10B981',
            borderRadius: '4px',
            transition: 'width 0.4s ease'
          }} />
        </div>
      </div>
    </div>

    {/* Grid 2: Canine Bark Simulator & Anti-Anxiety Sound Therapy */}
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))',
      gap: '24px',
      marginBottom: '28px'
    }}>
      {/* Canine Bark Event Simulator */}
      <div className="card" style={{
        padding: '24px',
        borderRadius: '20px',
        background: 'rgba(21, 28, 44, 0.75)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255, 255, 255, 0.08)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <Volume2 size={20} color="#F59E0B" />
          <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700 }}>Simulate Canine Bark Episode</h3>
        </div>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '13px', margin: '0 0 16px' }}>
          Trigger real-time audio surges to test AI classification, stress correlation, and Cloud Firestore sync.
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '12px'
        }}>
          {[
            { key: 'ALERT', label: 'Alert Bark', emoji: '🚨', color: '#F59E0B', desc: '340 Hz • Staccato perimeter bark' },
            { key: 'ANXIETY', label: 'Separation Whine', emoji: '🥺', color: '#FB7185', desc: '740 Hz • High pitch distress' },
            { key: 'PLAYFUL', label: 'Playful Bark', emoji: '🎾', color: '#0EA5E9', desc: '540 Hz • Bouncy joyful burst' },
            { key: 'PAIN', label: 'Distress / Yelp', emoji: '🩹', color: '#EF4444', desc: '820 Hz • Acute discomfort sound' }
          ].map(btn => (
            <button
              key={btn.key}
              onClick={() => handleSimulateBark(btn.key)}
              style={{
                background: `${btn.color}15`,
                border: `1.5px solid ${btn.color}40`,
                borderRadius: '14px',
                padding: '14px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: '4px',
                textAlign: 'left',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '20px' }}>{btn.emoji}</span>
                <span style={{ color: btn.color, fontWeight: 700, fontSize: '14px' }}>{btn.label}</span>
              </div>
              <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{btn.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Anti-Anxiety Acoustic Sound Therapy Player */}
      <div className="card" style={{
        padding: '24px',
        borderRadius: '20px',
        background: 'rgba(21, 28, 44, 0.75)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(16, 185, 129, 0.3)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sparkles size={20} color="var(--color-primary)" />
            <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700 }}>Anti-Anxiety Sound Therapy</h3>
          </div>
          {activeTherapyTrackId && (
            <button
              onClick={stopTherapyTone}
              style={{
                background: 'rgba(239, 68, 68, 0.2)',
                color: '#EF4444',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                borderRadius: '8px',
                padding: '4px 10px',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <Square size={12} />
              <span>STOP THERAPY</span>
            </button>
          )}
        </div>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '13px', margin: '0 0 16px' }}>
          Generates soothing bioharmonic sine tones directly in-browser using Web Audio API to reduce stress.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {[
            { id: 'delta', title: 'Delta-Wave Canine Lullaby', category: 'Deep Rest', freq: 432, label: '432 Hz Bioharmonic', emoji: '🎵' },
            { id: 'pink', title: 'Calming Rain & Pink Noise', category: 'Acoustic Masking', freq: 220, label: '220 Hz Low Spectrum', emoji: '🌧️' },
            { id: 'heartbeat', title: 'Maternal Heartbeat Rhythm', category: 'Puppy Security', freq: 110, label: '110 Hz Pulse', emoji: '💓' }
          ].map(track => {
            const isPlaying = activeTherapyTrackId === track.id;
            return (
              <div
                key={track.id}
                onClick={() => isPlaying ? stopTherapyTone() : playTherapyTone(track)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  background: isPlaying ? 'rgba(16, 185, 129, 0.15)' : 'rgba(11, 15, 25, 0.6)',
                  border: `1px solid ${isPlaying ? 'var(--color-primary)' : 'rgba(255, 255, 255, 0.06)'}`,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '22px' }}>{track.emoji}</span>
                  <div>
                    <div style={{
                      fontWeight: 700,
                      fontSize: '13px',
                      color: isPlaying ? 'var(--color-primary)' : 'var(--color-text-primary)'
                    }}>
                      {track.title}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>
                      {track.label} • {track.category}
                    </div>
                  </div>
                </div>

                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: isPlaying ? 'var(--color-primary)' : 'rgba(255, 255, 255, 0.08)',
                  color: isPlaying ? '#0B0F19' : '#FFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {isPlaying ? <Square size={14} /> : <Play size={14} style={{ marginLeft: '2px' }} />}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>

    {/* Section 3: Cross-Platform Acoustic Event History */}
    <div className="card" style={{
      padding: '24px',
      borderRadius: '20px',
      background: 'rgba(21, 28, 44, 0.75)',
      backdropFilter: 'blur(16px)',
      border: '1px solid rgba(255, 255, 255, 0.08)'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Clock size={18} color="var(--color-primary)" />
          <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700 }}>Acoustic Mood History & Cloud Sync</h3>
        </div>
        <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
          Synced from Android Collar & App via Cloud Firestore
        </span>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)', textAlign: 'left', color: 'var(--color-text-secondary)' }}>
              <th style={{ padding: '10px 12px' }}>Time</th>
              <th style={{ padding: '10px 12px' }}>Pet</th>
              <th style={{ padding: '10px 12px' }}>Mood Classification</th>
              <th style={{ padding: '10px 12px' }}>Decibels & Pitch</th>
              <th style={{ padding: '10px 12px' }}>Collar BPM</th>
              <th style={{ padding: '10px 12px' }}>Stress Index</th>
              <th style={{ padding: '10px 12px' }}>Clinical Notes</th>
            </tr>
          </thead>
          <tbody>
            {acousticEvents.map((ep, idx) => (
              <tr key={ep.id || idx} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
                <td style={{ padding: '12px', whiteSpace: 'nowrap', color: 'var(--color-text-secondary)' }}>
                  {new Date(ep.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </td>
                <td style={{ padding: '12px', fontWeight: 600 }}>{ep.petName || 'Max'}</td>
                <td style={{ padding: '12px' }}>
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '4px 10px',
                    borderRadius: '8px',
                    background: 'rgba(255, 255, 255, 0.06)',
                    fontWeight: 700,
                    fontSize: '12px'
                  }}>
                    <span>{ep.emoji}</span>
                    <span>{ep.moodLabel || ep.moodState}</span>
                  </span>
                </td>
                <td style={{ padding: '12px' }}>
                  {ep.peakDecibels} dB • {ep.fundamentalPitchHz} Hz
                </td>
                <td style={{ padding: '12px', fontWeight: 600, color: '#F59E0B' }}>
                  {ep.collarHeartRateBpm} BPM
                </td>
                <td style={{ padding: '12px' }}>
                  <span style={{
                    padding: '2px 8px',
                    borderRadius: '6px',
                    fontWeight: 700,
                    fontSize: '11px',
                    background: ep.stressIndex > 70 ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                    color: ep.stressIndex > 70 ? '#EF4444' : 'var(--color-primary)'
                  }}>
                    {ep.stressIndex}/100
                  </span>
                </td>
                <td style={{ padding: '12px', color: 'var(--color-text-secondary)', maxWidth: '300px' }}>
                  {ep.summary}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
  );
}
