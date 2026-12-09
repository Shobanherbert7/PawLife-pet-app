import React from 'react';

export default function FamilyTab({ familyTasks, newChoreTitle, setNewChoreTitle, newChoreAssignee, setNewChoreAssignee, coParentTeam, handleToggleFamilyTask, handleAddFamilyTask }) {
  return (
  <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h1 style={{ fontSize: '28px', margin: 0 }}>Family Hub & Co-Parenting</h1>
          <span style={{ background: 'rgba(14, 165, 233, 0.2)', color: 'var(--color-secondary)', padding: '4px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: 600 }}>
            Live Cloud Sync Board
          </span>
        </div>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: '6px' }}>
          Shared real-time chore checklist, feeding duties, and walking responsibilities between co-parents and caretakers.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '16px' }}>
        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '8px 16px', borderRadius: '12px', border: '1px solid var(--color-card-border)', textAlign: 'center' }}>
          <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary)' }}>
            {familyTasks.filter(t => t.isCompleted).length} / {familyTasks.length}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>Completed Today</div>
        </div>
      </div>
    </div>

    {/* Co-Parenting Team Roster */}
    <div className="glass-panel" style={{ padding: '24px', marginBottom: '32px' }}>
      <h3 style={{ fontSize: '18px', marginBottom: '16px' }}>Co-Parenting Care Team</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        {coParentTeam.map((member, idx) => (
          <div 
            key={idx}
            style={{
              padding: '16px',
              background: 'rgba(255, 255, 255, 0.03)',
              borderRadius: '14px',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}
          >
            <div style={{ fontSize: '28px' }}>{member.avatar}</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '14px' }}>{member.name}</div>
              <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>{member.role}</div>
              <div style={{ fontSize: '11px', color: 'var(--color-success)', marginTop: '2px' }}>● {member.status}</div>
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* Shared Live Chore Checklist */}
    <div className="glass-panel" style={{ padding: '28px', marginBottom: '32px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '20px', margin: 0 }}>Daily Care Duties & Chores</h3>
        <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
          Tap checkbox to sync real-time status across all devices
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
        {familyTasks.map(task => (
          <div
            key={task.id}
            onClick={() => handleToggleFamilyTask(task)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 20px',
              borderRadius: '14px',
              background: task.isCompleted ? 'rgba(16, 185, 129, 0.08)' : 'rgba(255, 255, 255, 0.03)',
              border: task.isCompleted ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(255, 255, 255, 0.06)',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{
                width: '24px',
                height: '24px',
                borderRadius: '6px',
                border: task.isCompleted ? '2px solid var(--color-primary)' : '2px solid rgba(255, 255, 255, 0.3)',
                background: task.isCompleted ? 'var(--color-primary)' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#000',
                fontWeight: 900,
                fontSize: '14px'
              }}>
                {task.isCompleted && '✓'}
              </div>
              <div>
                <div style={{
                  fontWeight: 600,
                  fontSize: '15px',
                  textDecoration: task.isCompleted ? 'line-through' : 'none',
                  color: task.isCompleted ? 'var(--color-text-secondary)' : '#F8FAFC'
                }}>
                  {task.title}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                  Scheduled for {task.time || 'Today'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{
                padding: '4px 10px',
                borderRadius: '8px',
                fontSize: '12px',
                background: 'rgba(255, 255, 255, 0.06)',
                color: 'var(--color-text-secondary)'
              }}>
                👤 {task.assignee}
              </span>
              <span style={{
                fontSize: '11px',
                fontWeight: 700,
                color: task.isCompleted ? 'var(--color-primary)' : 'var(--color-warning)'
              }}>
                {task.isCompleted ? 'COMPLETED' : 'PENDING'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Add New Chore Form */}
      <form onSubmit={handleAddFamilyTask} style={{ display: 'flex', gap: '12px', paddingTop: '16px', borderTop: '1px solid var(--color-card-border)' }}>
        <input
          required
          placeholder="Add a new pet chore (e.g. Clean water fountain, Give joint chew)..."
          value={newChoreTitle}
          onChange={e => setNewChoreTitle(e.target.value)}
          style={{
            flex: 1,
            padding: '12px 16px',
            borderRadius: '12px',
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid var(--color-card-border)',
            color: '#FFF',
            fontSize: '14px'
          }}
        />
        <select
          value={newChoreAssignee}
          onChange={e => setNewChoreAssignee(e.target.value)}
          style={{
            padding: '12px 16px',
            borderRadius: '12px',
            background: '#1E293B',
            border: '1px solid var(--color-card-border)',
            color: '#FFF',
            fontSize: '14px'
          }}
        >
          <option value="You">Assign: You</option>
          <option value="Sarah (Co-Parent)">Assign: Sarah</option>
          <option value="Alex (Walker)">Assign: Alex</option>
          <option value="Dr. Priya Sharma">Assign: Dr. Sharma</option>
        </select>
        <button type="submit" className="btn-primary" style={{ padding: '12px 20px', whiteSpace: 'nowrap' }}>
          + Add Chore
        </button>
      </form>
    </div>
  </div>
  );
}
