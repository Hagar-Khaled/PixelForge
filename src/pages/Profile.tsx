import React, { useState } from 'react';

interface ProfileProps {
  userName: string;
  userEmail: string;
  onSignOut: () => void;
}

const SNAP_MEMORIES = [
  { id: 1, bg: 'linear-gradient(135deg,#FF6B6B,#FF8E53)', emoji: '🌅', label: 'Golden Hour' },
  { id: 2, bg: 'linear-gradient(135deg,#4776E6,#8E54E9)', emoji: '🌌', label: 'Neon Night' },
  { id: 3, bg: 'linear-gradient(135deg,#11998e,#38ef7d)', emoji: '🌿', label: 'Nature' },
  { id: 4, bg: 'linear-gradient(135deg,#f7971e,#ffd200)', emoji: '☀️', label: 'Vivid' },
  { id: 5, bg: 'linear-gradient(135deg,#ee0979,#ff6a00)', emoji: '🎭', label: 'Retro' },
  { id: 6, bg: 'linear-gradient(135deg,#373B44,#4286f4)', emoji: '🎬', label: 'Noir' },
  { id: 7, bg: 'linear-gradient(135deg,#c0392b,#8e44ad)', emoji: '💜', label: 'Dream' },
  { id: 8, bg: 'linear-gradient(135deg,#1a1a2e,#16213e)', emoji: '🌙', label: 'Cool' },
  { id: 9, bg: 'linear-gradient(135deg,#f953c6,#b91d73)', emoji: '💅', label: 'Lomo' },
];

const BADGES = [
  { icon: '👻', label: 'Ghost Mode', color: '#FFFC00' },
  { icon: '🔥', label: 'On Fire', color: '#FF6B35' },
  { icon: '💎', label: 'Diamond', color: '#7DF9FF' },
  { icon: '🎯', label: 'Snap Pro', color: '#FF61D2' },
];

export default function Profile({ userName, userEmail, onSignOut }: ProfileProps) {
  const [activeTab, setActiveTab] = useState<'snaps' | 'filters' | 'badges'>('snaps');
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState("Living for the perfect snap ✨ Filter addict 🎨");
  const [tempBio, setTempBio] = useState(bio);

  const initials = userName
    ? userName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : 'SN';

  const displayName = userName || 'SnapLens User';
  const handle = userEmail?.split('@')[0] || 'snaplensuser';

  return (
    <div className="profile-page">
      {/* Cover */}
      <div className="profile-header">
        <div style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 30%, #0f3460 60%, #1a1a2e 100%)',
          position: 'relative',
          overflow: 'hidden',
        }}>
          {/* Animated background stars */}
          {[...Array(20)].map((_, i) => (
            <div key={i} style={{
              position: 'absolute',
              width: `${Math.random() * 3 + 1}px`,
              height: `${Math.random() * 3 + 1}px`,
              background: 'rgba(255,252,0,0.6)',
              borderRadius: '50%',
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.6 + 0.2,
              animation: `twinkle ${Math.random() * 3 + 2}s ease-in-out infinite alternate`,
            }}/>
          ))}
          {/* Yellow glow orb */}
          <div style={{
            position: 'absolute',
            width: '200px',
            height: '200px',
            background: 'radial-gradient(circle, rgba(255,252,0,0.15) 0%, transparent 70%)',
            borderRadius: '50%',
            top: '-50px',
            right: '-30px',
          }}/>

          {/* Settings btn */}
          <button
            onClick={onSignOut}
            style={{
              position: 'absolute',
              top: '1rem',
              right: '1rem',
              background: 'rgba(0,0,0,0.4)',
              border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: '50%',
              width: '38px',
              height: '38px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#fff',
              backdropFilter: 'blur(10px)',
              transition: 'background 0.2s',
            }}
            title="Sign Out"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          </button>
        </div>
        <div className="profile-cover-overlay"/>
        <div className="profile-avatar-wrap">
          <div className="avatar-ring">
            <div className="avatar-ring-inner">
              <div className="profile-avatar">
                {initials}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="profile-info">
        <h2 className="profile-name">{displayName}</h2>
        <p className="profile-username">@{handle}</p>

        {editing ? (
          <div style={{ marginTop: '0.75rem', maxWidth: '300px', margin: '0.75rem auto 0' }}>
            <textarea
              value={tempBio}
              onChange={e => setTempBio(e.target.value)}
              style={{
                width: '100%',
                background: '#1a1a1a',
                border: '1.5px solid #FFFC00',
                borderRadius: '10px',
                padding: '0.6rem',
                color: '#fff',
                fontSize: '0.85rem',
                resize: 'none',
                rows: 2,
                outline: 'none',
              } as React.CSSProperties}
              rows={2}
              maxLength={100}
            />
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '0.5rem' }}>
              <button onClick={() => { setBio(tempBio); setEditing(false); }} style={{ background: '#FFFC00', color: '#000', border: 'none', borderRadius: '8px', padding: '0.4rem 1rem', fontWeight: 700, cursor: 'pointer', fontSize: '0.8rem' }}>Save</button>
              <button onClick={() => { setTempBio(bio); setEditing(false); }} style={{ background: '#2a2a2a', color: '#fff', border: 'none', borderRadius: '8px', padding: '0.4rem 1rem', fontWeight: 600, cursor: 'pointer', fontSize: '0.8rem' }}>Cancel</button>
            </div>
          </div>
        ) : (
          <p className="profile-bio" onClick={() => setEditing(true)} style={{ cursor: 'pointer' }} title="Click to edit">
            {bio} <span style={{ color: '#555', fontSize: '0.7rem' }}>✏️</span>
          </p>
        )}
      </div>

      {/* Stats */}
      <div className="profile-stats">
        <div className="stat-item">
          <div className="stat-value">247</div>
          <div className="stat-label">Snaps</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">1.2K</div>
          <div className="stat-label">Friends</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">🔥 42</div>
          <div className="stat-label">Streak</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">9</div>
          <div className="stat-label">Filters</div>
        </div>
      </div>

      {/* Snap Score card */}
      <div style={{
        margin: '0 1.5rem',
        padding: '1rem 1.25rem',
        background: 'linear-gradient(135deg, rgba(255,252,0,0.1), rgba(255,200,0,0.05))',
        border: '1px solid rgba(255,252,0,0.2)',
        borderRadius: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div>
          <div style={{ fontSize: '0.7rem', color: '#888', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.2rem' }}>Snap Score</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#FFFC00', letterSpacing: '-1px' }}>48,291</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.7rem', color: '#888', marginBottom: '0.2rem' }}>Level</div>
          <div style={{
            background: '#FFFC00',
            color: '#000',
            fontWeight: 800,
            fontSize: '0.85rem',
            padding: '0.3rem 0.75rem',
            borderRadius: '50px',
          }}>👑 Legend</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', margin: '1.5rem 1.5rem 0', background: '#111', borderRadius: '12px', padding: '3px', border: '1px solid #2a2a2a' }}>
        {(['snaps', 'filters', 'badges'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              flex: 1,
              padding: '0.55rem',
              background: activeTab === tab ? '#FFFC00' : 'transparent',
              color: activeTab === tab ? '#000' : '#888',
              border: 'none',
              borderRadius: '10px',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: '0.78rem',
              textTransform: 'capitalize',
              letterSpacing: '0.03em',
              transition: 'all 0.2s',
            }}
          >
            {tab === 'snaps' ? '📸 Snaps' : tab === 'filters' ? '🎨 Filters' : '🏆 Badges'}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'snaps' && (
        <>
          <p className="profile-section-title">Recent Memories</p>
          <div className="snap-grid">
            {SNAP_MEMORIES.map(item => (
              <div key={item.id} className="snap-thumb">
                <div style={{
                  width: '100%',
                  height: '100%',
                  background: item.bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '2rem',
                  minHeight: '110px',
                }}>
                  {item.emoji}
                </div>
                <div className="snap-thumb-overlay">
                  <span style={{ fontSize: '0.6rem', color: '#fff', fontWeight: 600 }}>{item.label}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {activeTab === 'filters' && (
        <div style={{ padding: '0 1.5rem', marginTop: '1rem' }}>
          <p className="profile-section-title" style={{ padding: 0, marginTop: 0 }}>Favorite Filters</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
            {[
              { name: 'Vivid', emoji: '🌈', color: 'linear-gradient(135deg,#f7971e,#ffd200)' },
              { name: 'Neon', emoji: '🌙', color: 'linear-gradient(135deg,#4776E6,#8E54E9)' },
              { name: 'Retro', emoji: '📷', color: 'linear-gradient(135deg,#ee0979,#ff6a00)' },
              { name: 'Golden', emoji: '✨', color: 'linear-gradient(135deg,#FFD700,#FF8C00)' },
              { name: 'Cool', emoji: '❄️', color: 'linear-gradient(135deg,#00c6ff,#0072ff)' },
              { name: 'Noir', emoji: '🎬', color: 'linear-gradient(135deg,#232526,#414345)' },
              { name: 'Dream', emoji: '🌸', color: 'linear-gradient(135deg,#f953c6,#b91d73)' },
              { name: 'Fade', emoji: '🌫️', color: 'linear-gradient(135deg,#bdc3c7,#2c3e50)' },
              { name: 'Lomo', emoji: '🎞️', color: 'linear-gradient(135deg,#c0392b,#8e44ad)' },
            ].map(f => (
              <div key={f.name} style={{
                background: f.color,
                borderRadius: '14px',
                padding: '1rem 0.5rem',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'transform 0.2s',
              }}
                onMouseOver={e => (e.currentTarget.style.transform = 'scale(1.05)')}
                onMouseOut={e => (e.currentTarget.style.transform = 'scale(1)')}
              >
                <div style={{ fontSize: '1.5rem', marginBottom: '0.35rem' }}>{f.emoji}</div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>{f.name}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'badges' && (
        <div style={{ padding: '0 1.5rem', marginTop: '1rem' }}>
          <p className="profile-section-title" style={{ padding: 0, marginTop: 0 }}>Achievements</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {BADGES.map((badge, i) => (
              <div key={i} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                background: '#111',
                border: '1px solid #2a2a2a',
                borderRadius: '14px',
                padding: '0.9rem 1rem',
              }}>
                <div style={{
                  width: '48px', height: '48px',
                  borderRadius: '12px',
                  background: `${badge.color}22`,
                  border: `1.5px solid ${badge.color}44`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.5rem',
                }}>{badge.icon}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{badge.label}</div>
                  <div style={{ fontSize: '0.72rem', color: '#666', marginTop: '0.15rem' }}>Unlocked · Rare</div>
                </div>
                <div style={{ marginLeft: 'auto' }}>
                  <div style={{ fontSize: '0.7rem', color: badge.color, fontWeight: 700, border: `1px solid ${badge.color}44`, borderRadius: '50px', padding: '0.2rem 0.6rem' }}>✓ Earned</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ height: '1.5rem' }}/>
      <style>{`
        @keyframes twinkle { from { opacity: 0.2; transform: scale(0.8); } to { opacity: 0.8; transform: scale(1.2); } }
      `}</style>
    </div>
  );
}
