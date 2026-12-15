import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  Play,
  Eye,
  Calendar,
  Share2,
  MessageSquare,
  Trophy,
  Award,
  Flame,
  X,
  CheckCircle2,
  Video as VideoIcon,
  MapPin,
  Sparkles,
  Filter,
  Clock,
  SlidersHorizontal,
} from 'lucide-react';
import {
  Bisma3Logo,
  Sman3Logo,
  MediaThumbnail,
  CATEGORIES,
  CATEGORY_LABELS,
  useBismaData,
  BismaFooter,
  ArticleDetailModal,
  BookmarksDrawer,
} from '../shared/bismaShared';

export default function NewsPortal() {
  const { articles, setArticles, bookmarks, setBookmarks } = useBismaData();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('#All');
  const [sortBy, setSortBy] = useState('latest');
  const [heroIndex, setHeroIndex] = useState(0);

  const [selectedArticleId, setSelectedArticleId] = useState(null);
  const [showBookmarksDrawer, setShowBookmarksDrawer] = useState(false);

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const feedSectionRef = useRef(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3400);
  };

  const heroSlides = useMemo(() => {
    const featured = articles.filter((a) => a.featured);
    return (featured.length > 0 ? featured : articles).slice(0, 4);
  }, [articles]);

  useEffect(() => {
    if (heroIndex >= heroSlides.length) setHeroIndex(0);
  }, [heroSlides.length, heroIndex]);

  useEffect(() => {
    if (heroSlides.length <= 1) return undefined;
    const interval = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [heroSlides.length]);

  const selectedArticle = useMemo(
    () => articles.find((a) => a.id === selectedArticleId) || null,
    [articles, selectedArticleId]
  );

  const openArticle = (articleId) => {
    setArticles((prev) =>
      prev.map((art) => (art.id === articleId ? { ...art, views: art.views + 1 } : art))
    );
    setSelectedArticleId(articleId);
  };

  const toggleBookmark = (articleId, e) => {
    if (e) e.stopPropagation();
    const isSaved = bookmarks.includes(articleId);
    if (isSaved) {
      setBookmarks((prev) => prev.filter((id) => id !== articleId));
      showToast('Berita dihapus dari daftar tersimpan.', 'info');
    } else {
      setBookmarks((prev) => [articleId, ...prev]);
      showToast('Berita berhasil disimpan ke daftar bacaan!', 'success');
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

  const achievementArticles = useMemo(
    () =>
      articles
        .filter((a) => a.category === '#StudentAchievements' || a.achievementTier)
        .slice(0, 4),
    [articles]
  );

  const topPopular = useMemo(
    () => [...articles].sort((a, b) => b.views - a.views).slice(0, 5),
    [articles]
  );

  const savedArticlesList = useMemo(
    () => articles.filter((a) => bookmarks.includes(a.id)),
    [articles, bookmarks]
  );

  const getArticleShareUrl = (art) => {
    const base =
      typeof window !== 'undefined'
        ? window.location.href.split('#')[0]
        : 'https://berita.sman3metro.sch.id';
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
      } else {
        const el = document.createElement('textarea');
        el.value = caption;
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      showToast('Link & caption copied! Ready to paste to Instagram Story/Bio', 'success');
    } catch {
      showToast('Link & caption copied! Ready to paste to Instagram Story/Bio', 'success');
    }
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
    showToast('Komentar Anda berhasil dipublikasikan!', 'success');
  };

  const handleFooterCategoryClick = (cat) => {
    setActiveCategory(cat);
    feedSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-800">
      {/* Top Institutional Bar */}
      <div className="bg-navy-900 text-slate-200 text-xs py-1.5 border-b border-navy-700/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-gold-500 animate-pulse" />
            <span className="font-medium text-gold-400">DOMAIN BERITA</span>
            <span className="hidden sm:inline text-slate-300">
              • Unggul dalam Prestasi, Berakhlak Mulia, dan Berwawasan Lingkungan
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

      {/* Header (No Docs/Dokumen text) */}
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
                  <span className="text-lg sm:text-xl font-extrabold tracking-tight text-white block">
                    BISMA 3
                  </span>
                  <p className="text-xs sm:text-sm text-slate-200 font-medium leading-tight">
                    Portal Berita SMA Negeri 3 Metro
                  </p>
                </div>
              </button>

              {/* Mobile Actions */}
              <div className="flex lg:hidden items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowBookmarksDrawer(true)}
                  className="relative p-2 rounded-xl bg-navy-900/80 border border-navy-700 hover:border-gold-500 transition-colors"
                  aria-label="Berita Tersimpan"
                >
                  <Bookmark className="w-5 h-5 text-gold-400" />
                  {bookmarks.length > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-gold-500 text-navy-950 text-[11px] font-extrabold flex items-center justify-center">
                      {bookmarks.length}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Search & Desktop Actions */}
            <div className="flex items-center gap-2.5 flex-1 lg:max-w-xl lg:justify-end">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari berita, prestasi siswa, atau tag..."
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

              <button
                type="button"
                onClick={() => setShowBookmarksDrawer(true)}
                className="hidden lg:inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-navy-900/90 border border-navy-700 hover:border-gold-500 text-sm font-semibold text-white transition-all shrink-0"
              >
                <Bookmark className="w-4 h-4 text-gold-400" />
                <span>Tersimpan</span>
                <span className="px-2 py-0.5 rounded-full bg-gold-500 text-navy-950 text-xs font-extrabold">
                  {bookmarks.length}
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
        {/* Hero Carousel (Auto-slide without Auto/Pause toggle) */}
        {heroSlides.length > 0 && (
          <section
            aria-label="Berita Utama Pilihan"
            className="relative rounded-3xl overflow-hidden bg-navy-900 shadow-xl border border-slate-200/80"
          >
            <div className="relative h-[400px] sm:h-[440px] lg:h-[470px]">
              {heroSlides.map((slide, idx) => {
                const isActive = idx === heroIndex;
                return (
                  <div
                    key={slide.id}
                    className={`absolute inset-0 transition-all duration-700 ${
                      isActive ? 'opacity-100 z-10 scale-100' : 'opacity-0 z-0 scale-105 pointer-events-none'
                    }`}
                  >
                    <MediaThumbnail
                      mediaUrl={slide.mediaUrl}
                      mediaType={slide.mediaType}
                      mediaFileName={slide.mediaFileName}
                      mediaFileSize={slide.mediaFileSize}
                      themeKey={slide.themeKey}
                      title={slide.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-900/75 to-navy-950/25" />

                    {slide.mediaType === 'video' && (
                      <button
                        type="button"
                        onClick={() => openArticle(slide.id)}
                        className="hidden sm:flex absolute right-10 top-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-gold-500/95 hover:bg-gold-400 text-navy-950 items-center justify-center shadow-2xl hover:scale-105 transition-transform"
                        title="Putar Video"
                      >
                        <Play className="w-8 h-8 fill-current ml-1" />
                      </button>
                    )}

                    <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 max-w-3xl">
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-500 text-navy-950 text-xs font-extrabold uppercase tracking-wider shadow">
                          <Sparkles className="w-3.5 h-3.5" />
                          Headline Utama
                        </span>
                        <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-white text-xs font-semibold border border-white/20">
                          {slide.category}
                        </span>
                        {slide.mediaType === 'video' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-600/90 text-white text-xs font-bold">
                            <VideoIcon className="w-3.5 h-3.5" />
                            Video • {slide.duration}
                          </span>
                        )}
                      </div>

                      <h1 className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-white leading-tight mb-3 drop-shadow">
                        {slide.title}
                      </h1>
                      <p className="text-sm sm:text-base text-slate-200 line-clamp-2 mb-5 max-w-2xl">
                        {slide.summary}
                      </p>

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => openArticle(slide.id)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-navy-950 font-extrabold text-sm shadow-lg transition-all"
                        >
                          <span>Baca Selengkapnya</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => toggleBookmark(slide.id, e)}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-sm font-semibold border border-white/20 transition-all"
                        >
                          {bookmarks.includes(slide.id) ? (
                            <>
                              <BookmarkCheck className="w-4 h-4 text-gold-400" />
                              <span>Tersimpan</span>
                            </>
                          ) : (
                            <>
                              <Bookmark className="w-4 h-4" />
                              <span>Simpan</span>
                            </>
                          )}
                        </button>
                        <span className="text-xs text-slate-300 flex items-center gap-1.5 ml-1">
                          <Calendar className="w-3.5 h-3.5 text-gold-400" />
                          {slide.date}
                          <span className="mx-1">•</span>
                          <Eye className="w-3.5 h-3.5 text-gold-400" />
                          {slide.views.toLocaleString('id-ID')} tayangan
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {heroSlides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setHeroIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
                    }
                    aria-label="Slide sebelumnya"
                    className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-navy-950/65 hover:bg-gold-500 text-white hover:text-navy-950 backdrop-blur-md border border-white/20 flex items-center justify-center transition-all"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroIndex((prev) => (prev + 1) % heroSlides.length)}
                    aria-label="Slide berikutnya"
                    className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-navy-950/65 hover:bg-gold-500 text-white hover:text-navy-950 backdrop-blur-md border border-white/20 flex items-center justify-center transition-all"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <div className="absolute bottom-5 right-6 z-20 hidden sm:flex items-center gap-2">
                    {heroSlides.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setHeroIndex(idx)}
                        aria-label={`Pilih slide ${idx + 1}`}
                        className={`h-2.5 rounded-full transition-all ${
                          idx === heroIndex ? 'w-8 bg-gold-500' : 'w-2.5 bg-white/45 hover:bg-white/75'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>
        )}

        {/* Tag Filter Bar */}
        <section aria-label="Filter Kategori Berita">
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

        {/* Dedicated Student Achievements Section */}
        {activeCategory === '#All' && !searchQuery && (
          <section
            aria-label="Prestasi Siswa SMA Negeri 3 Metro"
            className="rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-900 p-6 sm:p-8 text-white shadow-xl border border-navy-700 relative overflow-hidden"
          >
            <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-gold-500/10 blur-2xl pointer-events-none" />
            <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/20 border border-gold-500/40 text-gold-400 text-xs font-extrabold uppercase tracking-wider mb-2">
                  <Trophy className="w-3.5 h-3.5" />
                  Hall of Fame • SMAN 3 Komet
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  Prestasi Siswa <span className="text-gold-400">(Student Achievements)</span>
                </h2>
                <p className="text-sm text-slate-300 mt-1">
                  Penghargaan akademik, inovasi riset, olahraga, dan kedisiplinan siswa SMA Negeri 3 Metro.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleFooterCategoryClick('#StudentAchievements')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gold-500 hover:bg-gold-400 text-navy-950 text-xs sm:text-sm font-extrabold transition-colors self-start sm:self-auto shrink-0"
              >
                <span>Lihat Semua Prestasi</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {achievementArticles.map((item) => (
                <article
                  key={item.id}
                  onClick={() => openArticle(item.id)}
                  className="group cursor-pointer rounded-2xl bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/15 hover:border-gold-400/70 overflow-hidden transition-all duration-300 flex flex-col"
                >
                  <div className="relative h-40 overflow-hidden">
                    <MediaThumbnail
                      mediaUrl={item.mediaUrl}
                      mediaType={item.mediaType}
                      mediaFileName={item.mediaFileName}
                      mediaFileSize={item.mediaFileSize}
                      themeKey={item.themeKey}
                      title={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-transparent to-transparent" />
                    <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gold-500 text-navy-950 text-[11px] font-extrabold shadow">
                      <Award className="w-3 h-3" />
                      {item.achievementTier || 'Juara Prestasi'}
                    </span>
                    {item.mediaType === 'video' && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="w-10 h-10 rounded-full bg-navy-950/80 border border-gold-400 text-gold-400 flex items-center justify-center">
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-bold text-gold-400 mb-1 line-clamp-1">
                        {item.studentName || 'Siswa Berprestasi SMAN 3 Metro'}
                      </p>
                      <h3 className="text-sm font-bold text-white group-hover:text-gold-300 transition-colors line-clamp-2 mb-2">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-300 line-clamp-2">{item.summary}</p>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300">
                      <span>{item.date}</span>
                      <span className="inline-flex items-center gap-1 text-gold-400 font-semibold">
                        Detail <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Main Grid: News Feed + Sticky Top 5 Popular Sidebar */}
        <section ref={feedSectionRef} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-navy-900 flex items-center gap-2">
                  <span>{CATEGORY_LABELS[activeCategory] || activeCategory}</span>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-navy-800 text-gold-400">
                    {filteredArticles.length} Konten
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
                  Coba ubah kata kunci pencarian atau kategori tag.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('#All');
                  }}
                  className="px-5 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-900 text-white text-sm font-bold transition-colors"
                >
                  Reset Semua Filter
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {filteredArticles.map((art) => {
                  const isSaved = bookmarks.includes(art.id);
                  return (
                    <article
                      key={art.id}
                      onClick={() => openArticle(art.id)}
                      className="group cursor-pointer bg-white rounded-2xl border border-slate-200/90 hover:border-navy-700/40 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col"
                    >
                      <div className="relative h-48 overflow-hidden bg-navy-900">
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

                        <button
                          type="button"
                          onClick={(e) => toggleBookmark(art.id, e)}
                          aria-label={isSaved ? 'Hapus dari tersimpan' : 'Simpan berita'}
                          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition-all ${
                            isSaved
                              ? 'bg-gold-500 text-navy-950 border-gold-400 shadow'
                              : 'bg-navy-950/65 text-white border-white/20 hover:bg-gold-500 hover:text-navy-950'
                          }`}
                        >
                          {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                        </button>

                        {art.mediaType === 'video' && (
                          <>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="w-12 h-12 rounded-full bg-gold-500/95 text-navy-950 flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                                <Play className="w-5 h-5 fill-current ml-0.5" />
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

                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="text-base font-extrabold text-navy-900 group-hover:text-navy-700 leading-snug mb-2 line-clamp-2">
                            {art.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
                            {art.summary}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                          <div className="flex items-center gap-3">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-navy-700" />
                              {art.date}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Eye className="w-3.5 h-3.5 text-navy-700" />
                              {art.views.toLocaleString('id-ID')}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 text-slate-500 mr-1">
                              <MessageSquare className="w-3.5 h-3.5" />
                              {art.comments?.length || 0}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleShareWhatsApp(art);
                              }}
                              title="Bagikan ke WhatsApp"
                              className="p-1.5 rounded-lg hover:bg-emerald-50 text-slate-500 hover:text-emerald-600 transition-colors"
                            >
                              <Share2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Sticky Sidebar: Top 5 Most Popular */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
              <div className="bg-navy-800 px-5 py-4 border-b-2 border-gold-500 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-gold-400" />
                  <h2 className="text-base font-extrabold text-white">Berita Terpopuler</h2>
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-gold-400">Top 5</span>
              </div>

              <div className="divide-y divide-slate-100">
                {topPopular.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openArticle(item.id)}
                    className="w-full text-left p-4 hover:bg-slate-50 transition-colors flex items-start gap-3 group"
                  >
                    <div
                      className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center font-extrabold text-xs shadow-sm ${
                        idx === 0
                          ? 'bg-gold-500 text-navy-950'
                          : idx === 1
                          ? 'bg-navy-800 text-gold-400'
                          : 'bg-slate-100 text-navy-800 border border-slate-200'
                      }`}
                    >
                      {idx + 1}
                    </div>

                    <div className="relative w-16 h-14 rounded-lg overflow-hidden shrink-0 bg-navy-900">
                      <MediaThumbnail
                        mediaUrl={item.mediaUrl}
                        mediaType={item.mediaType}
                        mediaFileName={item.mediaFileName}
                        mediaFileSize={item.mediaFileSize}
                        themeKey={item.themeKey}
                        title={item.title}
                        className="w-full h-full object-cover"
                      />
                      {item.mediaType === 'video' && (
                        <span className="absolute inset-0 bg-black/35 flex items-center justify-center">
                          <Play className="w-3.5 h-3.5 text-gold-400 fill-current" />
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <span className="inline-block text-[10px] font-bold text-navy-700 bg-navy-800/5 px-2 py-0.5 rounded mb-1">
                        {item.category}
                      </span>
                      <h3 className="text-xs sm:text-sm font-bold text-navy-900 group-hover:text-navy-700 line-clamp-2 leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1.5">
                        <Eye className="w-3 h-3 text-gold-600" />
                        <span>{item.views.toLocaleString('id-ID')} tayangan</span>
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-navy-900 to-navy-800 rounded-2xl p-5 text-white shadow-md border border-navy-700">
              <div className="flex items-center gap-3 mb-3">
                <Sman3Logo className="w-11 h-11 shrink-0" />
                <div>
                  <h3 className="font-extrabold text-sm text-white">SMA Negeri 3 Metro</h3>
                  <p className="text-xs text-gold-400 font-semibold">SMAN 3 Komet • Akreditasi A</p>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                Portal BISMA 3 menyajikan liputan jurnalistik siswa, arsip prestasi, pengumuman
                akademik, serta galeri foto &amp; video resmi sekolah.
              </p>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-white/10 rounded-xl p-2.5 border border-white/10">
                  <div className="text-base font-extrabold text-gold-400">{articles.length}</div>
                  <div className="text-[10px] text-slate-300">Artikel</div>
                </div>
                <div className="bg-white/10 rounded-xl p-2.5 border border-white/10">
                  <div className="text-base font-extrabold text-gold-400">
                    {articles.filter((a) => a.mediaType === 'video').length}
                  </div>
                  <div className="text-[10px] text-slate-300">Video</div>
                </div>
                <div className="bg-white/10 rounded-xl p-2.5 border border-white/10">
                  <div className="text-base font-extrabold text-gold-400">
                    {articles.filter((a) => a.category === '#StudentAchievements').length}
                  </div>
                  <div className="text-[10px] text-slate-300">Prestasi</div>
                </div>
              </div>
            </div>
          </aside>
        </section>
      </main>

      <BismaFooter
        onCategoryClick={handleFooterCategoryClick}
        subtitle="Portal Berita SMA Negeri 3 Metro"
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
        isAdminMode={false}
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

      {toast && (
        <div className="fixed bottom-5 right-5 z-[60] max-w-sm bg-navy-900 text-white px-4 py-3 rounded-2xl shadow-2xl border-2 border-gold-500 flex items-center gap-3 transition-all duration-300">
          <CheckCircle2 className="w-5 h-5 text-gold-400 shrink-0" />
          <p className="text-xs sm:text-sm font-semibold leading-snug">{toast.message}</p>
        </div>
      )}
    </div>
  );
}
