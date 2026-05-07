const TRENDING = [
  { id: 1, title: 'Golden Hour Vibes', user: '@sunset_lover', views: '2.1M', bg: 'linear-gradient(135deg,#f7971e,#ffd200)', emoji: '🌅', tag: 'Filter' },
  { id: 2, title: 'Neon Nights NYC', user: '@nightlife_nyc', views: '1.8M', bg: 'linear-gradient(135deg,#4776E6,#8E54E9)', emoji: '🌃', tag: 'Trending' },
  { id: 3, title: 'Retro Film Look', user: '@analog_art', views: '950K', bg: 'linear-gradient(135deg,#ee0979,#ff6a00)', emoji: '📷', tag: 'Filter' },
  { id: 4, title: 'Dream Sequence', user: '@dreamscaper', views: '3.4M', bg: 'linear-gradient(135deg,#f953c6,#b91d73)', emoji: '🌸', tag: 'Viral' },
  { id: 5, title: 'B&W Cinematic', user: '@cinevault', views: '780K', bg: 'linear-gradient(135deg,#232526,#414345)', emoji: '🎬', tag: 'Art' },
  { id: 6, title: 'Lomo Colors', user: '@lomo.shots', views: '1.1M', bg: 'linear-gradient(135deg,#c0392b,#8e44ad)', emoji: '🎞️', tag: 'Hot' },
];

const FRIENDS_ONLINE = [
  { name: 'Alex', emoji: '😎', color: '#FF6B6B' },
  { name: 'Sam', emoji: '🦄', color: '#A78BFA' },
  { name: 'Jordan', emoji: '🔥', color: '#F59E0B' },
  { name: 'Riley', emoji: '🌸', color: '#EC4899' },
  { name: 'Morgan', emoji: '👾', color: '#10B981' },
  { name: 'Casey', emoji: '🌈', color: '#3B82F6' },
];

export default function Discover() {
  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', paddingBottom: '90px' }}>
      {/* Header */}
      <div style={{
        padding: '1.25rem 1.5rem 0.75rem',
        background: 'linear-gradient(to bottom, #111, transparent)',
        position: 'sticky',
        top: 0,
        zIndex: 10,
        backdropFilter: 'blur(20px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 900, letterSpacing: '-0.5px' }}>
              Discover <span style={{ color: '#FFFC00' }}>✦</span>
            </h1>
            <p style={{ fontSize: '0.75rem', color: '#666', marginTop: '0.1rem' }}>Trending filters & snaps</p>
          </div>
          <button style={{ background: 'transparent', border: 'none', color: '#FFFC00', cursor: 'pointer' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93A10 10 0 1 0 4.93 19.07 10 10 0 0 0 19.07 4.93z"/></svg>
          </button>
        </div>

        {/* Search */}
        <div style={{ position: 'relative' }}>
          <span style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: '#555' }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </span>
          <input
            style={{
              width: '100%',
              background: '#1a1a1a',
              border: '1.5px solid #2a2a2a',
              borderRadius: '50px',
              padding: '0.65rem 1rem 0.65rem 2.4rem',
              color: '#fff',
              fontSize: '0.875rem',
              outline: 'none',
            }}
            placeholder="Search filters, snaps, creators…"
          />
        </div>
      </div>

      <div style={{ padding: '0.75rem 0' }}>
        {/* Friends online */}
        <p style={{ fontSize: '0.72rem', fontWeight: 700, color: '#666', textTransform: 'uppercase', letterSpacing: '0.1em', padding: '0 1.5rem', marginBottom: '0.75rem' }}>
          🟢 Friends Online
        </p>
        <div style={{ display: 'flex', gap: '0.85rem', overflowX: 'auto', padding: '0 1.5rem 0.5rem', scrollbarWidth: 'none' }}>
          {FRIENDS_ONLINE.map(f => (
            <div key={f.name} style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem', cursor: 'pointer' }}>
              <div style={{
                width: '56px', height: '56px',
                borderRadius: '50%',
                background: `${f.color}22`,
                border: `2px solid ${f.color}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.6rem',
                position: 'relative',
              }}>
                {f.emoji}
                <div style={{
                  position: 'absolute', bottom: '2px', right: '2px',
                  width: '10px', height: '10px',
                  background: '#00e676', borderRadius: '50%',
                  border: '2px solid #0a0a0a',
                }}/>
              </div>
              <span style={{ fontSize: '0.62rem', color: '#888', fontWeight: 600 }}>{f.name}</span>
            </div>
          ))}
        </div>

        {/* Category chips */}
        <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', padding: '0.75rem 1.5rem', scrollbarWidth: 'none' }}>
          {['🔥 Trending', '🎨 Filters', '✨ New', '🎬 Cinematic', '🌈 Colorful', '👻 Fun'].map((chip, i) => (
            <div
              key={i}
              style={{
                flexShrink: 0,
                background: i === 0 ? '#FFFC00' : '#1a1a1a',
                color: i === 0 ? '#000' : '#aaa',
                border: `1.5px solid ${i === 0 ? '#FFFC00' : '#2a2a2a'}`,
                borderRadius: '50px',
                padding: '0.4rem 0.85rem',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {chip}
            </div>
          ))}
        </div>

        {/* Trending grid */}
        <p style={{ fontSize: '0.72rem', fontWeight: 700, color: '#666', textTransform: 'uppercase', letterSpacing: '0.1em', padding: '0 1.5rem 0.75rem' }}>
          ✦ Trending Snaps
        </p>

        {/* Featured large card */}
        <div style={{ margin: '0 1.5rem 0.75rem', borderRadius: '20px', overflow: 'hidden', position: 'relative', height: '180px', cursor: 'pointer' }}>
          <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg,#f953c6,#b91d73,#4776E6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: '5rem' }}>🌸</span>
          </div>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%)' }}/>
          <div style={{ position: 'absolute', top: '0.75rem', left: '0.75rem', background: '#FFFC00', color: '#000', fontSize: '0.65rem', fontWeight: 800, padding: '0.2rem 0.6rem', borderRadius: '50px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>✦ Featured</div>
          <div style={{ position: 'absolute', bottom: '1rem', left: '1rem', right: '1rem' }}>
            <p style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '0.2rem' }}>Dream Filter Pack</p>
            <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.7)' }}>3.4M views • @dreamscaper</p>
          </div>
        </div>

        {/* Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', padding: '0 1.5rem' }}>
          {TRENDING.map(item => (
            <div key={item.id} style={{
              borderRadius: '16px',
              overflow: 'hidden',
              background: item.bg,
              aspectRatio: '3/4',
              position: 'relative',
              cursor: 'pointer',
              transition: 'transform 0.2s',
            }}
              onMouseOver={e => (e.currentTarget.style.transform = 'scale(1.02)')}
              onMouseOut={e => (e.currentTarget.style.transform = 'scale(1)')}
            >
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>
                {item.emoji}
              </div>
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%)' }}/>
              <div style={{ position: 'absolute', top: '0.5rem', left: '0.5rem' }}>
                <span style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '50px', padding: '0.15rem 0.5rem', fontSize: '0.6rem', fontWeight: 700, color: '#fff' }}>
                  {item.tag}
                </span>
              </div>
              <div style={{ position: 'absolute', bottom: '0.6rem', left: '0.6rem', right: '0.6rem' }}>
                <p style={{ fontWeight: 700, fontSize: '0.8rem', marginBottom: '0.15rem', lineHeight: 1.2 }}>{item.title}</p>
                <p style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.65)' }}>{item.views} views</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
