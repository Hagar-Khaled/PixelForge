import React, { useEffect, useState, useCallback } from 'react';

interface ProfileProps {
  userName: string;
  userEmail: string;
  onSignOut: () => void;
  savedImages: Array<{
    id: number;
    name: string;
    filter_name?: string | null;
    is_ascii: boolean;
    ascii_text?: string | null;
    image_b64?: string | null;
    created_at: string;
  }>;
  bio: string;
  avatarB64: string | null;
  onUpdateProfile: (payload: { displayName?: string; bio?: string; avatarB64?: string | null }) => Promise<void>;
  onDeleteImage: (imageId: number) => Promise<void>;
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

type SavedImage = ProfileProps['savedImages'][number];

interface LightboxProps {
  image: SavedImage;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onDelete: () => Promise<void>;
  hasPrev: boolean;
  hasNext: boolean;
  isDeleting: boolean;
}

function Lightbox({ image, onClose, onPrev, onNext, onDelete, hasPrev, hasNext, isDeleting }: LightboxProps) {
  const handleDownload = () => {
    if (image.is_ascii && image.ascii_text) {
      const blob = new Blob([image.ascii_text], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${image.name || 'snap'}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    } else if (image.image_b64) {
      const a = document.createElement('a');
      a.href = `data:image/jpeg;base64,${image.image_b64}`;
      a.download = `${image.name || 'snap'}.jpg`;
      a.click();
    }
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'ArrowLeft' && hasPrev) onPrev();
    if (e.key === 'ArrowRight' && hasNext) onNext();
  }, [onClose, onPrev, onNext, hasPrev, hasNext]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [handleKeyDown]);

  const formattedDate = new Date(image.created_at).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.92)',
        backdropFilter: 'blur(16px)',
        display: 'flex', flexDirection: 'column',
        animation: 'lbFadeIn 0.2s ease',
      }}
      onClick={onClose}
    >
      {/* Top bar */}
      <div
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '1rem 1.25rem',
          background: 'rgba(255,255,255,0.04)',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          flexShrink: 0,
        }}
        onClick={e => e.stopPropagation()}
      >
        <div>
          <p style={{ margin: 0, color: '#fff', fontWeight: 700, fontSize: '0.95rem' }}>
            {image.name || 'Untitled Snap'}
          </p>
          <p style={{ margin: 0, color: '#888', fontSize: '0.75rem', marginTop: '0.1rem' }}>
            {image.filter_name
              ? <span style={{ color: '#FFFC00', marginRight: '0.5rem' }}>{image.filter_name}</span>
              : null}
            {formattedDate}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {/* Download */}
          <button
            onClick={handleDownload}
            title="Download"
            style={{
              background: '#FFFC00', color: '#000',
              border: 'none', borderRadius: '10px',
              padding: '0.45rem 0.9rem',
              fontWeight: 700, fontSize: '0.8rem',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '0.35rem',
              transition: 'opacity 0.15s',
            }}
            onMouseOver={e => (e.currentTarget.style.opacity = '0.85')}
            onMouseOut={e => (e.currentTarget.style.opacity = '1')}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Download
          </button>
          {/* Delete */}
          <button
            onClick={onDelete}
            title="Delete"
            disabled={isDeleting}
            style={{
              background: 'rgba(255,69,58,0.15)', color: '#ff6b6b',
              border: '1px solid rgba(255,69,58,0.35)',
              borderRadius: '10px',
              padding: '0.45rem 0.75rem',
              fontWeight: 700, fontSize: '0.8rem',
              cursor: isDeleting ? 'wait' : 'pointer',
              display: 'flex', alignItems: 'center', gap: '0.35rem',
              opacity: isDeleting ? 0.65 : 1,
              transition: 'background 0.15s',
            }}
            onMouseOver={e => { if (!isDeleting) e.currentTarget.style.background = 'rgba(255,69,58,0.25)'; }}
            onMouseOut={e => (e.currentTarget.style.background = 'rgba(255,69,58,0.15)')}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
              <path d="M10 11v6"/>
              <path d="M14 11v6"/>
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
            </svg>
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
          {/* Close */}
          <button
            onClick={onClose}
            title="Close (Esc)"
            style={{
              background: 'rgba(255,255,255,0.08)', color: '#fff',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '10px', width: '38px', height: '38px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', fontSize: '1.1rem',
              transition: 'background 0.15s',
            }}
            onMouseOver={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.14)')}
            onMouseOut={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
          >
            ✕
          </button>
        </div>
      </div>

      {/* Main image area */}
      <div
        style={{
          flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
          position: 'relative', overflow: 'hidden',
          padding: '1rem',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Prev */}
        {hasPrev && (
          <button
            onClick={onPrev}
            title="Previous (←)"
            style={{
              position: 'absolute', left: '1rem',
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '50%', width: '44px', height: '44px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', color: '#fff', zIndex: 2,
              transition: 'background 0.15s',
            }}
            onMouseOver={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.18)')}
            onMouseOut={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
        )}

        {/* Content */}
        <div style={{
          maxWidth: '90vw', maxHeight: '70vh',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          borderRadius: '16px', overflow: 'hidden',
          boxShadow: '0 32px 80px rgba(0,0,0,0.6)',
          animation: 'lbScaleIn 0.2s ease',
        }}>
          {image.is_ascii ? (
            <pre style={{
              background: '#000', color: '#00ff8a',
              margin: 0, fontSize: '0.35rem', lineHeight: '0.45rem',
              padding: '1rem', overflow: 'auto',
              maxHeight: '70vh', maxWidth: '90vw',
              fontFamily: 'monospace',
            }}>
              {image.ascii_text}
            </pre>
          ) : image.image_b64 ? (
            <img
              src={`data:image/jpeg;base64,${image.image_b64}`}
              alt={image.name}
              style={{
                maxWidth: '85vw', maxHeight: '70vh',
                objectFit: 'contain', display: 'block',
                borderRadius: '12px',
              }}
            />
          ) : (
            <div style={{ color: '#555', padding: '3rem', fontSize: '0.9rem' }}>No preview available</div>
          )}
        </div>

        {/* Next */}
        {hasNext && (
          <button
            onClick={onNext}
            title="Next (→)"
            style={{
              position: 'absolute', right: '1rem',
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '50%', width: '44px', height: '44px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', color: '#fff', zIndex: 2,
              transition: 'background 0.15s',
            }}
            onMouseOver={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.18)')}
            onMouseOut={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        )}
      </div>

      {/* Bottom hint */}
      <div style={{
        textAlign: 'center', paddingBottom: '1rem',
        color: 'rgba(255,255,255,0.2)', fontSize: '0.7rem',
        flexShrink: 0,
      }}>
        ← → to navigate · Esc to close
      </div>

      <style>{`
        @keyframes lbFadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes lbScaleIn { from { transform: scale(0.94); opacity: 0 } to { transform: scale(1); opacity: 1 } }
      `}</style>
    </div>
  );
}


export default function Profile({ userName, userEmail, onSignOut, savedImages, bio, avatarB64, onUpdateProfile, onDeleteImage }: ProfileProps) {
  const [editing, setEditing] = useState(false);
  const [localBio, setLocalBio] = useState(bio || "Living for the perfect snap ✨ Filter addict 🎨");
  const [tempBio, setTempBio] = useState(localBio);
  const [displayName, setDisplayName] = useState(userName || 'SnapLens User');
  const [tempName, setTempName] = useState(displayName);
  const [isEditingName, setIsEditingName] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [avatarError, setAvatarError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deletingImageId, setDeletingImageId] = useState<number | null>(null);

  // Lightbox state
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const openLightbox = (index: number) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);
  const goToPrev = () => setLightboxIndex(i => (i !== null && i > 0 ? i - 1 : i));
  const goToNext = () => setLightboxIndex(i => (i !== null && i < savedImages.length - 1 ? i + 1 : i));

  const handleDeleteImage = async (image: SavedImage, index: number) => {
    const shouldDelete = window.confirm(`Delete "${image.name || 'this snap'}"?`);
    if (!shouldDelete) {
      return;
    }

    try {
      setDeletingImageId(image.id);
      setDeleteError('');
      await onDeleteImage(image.id);
      if (lightboxIndex !== null) {
        if (savedImages.length <= 1) {
          setLightboxIndex(null);
        } else if (index >= savedImages.length - 1) {
          setLightboxIndex(savedImages.length - 2);
        } else {
          setLightboxIndex(index);
        }
      }
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setDeletingImageId(null);
    }
  };

  useEffect(() => {
    if (!editing) {
      setLocalBio(bio || "Living for the perfect snap ✨ Filter addict 🎨");
      setTempBio(bio || "Living for the perfect snap ✨ Filter addict 🎨");
    }
  }, [bio, editing]);

  useEffect(() => {
    if (!isEditingName) {
      const nextName = userName || 'SnapLens User';
      setDisplayName(nextName);
      setTempName(nextName);
    }
  }, [isEditingName, userName]);

  const initials = userName
    ? userName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : 'SN';

  const handle = userEmail?.split('@')[0] || 'snaplensuser';
  const snapCount = savedImages.length;
  const uniqueFilters = Array.from(new Set(savedImages.map((item) => item.filter_name).filter(Boolean)));

  return (
    <div className="profile-page">
      {/* Lightbox */}
      {lightboxIndex !== null && savedImages[lightboxIndex] && (
        <Lightbox
          image={savedImages[lightboxIndex]}
          onClose={closeLightbox}
          onPrev={goToPrev}
          onNext={goToNext}
          onDelete={() => handleDeleteImage(savedImages[lightboxIndex], lightboxIndex)}
          hasPrev={lightboxIndex > 0}
          hasNext={lightboxIndex < savedImages.length - 1}
          isDeleting={deletingImageId === savedImages[lightboxIndex].id}
        />
      )}

      {/* Cover */}
      <div className="profile-header">
        <div style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 30%, #0f3460 60%, #1a1a2e 100%)',
          position: 'relative',
          overflow: 'hidden',
        }}>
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
          <div style={{
            position: 'absolute',
            width: '200px', height: '200px',
            background: 'radial-gradient(circle, rgba(255,252,0,0.15) 0%, transparent 70%)',
            borderRadius: '50%', top: '-50px', right: '-30px',
          }}/>
          <button
            className="profile-signout-btn"
            onClick={onSignOut}
            style={{
              position: 'absolute', top: '1rem', right: '1rem',
              background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: '50%', width: '38px', height: '38px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', color: '#fff', backdropFilter: 'blur(10px)',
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
                {avatarB64
                  ? <img src={`data:image/jpeg;base64,${avatarB64}`} alt="Profile avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                  : initials}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="profile-info">
        {isEditingName ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
            <input
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              style={{
                width: '220px', background: '#1a1a1a',
                border: '1.5px solid #FFFC00', borderRadius: '10px',
                padding: '0.5rem 0.75rem', color: '#fff',
                fontSize: '0.9rem', textAlign: 'center', outline: 'none',
              }}
              maxLength={32}
            />
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
              <button
                onClick={async () => {
                  try {
                    setIsSaving(true); setError('');
                    await onUpdateProfile({ displayName: tempName.trim() });
                    setDisplayName(tempName.trim() || displayName);
                    setIsEditingName(false);
                  } catch (err) {
                    setError(err instanceof Error ? err.message : 'Update failed.');
                  } finally { setIsSaving(false); }
                }}
                style={{ background: '#FFFC00', color: '#000', border: 'none', borderRadius: '8px', padding: '0.35rem 0.9rem', fontWeight: 700, cursor: 'pointer', fontSize: '0.75rem', opacity: isSaving ? 0.7 : 1 }}
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={() => { setTempName(displayName); setIsEditingName(false); setError(''); }}
                style={{ background: '#2a2a2a', color: '#fff', border: 'none', borderRadius: '8px', padding: '0.35rem 0.9rem', fontWeight: 600, cursor: 'pointer', fontSize: '0.75rem' }}
                disabled={isSaving}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <h2 className="profile-name" onClick={() => setIsEditingName(true)} style={{ cursor: 'pointer' }} title="Click to edit">
            {displayName} <span style={{ color: '#555', fontSize: '0.7rem' }}>✏️</span>
          </h2>
        )}
        <p className="profile-username">@{handle}</p>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '0.6rem' }}>
          <label
            htmlFor="avatar-upload"
            style={{
              background: '#1a1a1a', border: '1.5px solid #2a2a2a',
              borderRadius: '20px', padding: '0.35rem 0.8rem',
              fontSize: '0.75rem', cursor: 'pointer', color: '#FFFC00',
            }}
          >
            Update Avatar
          </label>
          <input
            id="avatar-upload" type="file" accept="image/*"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              if (file.size > 2 * 1024 * 1024) { setAvatarError('Avatar must be under 2MB.'); return; }
              setAvatarError('');
              const reader = new FileReader();
              reader.onload = async () => {
                const result = reader.result;
                if (typeof result === 'string') {
                  try { await onUpdateProfile({ avatarB64: result }); }
                  catch (err) { setAvatarError(err instanceof Error ? err.message : 'Avatar update failed.'); }
                }
              };
              reader.readAsDataURL(file);
            }}
          />
        </div>
        {avatarError && <p style={{ color: '#ff6b6b', fontSize: '0.75rem', marginTop: '0.4rem' }}>{avatarError}</p>}

        {editing ? (
          <div style={{ marginTop: '0.75rem', maxWidth: '300px', margin: '0.75rem auto 0' }}>
            <textarea
              value={tempBio}
              onChange={e => setTempBio(e.target.value)}
              style={{
                width: '100%', background: '#1a1a1a',
                border: '1.5px solid #FFFC00', borderRadius: '10px',
                padding: '0.6rem', color: '#fff', fontSize: '0.85rem',
                resize: 'none', outline: 'none',
              } as React.CSSProperties}
              rows={2} maxLength={100}
            />
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '0.5rem' }}>
              <button
                onClick={async () => {
                  try {
                    setIsSaving(true); setError('');
                    await onUpdateProfile({ bio: tempBio });
                    setLocalBio(tempBio); setEditing(false);
                  } catch (err) {
                    setError(err instanceof Error ? err.message : 'Update failed.');
                  } finally { setIsSaving(false); }
                }}
                style={{ background: '#FFFC00', color: '#000', border: 'none', borderRadius: '8px', padding: '0.4rem 1rem', fontWeight: 700, cursor: 'pointer', fontSize: '0.8rem', opacity: isSaving ? 0.7 : 1 }}
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={() => { setTempBio(localBio); setEditing(false); setError(''); }}
                style={{ background: '#2a2a2a', color: '#fff', border: 'none', borderRadius: '8px', padding: '0.4rem 1rem', fontWeight: 600, cursor: 'pointer', fontSize: '0.8rem' }}
                disabled={isSaving}
              >
                Cancel
              </button>
            </div>
            {error && <p style={{ color: '#ff6b6b', fontSize: '0.75rem', marginTop: '0.4rem', textAlign: 'center' }}>{error}</p>}
          </div>
        ) : (
          <p className="profile-bio" onClick={() => setEditing(true)} style={{ cursor: 'pointer' }} title="Click to edit">
            {localBio} <span style={{ color: '#555', fontSize: '0.7rem' }}>✏️</span>
          </p>
        )}
      </div>

      {/* Stats */}
      <div className="profile-stats">
        <div className="stat-item">
          <div className="stat-value">{snapCount}</div>
          <div className="stat-label">Snaps</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">{uniqueFilters.length}</div>
          <div className="stat-label">Filters</div>
        </div>
      </div>

      <p className="profile-section-title">Recent Memories</p>
      {deleteError && (
        <p style={{ color: '#ff6b6b', fontSize: '0.78rem', padding: '0 1.5rem', marginTop: '-0.5rem' }}>
          {deleteError}
        </p>
      )}
      <div className="snap-grid">
        {snapCount > 0
          ? savedImages.map((item, index) => (
              <div
                key={item.id}
                className="snap-thumb"
                title={item.name}
                style={{ cursor: 'pointer', position: 'relative' }}
                onClick={() => openLightbox(index)}
              >
                {item.is_ascii ? (
                  <pre style={{
                    width: '100%', height: '100%', background: '#000', color: '#00ff8a',
                    margin: 0, fontSize: '0.3rem', lineHeight: '0.4rem',
                    padding: '0.3rem', overflow: 'hidden',
                  }}>
                    {item.ascii_text}
                  </pre>
                ) : (
                  <img
                    src={item.image_b64 ? `data:image/jpeg;base64,${item.image_b64}` : undefined}
                    alt={item.name}
                  />
                )}
                {/* Hover overlay with preview + download icons */}
                <div
                  className="snap-thumb-overlay"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.4rem 0.3rem',
                    opacity: 0,
                    transition: 'opacity 0.2s',
                  }}
                  onMouseOver={e => (e.currentTarget.style.opacity = '1')}
                  onMouseOut={e => (e.currentTarget.style.opacity = '0')}
                >
                  {/* Action icons */}
                  <div style={{ display: 'flex', gap: '0.35rem', alignSelf: 'flex-end' }}>
                    {/* Preview icon */}
                    <div
                      title="Preview"
                      style={{
                        background: 'rgba(0,0,0,0.6)', borderRadius: '6px',
                        padding: '0.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5">
                        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                      </svg>
                    </div>
                    {/* Download icon */}
                    <div
                      title="Download"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (item.is_ascii && item.ascii_text) {
                          const blob = new Blob([item.ascii_text], { type: 'text/plain' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url; a.download = `${item.name || 'snap'}.txt`; a.click();
                          URL.revokeObjectURL(url);
                        } else if (item.image_b64) {
                          const a = document.createElement('a');
                          a.href = `data:image/jpeg;base64,${item.image_b64}`;
                          a.download = `${item.name || 'snap'}.jpg`; a.click();
                        }
                      }}
                      style={{
                        background: 'rgba(255,252,0,0.85)', borderRadius: '6px',
                        padding: '0.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2.5">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                        <polyline points="7 10 12 15 17 10"/>
                        <line x1="12" y1="15" x2="12" y2="3"/>
                      </svg>
                    </div>
                    {/* Delete icon */}
                    <button
                      title="Delete"
                      disabled={deletingImageId === item.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleDeleteImage(item, index);
                      }}
                      style={{
                        width: '20px', height: '20px',
                        background: 'rgba(255,69,58,0.9)',
                        border: 'none', borderRadius: '6px',
                        padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: deletingImageId === item.id ? 'wait' : 'pointer',
                        opacity: deletingImageId === item.id ? 0.65 : 1,
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                        <path d="M10 11v6"/>
                        <path d="M14 11v6"/>
                        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                      </svg>
                    </button>
                  </div>
                  {/* Filter label */}
                  <span style={{ fontSize: '0.6rem', color: '#fff', fontWeight: 600, alignSelf: 'flex-start' }}>
                    {item.filter_name || 'normal'}
                  </span>
                </div>
                <style>{`
                  .snap-thumb:hover .snap-thumb-overlay { opacity: 1 !important; }
                `}</style>
              </div>
            ))
          : SNAP_MEMORIES.map(item => (
              <div key={item.id} className="snap-thumb">
                <div style={{
                  width: '100%', height: '100%', background: item.bg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '2rem', minHeight: '110px',
                }}>
                  {item.emoji}
                </div>
                <div className="snap-thumb-overlay">
                  <span style={{ fontSize: '0.6rem', color: '#fff', fontWeight: 600 }}>{item.label}</span>
                </div>
              </div>
            ))}
      </div>

      <div style={{ height: '1.5rem' }}/>
      <style>{`
        @keyframes twinkle { from { opacity: 0.2; transform: scale(0.8); } to { opacity: 0.8; transform: scale(1.2); } }
      `}</style>
    </div>
  );
}
