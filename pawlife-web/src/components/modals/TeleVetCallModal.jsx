import React from 'react';
import { Video, Phone, Mic, MicOff, VideoOff } from 'lucide-react';

export default function TeleVetCallModal({ isMuted, setIsMuted, isVideoOff, setIsVideoOff, callDuration, activePet, closeVideoCall }) {
  return (
  <div style={{ position: 'fixed', inset: 0, background: '#000', zIndex: 200, display: 'flex', flexDirection: 'column' }}>
    {/* Call Header */}
    <div style={{ padding: '20px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(15, 23, 42, 0.8)', borderBottom: '1px solid var(--color-card-border)' }}>
      <div>
        <h3 style={{ margin: 0, fontSize: '18px' }}>PawLife Tele-Vet Video Session</h3>
        <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-primary)' }}>● Encrypted HD • {Math.floor(callDuration / 60)}:{(callDuration % 60).toString().padStart(2, '0')}</p>
      </div>
      <button onClick={() => closeVideoCall()} style={{ background: '#EF4444', color: '#FFF', border: 'none', borderRadius: '10px', padding: '8px 16px', fontWeight: 700, cursor: 'pointer' }}>
        End Call
      </button>
    </div>

    {/* Video Stream Stage */}
    <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(circle, #1E293B, #0F172A)' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: '130px', height: '130px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.2)', border: '3px solid var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: '50px' }}>
          🩺
        </div>
        <h2 style={{ margin: '0 0 6px' }}>Dr. Priya Sharma, BVSc</h2>
        <p style={{ color: 'var(--color-text-secondary)', margin: 0 }}>Senior Veterinary Consultant • Connected</p>
      </div>

      {/* Self Camera Box */}
      <div style={{
        position: 'absolute',
        top: '24px',
        right: '24px',
        width: '180px',
        height: '130px',
        borderRadius: '16px',
        background: isVideoOff ? '#0F172A' : '#334155',
        border: '2px solid var(--color-primary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden'
      }}>
        {isVideoOff ? (
          <VideoOff size={28} color="#94A3B8" />
        ) : (
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#F8FAFC', textAlign: 'center' }}>
            <span>{activePet.avatar}</span>
            <div>You ({activePet.name})</div>
          </div>
        )}
      </div>
    </div>

    {/* Call Controls Bar */}
    <div style={{ padding: '24px', display: 'flex', justifyContent: 'center', gap: '20px', background: 'rgba(15, 23, 42, 0.95)' }}>
      <button 
        onClick={() => setIsMuted(!isMuted)}
        style={{ width: '56px', height: '56px', borderRadius: '50%', background: isMuted ? 'rgba(251, 191, 36, 0.2)' : 'rgba(255, 255, 255, 0.1)', color: isMuted ? 'var(--color-warning)' : '#FFF', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
      </button>
      <button 
        onClick={() => setIsVideoOff(!isVideoOff)}
        style={{ width: '56px', height: '56px', borderRadius: '50%', background: isVideoOff ? 'rgba(251, 113, 133, 0.2)' : 'rgba(255, 255, 255, 0.1)', color: isVideoOff ? 'var(--color-danger)' : '#FFF', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        {isVideoOff ? <VideoOff size={24} /> : <Video size={24} />}
      </button>
      <button 
        onClick={() => {
          alert("Prescription & Doctor Advice saved to Pet Profile!");
          closeVideoCall();
        }}
        style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#EF4444', color: '#FFF', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <Phone size={24} style={{ transform: 'rotate(135deg)' }} />
      </button>
    </div>
  </div>
  );
}
