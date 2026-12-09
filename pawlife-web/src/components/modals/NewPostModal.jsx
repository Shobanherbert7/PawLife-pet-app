import React from 'react';
import { X, MessageSquare } from 'lucide-react';

export default function NewPostModal({ newPostContent, setNewPostContent, newPostLocation, setNewPostLocation, setShowNewPostModal, activePet, handleCreateCommunityPost }) {
  return (
  <div style={{
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.75)',
    backdropFilter: 'blur(8px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
    padding: '20px'
  }}>
    <div className="glass-panel" style={{ width: '100%', maxWidth: '520px', padding: '32px', background: '#111827', border: '1px solid rgba(255,255,255,0.1)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)' }}>
            <MessageSquare size={18} />
          </div>
          <h3 style={{ fontSize: '18px', margin: 0, color: '#FFF' }}>Share Dog Park & Social Update</h3>
        </div>
        <button
          onClick={() => setShowNewPostModal(false)}
          style={{ background: 'transparent', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer' }}
        >
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleCreateCommunityPost} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-text-secondary)', marginBottom: '6px' }}>
            Chennai Park / Location
          </label>
          <select
            value={newPostLocation}
            onChange={e => setNewPostLocation(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: '10px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid var(--color-card-border)',
              color: '#FFF',
              fontSize: '13px'
            }}
          >
            <option value="Semmozhi Poonga Dog Trail" style={{ background: '#1E293B', color: '#FFF' }}>Semmozhi Poonga Dog Trail & Arena</option>
            <option value="Besant Nagar Beach" style={{ background: '#1E293B', color: '#FFF' }}>Besant Nagar Beach Coastal Dog Run</option>
            <option value="Anna Nagar Tower Park" style={{ background: '#1E293B', color: '#FFF' }}>Anna Nagar Tower Park Canine Meadow</option>
            <option value="Anna Nagar Pet Hospital" style={{ background: '#1E293B', color: '#FFF' }}>Anna Nagar Pet Hospital & Health Hub</option>
            <option value="Barking Deer Cafe" style={{ background: '#1E293B', color: '#FFF' }}>Barking Deer Pet Cafe & Play Arena</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-text-secondary)', marginBottom: '6px' }}>
            What's happening with {activePet.name}?
          </label>
          <textarea
            required
            rows={4}
            placeholder={`Share park conditions, playdate invitations, or how ${activePet.name} is enjoying the day...`}
            value={newPostContent}
            onChange={e => setNewPostContent(e.target.value)}
            style={{
              width: '100%',
              padding: '12px 14px',
              borderRadius: '10px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid var(--color-card-border)',
              color: '#FFF',
              fontSize: '13px',
              resize: 'none',
              lineHeight: 1.5
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
          <button
            type="button"
            onClick={() => setShowNewPostModal(false)}
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: '12px',
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid var(--color-card-border)',
              color: '#FFF',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-primary"
            style={{ flex: 2, padding: '12px', fontSize: '14px' }}
          >
            Post to Community
          </button>
        </div>
      </form>
    </div>
  </div>
  );
}
