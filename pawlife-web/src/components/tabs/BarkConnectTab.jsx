import React from 'react';
import { Plus, CheckCircle, Heart, MapPin, MessageSquare } from 'lucide-react';

export default function BarkConnectTab({ dogParks, userCheckedInParkId, playdateCandidates, playdateFilter, setPlaydateFilter, invitedPlaydates, communityPosts, setShowNewPostModal, communitySubTab, setCommunitySubTab, activePet, handleToggleParkCheckIn, handleSendPlaydateInvite, handleTogglePostLike }) {
  return (
  <div>
    {/* Header */}
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h1 style={{ fontSize: '28px', margin: 0 }}>BarkConnect Community & Park Radar</h1>
          <span style={{
            background: userCheckedInParkId ? 'rgba(16, 185, 129, 0.2)' : 'rgba(14, 165, 233, 0.2)',
            color: userCheckedInParkId ? 'var(--color-primary)' : 'var(--color-secondary)',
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
              background: userCheckedInParkId ? 'var(--color-primary)' : 'var(--color-secondary)',
              boxShadow: `0 0 8px ${userCheckedInParkId ? 'var(--color-primary)' : 'var(--color-secondary)'}`
            }} />
            <span>{userCheckedInParkId ? 'CHECKED IN AT PARK' : 'CHENNAI RADAR LIVE'}</span>
          </span>
        </div>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: '6px' }}>
          Real-time dog park check-ins, canine compatibility matchmaker, and local Chennai pet social stream.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <button
          onClick={() => setShowNewPostModal(true)}
          className="btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'linear-gradient(135deg, #10B981, #059669)' }}
        >
          <Plus size={18} />
          <span>Share Park Update</span>
        </button>
      </div>
    </div>

    {/* Sub-tab Navigation */}
    <div style={{ display: 'flex', gap: '12px', marginBottom: '28px', background: 'rgba(255, 255, 255, 0.03)', padding: '6px', borderRadius: '16px', border: '1px solid var(--color-card-border)' }}>
      {[
        { id: 'parks', label: `Live Dog Parks (${dogParks.length})`, icon: MapPin },
        { id: 'playdates', label: `Playdate Matchmaker (${playdateCandidates.length})`, icon: Heart },
        { id: 'feed', label: `Neighborhood Feed (${communityPosts.length})`, icon: MessageSquare }
      ].map(sub => {
        const SubIcon = sub.icon;
        const isCurrent = communitySubTab === sub.id;
        return (
          <button
            key={sub.id}
            onClick={() => setCommunitySubTab(sub.id)}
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

    {/* SUBTAB 1: LIVE DOG PARKS */}
    {communitySubTab === 'parks' && (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {dogParks.map(park => {
          const isCheckedInHere = userCheckedInParkId === park.id;
          return (
            <div
              key={park.id}
              className="glass-panel"
              style={{
                padding: '24px',
                border: isCheckedInHere ? '2px solid rgba(16, 185, 129, 0.6)' : '1px solid var(--color-card-border)',
                background: isCheckedInHere ? 'rgba(16, 185, 129, 0.06)' : 'rgba(21, 28, 44, 0.6)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <h3 style={{ fontSize: '20px', margin: 0, color: '#FFF' }}>{park.name}</h3>
                    <span style={{
                      background: 'rgba(16, 185, 129, 0.15)',
                      color: 'var(--color-primary)',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--color-primary)' }} />
                      {park.totalDogsActive} Dogs Active Now
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-secondary)', fontSize: '13px', marginTop: '6px' }}>
                    <MapPin size={14} />
                    <span>{park.location}</span>
                    <span>•</span>
                    <span>{park.distanceKm} km away</span>
                    <span>•</span>
                    <span>⭐ {park.rating}</span>
                    <span>•</span>
                    <span>🕒 {park.openHours}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleToggleParkCheckIn(park.id)}
                  style={{
                    background: isCheckedInHere ? 'rgba(16, 185, 129, 0.2)' : 'var(--color-primary)',
                    color: isCheckedInHere ? 'var(--color-primary)' : '#000',
                    border: isCheckedInHere ? '1px solid var(--color-primary)' : 'none',
                    padding: '10px 20px',
                    borderRadius: '12px',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    transition: 'all 0.2s ease',
                    boxShadow: isCheckedInHere ? '0 0 16px rgba(16, 185, 129, 0.3)' : 'none'
                  }}
                >
                  {isCheckedInHere ? (
                    <>
                      <CheckCircle size={16} />
                      <span>Checked In (Leave)</span>
                    </>
                  ) : (
                    <>
                      <Plus size={16} />
                      <span>Check In with {activePet.name}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Amenities */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
                {park.amenities.map((amenity, i) => (
                  <span
                    key={i}
                    style={{
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      padding: '4px 10px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: 'var(--color-text-secondary)'
                    }}
                  >
                    ✓ {amenity}
                  </span>
                ))}
              </div>

              {/* Active dogs badges */}
              <div style={{ background: 'rgba(0, 0, 0, 0.25)', padding: '16px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.04)' }}>
                <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '0.5px' }}>
                  Currently Playing ({park.activeDogs.length} Pups):
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                  {park.activeDogs.map(dog => (
                    <div
                      key={dog.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        background: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        padding: '8px 14px',
                        borderRadius: '12px'
                      }}
                    >
                      <div style={{ fontSize: '20px' }}>{dog.avatar}</div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '13px', color: '#FFF' }}>{dog.name}</div>
                        <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>
                          {dog.breed} • {dog.ownerName}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    )}

    {/* SUBTAB 2: PLAYDATE MATCHMAKER */}
    {communitySubTab === 'playdates' && (
      <div>
        {/* Energy Filter */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
          {['All', 'High', 'Moderate', 'Calm'].map(filt => (
            <button
              key={filt}
              onClick={() => setPlaydateFilter(filt)}
              style={{
                padding: '6px 16px',
                borderRadius: '20px',
                background: playdateFilter === filt ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                color: playdateFilter === filt ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                border: playdateFilter === filt ? '1px solid var(--color-primary)' : '1px solid rgba(255, 255, 255, 0.06)',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              {filt === 'All' ? 'All Temperaments' : `${filt} Energy`}
            </button>
          ))}
        </div>

        {/* Candidates Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
          {playdateCandidates
            .filter(c => playdateFilter === 'All' || c.energyLevel.toLowerCase() === playdateFilter.toLowerCase())
            .map(candidate => {
              const isInvited = invitedPlaydates[candidate.id];
              return (
                <div
                  key={candidate.id}
                  className="glass-panel"
                  style={{
                    padding: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                      <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                        <div style={{
                          width: '54px',
                          height: '54px',
                          borderRadius: '16px',
                          background: 'rgba(255, 255, 255, 0.06)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '28px',
                          border: '1px solid rgba(255, 255, 255, 0.1)'
                        }}>
                          {candidate.avatar}
                        </div>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: '18px', color: '#FFF' }}>{candidate.name}</div>
                          <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                            {candidate.breed} • {candidate.age}
                          </div>
                          <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                            Parent: <strong style={{ color: '#FFF' }}>{candidate.ownerName}</strong> • {candidate.distanceKm} km away
                          </div>
                        </div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <div style={{
                          background: 'rgba(16, 185, 129, 0.15)',
                          color: 'var(--color-primary)',
                          padding: '4px 10px',
                          borderRadius: '12px',
                          fontSize: '12px',
                          fontWeight: 800
                        }}>
                          ⭐ {candidate.compatibilityScore}% MATCH
                        </div>
                        <div style={{
                          fontSize: '11px',
                          color: candidate.energyLevel === 'High' ? '#F59E0B' : candidate.energyLevel === 'Moderate' ? 'var(--color-secondary)' : '#10B981',
                          marginTop: '4px',
                          fontWeight: 600
                        }}>
                          ⚡ {candidate.energyLevel} Energy
                        </div>
                      </div>
                    </div>

                    <p style={{
                      fontSize: '13px',
                      color: 'var(--color-text-secondary)',
                      lineHeight: 1.5,
                      background: 'rgba(0,0,0,0.2)',
                      padding: '12px 14px',
                      borderRadius: '12px',
                      margin: '0 0 16px 0',
                      border: '1px solid rgba(255,255,255,0.04)'
                    }}>
                      "{candidate.bio}"
                    </p>
                  </div>

                  <button
                    onClick={() => handleSendPlaydateInvite(candidate)}
                    style={{
                      width: '100%',
                      padding: '10px 16px',
                      borderRadius: '12px',
                      background: isInvited ? 'rgba(16, 185, 129, 0.2)' : 'linear-gradient(135deg, #0EA5E9, #0284C7)',
                      color: isInvited ? 'var(--color-primary)' : '#FFF',
                      border: isInvited ? '1px solid var(--color-primary)' : 'none',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {isInvited ? (
                      <>
                        <CheckCircle size={16} />
                        <span>Invitation Sent!</span>
                      </>
                    ) : (
                      <>
                        <Heart size={16} />
                        <span>Send Playdate Meetup Invite</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
        </div>
      </div>
    )}

    {/* SUBTAB 3: NEIGHBORHOOD FEED */}
    {communitySubTab === 'feed' && (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {communityPosts.map(post => (
          <div
            key={post.id}
            className="glass-panel"
            style={{ padding: '24px' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  background: 'rgba(16, 185, 129, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  color: 'var(--color-primary)',
                  fontSize: '16px'
                }}>
                  {post.authorName.charAt(0)}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '15px', color: '#FFF' }}>{post.authorName}</div>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                    {post.authorRole} • {new Date(post.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                {post.location && (
                  <span style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    color: 'var(--color-text-secondary)',
                    padding: '4px 10px',
                    borderRadius: '10px',
                    fontSize: '11px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <MapPin size={12} />
                    {post.location}
                  </span>
                )}
                <span style={{
                  background: 'rgba(14, 165, 233, 0.15)',
                  color: 'var(--color-secondary)',
                  padding: '4px 10px',
                  borderRadius: '10px',
                  fontSize: '11px',
                  fontWeight: 700
                }}>
                  {post.badge || 'Community'}
                </span>
              </div>
            </div>

            <p style={{ fontSize: '14px', lineHeight: 1.6, color: '#F1F5F9', margin: '0 0 16px 0' }}>
              {post.content}
            </p>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.06)', paddingTop: '14px' }}>
              <button
                onClick={() => handleTogglePostLike(post.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: post.isLiked ? 'rgba(251, 113, 133, 0.15)' : 'transparent',
                  color: post.isLiked ? '#FB7185' : 'var(--color-text-secondary)',
                  border: 'none',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: 600,
                  transition: 'all 0.2s ease'
                }}
              >
                <Heart size={16} fill={post.isLiked ? '#FB7185' : 'none'} color="#FB7185" />
                <span>{post.likesCount} Helpful</span>
              </button>

              <button
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'transparent',
                  color: 'var(--color-text-secondary)',
                  border: 'none',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '13px'
                }}
              >
                <MessageSquare size={16} />
                <span>Reply</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
  );
}
