import React, { useRef, useEffect, useState, useCallback } from 'react';

interface Filter {
  id: string;
  name: string;
  emoji: string;
  css: string;
  bg: string;
  sticker?: string;
  overlayStyle?: React.CSSProperties;
}

const FILTERS: Filter[] = [
  {
    id: 'none',
    name: 'Normal',
    emoji: '🌟',
    css: 'none',
    bg: 'linear-gradient(135deg, #1a1a1a, #333)',
  },
  {
    id: 'vivid',
    name: 'Vivid',
    emoji: '🌈',
    // css: 'saturate(2.2) contrast(1.15) brightness(1.05)',
    // bg: 'linear-gradient(135deg, #f7971e, #ffd200)',
    // overlayStyle: { background: 'linear-gradient(to bottom, transparent 60%, rgba(255,200,0,0.15))', mixBlendMode: 'overlay' as const },
  },
  // {
  //   id: 'golden',
  //   name: 'Golden',
  //   emoji: '✨',
  //   css: 'sepia(0.5) saturate(1.8) brightness(1.12) hue-rotate(-10deg)',
  //   bg: 'linear-gradient(135deg, #FFD700, #FF8C00)',
  //   overlayStyle: { background: 'rgba(255,200,50,0.12)' },
  // },
  // {
  //   id: 'neon',
  //   name: 'Neon',
  //   emoji: '🌙',
  //   css: 'saturate(3) contrast(1.35) brightness(1.05) hue-rotate(260deg)',
  //   bg: 'linear-gradient(135deg, #4776E6, #8E54E9)',
  //   overlayStyle: { background: 'linear-gradient(135deg, rgba(100,0,255,0.15), rgba(0,200,255,0.1))', mixBlendMode: 'screen' as const },
  // },
  // {
  //   id: 'retro',
  //   name: 'Retro',
  //   emoji: '📷',
  //   css: 'sepia(0.7) contrast(1.25) brightness(0.92) saturate(0.75)',
  //   bg: 'linear-gradient(135deg, #ee0979, #ff6a00)',
  //   overlayStyle: { background: 'rgba(150, 80, 20, 0.1)' },
  // },
  // {
  //   id: 'cool',
  //   name: 'Cool',
  //   emoji: '❄️',
  //   css: 'hue-rotate(25deg) saturate(1.3) brightness(1.08) contrast(1.1)',
  //   bg: 'linear-gradient(135deg, #00c6ff, #0072ff)',
  //   overlayStyle: { background: 'rgba(0,150,255,0.1)' },
  // },
  // {
  //   id: 'noir',
  //   name: 'Noir',
  //   emoji: '🎬',
  //   css: 'grayscale(1) contrast(1.5) brightness(0.88)',
  //   bg: 'linear-gradient(135deg, #232526, #414345)',
  //   overlayStyle: { background: 'linear-gradient(to bottom, rgba(0,0,0,0.2), transparent, rgba(0,0,0,0.2))' },
  // },
  // {
  //   id: 'dream',
  //   name: 'Dream',
  //   emoji: '🌸',
  //   css: 'blur(0.7px) brightness(1.12) saturate(1.5) contrast(0.93) hue-rotate(10deg)',
  //   bg: 'linear-gradient(135deg, #f953c6, #b91d73)',
  //   overlayStyle: { background: 'rgba(255, 100, 200, 0.12)', backdropFilter: 'blur(0.5px)' },
  // },
  // {
  //   id: 'lomo',
  //   name: 'Lomo',
  //   emoji: '🎞️',
  //   css: 'saturate(2) contrast(1.6) brightness(0.82)',
  //   bg: 'linear-gradient(135deg, #c0392b, #8e44ad)',
  //   overlayStyle: {
  //     background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.55) 100%)',
  //   },
  // },
  // {
  //   id: 'fade',
  //   name: 'Fade',
  //   emoji: '🌫️',
  //   css: 'contrast(0.82) brightness(1.12) saturate(0.75)',
  //   bg: 'linear-gradient(135deg, #bdc3c7, #2c3e50)',
  //   overlayStyle: { background: 'rgba(255,255,255,0.08)' },
  // },
];

const STICKERS = ['👻', '🌟', '😎', '🔥', '💫', '🎉', '💜', '🤩', '🥳', '💥'];

type CameraMode = 'photo' | 'video';

interface CameraProps {
  onBack?: () => void;
}

export default function Camera({ onBack }: CameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<Filter>(FILTERS[0]);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [flash, setFlash] = useState(false);
  const [toast, setToast] = useState('');
  const [mode, setMode] = useState<CameraMode>('photo');
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [selectedSticker, setSelectedSticker] = useState<string | null>(null);
  const [showStickers, setShowStickers] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordTime, setRecordTime] = useState(0);
  const recordIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const startCamera = useCallback(async (facing: 'user' | 'environment') => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
    }
    setCameraReady(false);
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facing,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setCameraReady(true);
        };
      }
    } catch (err) {
      console.error(err);
      setCameraError('Camera access denied. Please allow camera permissions and refresh.');
    }
  }, []);

  useEffect(() => {
    startCamera(facingMode);
    return () => {
      streamRef.current?.getTracks().forEach(t => t.stop());
    };
  }, [facingMode, startCamera]);

  const handleFlip = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
    showToast('Camera flipped');
  };

  const handleShutter = () => {
    setFlash(true);
    setTimeout(() => setFlash(false), 400);
    showToast('📸 Snap saved!');
  };

  const handleRecord = () => {
    if (!isRecording) {
      setIsRecording(true);
      setRecordTime(0);
      recordIntervalRef.current = setInterval(() => setRecordTime(t => t + 1), 1000);
      showToast('🔴 Recording...');
    } else {
      setIsRecording(false);
      if (recordIntervalRef.current) clearInterval(recordIntervalRef.current);
      showToast(`✅ Video saved (${recordTime}s)`);
      setRecordTime(0);
    }
  };

  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`;

  return (
    <div className="camera-page">
      {/* Video feed */}
      <div className="camera-video-wrap">
        {/* Actual video */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="camera-video"
          style={{
            filter: selectedFilter.css,
            transform: facingMode === 'user' ? 'scaleX(-1)' : 'none',
            transition: 'filter 0.4s ease',
          }}
        />

        {/* Filter color overlay */}
        {selectedFilter.overlayStyle && (
          <div className="filter-overlay" style={selectedFilter.overlayStyle} />
        )}

        {/* Sticker overlay */}
        {selectedSticker && (
          <div className="sticker-overlay" style={{ fontSize: '6rem', pointerEvents: 'none', textShadow: '0 0 30px rgba(0,0,0,0.5)' }}>
            {selectedSticker}
          </div>
        )}

        {/* Flash */}
        {flash && <div className="flash-effect" />}

        {/* Camera not ready */}
        {!cameraReady && !cameraError && (
          <div style={{
            position: 'absolute', inset: 0,
            background: '#000',
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            gap: '1rem',
          }}>
            <div style={{
              width: '56px', height: '56px',
              border: '3px solid #FFFC00',
              borderRadius: '50%',
              borderTopColor: 'transparent',
              animation: 'spin 0.8s linear infinite',
            }}/>
            <span style={{ color: '#888', fontSize: '0.85rem' }}>Starting camera…</span>
          </div>
        )}

        {cameraError && (
          <div style={{
            position: 'absolute', inset: 0,
            background: '#000',
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            gap: '1rem',
            padding: '2rem',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '3rem' }}>📷</div>
            <p style={{ color: '#ff6b6b', fontSize: '0.9rem', lineHeight: 1.5 }}>{cameraError}</p>
            <button
              onClick={() => startCamera(facingMode)}
              style={{ background: '#FFFC00', color: '#000', border: 'none', borderRadius: '10px', padding: '0.6rem 1.5rem', fontWeight: 700, cursor: 'pointer' }}
            >
              Try Again
            </button>
          </div>
        )}

        {/* Recording indicator */}
        {isRecording && (
          <div style={{
            position: 'absolute',
            top: '4rem',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(0,0,0,0.6)',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: '50px',
            padding: '0.4rem 0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            zIndex: 25,
            backdropFilter: 'blur(10px)',
          }}>
            <div style={{ width: '8px', height: '8px', background: '#ff0000', borderRadius: '50%', animation: 'pulse 1s ease-in-out infinite' }}/>
            <span style={{ color: '#fff', fontSize: '0.8rem', fontWeight: 700 }}>{formatTime(recordTime)}</span>
          </div>
        )}

        {/* TOP BAR */}
        <div className="camera-top-bar">
          {/* Back */}
          <button className="camera-icon-btn" onClick={onBack} title="Back">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
          </button>

          {/* Center: Mode toggle */}
          <div className="mode-toggle">
            {(['photo', 'video'] as const).map(m => (
              <div key={m} className={`mode-btn ${mode === m ? 'active' : ''}`} onClick={() => setMode(m)}>
                {m === 'photo' ? '📸 Photo' : '🎬 Video'}
              </div>
            ))}
          </div>

          {/* Flip */}
          <button className="camera-icon-btn" onClick={handleFlip} title="Flip Camera">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="1 4 1 10 7 10"/><polyline points="23 20 23 14 17 14"/><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"/></svg>
          </button>
        </div>

        {/* STICKER PANEL */}
        {showStickers && (
          <div style={{
            position: 'absolute',
            bottom: '220px',
            left: '1rem',
            right: '1rem',
            background: 'rgba(0,0,0,0.75)',
            backdropFilter: 'blur(20px)',
            borderRadius: '20px',
            border: '1px solid rgba(255,255,255,0.1)',
            padding: '1rem',
            zIndex: 25,
          }}>
            <p style={{ fontSize: '0.7rem', color: '#888', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.75rem', fontWeight: 700 }}>Stickers</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <button
                onClick={() => { setSelectedSticker(null); setShowStickers(false); }}
                style={{ background: selectedSticker === null ? '#FFFC00' : '#222', border: '1px solid #333', borderRadius: '10px', padding: '0.5rem 0.75rem', cursor: 'pointer', color: selectedSticker === null ? '#000' : '#fff', fontWeight: 700, fontSize: '0.75rem' }}
              >
                None
              </button>
              {STICKERS.map(s => (
                <button
                  key={s}
                  onClick={() => { setSelectedSticker(s); setShowStickers(false); }}
                  style={{
                    background: selectedSticker === s ? 'rgba(255,252,0,0.2)' : '#222',
                    border: `1.5px solid ${selectedSticker === s ? '#FFFC00' : '#333'}`,
                    borderRadius: '10px',
                    padding: '0.5rem',
                    fontSize: '1.4rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* FILTER STRIP */}
        <div className="filters-container">
          <div className="filters-label">{selectedFilter.name}</div>
          <div className="filters-scroll">
            {FILTERS.map(filter => (
              <div key={filter.id} className="filter-item-wrap">
                <div
                  className={`filter-circle ${selectedFilter.id === filter.id ? 'selected' : ''}`}
                  style={{ background: filter.bg }}
                  onClick={() => setSelectedFilter(filter)}
                  title={filter.name}
                >
                  <span style={{ fontSize: '1.6rem', zIndex: 1 }}>{filter.emoji}</span>
                </div>
                <span className={`filter-name ${selectedFilter.id === filter.id ? 'selected-name' : ''}`}>
                  {filter.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* BOTTOM BAR */}
        <div className="camera-bottom-bar">
          {/* Gallery / sticker btn */}
          <button
            className="camera-icon-btn"
            onClick={() => setShowStickers(!showStickers)}
            title="Stickers"
            style={{ borderColor: showStickers ? 'rgba(255,252,0,0.5)' : undefined }}
          >
            <span style={{ fontSize: '1.1rem' }}>😊</span>
          </button>

          {/* Shutter */}
          {mode === 'photo' ? (
            <button className="shutter-btn" onClick={handleShutter} title="Take Photo" />
          ) : (
            <button
              onClick={handleRecord}
              style={{
                width: '74px', height: '74px',
                borderRadius: '50%',
                background: 'transparent',
                border: `4px solid ${isRecording ? '#ff0000' : '#fff'}`,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s',
              }}
            >
              <div style={{
                width: isRecording ? '22px' : '38px',
                height: isRecording ? '22px' : '38px',
                background: isRecording ? '#ff0000' : '#fff',
                borderRadius: isRecording ? '4px' : '50%',
                transition: 'all 0.2s ease',
              }}/>
            </button>
          )}

          {/* Flash toggle */}
          <button className="camera-icon-btn" title="Effects" onClick={() => showToast('✨ Effect applied!')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
          </button>
        </div>
      </div>

      {/* Toast */}
      {toast && <div className="toast">{toast}</div>}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }
      `}</style>
    </div>
  );
}
