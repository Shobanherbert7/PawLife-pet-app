import React from 'react';
import { Award, Zap, Play } from 'lucide-react';

export default function ArCoachTab({ agilityXp, agilityMasteryLevel, placedObstacles, activeTrick, setActiveTrick, clickerCount, isClickingAnim, agilitySubTab, setAgilitySubTab, agilitySessions, trickCurriculum, activePet, handleMarkClicker, handleToggleObstacle, handleAddObstacle, handleResetCourse, handleSaveAgilitySession }) {
  return (
  <div>
    {/* Header */}
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h1 style={{ fontSize: '28px', margin: 0 }}>PawAR Agility & Trick Coach</h1>
          <span style={{
            background: 'rgba(245, 158, 11, 0.2)',
            color: 'var(--color-warning)',
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '13px',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <Zap size={14} />
            <span>{agilityMasteryLevel} • {agilityXp} XP</span>
          </span>
          <span style={{
            background: 'rgba(16, 185, 129, 0.15)',
            color: 'var(--color-primary)',
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '5px'
          }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--color-primary)' }} />
            ARCore & Mobile Sync Active
          </span>
        </div>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: '6px' }}>
          Interactive virtual obstacle courses, acoustic clicker positive reinforcement, and trick proficiency curriculum.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <button
          onClick={handleSaveAgilitySession}
          className="btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'linear-gradient(135deg, #10B981, #059669)' }}
        >
          <Award size={18} />
          <span>Save Course Session</span>
        </button>
        <button
          onClick={handleResetCourse}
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
          Reset Obstacles
        </button>
      </div>
    </div>

    {/* Sub-tab Navigation */}
    <div style={{ display: 'flex', gap: '12px', marginBottom: '28px', background: 'rgba(255, 255, 255, 0.03)', padding: '6px', borderRadius: '16px', border: '1px solid var(--color-card-border)' }}>
      {[
        { id: 'arena', label: `Virtual Agility Arena (${placedObstacles.length} Obstacles)`, icon: Play },
        { id: 'tricks', label: 'Canine Clicker & Trick Engine', icon: Zap },
        { id: 'mastery', label: `Agility XP & Trophy Shelf (${agilitySessions.length} Sessions)`, icon: Award }
      ].map(sub => {
        const SubIcon = sub.icon;
        const isCurrent = agilitySubTab === sub.id;
        return (
          <button
            key={sub.id}
            onClick={() => setAgilitySubTab(sub.id)}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '12px 18px',
              borderRadius: '12px',
              background: isCurrent ? 'var(--color-primary)' : 'transparent',
              color: isCurrent ? '#000' : 'var(--color-text-secondary)',
              fontWeight: isCurrent ? 700 : 500,
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              fontSize: '14px'
            }}
          >
            <SubIcon size={16} />
            <span>{sub.label}</span>
          </button>
        );
      })}
    </div>

    {/* SUBTAB 1: VIRTUAL AGILITY ARENA */}
    {agilitySubTab === 'arena' && (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Arena Controls Bar */}
        <div className="glass-panel" style={{ padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-secondary)' }}>ADD TO ARENA:</span>
            <button
              onClick={() => handleAddObstacle('HURDLE')}
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#FFF', padding: '6px 14px', borderRadius: '10px', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <span>🚧</span>
              <span>+ Hurdle</span>
            </button>
            <button
              onClick={() => handleAddObstacle('CONE')}
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#FFF', padding: '6px 14px', borderRadius: '10px', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <span>🔻</span>
              <span>+ Slalom Cone</span>
            </button>
            <button
              onClick={() => handleAddObstacle('TUNNEL')}
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#FFF', padding: '6px 14px', borderRadius: '10px', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <span>🌀</span>
              <span>+ Speed Tunnel</span>
            </button>
            <button
              onClick={() => handleAddObstacle('HOOP')}
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#FFF', padding: '6px 14px', borderRadius: '10px', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <span>⭕</span>
              <span>+ Tire Hoop</span>
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '13px', color: 'var(--color-primary)', fontWeight: 700 }}>
              {placedObstacles.filter(o => o.cleared).length} / {placedObstacles.length} Cleared (+{placedObstacles.filter(o => o.cleared).length * 20} XP)
            </span>
          </div>
        </div>

        {/* Interactive 2D/3D Obstacle Canvas */}
        <div
          style={{
            position: 'relative',
            height: '420px',
            background: 'radial-gradient(ellipse at center, #064E3B 0%, #022C22 55%, #0B0F19 100%)',
            borderRadius: '24px',
            border: '2px solid rgba(16, 185, 129, 0.4)',
            overflow: 'hidden',
            boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {/* Isometric Grid Floor pattern */}
          <div style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'linear-gradient(rgba(16, 185, 129, 0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(16, 185, 129, 0.12) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
            opacity: 0.8
          }} />

          {/* Arena Target Center Ring */}
          <div style={{
            position: 'absolute',
            width: '260px',
            height: '260px',
            borderRadius: '50%',
            border: '2px dashed rgba(16, 185, 129, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none'
          }}>
            <div style={{
              width: '120px',
              height: '120px',
              borderRadius: '50%',
              border: '1px solid rgba(245, 158, 11, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'rgba(255, 255, 255, 0.4)',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '1px'
            }}>
              AGILITY CORE
            </div>
          </div>

          {/* Pet Avatar in Arena */}
          <div style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: '38px',
            filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.6))',
            zIndex: 2,
            pointerEvents: 'none',
            animation: 'bounce 2s infinite ease-in-out'
          }}>
            🐕
          </div>

          {/* Render Placed Obstacles */}
          {placedObstacles.map((obs, idx) => (
            <div
              key={obs.id}
              onClick={() => handleToggleObstacle(obs.id)}
              style={{
                position: 'absolute',
                left: `${obs.x}%`,
                top: `${obs.y}%`,
                transform: 'translate(-50%, -50%)',
                zIndex: 10,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
                transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)'
              }}
            >
              <div
                style={{
                  width: '54px',
                  height: '54px',
                  borderRadius: '16px',
                  background: obs.cleared ? 'linear-gradient(135deg, #10B981, #059669)' : 'rgba(30, 41, 59, 0.9)',
                  border: `2px solid ${obs.cleared ? '#34D399' : 'rgba(255,255,255,0.2)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px',
                  boxShadow: obs.cleared ? '0 0 20px rgba(16, 185, 129, 0.6)' : '0 4px 12px rgba(0,0,0,0.4)',
                  transform: obs.cleared ? 'scale(1.1)' : 'scale(1)'
                }}
              >
                {obs.cleared ? '✓' : obs.icon}
              </div>
              <span style={{
                background: 'rgba(0, 0, 0, 0.8)',
                color: obs.cleared ? 'var(--color-primary)' : '#FFF',
                fontSize: '10px',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '8px',
                whiteSpace: 'nowrap'
              }}>
                #{idx + 1} {obs.label}
              </span>
            </div>
          ))}

          {/* Hint overlay */}
          <div style={{
            position: 'absolute',
            bottom: '16px',
            left: '20px',
            background: 'rgba(0, 0, 0, 0.6)',
            padding: '8px 14px',
            borderRadius: '10px',
            fontSize: '12px',
            color: 'var(--color-text-secondary)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span>💡 Click any obstacle to simulate pet leaping/clearing and trigger clicker feedback.</span>
          </div>
        </div>
      </div>
    )}

    {/* SUBTAB 2: CANINE CLICKER & TRICK ENGINE */}
    {agilitySubTab === 'tricks' && (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Left: Active Trick Coach & Clicker Pad */}
        <div className="glass-panel" style={{ padding: '28px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-warning)', letterSpacing: '1px', textTransform: 'uppercase' }}>
              ACTIVE TRICK OBJECTIVE
            </span>
            <span style={{ background: 'rgba(14, 165, 233, 0.15)', color: 'var(--color-secondary)', padding: '2px 10px', borderRadius: '10px', fontSize: '12px', fontWeight: 700 }}>
              {activeTrick.difficulty}
            </span>
          </div>

          <h2 style={{ fontSize: '26px', margin: '0 0 6px 0', color: '#FFF' }}>{activeTrick.name}</h2>
          <div style={{
            background: 'rgba(255, 255, 255, 0.05)',
            padding: '4px 14px',
            borderRadius: '12px',
            fontSize: '13px',
            fontWeight: 700,
            color: 'var(--color-primary)',
            marginBottom: '16px'
          }}>
            Vocal Cue: &ldquo;{activeTrick.cueWord}&rdquo;
          </div>

          <p style={{ color: 'var(--color-text-secondary)', fontSize: '14px', lineHeight: 1.5, marginBottom: '24px', maxWidth: '420px' }}>
            {activeTrick.description}
          </p>

          {/* Giant Clicker Button */}
          <button
            onClick={handleMarkClicker}
            style={{
              width: '180px',
              height: '180px',
              borderRadius: '50%',
              background: isClickingAnim ? 'linear-gradient(135deg, #F59E0B, #D97706)' : 'linear-gradient(135deg, #10B981, #059669)',
              border: '6px solid rgba(255,255,255,0.2)',
              boxShadow: isClickingAnim ? '0 0 40px rgba(245, 158, 11, 0.8)' : '0 8px 32px rgba(16, 185, 129, 0.5)',
              color: '#000',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transform: isClickingAnim ? 'scale(0.94)' : 'scale(1)',
              transition: 'all 0.1s ease',
              marginBottom: '20px'
            }}
          >
            <Zap size={40} color="#000" fill="#000" />
            <span style={{ fontWeight: 900, fontSize: '16px', marginTop: '6px', letterSpacing: '1px' }}>
              CLICK!
            </span>
            <span style={{ fontSize: '10px', fontWeight: 700, opacity: 0.8 }}>MARK BEHAVIOR</span>
          </button>

          {/* Reps Progress */}
          <div style={{ width: '100%', maxWidth: '320px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>Mastery Repetitions</span>
              <strong style={{ color: '#FFF' }}>{activeTrick.repsCompleted} / {activeTrick.repsTarget} Reps</strong>
            </div>
            <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${(activeTrick.repsCompleted / activeTrick.repsTarget) * 100}%`, background: 'var(--color-primary)', borderRadius: '4px', transition: 'width 0.3s ease' }} />
            </div>
          </div>

          <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
            Total Acoustic Marks Today: <strong style={{ color: 'var(--color-primary)' }}>{clickerCount}</strong>
          </div>
        </div>

        {/* Right: Trick Curriculum List */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
            <h3 style={{ fontSize: '18px', margin: 0 }}>Canine Trick Curriculum</h3>
            <span style={{ fontSize: '12px', color: 'var(--color-primary)', fontWeight: 700 }}>
              {trickCurriculum.filter(t => t.mastered).length} / {trickCurriculum.length} Mastered
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {trickCurriculum.map(trick => {
              const isCurrentActive = activeTrick.id === trick.id;
              return (
                <div
                  key={trick.id}
                  onClick={() => {
                    setActiveTrick({
                      id: trick.id,
                      name: trick.name,
                      cueWord: trick.cue,
                      difficulty: trick.level,
                      description: trick.tip,
                      repsCompleted: trick.reps,
                      repsTarget: trick.targetReps,
                      xpReward: trick.xp
                    });
                  }}
                  style={{
                    padding: '14px 18px',
                    borderRadius: '14px',
                    background: isCurrentActive ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                    border: isCurrentActive ? '1px solid rgba(16, 185, 129, 0.5)' : '1px solid rgba(255, 255, 255, 0.06)',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontWeight: 700, fontSize: '15px', color: '#FFF' }}>{trick.name}</span>
                      {trick.mastered && (
                        <span style={{ background: 'rgba(16, 185, 129, 0.2)', color: 'var(--color-primary)', fontSize: '10px', padding: '1px 6px', borderRadius: '6px', fontWeight: 700 }}>
                          ✓ MASTERED
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '3px' }}>
                      Cue: &ldquo;{trick.cue}&rdquo; • Level: {trick.level} • {trick.tip}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--color-warning)' }}>
                      +{trick.xp} XP
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                      {trick.reps}/{trick.targetReps} Reps
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    )}

    {/* SUBTAB 3: MASTERY LEVELS & TROPHY SHELF */}
    {agilitySubTab === 'mastery' && (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Hero Level Card */}
        <div
          className="glass-panel"
          style={{
            padding: '32px',
            background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.98))',
            border: '2px solid rgba(245, 158, 11, 0.4)',
            borderRadius: '24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <div>
            <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-warning)', letterSpacing: '1.2px', textTransform: 'uppercase' }}>
              AGILITY PROFICIENCY RANK
            </span>
            <h1 style={{ fontSize: '32px', margin: '4px 0 8px 0', color: '#FFF' }}>
              🏆 {agilityMasteryLevel}
            </h1>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '14px', margin: 0 }}>
              {activePet.name} has earned <strong>{agilityXp} Agility XP</strong> across indoor and outdoor training courses.
            </p>
          </div>

          <div style={{ textAlign: 'right', minWidth: '240px' }}>
            <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '6px' }}>
              Progress to Grand Champion ({agilityXp}/1000 XP)
            </div>
            <div style={{ height: '10px', background: 'rgba(255,255,255,0.1)', borderRadius: '6px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${Math.min(100, (agilityXp / 1000) * 100)}%`, background: 'linear-gradient(90deg, #F59E0B, #10B981)', borderRadius: '6px' }} />
            </div>
          </div>
        </div>

        {/* Trophy Badges Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
          {[
            { icon: '🚧', title: 'Hurdle Master', desc: 'Cleared 20+ virtual jumps', unlocked: true },
            { icon: '🌀', title: 'Tunnel Flash', desc: 'Under 5-second sprint through tunnel', unlocked: true },
            { icon: '🔻', title: 'Slalom Wizard', desc: '5 consecutive cone weaves', unlocked: agilityXp >= 400 },
            { icon: '👑', title: 'Grand Agility Champion', desc: 'Exceed 1,000 Agility XP', unlocked: agilityXp >= 1000 }
          ].map((badge, i) => (
            <div
              key={i}
              className="glass-panel"
              style={{
                padding: '20px',
                textAlign: 'center',
                opacity: badge.unlocked ? 1 : 0.45,
                border: badge.unlocked ? '1px solid rgba(245, 158, 11, 0.4)' : '1px solid rgba(255,255,255,0.06)'
              }}
            >
              <div style={{ fontSize: '36px', marginBottom: '8px' }}>{badge.icon}</div>
              <div style={{ fontWeight: 700, fontSize: '15px', color: '#FFF' }}>{badge.title}</div>
              <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>{badge.desc}</div>
              <div style={{ marginTop: '10px', fontSize: '11px', fontWeight: 700, color: badge.unlocked ? 'var(--color-primary)' : 'var(--color-text-secondary)' }}>
                {badge.unlocked ? '✓ UNLOCKED' : '🔒 LOCKED'}
              </div>
            </div>
          ))}
        </div>

        {/* Agility Sessions History Table */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '18px', margin: '0 0 16px 0' }}>Agility Training Session History</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-card-border)', color: 'var(--color-text-secondary)', fontSize: '13px' }}>
                <th style={{ padding: '12px 16px' }}>Obstacle Course</th>
                <th style={{ padding: '12px 16px' }}>Pet</th>
                <th style={{ padding: '12px 16px' }}>Duration</th>
                <th style={{ padding: '12px 16px' }}>Cleared</th>
                <th style={{ padding: '12px 16px' }}>XP Earned</th>
              </tr>
            </thead>
            <tbody>
              {agilitySessions.map(session => (
                <tr key={session.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
                  <td style={{ padding: '14px 16px', fontWeight: 600, color: '#FFF' }}>{session.obstacleCourse}</td>
                  <td style={{ padding: '14px 16px', color: 'var(--color-text-secondary)' }}>{session.petName}</td>
                  <td style={{ padding: '14px 16px', color: 'var(--color-text-secondary)' }}>{Math.round(session.durationSec / 60)} mins</td>
                  <td style={{ padding: '14px 16px', color: 'var(--color-primary)', fontWeight: 600 }}>{session.obstaclesCleared} Obstacles</td>
                  <td style={{ padding: '14px 16px', color: 'var(--color-warning)', fontWeight: 700 }}>+{session.xpEarned} XP</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )}
  </div>
  );
}
