import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  Bookmark,
  BookmarkCheck,
  PlusCircle,
  Play,
  Eye,
  EyeOff,
  Calendar,
  User,
  MessageSquare,
  Trophy,
  X,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  Video as VideoIcon,
  MapPin,
  Trash2,
  Filter,
  Clock,
  SlidersHorizontal,
  ShieldCheck,
  Lock,
  LogIn,
  LogOut,
  Pencil,
  Star,
  BarChart3,
  RotateCcw,
  FileText,
  ExternalLink,
  UploadCloud,
} from 'lucide-react';
import {
  Bisma3Logo,
  Sman3Logo,
  FikomUmMetroLogo,
  UmMetroLogo,
  MediaThumbnail,
  CATEGORIES,
  CATEGORY_LABELS,
  PRESET_MEDIA,
  INITIAL_ARTICLES,
  useBismaData,
  getDomainLinks,
  BismaFooter,
  ArticleDetailModal,
  BookmarksDrawer,
  saveLocalMediaFile,
  detectMediaKind,
  formatFileSize,
} from '../shared/bismaShared';

export default function AdminPortal() {
  const { articles, setArticles, bookmarks, setBookmarks } = useBismaData();
  const { beritaHref } = useMemo(() => getDomainLinks(), []);

  // Strict Admin Auth Gate
  const [isAdmin, setIsAdmin] = useState(() => {
    try {
      return sessionStorage.getItem('bisma3_admin_logged_in') === 'true';
    } catch {
      return false;
    }
  });
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Dashboard Filters & Modals
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('#All');
  const [sortBy, setSortBy] = useState('latest');

  const [selectedArticleId, setSelectedArticleId] = useState(null);
  const [showBookmarksDrawer, setShowBookmarksDrawer] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [editingArticleId, setEditingArticleId] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const [adminForm, setAdminForm] = useState({
    title: '',
    category: '#Announcements',
    mediaType: 'photo',
    mediaUrl: 'sample://olympiad',
    mediaFileName: '',
    mediaFileSize: 0,
    mediaMimeType: '',
    duration: '02:30',
    author: 'Admin Humas SMAN 3 Metro',
    studentName: '',
    achievementTier: '',
    featured: true,
    description: '',
  });
  const [adminErrors, setAdminErrors] = useState({});
  const [isDraggingMedia, setIsDraggingMedia] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const fileInputRef = useRef(null);

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const feedSectionRef = useRef(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3400);
  };

  useEffect(() => {
    document.title = 'BISMA 3 — Dashboard Admin Berita SMA Negeri 3 Metro';
  }, []);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (loginUsername.trim() === 'admin' && loginPassword === 'bisma3metro') {
      setIsAdmin(true);
      try {
        sessionStorage.setItem('bisma3_admin_logged_in', 'true');
      } catch {
        // ignore
      }
      setLoginError('');
      setLoginUsername('');
      setLoginPassword('');
      showToast('Login berhasil! Selamat datang di Domain Admin Berita BISMA 3.', 'success');
    } else {
      setLoginError('Username atau password salah. Gunakan admin / bisma3metro.');
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    setShowAdminModal(false);
    setSelectedArticleId(null);
    setDeleteTargetId(null);
    try {
      sessionStorage.removeItem('bisma3_admin_logged_in');
    } catch {
      // ignore
    }
    showToast('Anda telah keluar dari Dashboard Admin Berita.', 'info');
  };

  const selectedArticle = useMemo(
    () => articles.find((a) => a.id === selectedArticleId) || null,
    [articles, selectedArticleId]
  );

  const openArticle = (articleId) => {
    setSelectedArticleId(articleId);
  };

  const toggleBookmark = (articleId, e) => {
    if (e) e.stopPropagation();
    const isSaved = bookmarks.includes(articleId);
    if (isSaved) {
      setBookmarks((prev) => prev.filter((id) => id !== articleId));
      showToast('Berita dihapus dari arsip tersimpan.', 'info');
    } else {
      setBookmarks((prev) => [articleId, ...prev]);
      showToast('Berita disimpan ke arsip Admin!', 'success');
    }
  };

  const categoryCounts = useMemo(() => {
    const counts = { '#All': articles.length };
    CATEGORIES.slice(1).forEach((cat) => {
      counts[cat] = articles.filter(
        (a) => a.category === cat || a.tags.includes(cat)
      ).length;
    });
    return counts;
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = articles.filter((art) => {
      const matchesCat =
        activeCategory === '#All' ||
        art.category === activeCategory ||
        art.tags.includes(activeCategory);

      const matchesSearch =
        !q ||
        art.title.toLowerCase().includes(q) ||
        art.summary.toLowerCase().includes(q) ||
        art.description.toLowerCase().includes(q) ||
        art.tags.some((t) => t.toLowerCase().includes(q)) ||
        (art.studentName && art.studentName.toLowerCase().includes(q));

      return matchesCat && matchesSearch;
    });

    return sortBy === 'popular' ? [...list].sort((a, b) => b.views - a.views) : list;
  }, [articles, activeCategory, searchQuery, sortBy]);

  const savedArticlesList = useMemo(
    () => articles.filter((a) => bookmarks.includes(a.id)),
    [articles, bookmarks]
  );

  const totalViewsCount = useMemo(
    () => articles.reduce((sum, a) => sum + (a.views || 0), 0),
    [articles]
  );

  const totalCommentsCount = useMemo(
    () => articles.reduce((sum, a) => sum + (a.comments?.length || 0), 0),
    [articles]
  );

  const isValidMediaUrl = (url) => {
    if (!url) return false;
    if (url.startsWith('sample://') || url.startsWith('localmedia://')) return true;
    if (url.startsWith('data:')) return true;
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  };

  const probeVideoDuration = (objectUrl) =>
    new Promise((resolve) => {
      const vid = document.createElement('video');
      vid.preload = 'metadata';
      const cleanup = () => {
        vid.onloadedmetadata = null;
        vid.onerror = null;
      };
      vid.onloadedmetadata = () => {
        const secs = Math.round(vid.duration || 0);
        cleanup();
        if (secs > 0 && Number.isFinite(secs)) {
          const m = Math.floor(secs / 60);
          const s = secs % 60;
          resolve(`${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`);
        } else {
          resolve(null);
        }
      };
      vid.onerror = () => {
        cleanup();
        resolve(null);
      };
      vid.src = objectUrl;
    });

  const handleLocalFileSelected = async (file) => {
    if (!file) return;
    setUploadingMedia(true);
    try {
      const detectedKind = detectMediaKind(file);
      const saved = await saveLocalMediaFile(file);
      let detectedDuration = null;
      if (detectedKind === 'video') {
        detectedDuration = await probeVideoDuration(saved.objectUrl);
      }
      setAdminForm((prev) => ({
        ...prev,
        mediaType: detectedKind,
        mediaUrl: saved.mediaUrl,
        mediaFileName: saved.name,
        mediaFileSize: saved.size,
        mediaMimeType: saved.mimeType,
        duration: detectedDuration || prev.duration || '02:30',
      }));
      setAdminErrors((prev) => ({ ...prev, mediaUrl: undefined }));
      showToast(`Media lokal "${file.name}" siap dipublikasikan!`, 'success');
    } catch {
      setAdminErrors((prev) => ({
        ...prev,
        mediaUrl: 'Gagal membaca file lokal. Silakan coba lagi.',
      }));
    } finally {
      setUploadingMedia(false);
    }
  };

  const openCreateModal = () => {
    setEditingArticleId(null);
    setAdminErrors({});
    setAdminForm({
      title: '',
      category: '#Announcements',
      mediaType: 'photo',
      mediaUrl: 'sample://olympiad',
      mediaFileName: '',
      mediaFileSize: 0,
      mediaMimeType: '',
      duration: '02:30',
      author: 'Admin Humas SMAN 3 Metro',
      studentName: '',
      achievementTier: '',
      featured: true,
      description: '',
    });
    setShowAdminModal(true);
  };

  const openEditModal = (art, e) => {
    if (e) e.stopPropagation();
    setEditingArticleId(art.id);
    setAdminErrors({});
    setAdminForm({
      title: art.title || '',
      category: art.category || '#Announcements',
      mediaType: art.mediaType || 'photo',
      mediaUrl: art.mediaUrl || 'sample://olympiad',
      mediaFileName: art.mediaFileName || '',
      mediaFileSize: art.mediaFileSize || 0,
      mediaMimeType: art.mediaMimeType || '',
      duration: art.duration || '02:30',
      author: art.author || 'Admin Humas SMAN 3 Metro',
      studentName: art.studentName || '',
      achievementTier: art.achievementTier || '',
      featured: Boolean(art.featured),
      description: art.description || '',
    });
    setShowAdminModal(true);
  };

  const handleAdminPublish = (e) => {
    e.preventDefault();
    const errors = {};
    if (adminForm.title.trim().length < 8) {
      errors.title = 'Judul berita minimal 8 karakter.';
    }
    if (!isValidMediaUrl(adminForm.mediaUrl.trim())) {
      errors.mediaUrl = 'Masukkan URL media yang valid (https://...) atau pilih preset media.';
    }
    if (adminForm.mediaType === 'video' && !/^\d{1,2}:\d{2}$/.test(adminForm.duration.trim())) {
      errors.duration = 'Format durasi video harus MM:SS (contoh: 03:15).';
    }
    if (adminForm.description.trim().length < 30) {
      errors.description = 'Deskripsi lengkap minimal 30 karakter agar informatif.';
    }

    if (Object.keys(errors).length > 0) {
      setAdminErrors(errors);
      return;
    }

    const themeFromPreset =
      PRESET_MEDIA.find((p) => p.value === adminForm.mediaUrl)?.themeKey ||
      (adminForm.category === '#StudentAchievements'
        ? 'olympiad'
        : adminForm.category === '#DocumentationGallery'
        ? 'paskibra'
        : 'library');

    const desc = adminForm.description.trim();
    const summary = desc.length > 145 ? `${desc.slice(0, 145).trim()}...` : desc;

    const mediaTag =
      adminForm.mediaType === 'video'
        ? 'Video'
        : adminForm.mediaType === 'file'
        ? 'Lampiran'
        : 'Foto';

    if (editingArticleId) {
      setArticles((prev) =>
        prev.map((art) =>
          art.id === editingArticleId
            ? {
                ...art,
                title: adminForm.title.trim(),
                category: adminForm.category,
                tags: [adminForm.category, mediaTag, 'SMAN 3 Metro'],
                mediaType: adminForm.mediaType,
                mediaUrl: adminForm.mediaUrl.trim(),
                mediaFileName: adminForm.mediaFileName || undefined,
                mediaFileSize: adminForm.mediaFileSize || undefined,
                mediaMimeType: adminForm.mediaMimeType || undefined,
                themeKey: themeFromPreset,
                duration: adminForm.mediaType === 'video' ? adminForm.duration.trim() : undefined,
                featured: adminForm.featured,
                achievementTier:
                  adminForm.category === '#StudentAchievements' && adminForm.achievementTier.trim()
                    ? adminForm.achievementTier.trim()
                    : undefined,
                studentName:
                  adminForm.category === '#StudentAchievements' && adminForm.studentName.trim()
                    ? adminForm.studentName.trim()
                    : undefined,
                author: adminForm.author.trim() || 'Admin BISMA 3',
                summary,
                description: desc,
              }
            : art
        )
      );
      showToast('Perubahan berita berhasil disimpan & disinkronkan ke Domain Berita!', 'success');
    } else {
      const newArticle = {
        id: `art-${Date.now()}`,
        title: adminForm.title.trim(),
        category: adminForm.category,
        tags: [adminForm.category, mediaTag, 'SMAN 3 Metro'],
        mediaType: adminForm.mediaType,
        mediaUrl: adminForm.mediaUrl.trim(),
        mediaFileName: adminForm.mediaFileName || undefined,
        mediaFileSize: adminForm.mediaFileSize || undefined,
        mediaMimeType: adminForm.mediaMimeType || undefined,
        themeKey: themeFromPreset,
        duration: adminForm.mediaType === 'video' ? adminForm.duration.trim() : undefined,
        featured: adminForm.featured,
        achievementTier:
          adminForm.category === '#StudentAchievements' && adminForm.achievementTier.trim()
            ? adminForm.achievementTier.trim()
            : undefined,
        studentName:
          adminForm.category === '#StudentAchievements' && adminForm.studentName.trim()
            ? adminForm.studentName.trim()
            : undefined,
        date: '15 Desember 2026',
        author: adminForm.author.trim() || 'Admin BISMA 3',
        views: 1,
        summary,
        description: desc,
        comments: [],
      };
      setArticles((prev) => [newArticle, ...prev]);
      setActiveCategory('#All');
      setSearchQuery('');
      showToast('Berita baru berhasil dipublikasikan ke Domain Berita!', 'success');
    }

    setShowAdminModal(false);
    setEditingArticleId(null);
    setAdminErrors({});
  };

  const confirmDeleteArticle = () => {
    if (!deleteTargetId) return;
    setArticles((prev) => prev.filter((a) => a.id !== deleteTargetId));
    setBookmarks((prev) => prev.filter((id) => id !== deleteTargetId));
    if (selectedArticleId === deleteTargetId) setSelectedArticleId(null);
    setDeleteTargetId(null);
    showToast('Berita berhasil dihapus dari dashboard.', 'info');
  };

  const toggleFeaturedArticle = (articleId, e) => {
    if (e) e.stopPropagation();
    const target = articles.find((a) => a.id === articleId);
    setArticles((prev) =>
      prev.map((a) => (a.id === articleId ? { ...a, featured: !a.featured } : a))
    );
    if (target) {
      showToast(
        target.featured
          ? 'Berita dilepas dari Slider Headline Utama.'
          : 'Berita disematkan ke Slider Headline Utama!',
        'success'
      );
    }
  };

  const handleDeleteComment = (articleId, commentId) => {
    setArticles((prev) =>
      prev.map((art) =>
        art.id === articleId
          ? { ...art, comments: (art.comments || []).filter((c) => c.id !== commentId) }
          : art
      )
    );
    showToast('Komentar berhasil dihapus oleh Admin.', 'info');
  };

  const handleAddComment = (articleId, name, text) => {
    const newComment = {
      id: `c-${Date.now()}`,
      name,
      text,
      time: 'Baru saja',
    };
    setArticles((prev) =>
      prev.map((art) =>
        art.id === articleId ? { ...art, comments: [newComment, ...(art.comments || [])] } : art
      )
    );
    showToast('Balasan Admin berhasil dipublikasikan!', 'success');
  };

  const handleResetSampleData = () => {
    setArticles(INITIAL_ARTICLES);
    setBookmarks(['art-1', 'art-3']);
    setActiveCategory('#All');
    setSearchQuery('');
    showToast('Data dashboard dikembalikan ke data awal.', 'info');
  };

  const getArticleShareUrl = (art) => {
    const base =
      typeof window !== 'undefined'
        ? `${window.location.origin}/`
        : 'https://berita.sman3metro.sch.id/';
    return `${base}#berita-${art.id}`;
  };

  const handleShareWhatsApp = (art) => {
    const url = getArticleShareUrl(art);
    const text = `*${art.title}*\n\n${art.summary}\n\nBaca selengkapnya di Portal Berita BISMA 3 SMA Negeri 3 Metro:\n${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleShareFacebook = (art) => {
    const url = getArticleShareUrl(art);
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(art.title)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const handleShareInstagram = async (art) => {
    const url = getArticleShareUrl(art);
    const caption = `📰 ${art.title}\n\n${art.summary}\n\nSelengkapnya di Portal Berita BISMA 3 — SMA Negeri 3 Metro:\n${url}\n\n#BISMA3 #SMAN3Metro #SMAN3Komet ${art.category}`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(caption);
      }
      showToast('Link & caption copied! Ready to paste to Instagram Story/Bio', 'success');
    } catch {
      showToast('Link & caption copied! Ready to paste to Instagram Story/Bio', 'success');
    }
  };

  const handleFooterCategoryClick = (cat) => {
    setActiveCategory(cat);
    feedSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // ==========================================================================
  // ADMIN-ONLY LOGIN GATE
  // ==========================================================================
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 flex flex-col justify-between p-4 sm:p-6">
        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border-2 border-gold-500/60 overflow-hidden">
            <div className="bg-navy-900 px-6 py-7 text-center border-b-4 border-gold-500">
              <div className="w-20 h-20 mx-auto mb-3 rounded-full p-1 bg-gold-500/20 border border-gold-500/50 flex items-center justify-center">
                <Bisma3Logo className="w-full h-full" />
              </div>
              <h1 className="text-2xl font-extrabold text-white tracking-tight">BISMA 3</h1>
              <p className="text-xs sm:text-sm text-gold-400 font-semibold mt-0.5">
                Domain Admin Berita — SMA Negeri 3 Metro
              </p>
            </div>

            <div className="p-6 sm:p-7 space-y-5">
              <div className="text-center">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy-800/10 text-navy-900 text-xs font-extrabold uppercase tracking-wider mb-1.5">
                  <Lock className="w-3.5 h-3.5 text-gold-600" />
                  Akses Khusus Administrator
                </span>
                <p className="text-xs text-slate-500">
                  Silakan login sebagai Admin untuk mengelola berita pada Domain Portal Berita.
                </p>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-navy-900 mb-1.5">
                    Username Admin
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={loginUsername}
                      onChange={(e) => setLoginUsername(e.target.value)}
                      placeholder="Masukkan username admin"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-800"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-navy-900 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Masukkan password admin"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-800"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy-800"
                      aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <p className="text-xs text-red-600 font-semibold bg-red-50 border border-red-200 rounded-xl px-3 py-2 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{loginError}</span>
                  </p>
                )}

                <div className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-600">
                    Akun Admin: <strong className="text-navy-900">admin</strong> /{' '}
                    <strong className="text-navy-900">bisma3metro</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginUsername('admin');
                      setLoginPassword('bisma3metro');
                      setLoginError('');
                    }}
                    className="text-navy-800 hover:text-gold-600 font-extrabold underline shrink-0"
                  >
                    Isi Otomatis
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gold-500 hover:bg-gold-400 text-navy-950 font-extrabold text-sm shadow-md transition-all"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Masuk Dashboard Admin Berita</span>
                </button>
              </form>

              <div className="pt-3 border-t border-slate-200 text-center">
                <a
                  href={beritaHref}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-navy-700 hover:text-navy-900 underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Buka Domain Portal Berita Publik</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-md w-full mx-auto pt-6 text-center space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gold-400">
            Partners &amp; Development Collaboration
          </p>
          <div className="flex items-center justify-center gap-4">
            <div className="bg-white rounded-xl p-2 shadow">
              <Sman3Logo className="w-10 h-10" />
            </div>
            <div className="bg-white rounded-xl p-2 shadow">
              <FikomUmMetroLogo className="w-10 h-10" />
            </div>
            <div className="bg-white rounded-xl p-2 shadow">
              <UmMetroLogo className="w-10 h-10" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // ADMIN DASHBOARD VIEW
  // ==========================================================================
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-800">
      {/* Top Institutional Bar */}
      <div className="bg-navy-900 text-slate-200 text-xs py-1.5 border-b border-navy-700/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-gold-500 animate-pulse" />
            <span className="font-medium text-gold-400">DOMAIN ADMIN BERITA</span>
            <span className="hidden sm:inline text-slate-300">
              • Sinkronisasi Otomatis ke Domain Portal Berita SMA Negeri 3 Metro
            </span>
          </div>
          <div className="flex items-center gap-4 text-slate-300">
            <span className="hidden md:inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-gold-400" />
              Jl. Naga No. 29, Metro Utara
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-white">
              <Calendar className="w-3.5 h-3.5 text-gold-400" />
              Selasa, 15 Des 2026
            </span>
          </div>
        </div>
      </div>

      {/* Admin Header */}
      <header className="sticky top-0 z-40 bg-navy-800/95 backdrop-blur-md text-white shadow-lg border-b-2 border-gold-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('#All');
                  setSearchQuery('');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-3 text-left group"
              >
                <div className="shrink-0 rounded-full p-0.5 bg-gold-500/20 group-hover:bg-gold-500/40 transition-colors">
                  <Bisma3Logo className="w-12 h-12 sm:w-14 sm:h-14" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
                      BISMA 3
                    </span>
                    <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-gold-500 text-navy-950">
                      <ShieldCheck className="w-3 h-3" />
                      Admin Berita
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 font-medium leading-tight">
                    Dashboard Admin Berita SMA Negeri 3 Metro
                  </p>
                </div>
              </button>

              <div className="flex lg:hidden items-center gap-2">
                <a
                  href={beritaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-xl bg-navy-900/80 border border-navy-700 hover:border-gold-500 text-slate-200"
                  title="Lihat Portal Berita"
                >
                  <ExternalLink className="w-5 h-5 text-gold-400" />
                </a>
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="p-2 rounded-xl bg-gold-500 text-navy-950 font-bold hover:bg-gold-400 transition-colors"
                  aria-label="Tambah Berita"
                >
                  <PlusCircle className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="p-2 rounded-xl bg-navy-900/80 border border-navy-700 hover:border-red-400 text-slate-200 hover:text-red-400 transition-colors"
                  aria-label="Keluar Admin"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-1 lg:max-w-2xl lg:justify-end">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari berita untuk dikelola, diedit, atau dihapus..."
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-navy-900/90 border border-navy-700 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500 transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Hapus pencarian"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <a
                href={beritaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-navy-900/90 border border-navy-700 hover:border-gold-500 text-sm font-semibold text-white transition-all shrink-0"
              >
                <ExternalLink className="w-4 h-4 text-gold-400" />
                <span>Portal Berita</span>
              </a>

              <button
                type="button"
                onClick={() => setShowBookmarksDrawer(true)}
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-navy-900/90 border border-navy-700 hover:border-gold-500 text-sm font-semibold text-white transition-all shrink-0"
              >
                <Bookmark className="w-4 h-4 text-gold-400" />
                <span className="px-1.5 py-0.5 rounded-full bg-gold-500 text-navy-950 text-xs font-extrabold">
                  {bookmarks.length}
                </span>
              </button>

              <button
                type="button"
                onClick={openCreateModal}
                className="hidden lg:inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-navy-950 text-sm font-extrabold shadow-md hover:shadow-lg transition-all shrink-0"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Tambah Berita</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                title="Keluar dari Dashboard Admin"
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-navy-900/90 border border-navy-700 hover:border-red-400 text-slate-200 hover:text-red-300 text-sm font-semibold transition-all shrink-0"
              >
                <LogOut className="w-4 h-4" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-7">
        {/* Admin KPI Overview */}
        <section aria-label="Ringkasan Dashboard Admin" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-navy-700">
                <BarChart3 className="w-4 h-4 text-gold-600" />
                <span>Panel Kontrol Administrator</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-navy-900">
                Manajemen Konten &amp; Publikasi Berita BISMA 3
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleResetSampleData}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-navy-700 text-xs font-bold text-slate-700 hover:text-navy-900 shadow-sm transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Data Awal</span>
              </button>
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-800 hover:bg-navy-900 text-white text-xs sm:text-sm font-extrabold shadow-sm transition-colors"
              >
                <PlusCircle className="w-4 h-4 text-gold-400" />
                <span>Publikasikan Berita Baru</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500">Total Berita</p>
                <p className="text-2xl font-extrabold text-navy-900 mt-0.5">{articles.length}</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-navy-800 text-gold-400 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500">Headline Utama</p>
                <p className="text-2xl font-extrabold text-navy-900 mt-0.5">
                  {articles.filter((a) => a.featured).length}
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-gold-500/20 text-gold-600 flex items-center justify-center">
                <Star className="w-5 h-5 fill-current" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500">Total Tayangan</p>
                <p className="text-2xl font-extrabold text-navy-900 mt-0.5">
                  {totalViewsCount.toLocaleString('id-ID')}
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-navy-800/10 text-navy-800 flex items-center justify-center">
                <Eye className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500">Total Komentar</p>
                <p className="text-2xl font-extrabold text-navy-900 mt-0.5">{totalCommentsCount}</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <MessageSquare className="w-5 h-5" />
              </div>
            </div>
          </div>
        </section>

        {/* Category Filter Bar */}
        <section aria-label="Filter Kategori Admin">
          <div className="bg-white rounded-2xl p-3 sm:p-4 shadow-sm border border-slate-200/80 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 flex-1">
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-navy-800 uppercase tracking-wider px-2 shrink-0">
                <Filter className="w-3.5 h-3.5 text-gold-600" />
                Kategori:
              </span>
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all shrink-0 ${
                      active
                        ? 'bg-navy-800 text-white shadow-md ring-2 ring-gold-500/70'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 hover:text-navy-900'
                    }`}
                  >
                    <span>{cat}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[11px] font-extrabold ${
                        active ? 'bg-gold-500 text-navy-950' : 'bg-white text-slate-600'
                      }`}
                    >
                      {categoryCounts[cat] ?? 0}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Admin Content Management Grid */}
        <section ref={feedSectionRef} className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-navy-900 flex items-center gap-2">
                <span>Daftar Konten ({CATEGORY_LABELS[activeCategory] || activeCategory})</span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-navy-800 text-gold-400">
                  {filteredArticles.length} Berita
                </span>
              </h2>
              {searchQuery && (
                <p className="text-xs text-slate-500 mt-1">
                  Hasil pencarian untuk: <strong className="text-navy-800">&ldquo;{searchQuery}&rdquo;</strong>
                </p>
              )}
            </div>

            <div className="inline-flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-3 py-1.5 shadow-sm self-start sm:self-auto">
              <SlidersHorizontal className="w-3.5 h-3.5 text-navy-800" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Urutkan berita"
                className="text-xs font-bold text-navy-900 bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="latest">Terbaru</option>
                <option value="popular">Terpopuler</option>
              </select>
            </div>
          </div>

          {filteredArticles.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center shadow-sm">
              <Search className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-lg font-extrabold text-navy-900 mb-1">
                Tidak ada berita ditemukan
              </h3>
              <p className="text-sm text-slate-500 mb-5">
                Coba ubah kata kunci pencarian atau tambahkan berita baru.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('#All');
                }}
                className="px-5 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-900 text-white text-sm font-bold transition-colors"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredArticles.map((art) => {
                const isSaved = bookmarks.includes(art.id);
                return (
                  <article
                    key={art.id}
                    onClick={() => openArticle(art.id)}
                    className="group cursor-pointer bg-white rounded-2xl border border-slate-200/90 hover:border-navy-700/40 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col"
                  >
                    <div className="relative h-44 overflow-hidden bg-navy-900">
                      <MediaThumbnail
                        mediaUrl={art.mediaUrl}
                        mediaType={art.mediaType}
                        mediaFileName={art.mediaFileName}
                        mediaFileSize={art.mediaFileSize}
                        themeKey={art.themeKey}
                        title={art.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-transparent to-transparent" />

                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-navy-900/85 backdrop-blur-md text-gold-400 text-[11px] font-bold border border-white/15">
                        {art.category}
                      </span>

                      <div className="absolute top-3 right-3 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => toggleFeaturedArticle(art.id, e)}
                          title={
                            art.featured
                              ? 'Lepas dari Headline Utama'
                              : 'Sematkan ke Headline Utama'
                          }
                          className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition-all ${
                            art.featured
                              ? 'bg-gold-500 text-navy-950 border-gold-400 shadow'
                              : 'bg-navy-950/65 text-white border-white/20 hover:bg-gold-500 hover:text-navy-950'
                          }`}
                        >
                          <Star className={`w-3.5 h-3.5 ${art.featured ? 'fill-current' : ''}`} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => toggleBookmark(art.id, e)}
                          aria-label={isSaved ? 'Hapus dari tersimpan' : 'Simpan berita'}
                          className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition-all ${
                            isSaved
                              ? 'bg-gold-500 text-navy-950 border-gold-400 shadow'
                              : 'bg-navy-950/65 text-white border-white/20 hover:bg-gold-500 hover:text-navy-950'
                          }`}
                        >
                          {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                        </button>
                      </div>

                      {art.mediaType === 'video' && (
                        <>
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="w-11 h-11 rounded-full bg-gold-500/95 text-navy-950 flex items-center justify-center shadow-xl">
                              <Play className="w-4 h-4 fill-current ml-0.5" />
                            </div>
                          </div>
                          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-navy-950/85 text-white text-[11px] font-mono font-bold border border-white/15">
                            <Clock className="w-3 h-3 text-gold-400" />
                            {art.duration || '02:00'}
                          </span>
                        </>
                      )}

                      {art.achievementTier && (
                        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gold-500 text-navy-950 text-[11px] font-extrabold shadow">
                          <Trophy className="w-3 h-3" />
                          {art.achievementTier}
                        </span>
                      )}
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="text-sm sm:text-base font-extrabold text-navy-900 group-hover:text-navy-700 leading-snug mb-1.5 line-clamp-2">
                          {art.title}
                        </h3>
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {art.summary}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex items-center gap-1">
                            <Eye className="w-3.5 h-3.5 text-navy-700" />
                            {art.views.toLocaleString('id-ID')}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MessageSquare className="w-3.5 h-3.5 text-navy-700" />
                            {art.comments?.length || 0}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => openEditModal(art, e)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-navy-800/10 hover:bg-navy-800 text-navy-900 hover:text-white font-bold transition-colors"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteTargetId(art.id);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-600 text-red-600 hover:text-white font-bold transition-colors"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <BismaFooter
        onCategoryClick={handleFooterCategoryClick}
        subtitle="Dashboard Admin Berita SMA Negeri 3 Metro"
      />

      <ArticleDetailModal
        article={selectedArticle}
        bookmarks={bookmarks}
        onClose={() => setSelectedArticleId(null)}
        onToggleBookmark={toggleBookmark}
        onShareWhatsApp={handleShareWhatsApp}
        onShareFacebook={handleShareFacebook}
        onShareInstagram={handleShareInstagram}
        onAddComment={handleAddComment}
        isAdminMode={true}
        onEdit={(art) => openEditModal(art)}
        onDelete={(id) => setDeleteTargetId(id)}
        onDeleteComment={handleDeleteComment}
      />

      <BookmarksDrawer
        isOpen={showBookmarksDrawer}
        savedArticlesList={savedArticlesList}
        onClose={() => setShowBookmarksDrawer(false)}
        onOpenArticle={openArticle}
        onToggleBookmark={toggleBookmark}
        onClearAll={() => {
          setBookmarks([]);
          showToast('Semua bookmark telah dibersihkan.', 'info');
        }}
      />

      {/* Admin Create / Edit Modal */}
      {showAdminModal && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={() => setShowAdminModal(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-navy-800 text-white px-6 py-4 border-b-2 border-gold-500 flex items-center justify-between sticky top-0 z-10">
              <div className="flex items-center gap-2.5">
                <PlusCircle className="w-5 h-5 text-gold-400" />
                <div>
                  <h3 className="font-extrabold text-base sm:text-lg">
                    {editingArticleId
                      ? 'Edit Berita — Admin Berita'
                      : 'Tambah Berita Baru — Admin Berita'}
                  </h3>
                  <p className="text-xs text-slate-300">
                    Perubahan otomatis tersinkron ke Domain Portal Berita
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAdminModal(false)}
                className="p-1.5 rounded-lg hover:bg-navy-700 text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdminPublish} className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-navy-900 mb-1.5">
                  Judul Berita *
                </label>
                <input
                  type="text"
                  value={adminForm.title}
                  onChange={(e) => setAdminForm({ ...adminForm, title: e.target.value })}
                  placeholder="Contoh: Siswa SMAN 3 Metro Juara 1 Debat Bahasa Inggris Provinsi Lampung"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-800"
                />
                {adminErrors.title && (
                  <p className="text-xs text-red-600 font-semibold mt-1">{adminErrors.title}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-navy-900 mb-1.5">
                    Kategori / Tag Utama *
                  </label>
                  <select
                    value={adminForm.category}
                    onChange={(e) => setAdminForm({ ...adminForm, category: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-navy-800"
                  >
                    {CATEGORIES.slice(1).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat} ({CATEGORY_LABELS[cat]})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-navy-900 mb-1.5">
                    Nama Penulis / Kontributor
                  </label>
                  <input
                    type="text"
                    value={adminForm.author}
                    onChange={(e) => setAdminForm({ ...adminForm, author: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-800"
                  />
                </div>
              </div>

              {adminForm.category === '#StudentAchievements' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-amber-50 border border-gold-500/40">
                  <div>
                    <label className="block text-xs font-bold text-navy-900 mb-1">
                      Tingkat / Badge Prestasi
                    </label>
                    <input
                      type="text"
                      value={adminForm.achievementTier}
                      onChange={(e) =>
                        setAdminForm({ ...adminForm, achievementTier: e.target.value })
                      }
                      placeholder="Contoh: 1st Place National"
                      className="w-full px-3.5 py-2 rounded-xl border border-amber-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-navy-900 mb-1">
                      Nama Siswa / Tim
                    </label>
                    <input
                      type="text"
                      value={adminForm.studentName}
                      onChange={(e) => setAdminForm({ ...adminForm, studentName: e.target.value })}
                      placeholder="Contoh: Nayla Salsabila (XI IPA 2)"
                      className="w-full px-3.5 py-2 rounded-xl border border-amber-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-navy-900">
                    Media Berita (Upload Lokal Semua Format / URL / Preset) *
                  </label>
                  <div className="inline-flex rounded-xl bg-slate-100 p-1">
                    <button
                      type="button"
                      onClick={() => setAdminForm({ ...adminForm, mediaType: 'photo' })}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold ${
                        adminForm.mediaType === 'photo' ? 'bg-navy-800 text-white' : 'text-slate-600'
                      }`}
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdminForm({ ...adminForm, mediaType: 'video' })}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold ${
                        adminForm.mediaType === 'video' ? 'bg-navy-800 text-white' : 'text-slate-600'
                      }`}
                    >
                      <VideoIcon className="w-3.5 h-3.5" />
                      Video
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdminForm({ ...adminForm, mediaType: 'file' })}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold ${
                        adminForm.mediaType === 'file' ? 'bg-navy-800 text-white' : 'text-slate-600'
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      File Lain
                    </button>
                  </div>
                </div>

                {/* Local Upload Dropzone (All Formats) */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingMedia(true);
                  }}
                  onDragLeave={() => setIsDraggingMedia(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingMedia(false);
                    const file = e.dataTransfer?.files?.[0];
                    if (file) handleLocalFileSelected(file);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`cursor-pointer rounded-2xl border-2 border-dashed p-4 transition-all flex flex-col sm:flex-row items-center justify-between gap-3 ${
                    isDraggingMedia
                      ? 'border-gold-500 bg-amber-50'
                      : 'border-slate-300 hover:border-navy-700 bg-slate-50/70'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleLocalFileSelected(file);
                      e.target.value = '';
                    }}
                  />
                  <div className="flex items-center gap-3 text-left">
                    <div className="w-11 h-11 rounded-xl bg-navy-800 text-gold-400 flex items-center justify-center shrink-0">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm font-extrabold text-navy-900">
                        {uploadingMedia
                          ? 'Memproses media lokal...'
                          : 'Upload Media dari Perangkat Lokal (Semua Format)'}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Klik atau tarik file ke sini: JPG, PNG, WEBP, GIF, SVG, HEIC, MP4, MOV, MKV, WEBM, MP3, PDF, DOCX, ZIP, dll.
                      </p>
                    </div>
                  </div>
                  <span className="px-3.5 py-2 rounded-xl bg-gold-500 hover:bg-gold-400 text-navy-950 text-xs font-extrabold shrink-0 shadow-sm">
                    Pilih File
                  </span>
                </div>

                {/* Selected Local File Badge */}
                {adminForm.mediaUrl.startsWith('localmedia://') && (
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="font-bold text-navy-900 truncate">
                        {adminForm.mediaFileName || 'File Lokal Terlampir'}
                      </span>
                      {adminForm.mediaFileSize > 0 && (
                        <span className="text-slate-500 shrink-0">
                          ({formatFileSize(adminForm.mediaFileSize)})
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setAdminForm({
                          ...adminForm,
                          mediaUrl: 'sample://olympiad',
                          mediaType: 'photo',
                          mediaFileName: '',
                          mediaFileSize: 0,
                          mediaMimeType: '',
                        })
                      }
                      className="text-red-600 hover:text-red-700 font-bold shrink-0"
                    >
                      Hapus File
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    type="text"
                    value={adminForm.mediaUrl}
                    onChange={(e) =>
                      setAdminForm({
                        ...adminForm,
                        mediaUrl: e.target.value,
                        mediaFileName: e.target.value.startsWith('localmedia://')
                          ? adminForm.mediaFileName
                          : '',
                        mediaFileSize: e.target.value.startsWith('localmedia://')
                          ? adminForm.mediaFileSize
                          : 0,
                      })
                    }
                    placeholder="Atau masukkan URL media (https://...) / preset"
                    className={`${
                      adminForm.mediaType === 'video' ? 'sm:col-span-3' : 'sm:col-span-4'
                    } px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-800`}
                  />
                  {adminForm.mediaType === 'video' && (
                    <input
                      type="text"
                      value={adminForm.duration}
                      onChange={(e) => setAdminForm({ ...adminForm, duration: e.target.value })}
                      placeholder="Durasi 02:30"
                      className="sm:col-span-1 px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-800"
                    />
                  )}
                </div>
                {adminErrors.mediaUrl && (
                  <p className="text-xs text-red-600 font-semibold">{adminErrors.mediaUrl}</p>
                )}
                {adminErrors.duration && (
                  <p className="text-xs text-red-600 font-semibold">{adminErrors.duration}</p>
                )}

                <div className="flex flex-wrap gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-500 py-1 mr-1">
                    Preset Visual:
                  </span>
                  {PRESET_MEDIA.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() =>
                        setAdminForm({
                          ...adminForm,
                          mediaUrl: preset.value,
                          mediaType: preset.type,
                          mediaFileName: '',
                          mediaFileSize: 0,
                          mediaMimeType: '',
                        })
                      }
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                        adminForm.mediaUrl === preset.value
                          ? 'bg-navy-800 text-gold-400 border-navy-800'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-navy-900 h-44 relative">
                  <MediaThumbnail
                    mediaUrl={adminForm.mediaUrl}
                    mediaType={adminForm.mediaType}
                    mediaFileName={adminForm.mediaFileName}
                    mediaFileSize={adminForm.mediaFileSize}
                    themeKey={
                      PRESET_MEDIA.find((p) => p.value === adminForm.mediaUrl)?.themeKey || 'olympiad'
                    }
                    title={adminForm.title || 'Preview Media'}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-navy-950/80 text-gold-400 text-[11px] font-bold">
                    Live Preview ({adminForm.mediaType.toUpperCase()})
                  </span>
                  {adminForm.mediaType === 'video' && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <span className="w-11 h-11 rounded-full bg-gold-500 text-navy-950 flex items-center justify-center shadow-lg">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-navy-900">
                    Deskripsi Lengkap Berita *
                  </label>
                  <span className="text-[11px] text-slate-400">
                    {adminForm.description.length} karakter
                  </span>
                </div>
                <textarea
                  rows={4}
                  value={adminForm.description}
                  onChange={(e) => setAdminForm({ ...adminForm, description: e.target.value })}
                  placeholder="Tuliskan kronologi lengkap, narasumber, serta informasi penting berita untuk warga SMA Negeri 3 Metro..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-800"
                />
                {adminErrors.description && (
                  <p className="text-xs text-red-600 font-semibold mt-1">{adminErrors.description}</p>
                )}
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={adminForm.featured}
                  onChange={(e) => setAdminForm({ ...adminForm, featured: e.target.checked })}
                  className="w-4 h-4 accent-[#112D4E] rounded"
                />
                <span className="text-xs sm:text-sm font-semibold text-slate-700">
                  Tampilkan juga pada Slider Berita Utama (Hero Headline Carousel)
                </span>
              </label>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowAdminModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-navy-950 text-sm font-extrabold shadow-md transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{editingArticleId ? 'Simpan Perubahan' : 'Publikasikan Sekarang'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTargetId && (
        <div
          className="fixed inset-0 z-[55] bg-navy-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setDeleteTargetId(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-navy-900">Hapus Berita Ini?</h3>
                <p className="text-xs text-slate-500">
                  Tindakan ini akan menghapus berita dari Domain Admin &amp; Domain Portal Berita.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTargetId(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDeleteArticle}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold shadow"
              >
                Ya, Hapus Berita
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-[60] max-w-sm bg-navy-900 text-white px-4 py-3 rounded-2xl shadow-2xl border-2 border-gold-500 flex items-center gap-3 transition-all duration-300">
          <CheckCircle2 className="w-5 h-5 text-gold-400 shrink-0" />
          <p className="text-xs sm:text-sm font-semibold leading-snug">{toast.message}</p>
        </div>
      )}
    </div>
  );
}
