import React, { useRef, useEffect, useState, useCallback } from 'react';
import { applyFilter, listFilters } from '../api/filters';

interface Filter {
  id: string;
  name: string;
  emoji: string;
  css: string;
  bg: string;
  serverKey: string | null;
  sticker?: string;
  overlayStyle?: React.CSSProperties;
}

const FILTER_META: Record<string, Pick<Filter, 'name' | 'emoji' | 'bg'>> = {
  black_and_white: {
    name: 'B&W',
    emoji: '🎬',
    bg: 'linear-gradient(135deg, #232526, #414345)',
  },
  cartoon: {
    name: 'Cartoon',
    emoji: '🖍️',
    bg: 'linear-gradient(135deg, #ff6a00, #ffd200)',
  },
  pop_art: {
    name: 'Pop Art',
    emoji: '🎨',
    bg: 'linear-gradient(135deg, #ff4b1f, #ff9068)',
  },
  retro: {
    name: 'Retro',
    emoji: '📼',
    bg: 'linear-gradient(135deg, #ee0979, #ff6a00)',
  },
  watercolor: {
    name: 'Watercolor',
    emoji: '💧',
    bg: 'linear-gradient(135deg, #8EC5FC, #E0C3FC)',
  },
  ascii_art: {
    name: 'ASCII',
    emoji: '🔤',
    bg: 'linear-gradient(135deg, #1c1c1c, #3a3a3a)',
  },
  pencil_sketch: {
    name: 'Sketch',
    emoji: '✏️',
    bg: 'linear-gradient(135deg, #cfd9df, #e2ebf0)',
  },
};

const FILTER_ORDER = [
  'black_and_white',
  'cartoon',
  'pop_art',
  'retro',
  'watercolor',
  'ascii_art',
  'pencil_sketch',
];

const NORMAL_FILTER: Filter = {
  id: 'none',
  name: 'Normal',
  emoji: '🌟',
  css: 'none',
  bg: 'linear-gradient(135deg, #1a1a1a, #333)',
  serverKey: null,
};

const FALLBACK_FILTERS: Filter[] = [
  NORMAL_FILTER,
  ...FILTER_ORDER.map((key) => ({
    id: key,
    serverKey: key,
    name: FILTER_META[key]?.name ?? key,
    emoji: FILTER_META[key]?.emoji ?? '✨',
    bg: FILTER_META[key]?.bg ?? 'linear-gradient(135deg, #1a1a1a, #444)',
    css: 'none',
  })),
];

const STICKERS = ['👻', '🌟', '😎', '🔥', '💫', '🎉', '💜', '🤩', '🥳', '💥'];
const ASCII_CHARS = '@%#*+=-:. ';

type PreviewData =
  | { type: 'image'; imageUrl: string; filterName: string }
  | { type: 'ascii'; ascii: string; filterName: string };

interface CameraProps {
  onBack?: () => void;
  onSave?: (payload: {
    name: string;
    filterName?: string | null;
    isAscii: boolean;
    asciiText?: string | null;
    imageB64?: string | null;
  }) => Promise<void>;
}

export default function Camera({ onBack, onSave }: CameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const uploadedImageRef = useRef<HTMLImageElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [filters, setFilters] = useState<Filter[]>(FALLBACK_FILTERS);
  const [selectedFilter, setSelectedFilter] = useState<Filter>(FALLBACK_FILTERS[0]);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [flash, setFlash] = useState(false);
  const [toast, setToast] = useState('');
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [selectedSticker, setSelectedSticker] = useState<string | null>(null);
  const [showStickers, setShowStickers] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [preview, setPreview] = useState<PreviewData | null>(null);
  const [lastCaptured, setLastCaptured] = useState<string | null>(null);
  const [liveError, setLiveError] = useState('');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadReady, setUploadReady] = useState(false);
  const liveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const liveRequestRef = useRef(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  }, []);

  const clearUpload = useCallback(() => {
    setUploadedImage(null);
    setUploadReady(false);
    setPreview(null);
    setLastCaptured(null);
    setLiveError('');
  }, []);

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

  useEffect(() => {
    let isActive = true;

    const loadFilters = async () => {
      try {
        const serverFilters = await listFilters();
        const ordered = FILTER_ORDER.filter((key) => serverFilters.includes(key));
        const extras = serverFilters.filter((key) => !FILTER_ORDER.includes(key));
        const mapped = [...ordered, ...extras].map((key) => ({
          id: key,
          serverKey: key,
          name: FILTER_META[key]?.name ?? key.replace(/_/g, ' '),
          emoji: FILTER_META[key]?.emoji ?? '✨',
          bg: FILTER_META[key]?.bg ?? 'linear-gradient(135deg, #1a1a1a, #444)',
          css: 'none',
        }));
        const nextFilters = [NORMAL_FILTER, ...mapped];
        if (isActive) {
          setFilters(nextFilters);
          setSelectedFilter((prev) => nextFilters.find((f) => f.id === prev.id) ?? nextFilters[0]);
        }
      } catch (error) {
        console.error(error);
        showToast('Failed to load filters');
      }
    };

    loadFilters();
    return () => {
      isActive = false;
    };
  }, [showToast]);

  const handleFlip = () => {
    if (uploadedImage) {
      clearUpload();
      showToast('Back to camera');
      return;
    }
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
    showToast('Camera flipped');
  };

  const captureFrame = useCallback(() => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      return null;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return null;
    }

    if (facingMode === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.9);
  }, [facingMode]);

  const captureCanvasPreview = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return null;
    }
    try {
      return canvas.toDataURL('image/jpeg', 0.9);
    } catch {
      return null;
    }
  }, []);

  const captureFrameForLive = useCallback((maxWidth: number) => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      return null;
    }

    const scale = Math.min(1, maxWidth / video.videoWidth);
    const width = Math.round(video.videoWidth * scale);
    const height = Math.round(video.videoHeight * scale);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return null;
    }

    if (facingMode === 'user') {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, 0, 0, width, height);
    return canvas.toDataURL('image/jpeg', 0.75);
  }, [facingMode]);

  const handleShutter = async () => {
    setFlash(true);
    setTimeout(() => setFlash(false), 400);
    const frame = uploadedImage ?? captureFrame();
    if (!frame) {
      showToast('Camera not ready');
      return;
    }

    setLastCaptured(frame);

    if (uploadedImage) {
      if (selectedFilter.serverKey === 'ascii_art') {
        setIsApplying(true);
        try {
          const response = await applyFilter({
            image_b64: frame,
            filter: selectedFilter.serverKey,
            options: { new_width: 120 },
          });
          setPreview({
            type: 'ascii',
            ascii: response.ascii ?? '',
            filterName: selectedFilter.name,
          });
        } catch (error) {
          console.error(error);
          showToast('Failed to apply filter');
        } finally {
          setIsApplying(false);
        }
      } else {
        const previewImage = captureCanvasPreview() ?? frame;
        setPreview({ type: 'image', imageUrl: previewImage, filterName: selectedFilter.name });
      }
      showToast('Preview ready');
      return;
    }

    if (!selectedFilter.serverKey) {
      setPreview({ type: 'image', imageUrl: frame, filterName: selectedFilter.name });
      showToast('📸 Snap captured!');
      return;
    }

    setIsApplying(true);
    try {
      const response = await applyFilter({
        image_b64: frame,
        filter: selectedFilter.serverKey,
        options: selectedFilter.serverKey === 'ascii_art' ? { new_width: 120 } : undefined,
      });

      if (response.output_type === 'text') {
        setPreview({
          type: 'ascii',
          ascii: response.ascii ?? '',
          filterName: selectedFilter.name,
        });
      } else {
        const imageUrl = response.image_b64
          ? `data:image/jpeg;base64,${response.image_b64}`
          : frame;
        setPreview({ type: 'image', imageUrl, filterName: selectedFilter.name });
      }
      showToast('✨ Filter applied!');
    } catch (error) {
      console.error(error);
      showToast('Failed to apply filter');
    } finally {
      setIsApplying(false);
    }
  };

  const handleSaveUpload = async () => {
    if (!uploadedImage) {
      return;
    }
    if (!onSave) {
      showToast('Sign in to save');
      return;
    }

    setIsApplying(true);
    try {
      if (!selectedFilter.serverKey) {
        await onSave({
          name: 'Uploaded Snap',
          filterName: 'none',
          isAscii: false,
          asciiText: null,
          imageB64: uploadedImage,
        });
        showToast('Saved to profile');
        return;
      }

      const response = await applyFilter({
        image_b64: uploadedImage,
        filter: selectedFilter.serverKey,
        options: selectedFilter.serverKey === 'ascii_art' ? { new_width: 120 } : undefined,
      });

      if (response.output_type === 'text') {
        await onSave({
          name: 'Uploaded ASCII',
          filterName: selectedFilter.serverKey,
          isAscii: true,
          asciiText: response.ascii ?? '',
          imageB64: uploadedImage,
        });
      } else {
        const imageUrl = response.image_b64
          ? `data:image/jpeg;base64,${response.image_b64}`
          : uploadedImage;
        await onSave({
          name: 'Uploaded Snap',
          filterName: selectedFilter.serverKey,
          isAscii: false,
          asciiText: null,
          imageB64: imageUrl,
        });
      }

      showToast('Saved to profile');
    } catch (error) {
      console.error(error);
      showToast('Save failed');
    } finally {
      setIsApplying(false);
    }
  };

  useEffect(() => {
    if (!uploadedImage) {
      uploadedImageRef.current = null;
      setUploadReady(false);
      return;
    }

    const img = new Image();
    img.onload = () => {
      uploadedImageRef.current = img;
      setUploadReady(true);
    };
    img.src = uploadedImage;
  }, [uploadedImage]);

  const applyClientFilter = useCallback((imageData: ImageData, filterKey: string | null) => {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;

    const clamp = (value: number) => Math.max(0, Math.min(255, value));

    if (!filterKey || filterKey === 'none') {
      return;
    }

    if (filterKey === 'black_and_white') {
      for (let i = 0; i < data.length; i += 4) {
        const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        const contrasted = clamp((gray - 128) * 1.25 + 128);
        data[i] = contrasted;
        data[i + 1] = contrasted;
        data[i + 2] = contrasted;
      }
      return;
    }

    if (filterKey === 'pop_art') {
      const levels = 4;
      const step = 256 / levels;
      for (let i = 0; i < data.length; i += 4) {
        data[i] = clamp(Math.floor(data[i] / step) * step + step / 2);
        data[i + 1] = clamp(Math.floor(data[i + 1] / step) * step + step / 2);
        data[i + 2] = clamp(Math.floor(data[i + 2] / step) * step + step / 2);
      }
      return;
    }

    if (filterKey === 'retro') {
      const cx = width / 2;
      const cy = height / 2;
      const maxDist = Math.sqrt(cx * cx + cy * cy);
      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const idx = (y * width + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const sepiaR = clamp(r * 0.393 + g * 0.769 + b * 0.189);
          const sepiaG = clamp(r * 0.349 + g * 0.686 + b * 0.168);
          const sepiaB = clamp(r * 0.272 + g * 0.534 + b * 0.131);
          const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
          const darken = 1 - (dist / maxDist) * 0.6;
          data[idx] = clamp(sepiaR * darken);
          data[idx + 1] = clamp(sepiaG * darken);
          data[idx + 2] = clamp(sepiaB * darken);
        }
      }
      return;
    }

    if (filterKey === 'cartoon') {
      const levels = 6;
      const step = 256 / levels;
      const threshold = 45;
      const lum = new Uint8Array(width * height);
      for (let i = 0; i < data.length; i += 4) {
        lum[i / 4] = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) | 0;
      }
      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const idx = (y * width + x) * 4;
          const current = lum[y * width + x];
          const right = lum[y * width + Math.min(width - 1, x + 1)];
          const down = lum[Math.min(height - 1, y + 1) * width + x];
          const edge = Math.abs(current - right) + Math.abs(current - down);
          if (edge > threshold) {
            data[idx] = 0;
            data[idx + 1] = 0;
            data[idx + 2] = 0;
          } else {
            data[idx] = clamp(Math.floor(data[idx] / step) * step + step / 2);
            data[idx + 1] = clamp(Math.floor(data[idx + 1] / step) * step + step / 2);
            data[idx + 2] = clamp(Math.floor(data[idx + 2] / step) * step + step / 2);
          }
        }
      }
      return;
    }

    if (filterKey === 'watercolor') {
      const levels = 8;
      const step = 256 / levels;
      const copy = new Uint8ClampedArray(data);
      for (let y = 1; y < height - 1; y += 1) {
        for (let x = 1; x < width - 1; x += 1) {
          const idx = (y * width + x) * 4;
          let r = 0;
          let g = 0;
          let b = 0;
          for (let ky = -1; ky <= 1; ky += 1) {
            for (let kx = -1; kx <= 1; kx += 1) {
              const ni = ((y + ky) * width + (x + kx)) * 4;
              r += copy[ni];
              g += copy[ni + 1];
              b += copy[ni + 2];
            }
          }
          r = r / 9;
          g = g / 9;
          b = b / 9;
          data[idx] = clamp(Math.floor(r / step) * step + step / 2 + (Math.random() * 10 - 5));
          data[idx + 1] = clamp(Math.floor(g / step) * step + step / 2 + (Math.random() * 10 - 5));
          data[idx + 2] = clamp(Math.floor(b / step) * step + step / 2 + (Math.random() * 10 - 5));
        }
      }
      return;
    }

    if (filterKey === 'pencil_sketch') {
      const lum = new Uint8Array(width * height);
      for (let i = 0; i < data.length; i += 4) {
        lum[i / 4] = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) | 0;
      }
      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const idx = (y * width + x) * 4;
          const current = lum[y * width + x];
          const right = lum[y * width + Math.min(width - 1, x + 1)];
          const down = lum[Math.min(height - 1, y + 1) * width + x];
          const edge = Math.abs(current - right) + Math.abs(current - down);
          const shade = clamp(255 - edge * 2.2);
          data[idx] = shade;
          data[idx + 1] = shade;
          data[idx + 2] = shade;
        }
      }
    }
  }, []);

  const renderAsciiToCanvas = useCallback((ctx: CanvasRenderingContext2D, imageData: ImageData) => {
    const width = imageData.width;
    const height = imageData.height;
    const cols = 80;
    const rows = Math.max(1, Math.floor((height / width) * cols * 0.5));
    const fontSize = Math.max(6, Math.floor(height / rows));
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#00ff8a';
    ctx.font = `${fontSize}px "Courier New", monospace`;

    for (let y = 0; y < rows; y += 1) {
      let line = '';
      const srcY = Math.min(height - 1, Math.floor((y / rows) * height));
      for (let x = 0; x < cols; x += 1) {
        const srcX = Math.min(width - 1, Math.floor((x / cols) * width));
        const idx = (srcY * width + srcX) * 4;
        const brightness = 0.299 * imageData.data[idx] + 0.587 * imageData.data[idx + 1] + 0.114 * imageData.data[idx + 2];
        const charIndex = Math.min(ASCII_CHARS.length - 1, Math.floor((brightness / 255) * (ASCII_CHARS.length - 1)));
        line += ASCII_CHARS[ASCII_CHARS.length - 1 - charIndex];
      }
      ctx.fillText(line, 0, (y + 1) * fontSize);
    }
  }, []);

  useEffect(() => {
    if (preview) {
      return;
    }

    if (!uploadedImage && !selectedFilter.serverKey) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    let isActive = true;

    const drawFrame = (source: CanvasImageSource, width: number, height: number, mirror: boolean) => {
      canvas.width = width;
      canvas.height = height;
      ctx.save();
      if (mirror) {
        ctx.translate(width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(source, 0, 0, width, height);
      ctx.restore();
      const imageData = ctx.getImageData(0, 0, width, height);
      if (selectedFilter.serverKey === 'ascii_art') {
        renderAsciiToCanvas(ctx, imageData);
      } else {
        applyClientFilter(imageData, selectedFilter.serverKey);
        ctx.putImageData(imageData, 0, 0);
      }
    };

    const loop = () => {
      if (!isActive || liveRequestRef.current) {
        return;
      }

      const video = videoRef.current;
      if (!uploadedImage && (!video || !video.videoWidth || !video.videoHeight)) {
        return;
      }

      liveRequestRef.current = true;
      try {
        const targetWidth = selectedFilter.serverKey === 'ascii_art' ? 320 : 480;
        if (uploadedImage && uploadReady && uploadedImageRef.current) {
          const img = uploadedImageRef.current;
          const scale = Math.min(1, targetWidth / img.width);
          drawFrame(img, Math.floor(img.width * scale), Math.floor(img.height * scale), false);
        } else if (video) {
          const scale = Math.min(1, targetWidth / video.videoWidth);
          const width = Math.floor(video.videoWidth * scale);
          const height = Math.floor(video.videoHeight * scale);
          drawFrame(video, width, height, facingMode === 'user');
        }
        setLiveError('');
      } catch (error) {
        console.error(error);
        setLiveError('Live preview failed');
      } finally {
        liveRequestRef.current = false;
        if (isActive) {
          liveTimeoutRef.current = setTimeout(loop, 1000 / 15);
        }
      }
    };

    loop();
    return () => {
      isActive = false;
      if (liveTimeoutRef.current) {
        clearTimeout(liveTimeoutRef.current);
        liveTimeoutRef.current = null;
      }
      liveRequestRef.current = false;
    };
  }, [
    applyClientFilter,
    facingMode,
    preview,
    renderAsciiToCanvas,
    selectedFilter.serverKey,
    uploadReady,
    uploadedImage,
  ]);

  useEffect(() => {
    if (preview) {
      return;
    }

    if (selectedFilter.serverKey === 'ascii_art') {
      showToast('ASCII preview may be slower');
    }
  }, [preview, selectedFilter.serverKey, showToast]);

  return (
    <div className="camera-page">
      {/* Video feed */}
      <div className="camera-video-wrap">
        {/* Actual video */}
        {!uploadedImage && (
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
        )}

        <canvas
          ref={canvasRef}
          className="camera-canvas"
          style={{
            opacity: uploadedImage || selectedFilter.serverKey ? 1 : 0,
          }}
        />

        {liveError && (
          <div style={{
            position: 'absolute',
            top: '5.25rem',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(0,0,0,0.6)',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: '50px',
            padding: '0.35rem 0.75rem',
            fontSize: '0.7rem',
            color: '#ff6b6b',
            zIndex: 26,
          }}>
            {liveError}
          </div>
        )}

        {isApplying && (
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 40,
          }}>
            <div style={{
              width: '56px',
              height: '56px',
              border: '3px solid #FFFC00',
              borderRadius: '50%',
              borderTopColor: 'transparent',
              animation: 'spin 0.8s linear infinite',
            }}/>
          </div>
        )}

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

        {/* TOP BAR */}
        <div className="camera-top-bar">
          {/* Back */}
          <button className="camera-icon-btn" onClick={onBack} title="Back">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
          </button>

          {/* Center: Upload */}
          <label className="mode-toggle" style={{ cursor: 'pointer' }}>
            <span className="mode-btn active">⬆️ Upload</span>
            <input
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) {
                  return;
                }
                if (file.size > 4 * 1024 * 1024) {
                  showToast('Image too large (4MB max)');
                  return;
                }
                const reader = new FileReader();
                reader.onload = () => {
                  if (typeof reader.result === 'string') {
                    setUploadedImage(reader.result);
                    setPreview(null);
                    setLastCaptured(reader.result);
                    setLiveError('');
                  }
                };
                reader.readAsDataURL(file);
              }}
            />
          </label>

          {/* Flip / Clear upload */}
          <button
            className="camera-icon-btn"
            onClick={handleFlip}
            title={uploadedImage ? 'Back to Camera' : 'Flip Camera'}
          >
            {uploadedImage ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="1 4 1 10 7 10"/><polyline points="23 20 23 14 17 14"/><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"/></svg>
            )}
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
            {filters.map(filter => (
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
          <button
            className="shutter-btn"
            onClick={handleShutter}
            title={uploadedImage ? 'Capture disabled for uploads' : 'Take Photo'}
            disabled={Boolean(uploadedImage)}
            style={uploadedImage ? { opacity: 0.4, cursor: 'not-allowed' } : undefined}
          />

          {uploadedImage ? (
            <button className="camera-icon-btn" title="Save Upload" onClick={handleSaveUpload}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
            </button>
          ) : (
            <button className="camera-icon-btn" title="Effects" onClick={() => showToast('✨ Effect applied!')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
            </button>
          )}
        </div>
      </div>

      {preview && (
        <div className="snap-preview">
          {preview.type === 'image' ? (
            <img src={preview.imageUrl} alt={`${preview.filterName} preview`} />
          ) : (
            <pre className="ascii-preview">{preview.ascii}</pre>
          )}
          <div className="snap-preview-bar">
            <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>{preview.filterName}</div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                className="camera-icon-btn"
                onClick={async () => {
                  if (uploadedImage) {
                    await handleSaveUpload();
                    return;
                  }
                  if (!onSave) {
                    showToast('Sign in to save');
                    return;
                  }
                  try {
                    await onSave({
                      name: `${preview.filterName} Snap`,
                      filterName: selectedFilter.serverKey ?? 'none',
                      isAscii: preview.type === 'ascii',
                      asciiText: preview.type === 'ascii' ? preview.ascii : null,
                      imageB64: preview.type === 'image'
                        ? preview.imageUrl
                        : lastCaptured,
                    });
                    showToast('Saved to profile');
                  } catch (error) {
                    console.error(error);
                    showToast('Save failed');
                  }
                }}
                title="Save to Profile"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
              </button>
              {preview.type === 'ascii' && (
                <button
                  className="camera-icon-btn"
                  onClick={() => {
                    navigator.clipboard?.writeText(preview.ascii);
                    showToast('ASCII copied');
                  }}
                  title="Copy ASCII"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                </button>
              )}
              <button
                className="camera-icon-btn"
                onClick={() => setPreview(null)}
                title="Close Preview"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && <div className="toast">{toast}</div>}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }
      `}</style>
    </div>
  );
}
