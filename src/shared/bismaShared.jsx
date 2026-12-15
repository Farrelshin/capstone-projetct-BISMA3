import React, { useState, useEffect, useMemo } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Eye,
  Calendar,
  User,
  Share2,
  MessageSquare,
  Send,
  Trophy,
  Award,
  X,
  AlertCircle,
  ExternalLink,
  MapPin,
  Phone,
  Mail,
  ChevronRight,
  Trash2,
  Maximize2,
  Minimize2,
  Globe,
  ShieldCheck,
  Pencil,
  FileText,
  Music,
  Download,
} from 'lucide-react';

// ============================================================================
// LOCAL MEDIA STORAGE (IndexedDB) & UNIVERSAL FORMAT RESOLVER
// ============================================================================

const MEDIA_DB_NAME = 'bisma3_media_db';
const MEDIA_STORE_NAME = 'media_files';
const localMediaCache = new Map();

function openMediaDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(MEDIA_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(MEDIA_STORE_NAME)) {
        db.createObjectStore(MEDIA_STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveLocalMediaFile(file) {
  const id = `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const objectUrl = URL.createObjectURL(file);
  const record = {
    id,
    name: file.name,
    mimeType: file.type || '',
    size: file.size,
    blob: file,
  };
  localMediaCache.set(id, {
    url: objectUrl,
    name: record.name,
    mimeType: record.mimeType,
    size: record.size,
  });
  try {
    const db = await openMediaDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE_NAME, 'readwrite');
      tx.objectStore(MEDIA_STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback: in-memory cache still keeps objectUrl working for current session
  }
  return {
    mediaUrl: `localmedia://${id}`,
    objectUrl,
    name: record.name,
    mimeType: record.mimeType,
    size: record.size,
  };
}

export async function getLocalMediaRecord(mediaUrl) {
  if (!mediaUrl || !mediaUrl.startsWith('localmedia://')) return null;
  const id = mediaUrl.slice('localmedia://'.length);
  if (localMediaCache.has(id)) {
    return localMediaCache.get(id);
  }
  try {
    const db = await openMediaDb();
    const record = await new Promise((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE_NAME, 'readonly');
      const req = tx.objectStore(MEDIA_STORE_NAME).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    if (record && record.blob) {
      const url = URL.createObjectURL(record.blob);
      const entry = {
        url,
        name: record.name,
        mimeType: record.mimeType,
        size: record.size,
      };
      localMediaCache.set(id, entry);
      return entry;
    }
  } catch {
    // ignore
  }
  return null;
}

export function useResolvedMedia(mediaUrl) {
  const isLocal = Boolean(mediaUrl && mediaUrl.startsWith('localmedia://'));
  const [resolved, setResolved] = useState(() => {
    if (isLocal) {
      const id = mediaUrl.slice('localmedia://'.length);
      return localMediaCache.get(id) || null;
    }
    return mediaUrl ? { url: mediaUrl, name: '', mimeType: '', size: 0 } : null;
  });

  useEffect(() => {
    let active = true;
    if (!mediaUrl) {
      setResolved(null);
      return undefined;
    }
    if (!mediaUrl.startsWith('localmedia://')) {
      setResolved({ url: mediaUrl, name: '', mimeType: '', size: 0 });
      return undefined;
    }
    const id = mediaUrl.slice('localmedia://'.length);
    if (localMediaCache.has(id)) {
      setResolved(localMediaCache.get(id));
      return undefined;
    }
    getLocalMediaRecord(mediaUrl).then((entry) => {
      if (active) setResolved(entry);
    });
    return () => {
      active = false;
    };
  }, [mediaUrl]);

  return resolved;
}

export function formatFileSize(bytes = 0) {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function detectMediaKind(file) {
  const name = (file?.name || '').toLowerCase();
  const mime = (file?.type || '').toLowerCase();
  if (
    mime.startsWith('image/') ||
    /\.(jpg|jpeg|png|gif|webp|bmp|svg|avif|ico|tif|tiff|heic|heif)$/i.test(name)
  ) {
    return 'photo';
  }
  if (
    mime.startsWith('video/') ||
    /\.(mp4|webm|ogg|ogv|mov|mkv|avi|m4v|3gp|flv|wmv|mpeg|mpg)$/i.test(name)
  ) {
    return 'video';
  }
  return 'file';
}

// ============================================================================
// 4 OFFICIAL LOGOS (Using attached PNGs in /public/logos/)
// ============================================================================

export function Bisma3Logo({ className = 'w-12 h-12' }) {
  return (
    <img
      src="/logos/bisma3.png"
      alt="Logo BISMA 3 SMA Negeri 3 Metro"
      className={`${className} object-contain`}
    />
  );
}

export function Sman3Logo({ className = 'w-16 h-16' }) {
  return (
    <img
      src="/logos/sman3.png"
      alt="Logo SMA Negeri 3 Metro"
      className={`${className} object-contain`}
    />
  );
}

export function FikomUmMetroLogo({ className = 'w-16 h-16' }) {
  return (
    <img
      src="/logos/fikom.png"
      alt="Logo Fakultas Ilmu Komputer (FIKOM) UM Metro"
      className={`${className} object-contain`}
    />
  );
}

export function UmMetroLogo({ className = 'w-16 h-16' }) {
  return (
    <img
      src="/logos/ummetro.png"
      alt="Logo Universitas Muhammadiyah Metro"
      className={`${className} object-contain`}
    />
  );
}

// ============================================================================
// EDITORIAL VISUALS & INTERACTIVE VIDEO PLAYER
// ============================================================================

export const VISUAL_THEMES = {
  olympiad: { bgFrom: '#0A2342', bgTo: '#1E4E8C', accent: '#F2B94B', motif: 'trophy' },
  paskibra: { bgFrom: '#112D4E', bgTo: '#7A1C24', accent: '#F2B94B', motif: 'flag' },
  robotics: { bgFrom: '#07172C', bgTo: '#155E75', accent: '#F2B94B', motif: 'circuit' },
  cinematography: { bgFrom: '#141E30', bgTo: '#243B55', accent: '#F2B94B', motif: 'camera' },
  basketball: { bgFrom: '#112D4E', bgTo: '#9A3412', accent: '#F2B94B', motif: 'sports' },
  library: { bgFrom: '#0F2942', bgTo: '#2C5282', accent: '#F2B94B', motif: 'book' },
  environment: { bgFrom: '#0A2342', bgTo: '#14532D', accent: '#F2B94B', motif: 'leaf' },
  ceremony: { bgFrom: '#0A2342', bgTo: '#312E81', accent: '#F2B94B', motif: 'megaphone' },
};

export function BuiltInEditorialScene({
  themeKey = 'olympiad',
  title = '',
  className = 'w-full h-full',
}) {
  const theme = VISUAL_THEMES[themeKey] || VISUAL_THEMES.olympiad;
  const gradId = `scene-${themeKey}-${title.length}`;

  return (
    <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" className={className}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={theme.bgFrom} />
          <stop offset="100%" stopColor={theme.bgTo} />
        </linearGradient>
        <pattern id={`grid-${gradId}`} width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="800" height="450" fill={`url(#${gradId})`} />
      <rect width="800" height="450" fill={`url(#grid-${gradId})`} />

      <circle cx="660" cy="95" r="140" fill={theme.accent} opacity="0.12" />
      <circle cx="130" cy="380" r="170" fill="#FFFFFF" opacity="0.05" />
      <path d="M0 370 Q260 310 520 385 T800 340 L800 450 L0 450 Z" fill="rgba(7,23,44,0.45)" />

      {theme.motif === 'trophy' && (
        <g transform="translate(400, 195)">
          <circle cx="0" cy="0" r="92" fill="rgba(242,185,75,0.12)" stroke="#F2B94B" strokeWidth="2" strokeDasharray="6 6" />
          <path d="M-40 -42 H40 V-6 C40 22 20 40 0 44 C-20 40 -40 22 -40 -6 Z" fill="#F2B94B" />
          <path d="M-40 -32 H-62 C-62 -4 -48 12 -32 14" fill="none" stroke="#F6C96B" strokeWidth="8" strokeLinecap="round" />
          <path d="M40 -32 H62 C62 -4 48 12 32 14" fill="none" stroke="#F6C96B" strokeWidth="8" strokeLinecap="round" />
          <rect x="-10" y="42" width="20" height="26" fill="#D99B26" />
          <rect x="-34" y="68" width="68" height="14" rx="4" fill="#F2B94B" />
          <polygon points="0,-24 6,-9 22,-9 9,1 14,16 0,7 -14,16 -9,1 -22,-9 -6,-9" fill="#0A2342" />
        </g>
      )}

      {theme.motif === 'camera' && (
        <g transform="translate(400, 200)">
          <rect x="-82" y="-44" width="132" height="88" rx="14" fill="#112D4E" stroke="#F2B94B" strokeWidth="4" />
          <polygon points="56,-22 92,-40 92,40 56,22" fill="#F2B94B" />
          <circle cx="-18" cy="0" r="24" fill="#0A2342" stroke="#F2B94B" strokeWidth="4" />
          <circle cx="-18" cy="0" r="10" fill="#38BDF8" opacity="0.8" />
          <circle cx="-54" cy="-22" r="6" fill="#EF4444" />
          <rect x="-66" y="-62" width="44" height="16" rx="4" fill="#F2B94B" />
        </g>
      )}

      {theme.motif === 'circuit' && (
        <g transform="translate(400, 200)">
          <rect x="-56" y="-56" width="112" height="112" rx="18" fill="#0A2342" stroke="#F2B94B" strokeWidth="4" />
          <rect x="-30" y="-30" width="60" height="60" rx="8" fill="#1B3F6B" stroke="#F6C96B" strokeWidth="2.5" />
          <circle cx="0" cy="0" r="12" fill="#F2B94B" />
          {[-35, 0, 35].map((offset) => (
            <React.Fragment key={offset}>
              <line x1={offset} y1="-56" x2={offset} y2="-86" stroke="#F2B94B" strokeWidth="4" strokeLinecap="round" />
              <line x1={offset} y1="56" x2={offset} y2="86" stroke="#F2B94B" strokeWidth="4" strokeLinecap="round" />
              <line x1="-56" y1={offset} x2="-86" y2={offset} stroke="#F2B94B" strokeWidth="4" strokeLinecap="round" />
              <line x1="56" y1={offset} x2="86" y2={offset} stroke="#F2B94B" strokeWidth="4" strokeLinecap="round" />
            </React.Fragment>
          ))}
        </g>
      )}

      {theme.motif === 'flag' && (
        <g transform="translate(400, 200)">
          <line x1="-50" y1="-78" x2="-50" y2="82" stroke="#F2B94B" strokeWidth="8" strokeLinecap="round" />
          <path d="M-46 -72 Q12 -90 70 -68 L70 -24 Q12 -46 -46 -28 Z" fill="#DC2626" />
          <path d="M-46 -28 Q12 -46 70 -24 L70 20 Q12 -2 -46 16 Z" fill="#FFFFFF" />
          <circle cx="-50" cy="-84" r="9" fill="#F2B94B" />
        </g>
      )}

      {theme.motif === 'sports' && (
        <g transform="translate(400, 200)">
          <circle cx="0" cy="0" r="64" fill="#EA580C" stroke="#F2B94B" strokeWidth="4" />
          <path d="M-64 0 H64 M0 -64 V64" stroke="#0A2342" strokeWidth="4" />
          <path d="M-44 -46 Q0 0 -44 46 M44 -46 Q0 0 44 46" fill="none" stroke="#0A2342" strokeWidth="4" />
        </g>
      )}

      {theme.motif === 'book' && (
        <g transform="translate(400, 200)">
          <path d="M-86 -44 Q-40 -52 0 -30 L0 54 Q-40 34 -86 42 Z" fill="#F8FAFC" />
          <path d="M86 -44 Q40 -52 0 -30 L0 54 Q40 34 86 42 Z" fill="#E2E8F0" />
          <line x1="0" y1="-32" x2="0" y2="58" stroke="#F2B94B" strokeWidth="6" strokeLinecap="round" />
          <line x1="-66" y1="-16" x2="-22" y2="-10" stroke="#112D4E" strokeWidth="4" strokeLinecap="round" />
          <line x1="-66" y1="2" x2="-22" y2="8" stroke="#112D4E" strokeWidth="4" strokeLinecap="round" />
          <line x1="22" y1="-10" x2="66" y2="-16" stroke="#112D4E" strokeWidth="4" strokeLinecap="round" />
          <line x1="22" y1="8" x2="66" y2="2" stroke="#112D4E" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {theme.motif === 'leaf' && (
        <g transform="translate(400, 200)">
          <path d="M-50 56 Q-60 -42 58 -60 Q64 46 -50 56 Z" fill="#22C55E" stroke="#F2B94B" strokeWidth="4" />
          <path d="M-58 64 Q-10 10 38 -36" fill="none" stroke="#0A2342" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}

      {theme.motif === 'megaphone' && (
        <g transform="translate(400, 200)">
          <polygon points="-64,-18 46,-62 46,62 -64,18" fill="#F2B94B" />
          <rect x="-78" y="-20" width="22" height="40" rx="6" fill="#FFFFFF" />
          <rect x="-50" y="18" width="18" height="44" rx="4" fill="#D99B26" />
          <path d="M64 -26 Q84 0 64 26" fill="none" stroke="#F2B94B" strokeWidth="6" strokeLinecap="round" />
          <path d="M82 -44 Q112 0 82 44" fill="none" stroke="#F6C96B" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}

      <g transform="translate(28, 28)">
        <rect x="0" y="0" width="150" height="30" rx="15" fill="rgba(10,35,66,0.75)" stroke="rgba(242,185,75,0.5)" />
        <circle cx="16" cy="15" r="5" fill="#F2B94B" />
        <text x="29" y="19" fill="#FFFFFF" fontSize="11.5" fontWeight="700" fontFamily="sans-serif">
          BISMA 3 MEDIA
        </text>
      </g>
    </svg>
  );
}

export function MediaThumbnail({
  mediaUrl,
  mediaType,
  mediaFileName,
  mediaFileSize,
  themeKey,
  title,
  className = 'w-full h-full object-cover',
}) {
  const [failed, setFailed] = useState(false);
  const resolved = useResolvedMedia(mediaUrl);

  useEffect(() => {
    setFailed(false);
  }, [mediaUrl]);

  const isBuiltin = !mediaUrl || mediaUrl.startsWith('sample://');
  const activeUrl = resolved?.url;
  const displayName = mediaFileName || resolved?.name || 'Lampiran Media';
  const ext = displayName.includes('.') ? displayName.split('.').pop().toUpperCase() : 'FILE';
  const mime = (resolved?.mimeType || '').toLowerCase();
  const isAudio =
    mime.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|aac|flac)$/i.test(displayName);

  if (mediaType === 'file') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-navy-900 via-navy-800 to-navy-950 flex flex-col items-center justify-center p-4 text-center text-white">
        <div className="w-14 h-14 rounded-2xl bg-gold-500/20 border border-gold-500/50 text-gold-400 flex items-center justify-center mb-2.5">
          {isAudio ? <Music className="w-7 h-7" /> : <FileText className="w-7 h-7" />}
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-gold-500 text-navy-950 text-[10px] font-extrabold tracking-wider mb-1">
          {ext}
        </span>
        <p className="text-xs font-bold text-slate-100 line-clamp-1 max-w-[90%]">{displayName}</p>
        {(mediaFileSize || resolved?.size) ? (
          <p className="text-[10px] text-slate-300 mt-0.5">
            {formatFileSize(mediaFileSize || resolved?.size)}
          </p>
        ) : null}
      </div>
    );
  }

  if (isBuiltin || failed || !activeUrl) {
    return <BuiltInEditorialScene themeKey={themeKey} title={title} className={className} />;
  }

  const looksLikeVideo =
    mediaType === 'video' ||
    mime.startsWith('video/') ||
    /\.(mp4|webm|ogg|ogv|mov|mkv|avi|m4v)(\?.*)?$/i.test(activeUrl) ||
    activeUrl.startsWith('data:video');

  if (looksLikeVideo) {
    return (
      <video
        src={activeUrl}
        muted
        playsInline
        preload="metadata"
        className={className}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <img
      src={activeUrl}
      alt={title}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

function parseDurationToSeconds(dur = '02:30') {
  const parts = dur.split(':').map((n) => parseInt(n, 10));
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    return parts[0] * 60 + parts[1];
  }
  return 150;
}

function formatSeconds(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function InteractiveVideoPlayer({ article }) {
  const resolved = useResolvedMedia(article.mediaUrl);
  const [nativeError, setNativeError] = useState(false);

  useEffect(() => {
    setNativeError(false);
  }, [article.id, article.mediaUrl]);

  const isLocal = Boolean(article.mediaUrl && article.mediaUrl.startsWith('localmedia://'));
  const isNativeVideo =
    article.mediaUrl &&
    !article.mediaUrl.startsWith('sample://') &&
    (isLocal ||
      /\.(mp4|webm|ogg|ogv|mov|mkv|avi|m4v)(\?.*)?$/i.test(article.mediaUrl) ||
      article.mediaUrl.startsWith('data:video'));

  const totalSec = useMemo(
    () => parseDurationToSeconds(article.duration || '02:45'),
    [article.duration]
  );
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setElapsed(0);
    setPlaying(true);
  }, [article.id]);

  useEffect(() => {
    if (!playing || isNativeVideo) return undefined;
    const timer = setInterval(() => {
      setElapsed((prev) => (prev + 1 >= totalSec ? 0 : prev + 1));
    }, 1000 / speed);
    return () => clearInterval(timer);
  }, [playing, totalSec, speed, isNativeVideo]);

  if (isNativeVideo) {
    const videoSrc = resolved?.url;
    const downloadName = article.mediaFileName || resolved?.name || 'video-bisma3';
    if (nativeError) {
      return (
        <div className="relative rounded-2xl overflow-hidden bg-navy-900 border border-navy-700 p-8 text-center text-white space-y-3">
          <p className="text-sm font-bold text-gold-400">
            Format video ({downloadName}) tidak didukung oleh pemutar browser secara langsung.
          </p>
          {videoSrc && (
            <a
              href={videoSrc}
              download={downloadName}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gold-500 hover:bg-gold-400 text-navy-950 text-xs font-extrabold"
            >
              <Download className="w-4 h-4" />
              <span>Unduh Video ({downloadName})</span>
            </a>
          )}
        </div>
      );
    }
    return (
      <div className="relative bg-black rounded-2xl overflow-hidden aspect-video shadow-inner">
        {videoSrc ? (
          <video
            src={videoSrc}
            controls
            autoPlay
            playsInline
            onError={() => setNativeError(true)}
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-slate-300">
            Memuat media lokal...
          </div>
        )}
      </div>
    );
  }

  const progressPct = Math.min(100, (elapsed / totalSec) * 100);
  const subtitleIndex = Math.floor((elapsed / totalSec) * 3);
  const subtitles = [
    `Liputan BISMA 3: ${article.title}`,
    `SMA Negeri 3 Metro — Jl. Naga No. 29, Metro Utara.`,
    `Terima kasih telah mendukung kreativitas & prestasi siswa SMAN 3 Komet.`,
  ];

  return (
    <div
      className={`relative rounded-2xl overflow-hidden bg-[#07172C] border border-navy-700 shadow-lg select-none ${
        expanded ? 'aspect-[16/10]' : 'aspect-video'
      }`}
    >
      <div
        className={`w-full h-full transition-transform duration-1000 ${
          playing ? 'scale-105' : 'scale-100'
        }`}
      >
        <BuiltInEditorialScene themeKey={article.themeKey} title={article.title} className="w-full h-full" />
      </div>

      <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2 bg-navy-950/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/15">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              playing ? 'bg-red-500 animate-pulse' : 'bg-slate-400'
            }`}
          />
          <span className="text-xs font-semibold text-white tracking-wide">
            {playing ? 'MEMUTAR VIDEO' : 'DIJEDA'}
          </span>
        </div>
        <span className="bg-gold-500 text-navy-950 text-xs font-extrabold px-2.5 py-1 rounded-full shadow">
          HD 1080p • {speed}x
        </span>
      </div>

      <button
        type="button"
        onClick={() => setPlaying((p) => !p)}
        aria-label={playing ? 'Jeda video' : 'Putar video'}
        className="absolute inset-0 flex items-center justify-center group"
      >
        <div
          className={`w-16 h-16 rounded-full bg-gold-500/95 text-navy-950 flex items-center justify-center shadow-2xl transition-all duration-200 ${
            playing
              ? 'opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100'
              : 'opacity-100 scale-100'
          }`}
        >
          {playing ? <Pause className="w-7 h-7 fill-current" /> : <Play className="w-7 h-7 fill-current ml-1" />}
        </div>
      </button>

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950 via-navy-950/90 to-transparent pt-10 pb-3 px-4">
        <p className="text-center text-xs sm:text-sm text-white/95 bg-black/50 backdrop-blur-sm rounded-lg px-3 py-1.5 mb-3 max-w-xl mx-auto border border-white/10">
          {subtitles[subtitleIndex] || subtitles[0]}
        </p>

        <input
          type="range"
          min={0}
          max={totalSec}
          value={elapsed}
          onChange={(e) => setElapsed(Number(e.target.value))}
          aria-label="Durasi video"
          className="w-full h-1.5 accent-[#F2B94B] cursor-pointer mb-2"
          style={{
            background: `linear-gradient(to right, #F2B94B ${progressPct}%, rgba(255,255,255,0.25) ${progressPct}%)`,
          }}
        />

        <div className="flex items-center justify-between text-white text-xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="hover:text-gold-400 transition-colors p-1"
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="hover:text-gold-400 transition-colors p-1"
            >
              {muted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <span className="font-mono text-slate-200">
              {formatSeconds(elapsed)} / {formatSeconds(totalSec)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSpeed((s) => (s === 1 ? 1.25 : s === 1.25 ? 1.5 : 1))}
              className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 font-semibold transition-colors"
            >
              {speed}x
            </button>
            <button
              type="button"
              onClick={() => setExpanded((ex) => !ex)}
              className="hover:text-gold-400 transition-colors p-1"
            >
              {expanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// CATEGORIES, SAMPLE DATA & STORAGE SYNC HOOK
// ============================================================================

export const CATEGORIES = [
  '#All',
  '#StudentAchievements',
  '#Announcements',
  '#DocumentationGallery',
];

export const CATEGORY_LABELS = {
  '#All': 'Semua Berita',
  '#StudentAchievements': 'Prestasi Siswa',
  '#Announcements': 'Pengumuman',
  '#DocumentationGallery': 'Galeri Kegiatan',
};

export const PRESET_MEDIA = [
  { label: 'Prestasi / Olimpiade', value: 'sample://olympiad', type: 'photo', themeKey: 'olympiad' },
  { label: 'Paskibra / Upacara', value: 'sample://paskibra', type: 'photo', themeKey: 'paskibra' },
  { label: 'KIR & Teknologi', value: 'sample://robotics', type: 'photo', themeKey: 'robotics' },
  { label: 'Video Cinematography', value: 'sample://cinematography', type: 'video', themeKey: 'cinematography' },
  { label: 'Video Basket TIMET', value: 'sample://basketball', type: 'video', themeKey: 'basketball' },
];

export const INITIAL_ARTICLES = [
  {
    id: 'art-1',
    title: 'Tim KIR SMAN 3 Metro Raih Juara 1 Nasional Lomba Inovasi Teknologi Lingkungan 2026',
    category: '#StudentAchievements',
    tags: ['#StudentAchievements', 'KIR', 'Nasional'],
    mediaType: 'photo',
    mediaUrl: 'sample://robotics',
    themeKey: 'robotics',
    featured: true,
    achievementTier: '1st Place National',
    studentName: 'Ahmad Rasyid, Nabila Putri & Dimas Pratama (XI IPA 1)',
    date: '12 Desember 2026',
    author: 'Tim Jurnalistik BISMA 3',
    views: 2840,
    summary:
      'Karya ilmiah remaja SMA Negeri 3 Metro bertajuk "Smart Bio-Filter Berbasis IoT" berhasil mengungguli 48 finalis SMA se-Indonesia di ajang Lomba Inovasi Pelajar Nasional.',
    description:
      'Prestasi membanggakan kembali ditorehkan oleh siswa-siswi SMA Negeri 3 Metro (SMAN 3 Komet). Tim Karya Ilmiah Remaja (KIR) yang beranggotakan Ahmad Rasyid, Nabila Putri, dan Dimas Pratama sukses membawa pulang trofi Juara 1 Tingkat Nasional pada Kompetisi Inovasi Teknologi Ramah Lingkungan 2026.\n\nInovasi mereka berupa sistem penyaring air limbah rumah tangga otomatis berbasis sensor kekeruhan IoT dengan biaya produksi terjangkau. Dewan juri memuji ketelitian riset lapangan yang dilakukan di wilayah Metro Utara serta kesiapan prototipe untuk diterapkan di lingkungan sekolah Adiwiyata.\n\nKepala SMA Negeri 3 Metro menyampaikan apresiasi tinggi kepada seluruh siswa dan guru pembimbing KIR yang terus menjaga tradisi unggul dalam prestasi dan berwawasan lingkungan.',
    comments: [
      {
        id: 'c-1',
        name: 'Budi Santoso (Alumni 2019)',
        text: 'Luar biasa adik-adik KIR SMAN 3 Komet! Terus harumkan nama Kota Metro di kancah nasional.',
        time: '2 jam lalu',
      },
      {
        id: 'c-2',
        name: 'Siti Rahmawati',
        text: 'Bangga sekali melihat inovasi teknologi dari teman-teman XI IPA 1. Semoga lanjut ke tingkat internasional!',
        time: '5 jam lalu',
      },
    ],
  },
  {
    id: 'art-2',
    title: 'Medali Emas OSN Informatika Tingkat Provinsi Lampung Diraih Siswa Kelas XI SMAN 3 Metro',
    category: '#StudentAchievements',
    tags: ['#StudentAchievements', 'OSN', 'Informatika'],
    mediaType: 'photo',
    mediaUrl: 'sample://olympiad',
    themeKey: 'olympiad',
    featured: true,
    achievementTier: 'Provincial Gold Medalist',
    studentName: 'Kevin Alfarizi (XI F1)',
    date: '10 Desember 2026',
    author: 'Humas SMAN 3 Metro',
    views: 2395,
    summary:
      'Kevin Alfarizi resmi melaju ke Olimpiade Sains Nasional (OSN) Pusat setelah meraih skor tertinggi pada bidang Informatika tingkat Provinsi Lampung.',
    description:
      'SMA Negeri 3 Metro kembali mencatat sejarah emas di ajang Olimpiade Sains Nasional (OSN) Tingkat Provinsi Lampung tahun 2026. Kevin Alfarizi, siswa kelas XI F1, berhasil meraih Medali Emas pada cabang Informatika & Pemrograman Kompetitif.\n\nSelama enam bulan terakhir, pembinaan intensif dilakukan bersama tim pembina OSN sekolah dan pendampingan algoritma dari mitra perguruan tinggi. Dengan hasil ini, Kevin akan mewakili Provinsi Lampung pada babak final nasional bulan depan.\n\nSeluruh civitas akademika SMAN 3 Metro mendoakan hasil terbaik agar medali emas nasional dapat kembali dipersembahkan untuk sekolah tercinta.',
    comments: [
      {
        id: 'c-3',
        name: 'Ibu Dewi Lestari (Pembina OSN)',
        text: 'Kerja keras dan konsistensi latihan akhirnya membuahkan hasil terbaik. Semangat menuju OSN Nasional, Kevin!',
        time: '1 hari lalu',
      },
    ],
  },
  {
    id: 'art-3',
    title: 'Aftermovie Pekan Kreativitas & Pentas Seni HUT ke-35 SMA Negeri 3 Metro',
    category: '#DocumentationGallery',
    tags: ['#DocumentationGallery', 'Cinematography', 'Video'],
    mediaType: 'video',
    mediaUrl: 'sample://cinematography',
    themeKey: 'cinematography',
    duration: '03:42',
    featured: true,
    date: '08 Desember 2026',
    author: 'Ekskul Cinematography SMAN 3',
    views: 3120,
    summary:
      'Saksikan cuplikan sinematik kemeriahan Pekan Kreativitas Siswa, parade ekstrakurikuler, bazar kewirausahaan P5, dan panggung seni HUT ke-35 SMAN 3 Komet.',
    description:
      'Perayaan Hari Ulang Tahun ke-35 SMA Negeri 3 Metro berlangsung meriah selama tiga hari berturut-turut di lapangan utama kampus Jl. Naga No. 29, Banjarsari. Video berdurasi 3 menit 42 detik ini diproduksi sepenuhnya oleh tim Ekstrakurikuler Cinematography bekerja sama dengan tim BISMA 3.\n\nRangkaian acara mencakup gelar karya Projek Penguatan Profil Pelajar Pancasila (P5), penampilan tari kreasi Lampung, parade Paskibra dan Pramuka, hingga konser akustik siswa. Ribuan alumni, orang tua wali murid, serta tamu undangan turut memeriahkan momentum bersejarah ini.',
    comments: [
      {
        id: 'c-4',
        name: 'Raka Mahendra',
        text: 'Color grading dan transisi videonya keren banget! Salut buat anak-anak Cinematography.',
        time: '1 hari lalu',
      },
      {
        id: 'c-5',
        name: 'Aulia Azzahra',
        text: 'Momen paling seru sepanjang semester ini, semoga tahun depan makin meriah!',
        time: '2 hari lalu',
      },
    ],
  },
  {
    id: 'art-4',
    title: 'Tim Basket Putra TIMET SMAN 3 Metro Sabet Juara 1 Liga Pelajar Kota Metro',
    category: '#StudentAchievements',
    tags: ['#StudentAchievements', 'Basket TIMET', 'Olahraga'],
    mediaType: 'video',
    mediaUrl: 'sample://basketball',
    themeKey: 'basketball',
    duration: '02:18',
    featured: true,
    achievementTier: '1st Place Regional',
    studentName: 'Tim Basket TIMET SMAN 3 Metro',
    date: '05 Desember 2026',
    author: 'BISMA 3 Sports Desk',
    views: 1980,
    summary:
      'Cuplikan highlight pertandingan final dramatis saat Tim Basket TIMET SMAN 3 Metro memastikan kemenangan 68-61 di GOR Kota Metro.',
    description:
      'Sorak sorai suporter Komet Mania menggema di GOR Kota Metro saat peluit akhir berbunyi. Tim Basket Putra TIMET SMA Negeri 3 Metro sukses menjuarai Liga Pelajar Kota Metro 2026 usai menaklukkan lawan tangguh di partai puncak dengan skor ketat 68-61.\n\nKapten tim sekaligus MVP turnamen, Farhan Ramadhan, mencetak 24 poin krusial termasuk dua tembakan tiga angka di kuarter keempat. Tonton highlight lengkap momen kemenangan dan wawancara pasca-pertandingan melalui pemutar video BISMA 3.',
    comments: [
      {
        id: 'c-6',
        name: 'Coach Hendra',
        text: 'Disiplin latihan pagi dan sore terbayar lunas. Pertahankan sportivitas!',
        time: '3 hari lalu',
      },
    ],
  },
  {
    id: 'art-5',
    title: 'Paskibra SMAN 3 Metro Raih Best Formasi & Juara Umum Lomba Ketangkasan Baris-Berbaris',
    category: '#StudentAchievements',
    tags: ['#StudentAchievements', 'Paskibra'],
    mediaType: 'photo',
    mediaUrl: 'sample://paskibra',
    themeKey: 'paskibra',
    featured: false,
    achievementTier: 'Best Formation & Champion',
    studentName: 'Pasukan Pengibar Bendera SMAN 3 Metro',
    date: '02 Desember 2026',
    author: 'Tim Jurnalistik BISMA 3',
    views: 1640,
    summary:
      'Kekompakan gerak dan ketegasan komando membawa satuan Paskibra SMAN 3 Metro memborong gelar Juara Umum dan Formasi Terbaik se-Lampung Tengah & Metro.',
    description:
      'Satuan Paskibra SMA Negeri 3 Metro kembali membuktikan kedisiplinan tinggi dengan meraih Juara Umum sekaligus penghargaan Best Formasi pada ajang LKBB tingkat regional. Penampilan memukau 16 personel inti di bawah terik matahari berhasil memikat dewan juri dari unsur TNI/Polri dan PPI Kota Metro.\n\nPrestasi ini menjadi bukti bahwa pembinaan karakter bela negara dan kedisiplinan di SMAN 3 Metro berjalan beriringan dengan prestasi akademik.',
    comments: [],
  },
  {
    id: 'art-6',
    title: 'Jadwal Penilaian Akhir Semester Ganjil & Panduan Persiapan Ujian Berbasis Digital',
    category: '#Announcements',
    tags: ['#Announcements', 'PAS', 'Jadwal'],
    mediaType: 'photo',
    mediaUrl: 'sample://ceremony',
    themeKey: 'ceremony',
    featured: false,
    date: '01 Desember 2026',
    author: 'Wakasek Kurikulum SMAN 3 Metro',
    views: 2610,
    summary:
      'Informasi resmi jadwal pelaksanaan Sumatif Akhir Semester (SAS) Ganjil Tahun Ajaran 2026/2027 beserta tata tertib ujian berbasis aplikasi sekolah.',
    description:
      'Diberitahukan kepada seluruh peserta didik kelas X, XI, dan XII SMA Negeri 3 Metro bahwa pelaksanaan Sumatif Akhir Semester (SAS) Ganjil Tahun Ajaran 2026/2027 akan dilaksanakan mulai tanggal 7 hingga 15 Desember 2026.\n\nSeluruh siswa wajib membawa kartu peserta ujian, memastikan perangkat telah terpasang aplikasi ujian resmi sekolah dengan baterai terisi penuh, serta hadir di ruang ujian minimal 15 menit sebelum sesi pertama dimulai. Jadwal lengkap per mata pelajaran dapat diunduh melalui wali kelas masing-masing.',
    comments: [
      {
        id: 'c-7',
        name: 'Zahra (XII IPA 2)',
        text: 'Terima kasih informasinya min, sangat membantu untuk persiapan belajar minggu ini!',
        time: '4 hari lalu',
      },
    ],
  },
  {
    id: 'art-7',
    title: 'Workshop Literasi Digital & Pengenalan Portal BISMA 3 Bersama FIKOM UM Metro',
    category: '#DocumentationGallery',
    tags: ['#DocumentationGallery', 'FIKOM UM Metro', 'Literasi Digital'],
    mediaType: 'photo',
    mediaUrl: 'sample://library',
    themeKey: 'library',
    featured: false,
    date: '28 November 2026',
    author: 'Tim Pengembangan BISMA 3',
    views: 1755,
    summary:
      'Kolaborasi riset dan pengabdian masyarakat antara tim mahasiswa FIKOM Universitas Muhammadiyah Metro dan pengelola media SMA Negeri 3 Metro.',
    description:
      'Sebagai bagian dari penguatan ekosistem informasi sekolah berbasis digital, SMA Negeri 3 Metro bekerja sama dengan Fakultas Ilmu Komputer (FIKOM) Universitas Muhammadiyah Metro menyelenggarakan Workshop Jurnalistik Digital dan Peluncuran Portal BISMA 3.\n\nKegiatan yang diikuti oleh anggota ekstrakurikuler jurnalistik, cinematography, dan OSIS ini membahas teknik penulisan berita faktual, kurasi foto/video, serta pengelolaan arsip prestasi siswa secara terstruktur dan mudah diakses masyarakat.',
    comments: [],
  },
  {
    id: 'art-8',
    title: 'Aksi Jumat Bersih & Revitalisasi Taman Edukasi Adiwiyata SMAN 3 Metro',
    category: '#DocumentationGallery',
    tags: ['#DocumentationGallery', 'Adiwiyata', 'Pramuka'],
    mediaType: 'video',
    mediaUrl: 'sample://environment',
    themeKey: 'environment',
    duration: '01:54',
    featured: false,
    date: '24 November 2026',
    author: 'Ekskul Pramuka & PMR',
    views: 1320,
    summary:
      'Liputan video kegiatan penanaman 120 bibit tanaman produktif dan pemilahan bank sampah sekolah oleh siswa-siswi SMA Negeri 3 Metro.',
    description:
      'Mewujudkan visi sekolah yang berwawasan lingkungan, seluruh warga SMA Negeri 3 Metro melaksanakan Aksi Jumat Bersih dan penanaman 120 bibit pohon pelindung serta tanaman toga di area taman edukasi sekolah.\n\nKegiatan ini dimotori oleh Pramuka, PMR, dan kader Adiwiyata sekolah untuk menjaga keasrian lingkungan belajar sekaligus mengedukasi siswa tentang pengelolaan kompos organik mandiri.',
    comments: [],
  },
  {
    id: 'art-9',
    title: 'Tryout SNBT & Klinik Pemilihan Jurusan PTN bagi Siswa Kelas XII',
    category: '#Announcements',
    tags: ['#Announcements', 'SNBT', 'Kelas XII'],
    mediaType: 'photo',
    mediaUrl: 'sample://library',
    themeKey: 'library',
    featured: false,
    date: '20 November 2026',
    author: 'Bimbingan Konseling SMAN 3 Metro',
    views: 1490,
    summary:
      'Program pendampingan intensif SNBP dan SNBT 2027 untuk meningkatkan daya saing lulusan SMA Negeri 3 Metro menuju perguruan tinggi negeri favorit.',
    description:
      'Unit Bimbingan Konseling bersama Tim Kurikulum SMA Negeri 3 Metro menggelar Tryout UTBK-SNBT terpadu serta sesi konsultasi pemilihan program studi bagi seluruh siswa kelas XII.\n\nMelalui pemetaan nilai rapor dan analisis minat bakat, sekolah berkomitmen mendampingi para siswa agar siap bersaing secara optimal pada seleksi masuk Perguruan Tinggi Negeri tahun 2027.',
    comments: [],
  },
];

function normalizeArticleTags(list) {
  return list.map((art) => {
    const nextCategory =
      art.category === '#Academics'
        ? '#Announcements'
        : art.category === '#Extracurricular'
        ? '#DocumentationGallery'
        : art.category;
    const filteredTags = (art.tags || []).filter(
      (t) => t !== '#Academics' && t !== '#Extracurricular'
    );
    if (!filteredTags.includes(nextCategory)) {
      filteredTags.unshift(nextCategory);
    }
    return { ...art, category: nextCategory, tags: filteredTags };
  });
}

export function useBismaData() {
  const [articles, setArticles] = useState(() => {
    try {
      const saved = localStorage.getItem('bisma3_articles_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return normalizeArticleTags(parsed);
      }
    } catch {
      // ignore
    }
    return INITIAL_ARTICLES;
  });

  const [bookmarks, setBookmarks] = useState(() => {
    try {
      const saved = localStorage.getItem('bisma3_bookmarks_v1');
      return saved ? JSON.parse(saved) : ['art-1', 'art-3'];
    } catch {
      return ['art-1', 'art-3'];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('bisma3_articles_v1', JSON.stringify(articles));
    } catch {
      // ignore
    }
  }, [articles]);

  useEffect(() => {
    try {
      localStorage.setItem('bisma3_bookmarks_v1', JSON.stringify(bookmarks));
    } catch {
      // ignore
    }
  }, [bookmarks]);

  // Cross-tab sync between Berita domain & Admin domain
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'bisma3_articles_v1' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) setArticles(parsed);
        } catch {
          // ignore
        }
      }
      if (e.key === 'bisma3_bookmarks_v1' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) setBookmarks(parsed);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return { articles, setArticles, bookmarks, setBookmarks };
}

export function getDomainLinks() {
  if (typeof window === 'undefined') {
    return { beritaHref: '/', adminHref: '/admin.html' };
  }
  const { protocol, hostname, port } = window.location;
  const portSuffix = port ? `:${port}` : '';
  if (hostname.startsWith('admin.')) {
    const baseHost = hostname.replace(/^admin\./, 'berita.');
    return {
      beritaHref: `${protocol}//${baseHost}${portSuffix}/`,
      adminHref: `${protocol}//${hostname}${portSuffix}/`,
    };
  }
  if (hostname.startsWith('berita.')) {
    const adminHost = hostname.replace(/^berita\./, 'admin.');
    return {
      beritaHref: `${protocol}//${hostname}${portSuffix}/`,
      adminHref: `${protocol}//${adminHost}${portSuffix}/`,
    };
  }
  return {
    beritaHref: '/',
    adminHref: '/admin.html',
  };
}

// ============================================================================
// SHARED FOOTER COMPONENT (Uses the 4 attached Partner Logos)
// ============================================================================

export function BismaFooter({ onCategoryClick, subtitle = 'Portal Berita SMA Negeri 3 Metro' }) {
  return (
    <footer className="bg-navy-900 text-slate-200 border-t-4 border-gold-500 mt-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-navy-700/70">
          {/* Portal Profile */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <Bisma3Logo className="w-12 h-12 shrink-0" />
              <div>
                <h3 className="text-lg font-extrabold text-white tracking-tight">
                  BISMA 3 — SMA Negeri 3 Metro
                </h3>
                <p className="text-xs text-gold-400 font-semibold">{subtitle}</p>
              </div>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              Sistem informasi resmi SMA Negeri 3 Metro untuk mendiseminasikan berita kegiatan
              sekolah, prestasi siswa, pengumuman akademik, serta arsip media foto dan video secara
              transparan dan modern.
            </p>
            <div className="space-y-1.5 text-xs text-slate-300">
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gold-400 shrink-0" />
                Jl. Naga No. 29, Banjarsari, Kec. Metro Utara, Kota Metro, Lampung 34117
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-gold-400 shrink-0" />
                (0725) 43393
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-gold-400 shrink-0" />
                bisma3@sman3metro.sch.id
              </p>
            </div>
          </div>

          {/* Quick Category Links */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-sm font-extrabold uppercase tracking-wider text-gold-400">
              Kategori Cepat
            </h4>
            <ul className="space-y-2 text-sm">
              {CATEGORIES.map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => onCategoryClick(cat)}
                    className="text-slate-300 hover:text-gold-400 transition-colors flex items-center gap-1.5"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-gold-500" />
                    <span>{CATEGORY_LABELS[cat]}</span>
                    <span className="text-xs text-slate-400">({cat})</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Partners & Development Collaboration */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-sm font-extrabold uppercase tracking-wider text-gold-400">
              Partners &amp; Development Collaboration
            </h4>
            <p className="text-xs text-slate-300">
              Dikembangkan melalui kolaborasi mitra pendidikan dan teknologi informasi:
            </p>
            <div className="grid grid-cols-3 gap-3 pt-1">
              <div className="bg-white rounded-2xl p-3 flex flex-col items-center justify-between text-center shadow-md border border-gold-500/40">
                <Sman3Logo className="w-16 h-16 mb-2" />
                <span className="text-[11px] font-extrabold text-navy-900 leading-tight">
                  SMA Negeri 3 Metro
                </span>
              </div>
              <div className="bg-white rounded-2xl p-3 flex flex-col items-center justify-between text-center shadow-md border border-gold-500/40">
                <FikomUmMetroLogo className="w-16 h-16 mb-2" />
                <span className="text-[11px] font-extrabold text-navy-900 leading-tight">
                  FIKOM UM Metro
                </span>
              </div>
              <div className="bg-white rounded-2xl p-3 flex flex-col items-center justify-between text-center shadow-md border border-gold-500/40">
                <UmMetroLogo className="w-16 h-16 mb-2" />
                <span className="text-[11px] font-extrabold text-navy-900 leading-tight">
                  Universitas Muhammadiyah Metro
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            &copy; 2026 <strong className="text-white">BISMA 3 — SMA Negeri 3 Metro</strong>. Hak Cipta Dilindungi.
          </p>
          <p className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-gold-400" />
            <span>Kolaborasi Capstone FIKOM Universitas Muhammadiyah Metro</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

// ============================================================================
// SHARED ARTICLE DETAIL MODAL & BOOKMARKS DRAWER
// ============================================================================

export function ArticleDetailModal({
  article,
  bookmarks,
  onClose,
  onToggleBookmark,
  onShareWhatsApp,
  onShareFacebook,
  onShareInstagram,
  onAddComment,
  isAdminMode = false,
  onEdit,
  onDelete,
  onDeleteComment,
}) {
  const [commentName, setCommentName] = useState(isAdminMode ? 'Admin BISMA 3' : '');
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState('');
  const resolvedFile = useResolvedMedia(article?.mediaUrl);

  if (!article) return null;

  const fileName = article.mediaFileName || resolvedFile?.name || 'lampiran-bisma3';
  const fileMime = (article.mediaMimeType || resolvedFile?.mimeType || '').toLowerCase();
  const isAudioFile = fileMime.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|aac|flac)$/i.test(fileName);
  const isPdfFile = fileMime === 'application/pdf' || /\.pdf$/i.test(fileName);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = commentName.trim();
    const cleanText = commentText.trim();
    if (cleanName.length < 2) {
      setCommentError('Nama wajib diisi (minimal 2 karakter).');
      return;
    }
    if (cleanText.length < 4) {
      setCommentError('Komentar minimal 4 karakter.');
      return;
    }
    onAddComment(article.id, cleanName, cleanText);
    setCommentText('');
    if (!isAdminMode) setCommentName('');
    setCommentError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-navy-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-5 sm:px-7 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-navy-800 text-gold-400 text-xs font-extrabold">
              {article.category}
            </span>
            {article.achievementTier && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gold-500 text-navy-950 text-xs font-extrabold">
                <Trophy className="w-3.5 h-3.5" />
                {article.achievementTier}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {isAdminMode && (
              <>
                <button
                  type="button"
                  onClick={() => onEdit(article)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-navy-800 hover:bg-navy-900 text-white transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5 text-gold-400" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(article.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={(e) => onToggleBookmark(article.id, e)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                bookmarks.includes(article.id)
                  ? 'bg-gold-500 text-navy-950 border-gold-500'
                  : 'bg-slate-100 text-navy-900 border-slate-200 hover:bg-slate-200'
              }`}
            >
              {bookmarks.includes(article.id) ? (
                <>
                  <BookmarkCheck className="w-4 h-4" />
                  <span>Tersimpan</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4" />
                  <span>Simpan</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup detail berita"
              className="p-2 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-8 space-y-6">
          {article.mediaType === 'video' ? (
            <InteractiveVideoPlayer article={article} />
          ) : article.mediaType === 'file' ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-4">
              {isAudioFile && resolvedFile?.url && (
                <audio controls src={resolvedFile.url} className="w-full" />
              )}
              {isPdfFile && resolvedFile?.url && (
                <iframe
                  src={resolvedFile.url}
                  title={fileName}
                  className="w-full h-[420px] rounded-xl border border-slate-200 bg-white"
                />
              )}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-navy-800 text-gold-400 flex items-center justify-center shrink-0">
                    {isAudioFile ? <Music className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-navy-900">{fileName}</p>
                    <p className="text-xs text-slate-500">
                      {formatFileSize(article.mediaFileSize || resolvedFile?.size)}
                    </p>
                  </div>
                </div>
                {resolvedFile?.url && (
                  <a
                    href={resolvedFile.url}
                    download={fileName}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-800 hover:bg-navy-900 text-white text-xs font-bold transition-colors"
                  >
                    <Download className="w-4 h-4 text-gold-400" />
                    <span>Unduh / Buka File</span>
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl overflow-hidden bg-navy-900 aspect-video shadow-md">
              <MediaThumbnail
                mediaUrl={article.mediaUrl}
                mediaType={article.mediaType}
                mediaFileName={article.mediaFileName}
                mediaFileSize={article.mediaFileSize}
                themeKey={article.themeKey}
                title={article.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 leading-tight mb-3">
              {article.title}
            </h2>
            {article.studentName && (
              <p className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-gold-500/40 text-navy-900 text-xs sm:text-sm font-bold mb-3">
                <Award className="w-4 h-4 text-gold-600" />
                Peraih Prestasi: {article.studentName}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-500 pb-4 border-b border-slate-200">
              <span className="inline-flex items-center gap-1.5 font-medium text-navy-800">
                <User className="w-4 h-4 text-gold-600" />
                {article.author}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-gold-600" />
                {article.date}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-gold-600" />
                {article.views.toLocaleString('id-ID')} tayangan
              </span>
            </div>
          </div>

          <div className="space-y-4 text-slate-700 text-sm sm:text-base leading-relaxed">
            {article.description.split('\n\n').map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-lg bg-slate-100 text-navy-800 text-xs font-semibold"
              >
                {tag.startsWith('#') ? tag : `#${tag}`}
              </span>
            ))}
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-extrabold text-navy-900 flex items-center gap-2">
                <Share2 className="w-4 h-4 text-gold-600" />
                Bagikan Berita
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Sebarkan informasi positif SMA Negeri 3 Metro ke media sosial Anda.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onShareWhatsApp(article)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={() => onShareFacebook(article)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Facebook</span>
              </button>
              <button
                type="button"
                onClick={() => onShareInstagram(article)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-amber-500 hover:opacity-95 text-white text-xs font-bold shadow-sm transition-opacity"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Instagram</span>
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-5">
            <h3 className="text-lg font-extrabold text-navy-900 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-gold-600" />
              Komentar Pembaca ({article.comments?.length || 0})
            </h3>

            <form
              onSubmit={handleSubmit}
              className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={commentName}
                  onChange={(e) => setCommentName(e.target.value)}
                  placeholder="Nama Anda (contoh: Rina XI IPA 3)"
                  className="sm:col-span-1 px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-800"
                />
                <div className="sm:col-span-2 flex gap-2">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Tulis komentar atau apresiasi yang membangun..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-800"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-900 text-white text-sm font-bold transition-colors shrink-0"
                  >
                    <Send className="w-4 h-4 text-gold-400" />
                    <span className="hidden sm:inline">Kirim</span>
                  </button>
                </div>
              </div>
              {commentError && (
                <p className="text-xs text-red-600 font-semibold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {commentError}
                </p>
              )}
            </form>

            <div className="space-y-3">
              {!article.comments || article.comments.length === 0 ? (
                <p className="text-sm text-slate-500 italic text-center py-4">
                  Belum ada komentar. Jadilah yang pertama memberikan tanggapan!
                </p>
              ) : (
                article.comments.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-slate-200"
                  >
                    <div className="w-9 h-9 rounded-full bg-navy-800 text-gold-400 font-extrabold text-sm flex items-center justify-center shrink-0">
                      {c.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-navy-900">{c.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-slate-400">{c.time}</span>
                          {isAdminMode && onDeleteComment && (
                            <button
                              type="button"
                              onClick={() => onDeleteComment(article.id, c.id)}
                              title="Hapus Komentar"
                              className="p-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mt-1">{c.text}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BookmarksDrawer({
  isOpen,
  savedArticlesList,
  onClose,
  onOpenArticle,
  onToggleBookmark,
  onClearAll,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-sm flex justify-end"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col border-l border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-navy-800 text-white px-5 py-4 border-b-2 border-gold-500 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BookmarkCheck className="w-5 h-5 text-gold-400" />
            <div>
              <h3 className="font-extrabold text-base">Berita Tersimpan</h3>
              <p className="text-xs text-slate-300">
                {savedArticlesList.length} item dalam daftar bacaan Anda
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-navy-700 text-slate-300 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {savedArticlesList.length === 0 ? (
            <div className="text-center py-16 px-4">
              <Bookmark className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h4 className="font-bold text-navy-900 mb-1">Belum ada berita tersimpan</h4>
              <p className="text-xs text-slate-500">
                Klik ikon bookmark pada kartu berita untuk menyimpannya agar mudah dibaca kembali.
              </p>
            </div>
          ) : (
            savedArticlesList.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-2xl border border-slate-200 hover:border-navy-700/40 bg-slate-50/70 flex gap-3 items-start group"
              >
                <div
                  onClick={() => {
                    onClose();
                    onOpenArticle(item.id);
                  }}
                  className="w-20 h-16 rounded-xl overflow-hidden shrink-0 cursor-pointer bg-navy-900 relative"
                >
                  <MediaThumbnail
                    mediaUrl={item.mediaUrl}
                    mediaType={item.mediaType}
                    mediaFileName={item.mediaFileName}
                    mediaFileSize={item.mediaFileSize}
                    themeKey={item.themeKey}
                    title={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-bold text-navy-700">{item.category}</span>
                  <h4
                    onClick={() => {
                      onClose();
                      onOpenArticle(item.id);
                    }}
                    className="text-xs font-extrabold text-navy-900 hover:text-navy-700 cursor-pointer line-clamp-2 leading-snug mt-0.5"
                  >
                    {item.title}
                  </h4>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-[11px] text-slate-400">{item.date}</span>
                    <button
                      type="button"
                      onClick={(e) => onToggleBookmark(item.id, e)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-3 h-3" />
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {savedArticlesList.length > 0 && (
          <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs font-bold text-red-600 hover:text-red-700"
            >
              Kosongkan Daftar
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-navy-800 text-white text-xs font-bold"
            >
              Selesai
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
