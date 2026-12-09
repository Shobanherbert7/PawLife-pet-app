import React from 'react';
import { Sparkles, Printer } from 'lucide-react';

export default function AiTriageTab({ setActiveTab, collarTelemetry, aiTriageReports, selectedSymptom, setSelectedSymptom, isAnalyzingAi, activePet, handleRunAiTriage, handleOpenVetReport }) {
  return (
  <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h1 style={{ fontSize: '28px', margin: 0 }}>AI Health Diagnostic & Triage</h1>
          <span style={{ background: 'rgba(16, 185, 129, 0.2)', color: 'var(--color-primary)', padding: '4px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: 600 }}>
            Multi-Modal Clinical Model
          </span>
        </div>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: '6px' }}>
          Automated veterinary symptom triage, severity categorization, and exportable clinical PDF reports.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <button 
          onClick={() => handleOpenVetReport(aiTriageReports[0])}
          className="btn-primary" 
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Printer size={18} />
          <span>Export Clinical Vet PDF</span>
        </button>
        <button 
          onClick={() => setActiveTab('vet')}
          style={{
            background: 'rgba(255,255,255,0.06)',
            color: '#FFF',
            border: '1px solid var(--color-card-border)',
            padding: '10px 18px',
            borderRadius: '12px',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          Book Clinic Visit
        </button>
      </div>
    </div>

    {/* Triage Scanner Form Card */}
    <div className="glass-panel" style={{ padding: '32px', marginBottom: '32px' }}>
      <h3 style={{ fontSize: '20px', marginBottom: '8px' }}>Scan New Symptoms for {activePet.name}</h3>
      <p style={{ color: 'var(--color-text-secondary)', fontSize: '14px', marginBottom: '20px' }}>
        Select a common clinical indicator or describe observed behaviors, rash, cough, or appetite changes.
      </p>

      {/* Quick Symptom Pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '20px' }}>
        {[
          "Persistent dry cough after morning walk",
          "Redness & scratching around left ear",
          "Sudden limping on right hind leg",
          "Lethargy & refused breakfast kibble",
          "Acute vomiting or suspected toxic ingestion"
        ].map((symptom, idx) => (
          <button
            key={idx}
            onClick={() => {
              setSelectedSymptom(symptom);
              handleRunAiTriage(symptom);
            }}
            style={{
              padding: '8px 16px',
              borderRadius: '20px',
              background: selectedSymptom === symptom ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.05)',
              border: selectedSymptom === symptom ? '1px solid var(--color-primary)' : '1px solid var(--color-card-border)',
              color: selectedSymptom === symptom ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            {symptom}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <textarea
            rows={3}
            value={selectedSymptom}
            onChange={e => setSelectedSymptom(e.target.value)}
            placeholder="Describe what you observed (e.g. coughing, head shaking, skin redness)..."
            style={{
              width: '100%',
              padding: '14px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid var(--color-card-border)',
              color: '#FFF',
              fontSize: '14px',
              lineHeight: 1.5,
              resize: 'none'
            }}
          />
        </div>

        <button
          disabled={isAnalyzingAi}
          onClick={() => handleRunAiTriage()}
          className="btn-primary"
          style={{
            padding: '16px 28px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            opacity: isAnalyzingAi ? 0.7 : 1
          }}
        >
          <Sparkles size={18} />
          <span>{isAnalyzingAi ? 'Analyzing Clinical Vitals...' : 'Run Diagnostic Scan'}</span>
        </button>
      </div>
    </div>

    {/* Latest Diagnostic Assessment Result */}
    {aiTriageReports.length > 0 && (
      <div className="glass-panel" style={{
        padding: '32px',
        marginBottom: '32px',
        border: aiTriageReports[0].urgency === 'EMERGENCY' ? '1px solid rgba(239, 68, 68, 0.5)' : aiTriageReports[0].urgency === 'MODERATE' ? '1px solid rgba(245, 158, 11, 0.5)' : '1px solid rgba(16, 185, 129, 0.5)',
        background: aiTriageReports[0].urgency === 'EMERGENCY' ? 'rgba(239, 68, 68, 0.05)' : aiTriageReports[0].urgency === 'MODERATE' ? 'rgba(245, 158, 11, 0.04)' : 'rgba(16, 185, 129, 0.04)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{
                padding: '6px 14px',
                borderRadius: '20px',
                fontWeight: 800,
                fontSize: '13px',
                background: aiTriageReports[0].urgency === 'EMERGENCY' ? '#EF4444' : aiTriageReports[0].urgency === 'MODERATE' ? '#F59E0B' : 'var(--color-primary)',
                color: '#000'
              }}>
                {aiTriageReports[0].urgency === 'EMERGENCY' ? '🚨 CRITICAL EMERGENCY' : aiTriageReports[0].urgency === 'MODERATE' ? '⚠️ SCHEDULE VET VISIT' : '💚 MILD OBSERVATION'}
              </span>
              <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                Analyzed {aiTriageReports[0].timestamp ? new Date(aiTriageReports[0].timestamp).toLocaleTimeString() : 'Just now'}
              </span>
            </div>
            <h2 style={{ fontSize: '22px', marginTop: '12px', marginBottom: '4px' }}>
              Reported Symptoms: "{aiTriageReports[0].symptoms}"
            </h2>
          </div>

          <button 
            onClick={() => handleOpenVetReport(aiTriageReports[0])}
            className="btn-primary" 
            style={{ padding: '10px 18px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Printer size={16} />
            <span>Print PDF Report</span>
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
          <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '20px', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
            <h4 style={{ fontSize: '14px', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '10px' }}>
              Algorithmic Clinical Assessment & Findings
            </h4>
            <p style={{ fontSize: '15px', lineHeight: 1.7, margin: 0, color: '#F1F5F9' }}>
              {aiTriageReports[0].findings}
            </p>
          </div>

          <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '20px', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
            <h4 style={{ fontSize: '14px', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '10px' }}>
              Patient Summary Snapshot
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-secondary)' }}>Patient:</span>
                <strong>{activePet.name} ({activePet.species})</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-secondary)' }}>Current Weight:</span>
                <strong>{activePet.weight} kg</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-secondary)' }}>Collar Vitals:</span>
                <strong>{collarTelemetry.heartRateBpm} BPM (Stable)</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-secondary)' }}>Attending Vet:</span>
                <strong>Dr. Priya Sharma</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    )}

    {/* Historical Diagnostic Reports */}
    <div className="glass-panel" style={{ padding: '28px' }}>
      <h3 style={{ fontSize: '20px', marginBottom: '20px' }}>Prior Diagnostic Triage History</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {aiTriageReports.map(rep => (
          <div 
            key={rep.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 20px',
              background: 'rgba(255,255,255,0.03)',
              borderRadius: '14px',
              border: '1px solid rgba(255,255,255,0.05)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: rep.urgency === 'EMERGENCY' ? 'rgba(239, 68, 68, 0.2)' : rep.urgency === 'MODERATE' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Sparkles size={20} color={rep.urgency === 'EMERGENCY' ? '#EF4444' : rep.urgency === 'MODERATE' ? '#F59E0B' : 'var(--color-primary)'} />
              </div>
              <div>
                <div style={{ fontWeight: 600 }}>{rep.symptoms}</div>
                <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                  {rep.timestamp ? new Date(rep.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Recent'} • Assessment: {rep.findings.slice(0, 75)}...
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{
                fontSize: '11px',
                fontWeight: 700,
                padding: '3px 10px',
                borderRadius: '8px',
                background: rep.urgency === 'EMERGENCY' ? 'rgba(239, 68, 68, 0.2)' : rep.urgency === 'MODERATE' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                color: rep.urgency === 'EMERGENCY' ? '#EF4444' : rep.urgency === 'MODERATE' ? '#F59E0B' : 'var(--color-primary)'
              }}>
                {rep.urgency}
              </span>
              <button
                onClick={() => handleOpenVetReport(rep)}
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid var(--color-card-border)',
                  color: '#FFF',
                  borderRadius: '8px',
                  padding: '6px 12px',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                View PDF
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
  );
}
