/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CartDrawer, CartLineItem } from './components/CartDrawer';
import { CommercialFooter } from './components/CommercialFooter';
import { HomeVideoSection } from './components/HomeVideoSection';
import { MenuVisual } from './components/MenuVisual';
import {
  computeShippingFee,
  formatIDR,
  HOME_FEATURED_IDS,
  MENU_CATEGORIES,
  MENU_ITEMS,
  PROMO_MESSAGES,
  SOLO_RAYA_ZONES,
  TOTAL_SLIDES,
  WA_PHONE,
} from './data/bakeryData';

const SLIDE_TABS = ['Home', 'About Us', 'Product', 'Services', 'Artikel', 'Contact Us'];

function openWhatsAppUrl(url: string) {
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export default function App() {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [promoIdx, setPromoIdx] = useState(0);
  const [activeCategory, setActiveCategory] = useState<string>('Semua');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [cartItems, setCartItems] = useState<CartLineItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedZone, setSelectedZone] = useState<string>(SOLO_RAYA_ZONES[0].id);

  // Services shipping calculator state
  const [calcZone, setCalcZone] = useState<string>(SOLO_RAYA_ZONES[0].id);
  const [calcSubtotal, setCalcSubtotal] = useState<number>(75000);

  // Toast state
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  // Slide refs for scroll-to-top on switch
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const touchStartRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactTopic, setContactTopic] = useState('Tanya Stok Menu Harian');
  const [contactArea, setContactArea] = useState('Grogol / Manang / Babad (Rp 3.000)');
  const [contactDate, setContactDate] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [complaintImageName, setComplaintImageName] = useState('');
  const [complaintImagePreview, setComplaintImagePreview] = useState('');

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 2100);
  }, []);

  const goToSlide = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_SLIDES - 1, index));
    setActiveSlideIndex(clamped);
    const pane = slideRefs.current[clamped];
    if (pane) pane.scrollTop = 0;
  }, []);

  // Rotating top announcement strip
  useEffect(() => {
    const id = window.setInterval(() => {
      setPromoIdx((prev) => (prev + 1) % PROMO_MESSAGES.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        setActiveSlideIndex((prev) => Math.min(TOTAL_SLIDES - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setActiveSlideIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'Escape') {
        setIsCartOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      if (complaintImagePreview) URL.revokeObjectURL(complaintImagePreview);
    };
  }, [complaintImagePreview]);

  const addToCart = useCallback(
    (productId: string) => {
      const product = MENU_ITEMS.find((p) => p.id === productId);
      if (!product) return;
      setCartItems((prev) => {
        const existing = prev.find((i) => i.id === productId);
        if (existing) {
          return prev.map((i) => (i.id === productId ? { ...i, qty: i.qty + 1 } : i));
        }
        return [...prev, { ...product, qty: 1 }];
      });
      showToast(`+1 ${product.name} masuk keranjang`);
    },
    [showToast]
  );

  const setCartQty = useCallback((productId: string, qty: number) => {
    if (qty <= 0) {
      setCartItems((prev) => prev.filter((i) => i.id !== productId));
    } else {
      setCartItems((prev) => prev.map((i) => (i.id === productId ? { ...i, qty } : i)));
    }
  }, []);

  const clearAllCartItems = useCallback(() => {
    setCartItems([]);
    showToast('Keranjang telah dikosongkan');
  }, [showToast]);

  const getCartItemQty = useCallback(
    (id: string) => cartItems.find((i) => i.id === id)?.qty || 0,
    [cartItems]
  );

  const quickJumpCategory = useCallback(
    (category: string) => {
      setActiveCategory(category);
      goToSlide(2);
    },
    [goToSlide]
  );

  const handleHeaderSearch = (value: string) => {
    setSearchKeyword(value);
    if (value.trim() && activeSlideIndex !== 2) {
      goToSlide(2);
    }
  };

  const applyShippingZoneToCart = () => {
    setSelectedZone(calcZone);
    setIsCartOpen(true);
    showToast('Zona pengiriman Solo Raya diterapkan ke keranjang');
  };

  const handleZoneChangeFromCart = (zoneId: string) => {
    setSelectedZone(zoneId);
    setCalcZone(zoneId);
  };

  const copyBakeryPhone = async () => {
    try {
      await navigator.clipboard.writeText('085742779507');
      showToast('Nomor WhatsApp 0857-4277-9507 berhasil disalin');
    } catch {
      showToast('Nomor WhatsApp: 0857-4277-9507');
    }
  };

  const handleSlideComplaintImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      clearSlideComplaintImage();
      return;
    }
    if (complaintImagePreview) URL.revokeObjectURL(complaintImagePreview);
    setComplaintImageName(file.name);
    setComplaintImagePreview(URL.createObjectURL(file));
    showToast(`Gambar "${file.name}" ditambahkan`);
  };

  const clearSlideComplaintImage = () => {
    if (complaintImagePreview) URL.revokeObjectURL(complaintImagePreview);
    setComplaintImageName('');
    setComplaintImagePreview('');
  };

  const submitSlideContactForm = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = [
      'Halo Queenaell Bakery (QueenEats Bakery), saya menghubungi melalui halaman Contact Us:',
      '',
      `Nama: ${contactName.trim()}`,
      `No. WhatsApp: ${contactPhone.trim()}`,
      `Keperluan: ${contactTopic}`,
      `Area Pengiriman: ${contactArea}`,
    ];
    if (contactDate.trim()) lines.push(`Waktu Kebutuhan: ${contactDate.trim()}`);
    if (complaintImageName) {
      lines.push(`Lampiran Foto: ${complaintImageName} (akan saya kirimkan di chat ini)`);
    }
    lines.push('', 'Pesan:', contactMessage.trim());
    openWhatsAppUrl(`https://wa.me/${WA_PHONE}?text=${encodeURIComponent(lines.join('\n'))}`);
    showToast(
      complaintImageName
        ? 'Membuka WhatsApp — jangan lupa kirim foto lampiran di chat ya.'
        : 'Membuka WhatsApp untuk mengirim pesan Anda...'
    );
  };

  const resetContactForm = () => {
    setContactName('');
    setContactPhone('');
    setContactTopic('Tanya Stok Menu Harian');
    setContactArea('Grogol / Manang / Babad (Rp 3.000)');
    setContactDate('');
    setContactMessage('');
    clearSlideComplaintImage();
  };

  const totalQty = useMemo(() => cartItems.reduce((sum, i) => sum + i.qty, 0), [cartItems]);
  const cartSubtotal = useMemo(
    () => cartItems.reduce((sum, i) => sum + i.price * i.qty, 0),
    [cartItems]
  );

  const featuredItems = useMemo(
    () => MENU_ITEMS.filter((m) => HOME_FEATURED_IDS.includes(m.id)),
    []
  );

  const filteredMenuItems = useMemo(() => {
    const q = searchKeyword.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      const matchCat = activeCategory === 'Semua' || item.category === activeCategory;
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [activeCategory, searchKeyword]);

  const calcZoneObj = SOLO_RAYA_ZONES.find((z) => z.id === calcZone) || SOLO_RAYA_ZONES[0];
  const calcFinalFee = computeShippingFee(calcSubtotal, calcZone);
  const calcDiscount = calcZoneObj.fee > 0 && calcSubtotal >= 150000 ? 3000 : 0;

  return (
    <div className="bg-cream text-pastry font-sans antialiased selection:bg-caramel selection:text-cream h-screen w-screen overflow-hidden flex flex-col">
      {/* Busy Commercial Header: Top Promo Bar + Main Nav + Sub-Nav Slide & Quick Filter Bar */}
      <header
        id="qbHeader"
        className="fixed top-0 left-0 right-0 z-40 bg-cream/95 backdrop-blur-md border-b border-pastry/12 shadow-soft"
      >
        {/* 1. Rotating Announcement / Promo Strip */}
        <div className="bg-pastry text-cream text-[11px] sm:text-xs px-3 sm:px-6 py-1.5 border-b border-cream/10">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2 py-0.5 rounded-full bg-caramel text-cream text-[10px] font-extrabold uppercase shrink-0">
                Promo &amp; Info
              </span>
              <button
                type="button"
                onClick={() => goToSlide(3)}
                className="truncate text-left hover:text-[#F4B97A] transition font-medium"
              >
                {PROMO_MESSAGES[promoIdx]}
              </button>
            </div>
            <div className="hidden md:flex items-center gap-3 text-[11px] text-cream/85 shrink-0">
              <span>Buka 08.00–20.00 WIB</span>
              <span className="text-cream/30">&bull;</span>
              <a
                href={`https://wa.me/${WA_PHONE}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#F4B97A] font-bold hover:underline"
              >
                WA 0857-4277-9507
              </a>
            </div>
          </div>
        </div>

        {/* 2. Main Navigation Bar */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand Identity */}
          <button
            type="button"
            onClick={() => goToSlide(0)}
            className="flex items-center gap-2.5 text-left group focus:outline-none shrink-0"
            aria-label="Ke Beranda Queenaell Bakery"
          >
            <div className="w-10 h-10 rounded-2xl bg-pastry text-cream flex items-center justify-center shadow-sm group-hover:bg-caramel transition">
              <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none" aria-hidden="true">
                <path
                  d="M6 19C6 13.5 10.5 9 16 9C21.5 9 26 13.5 26 19"
                  stroke="#FAF5EE"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M9 19.5C9.5 15.8 12.4 13.5 16 13.5C19.6 13.5 22.5 15.8 23 19.5"
                  stroke="#F4B97A"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path d="M5 21.5H27" stroke="#FAF5EE" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <div className="font-serif font-bold text-sm sm:text-base text-pastry leading-tight">
                Queenaell Bakery
              </div>
              <div className="text-[10px] sm:text-[11px] text-cocoa font-medium leading-tight">
                QueenEats Bakery &bull; Solo Raya
              </div>
            </div>
          </button>

          {/* Desktop Slide Navigation Links (6 Pages) */}
          <nav
            aria-label="Navigasi Halaman Utama"
            className="hidden xl:flex items-center gap-1 bg-sand p-1 rounded-2xl border border-pastry/10"
          >
            {SLIDE_TABS.map((label, idx) => {
              const isActive = idx === activeSlideIndex;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-caramel text-cream shadow-sm'
                      : 'text-cocoa hover:text-pastry'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Search Input Bar */}
          <div className="hidden md:flex items-center flex-1 max-w-xs bg-white rounded-2xl border border-pastry/15 px-3 py-1.5 focus-within:border-caramel shadow-inner">
            <span className="text-xs text-cocoa mr-2" aria-hidden="true">
              &#128269;
            </span>
            <input
              type="search"
              value={searchKeyword}
              placeholder="Cari croissant, toast, cake, drink..."
              onChange={(e) => handleHeaderSearch(e.target.value)}
              className="w-full bg-transparent text-xs font-medium text-pastry placeholder:text-cocoa/60 focus:outline-none"
            />
          </div>

          {/* WhatsApp CTA & Live Cart Button */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <a
              href={`https://wa.me/${WA_PHONE}?text=Halo%20Queenaell%20Bakery%20(QueenEats)%2C%20saya%20ingin%20bertanya%20%2F%20memesan.`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-sage hover:bg-sageDeep text-cream text-xs font-bold shadow-sm transition whitespace-nowrap shrink-0"
            >
              <span aria-hidden="true">&#128172;</span>
              <span className="hidden sm:inline">0857-4277-9507</span>
              <span className="sm:hidden">WA</span>
            </a>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-caramel hover:bg-caramelDeep text-cream text-xs font-extrabold shadow-sm transition whitespace-nowrap shrink-0"
              aria-label="Buka Keranjang Pemesanan"
            >
              <span className="text-sm leading-none font-black">+</span>
              <span className="hidden sm:inline">Keranjang</span>
              <span className="px-1.5 py-0.5 rounded-full bg-cream text-pastry text-[11px] font-extrabold leading-none tabular-nums">
                {totalQty}
              </span>
              <span className="hidden lg:inline text-[11px] font-bold text-cream/95 tabular-nums">
                {formatIDR(cartSubtotal)}
              </span>
            </button>
          </div>
        </div>

        {/* 3. Sub-Navigation Bar */}
        <div className="bg-sand/95 border-t border-pastry/10 px-3 sm:px-6 py-1.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 overflow-x-auto">
            <div className="flex xl:hidden items-center gap-1 shrink-0">
              {SLIDE_TABS.map((label, idx) => {
                const isActive = idx === activeSlideIndex;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => goToSlide(idx)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition ${
                      isActive ? 'bg-caramel text-cream shadow-sm' : 'text-cocoa hover:text-pastry'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <div className="hidden lg:flex items-center gap-1.5 text-[11px]">
              <span className="text-cocoa/80 font-semibold">Menu Cepat:</span>
              <button
                type="button"
                onClick={() => quickJumpCategory('Pastry & Croissant')}
                className="px-2 py-0.5 rounded-full bg-white hover:bg-caramel hover:text-cream border border-pastry/12 font-semibold transition whitespace-nowrap"
              >
                Croissant &amp; Pastry
              </button>
              <button
                type="button"
                onClick={() => quickJumpCategory('Bread & Toast')}
                className="px-2 py-0.5 rounded-full bg-white hover:bg-caramel hover:text-cream border border-pastry/12 font-semibold transition whitespace-nowrap"
              >
                Garlic Toast
              </button>
              <button
                type="button"
                onClick={() => quickJumpCategory('Cakes & Tarts')}
                className="px-2 py-0.5 rounded-full bg-white hover:bg-caramel hover:text-cream border border-pastry/12 font-semibold transition whitespace-nowrap"
              >
                Cake &amp; Tart
              </button>
              <button
                type="button"
                onClick={() => quickJumpCategory('Specialty Beverages')}
                className="px-2 py-0.5 rounded-full bg-white hover:bg-caramel hover:text-cream border border-pastry/12 font-semibold transition whitespace-nowrap"
              >
                Beverages
              </button>
            </div>
            <div className="flex items-center gap-2 shrink-0 text-[11px] font-bold text-sageDeep">
              <span className="w-2 h-2 rounded-full bg-sage inline-block" />
              <span>Buka &bull; Manang, Grogol</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Horizontal 6-Slide Viewport */}
      <main
        id="qbViewport"
        className="relative flex-1 w-full overflow-hidden"
        onTouchStart={(e) => {
          if (e.touches.length !== 1) return;
          touchStartRef.current = {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY,
            active: true,
          };
        }}
        onTouchEnd={(e) => {
          if (!touchStartRef.current.active || e.changedTouches.length !== 1) return;
          touchStartRef.current.active = false;
          const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
          const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
          if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.45) {
            if (dx < 0) goToSlide(activeSlideIndex + 1);
            else goToSlide(activeSlideIndex - 1);
          }
        }}
      >
        <div
          className="qb-slides-track"
          style={{ transform: `translateX(-${activeSlideIndex * (100 / TOTAL_SLIDES)}%)` }}
        >
          {/* SLIDE 01: HOME */}
          <section
            ref={(el) => {
              slideRefs.current[0] = el;
            }}
            aria-label="Home"
            className="qb-slide px-4 sm:px-8 lg:px-14"
          >
            <div className="max-w-7xl mx-auto space-y-7">
              {/* Hero Showcase: Video menyatu smooth dengan judul Home */}
              <div className="relative bg-white rounded-3xl overflow-hidden p-6 sm:p-8 lg:p-10 pb-48 sm:pb-56 lg:pb-10 border border-pastry/12 shadow-editorial">
                <HomeVideoSection />
                <div className="relative z-10 max-w-xl space-y-4">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sand text-caramelDeep text-xs font-extrabold uppercase tracking-wide border border-caramel/20 w-fit">
                    <span>&#10024;</span> Artisanal Patisserie &bull; Manang, Grogol, Sukoharjo
                  </div>
                  <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.65rem] font-bold text-pastry leading-[1.15] text-balance">
                    Pastry Renyah Berlapis &amp; Roti Hangat Khas{' '}
                    <span className="italic text-caramelDeep">Queenaell Bakery</span>
                  </h1>
                  <p className="text-cocoa text-sm sm:text-base leading-relaxed max-w-lg">
                    Dikenal juga sebagai <strong>QueenEats Bakery</strong> di kawasan{' '}
                    <strong>Manang, Grogol, Sukoharjo</strong>. Nikmati butter croissant, pain au chocolat,
                    garlic cheese toast, black forest cake, donat, puding, dan minuman segar dengan pengiriman
                    terjangkau ke seluruh Solo Raya.
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => goToSlide(2)}
                      className="px-5 py-3 rounded-2xl bg-caramel hover:bg-caramelDeep text-cream text-xs sm:text-sm font-bold shadow-soft transition"
                    >
                      + Buka Katalog Menu
                    </button>
                    <button
                      type="button"
                      onClick={() => goToSlide(3)}
                      className="px-4 py-3 rounded-2xl bg-sand hover:bg-sand/80 text-pastry border border-pastry/15 text-xs sm:text-sm font-bold transition"
                    >
                      Cek Ongkir Solo Raya
                    </button>
                    <button
                      type="button"
                      onClick={() => goToSlide(5)}
                      className="px-4 py-3 rounded-2xl bg-cream hover:bg-sand text-cocoa border border-pastry/12 text-xs sm:text-sm font-bold transition"
                    >
                      Hubungi Kami
                    </button>
                  </div>
                  <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-cocoa font-medium">
                    <span>&#9716; Dipanggang segar harian (08.00–20.00 WIB)</span>
                    <span>
                      &#9716; WhatsApp Order: <strong>0857-4277-9507</strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* Editorial Highlight Pillars */}
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl p-5 border border-pastry/12 shadow-soft">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-caramelDeep mb-1">
                    01 &bull; Lapisan Presisi
                  </div>
                  <h2 className="font-serif font-bold text-lg text-pastry">Tekstur Berlapis &amp; Empuk</h2>
                  <p className="text-xs sm:text-sm text-cocoa mt-1.5 leading-relaxed">
                    Laminasi dingin dan fermentasi terukur menghadirkan kulit luar renyah tipis dengan bagian dalam
                    lembut bersarang.
                  </p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-pastry/12 shadow-soft">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-sageDeep mb-1">
                    02 &bull; Menu Variatif
                  </div>
                  <h2 className="font-serif font-bold text-lg text-pastry">Pastry, Toast, Cake &amp; Drink</h2>
                  <p className="text-xs sm:text-sm text-cocoa mt-1.5 leading-relaxed">
                    15 pilihan menu di 6 kategori untuk sarapan, camilan sore, hampers, maupun acara keluarga.
                  </p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-pastry/12 shadow-soft">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-caramelDeep mb-1">
                    03 &bull; Pengiriman Hemat
                  </div>
                  <h2 className="font-serif font-bold text-lg text-pastry">Ongkir Solo Raya Terjangkau</h2>
                  <p className="text-xs sm:text-sm text-cocoa mt-1.5 leading-relaxed">
                    Mulai Rp 3.000 untuk Grogol/Manang/Babad, Rp 6.000 Sukoharjo Kota, Rp 8.000 Solo Kota, Rp 12.000
                    Karanganyar, dan Rp 15.000 Boyolali/Klaten.
                  </p>
                </div>
              </div>

              {/* Featured Favorites Preview Strip */}
              <div className="bg-white rounded-3xl p-6 border border-pastry/12 shadow-soft space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-serif font-bold text-xl text-pastry">Menu Favorit Hari Ini</h2>
                    <p className="text-xs text-cocoa">
                      Klik + untuk langsung memasukkan menu ke keranjang pemesanan.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => goToSlide(2)}
                    className="text-xs font-extrabold text-caramelDeep hover:underline"
                  >
                    Lihat Semua Menu &rarr;
                  </button>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {featuredItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-pastry/10 bg-cream/60 p-3.5 flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-sand">
                          <MenuVisual item={item} />
                        </div>
                        <div className="min-w-0">
                          <div className="font-serif font-bold text-sm text-pastry truncate">{item.name}</div>
                          <div className="text-[11px] text-cocoa truncate">{item.category}</div>
                          <div className="text-xs font-extrabold text-caramelDeep mt-0.5 tabular-nums">
                            {formatIDR(item.price)}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart(item.id)}
                        className="w-full py-1.5 rounded-xl bg-caramel hover:bg-caramelDeep text-cream text-xs font-bold transition"
                      >
                        + Tambah ke Keranjang
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <CommercialFooter activeSlideIndex={activeSlideIndex} onGoToSlide={goToSlide} />
            </div>
          </section>

          {/* SLIDE 02: ABOUT US */}
          <section
            ref={(el) => {
              slideRefs.current[1] = el;
            }}
            aria-label="About Us"
            className="qb-slide px-4 sm:px-8 lg:px-14"
          >
            <div className="max-w-7xl mx-auto space-y-7">
              <div className="bg-white rounded-3xl p-6 sm:p-8 lg:p-10 border border-pastry/12 shadow-editorial grid lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6 space-y-4">
                  <span className="inline-block px-3.5 py-1 rounded-full bg-sand text-caramelDeep text-xs font-extrabold uppercase tracking-wide">
                    02 &bull; About Us
                  </span>
                  <h2 className="font-serif text-2xl sm:text-4xl font-bold text-pastry leading-tight">
                    Cerita Dapur Queenaell Bakery di Manang, Grogol, Sukoharjo
                  </h2>
                  <p className="text-sm sm:text-base text-cocoa leading-relaxed">
                    <strong>Queenaell Bakery</strong> (juga dikenal sebagai <strong>QueenEats Bakery</strong>) lahir
                    dari kecintaan pada pastry berlapis yang renyah halus, roti susu dan toast yang gurih hangat,
                    serta camilan dan minuman yang menenangkan. Berlokasi di{' '}
                    <strong>Manang, Grogol, Sukoharjo</strong>, kami melayani pelanggan di seluruh{' '}
                    <strong>Solo Raya</strong>.
                  </p>
                  <p className="text-sm text-cocoa leading-relaxed">
                    Setiap adonan diolah dengan takaran yang konsisten dan dipanggang segar agar aromanya tetap
                    menggugah saat tiba di meja Anda.
                  </p>
                  <div className="grid grid-cols-3 gap-3 pt-2">
                    <div className="bg-cream rounded-2xl p-3.5 border border-pastry/12 text-center">
                      <div className="font-serif font-bold text-xl text-caramelDeep tabular-nums">
                        {MENU_ITEMS.length}
                      </div>
                      <div className="text-[11px] text-cocoa font-semibold">Varian Menu</div>
                    </div>
                    <div className="bg-cream rounded-2xl p-3.5 border border-pastry/12 text-center">
                      <div className="font-serif font-bold text-xl text-caramelDeep tabular-nums">6</div>
                      <div className="text-[11px] text-cocoa font-semibold">Kategori Produk</div>
                    </div>
                    <div className="bg-cream rounded-2xl p-3.5 border border-pastry/12 text-center">
                      <div className="font-serif font-bold text-xl text-caramelDeep">Solo Raya</div>
                      <div className="text-[11px] text-cocoa font-semibold">Area Layanan</div>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-6 space-y-4">
                  <div className="rounded-3xl overflow-hidden aspect-[16/10] bg-sand border border-pastry/12 shadow-soft">
                    <img
                      src="/src/assets/images/menu_garlic_cheese_toast_1797429477628.jpg"
                      alt="Proses Pemanggangan Roti & Pastry Queenaell Bakery"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="bg-sand/80 rounded-2xl p-4 border border-pastry/12 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs">
                      <div className="font-extrabold uppercase text-caramelDeep">Instagram &amp; Kontak Langsung</div>
                      <div className="font-semibold text-pastry mt-0.5">
                        @queen_eatss &bull; @bakes.queenaell &bull; WA 0857-4277-9507
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => goToSlide(2)}
                      className="px-4 py-2 rounded-xl bg-pastry hover:bg-cocoa text-cream text-xs font-bold transition"
                    >
                      Jelajahi Produk &rarr;
                    </button>
                  </div>
                </div>
              </div>

              <CommercialFooter activeSlideIndex={activeSlideIndex} onGoToSlide={goToSlide} />
            </div>
          </section>

          {/* SLIDE 03: PRODUCT CATALOG */}
          <section
            ref={(el) => {
              slideRefs.current[2] = el;
            }}
            aria-label="Product"
            className="qb-slide px-4 sm:px-8 lg:px-14"
          >
            <div className="max-w-7xl mx-auto space-y-5">
              <div className="relative bg-white rounded-3xl overflow-hidden p-6 sm:p-7 pb-48 sm:pb-56 lg:pb-7 border border-pastry/12 shadow-editorial">
                <HomeVideoSection />
                <div className="relative z-10 max-w-xl space-y-4">
                  <div>
                    <span className="inline-block px-3 py-1 rounded-full bg-sand text-caramelDeep text-xs font-extrabold uppercase tracking-wide">
                      03 &bull; Product Catalog
                    </span>
                    <h2 className="font-serif text-2xl sm:text-3xl font-bold text-pastry mt-1">
                      Pilihan Menu Queenaell Bakery
                    </h2>
                    <p className="text-xs sm:text-sm text-cocoa mt-1">
                      Tekan <strong>+ Tambah</strong> atau gunakan <strong>- / +</strong> pada kartu menu untuk
                      memasukkan item ke keranjang.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      type="search"
                      value={searchKeyword}
                      placeholder="Cari nama atau kategori menu..."
                      onChange={(e) => setSearchKeyword(e.target.value)}
                      className="rounded-2xl border border-pastry/20 bg-cream px-3.5 py-2 text-xs font-medium text-pastry focus:outline-none focus:border-caramel"
                    />
                    <button
                      type="button"
                      onClick={() => setIsCartOpen(true)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-caramel hover:bg-caramelDeep text-cream text-xs sm:text-sm font-bold shadow-soft transition shrink-0"
                    >
                      <span>+ Keranjang</span>
                      <span className="px-2 py-0.5 rounded-full bg-cream text-pastry text-xs font-extrabold tabular-nums">
                        {totalQty}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Category Filter Buttons */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {MENU_CATEGORIES.map((cat) => {
                  const selected = cat === activeCategory;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition border ${
                        selected
                          ? 'bg-pastry text-cream border-pastry shadow-sm'
                          : 'bg-white text-cocoa border-pastry/15 hover:bg-sand hover:text-pastry'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {/* Product Grid */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredMenuItems.length === 0 ? (
                  <div className="col-span-full bg-white rounded-3xl p-8 border border-pastry/12 text-center space-y-2">
                    <div className="font-serif font-bold text-lg text-pastry">Menu Tidak Ditemukan</div>
                    <p className="text-xs text-cocoa">
                      Coba kata kunci lain atau pilih kategori &quot;Semua&quot;.
                    </p>
                  </div>
                ) : (
                  filteredMenuItems.map((item) => {
                    const qty = getCartItemQty(item.id);
                    return (
                      <article
                        key={item.id}
                        className="group bg-white rounded-3xl overflow-hidden border border-pastry/12 shadow-soft flex flex-col justify-between"
                      >
                        <div>
                          <div className="relative aspect-[4/3] bg-sand overflow-hidden">
                            <MenuVisual item={item} />
                            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-pastry/90 text-cream text-[11px] font-bold">
                              {item.tag}
                            </span>
                          </div>
                          <div className="p-4 sm:p-5 space-y-1.5">
                            <div className="text-[11px] font-extrabold uppercase tracking-wide text-caramelDeep">
                              {item.category}
                            </div>
                            <h3 className="font-serif font-bold text-lg text-pastry leading-snug">{item.name}</h3>
                            <p className="text-xs text-cocoa leading-relaxed">{item.desc}</p>
                          </div>
                        </div>
                        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-2.5 flex items-center justify-between gap-2 border-t border-pastry/10">
                          <div className="font-extrabold text-sm sm:text-base text-pastry tabular-nums">
                            {formatIDR(item.price)}
                          </div>
                          {qty === 0 ? (
                            <button
                              type="button"
                              onClick={() => addToCart(item.id)}
                              className="px-4 py-2 rounded-xl bg-caramel hover:bg-caramelDeep text-cream text-xs font-extrabold transition"
                            >
                              + Tambah
                            </button>
                          ) : (
                            <div className="inline-flex items-center gap-1.5 bg-sand rounded-xl p-1 border border-pastry/10">
                              <button
                                type="button"
                                onClick={() => setCartQty(item.id, qty - 1)}
                                className="w-7 h-7 rounded-lg bg-white hover:bg-cream text-pastry font-bold text-sm"
                                aria-label={`Kurangi ${item.name}`}
                              >
                                &minus;
                              </button>
                              <span className="w-5 text-center text-xs font-extrabold text-pastry tabular-nums">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => setCartQty(item.id, qty + 1)}
                                className="w-7 h-7 rounded-lg bg-caramel hover:bg-caramelDeep text-cream font-bold text-sm"
                                aria-label={`Tambah ${item.name}`}
                              >
                                +
                              </button>
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })
                )}
              </div>

              <CommercialFooter activeSlideIndex={activeSlideIndex} onGoToSlide={goToSlide} />
            </div>
          </section>

          {/* SLIDE 04: SERVICES & SOLO RAYA SHIPPING CALCULATOR */}
          <section
            ref={(el) => {
              slideRefs.current[3] = el;
            }}
            aria-label="Services"
            className="qb-slide px-4 sm:px-8 lg:px-14"
          >
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-pastry/12 shadow-editorial">
                <span className="inline-block px-3 py-1 rounded-full bg-sand text-caramelDeep text-xs font-extrabold uppercase tracking-wide">
                  04 &bull; Services &amp; Delivery
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-pastry mt-1">
                  Kalkulator Ongkir Solo Raya, Pre-Order &amp; Pembayaran
                </h2>
                <p className="text-xs sm:text-sm text-cocoa mt-1">
                  Tarif pengiriman lokal yang terjangkau di Solo Raya dengan pemesanan langsung ke WhatsApp{' '}
                  <strong>0857-4277-9507</strong>.
                </p>
              </div>

              <div className="grid lg:grid-cols-12 gap-6">
                {/* Shipping Calculator */}
                <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-7 border border-pastry/12 shadow-editorial space-y-4">
                  <h3 className="font-serif font-bold text-xl text-pastry">Kalkulator Estimasi Ongkir Solo Raya</h3>
                  <p className="text-xs sm:text-sm text-cocoa">
                    Pilih tujuan pengiriman dan perkiraan subtotal belanja. Pesanan mulai Rp 150.000 otomatis
                    mendapat potongan ongkir Rp 3.000.
                  </p>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="shippingZoneSelect" className="block text-xs font-bold uppercase text-cocoa mb-1.5">
                        Tujuan Pengiriman
                      </label>
                      <select
                        id="shippingZoneSelect"
                        value={calcZone}
                        onChange={(e) => setCalcZone(e.target.value)}
                        className="w-full rounded-xl border border-pastry/20 bg-cream px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-pastry focus:outline-none focus:border-caramel"
                      >
                        {SOLO_RAYA_ZONES.map((z) => (
                          <option key={z.id} value={z.id}>
                            {z.label} ({formatIDR(z.fee)})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="shippingSubtotalInput" className="block text-xs font-bold uppercase text-cocoa mb-1.5">
                        Perkiraan Subtotal (Rp)
                      </label>
                      <input
                        id="shippingSubtotalInput"
                        type="number"
                        min={0}
                        step={1000}
                        value={calcSubtotal}
                        onChange={(e) => setCalcSubtotal(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full rounded-xl border border-pastry/20 bg-cream px-3.5 py-2.5 text-xs sm:text-sm font-bold text-pastry focus:outline-none focus:border-caramel tabular-nums"
                      />
                    </div>
                  </div>
                  <div className="rounded-2xl bg-sand/75 border border-pastry/12 p-4 space-y-2 text-xs sm:text-sm tabular-nums">
                    <div className="flex justify-between">
                      <span className="text-cocoa">Zona Tujuan</span>
                      <span className="font-bold text-pastry">{calcZoneObj.label}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-cocoa">Tarif Ongkir Reguler</span>
                      <span className="font-bold text-pastry">{formatIDR(calcZoneObj.fee)}</span>
                    </div>
                    {calcDiscount > 0 && (
                      <div className="flex justify-between text-sageDeep font-bold">
                        <span>Potongan Ongkir (&ge; Rp 150.000)</span>
                        <span>&minus; {formatIDR(calcDiscount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between pt-2 border-t border-pastry/10 font-extrabold text-pastry">
                      <span>Estimasi Ongkir Akhir</span>
                      <span className="text-caramelDeep">{formatIDR(calcFinalFee)}</span>
                    </div>
                    <div className="flex justify-between font-extrabold text-pastry">
                      <span>Total Belanja + Ongkir</span>
                      <span>{formatIDR(calcSubtotal + calcFinalFee)}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={applyShippingZoneToCart}
                      className="px-4 py-2.5 rounded-xl bg-caramel hover:bg-caramelDeep text-cream text-xs sm:text-sm font-bold transition"
                    >
                      Terapkan Zona ke Keranjang
                    </button>
                    <a
                      href={`https://wa.me/${WA_PHONE}?text=Halo%20Queenaell%20Bakery%2C%20saya%20ingin%20cek%20jadwal%20kirim%20dan%20ongkir.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 rounded-xl bg-sage hover:bg-sageDeep text-cream text-xs sm:text-sm font-bold transition"
                    >
                      Konfirmasi via WA
                    </a>
                  </div>
                </div>

                {/* Hampers & Payment Channels */}
                <div className="lg:col-span-5 space-y-5">
                  <div className="bg-white rounded-3xl p-6 border border-pastry/12 shadow-soft space-y-2.5">
                    <h3 className="font-serif font-bold text-lg text-pastry">Pre-Order Hampers &amp; Acara</h3>
                    <p className="text-xs sm:text-sm text-cocoa leading-relaxed">
                      Tersedia box pilihan untuk hantaran, ulang tahun, arisan, atau snack meeting. Pesanan dalam
                      jumlah banyak disarankan konfirmasi H-1 atau H-2.
                    </p>
                    <ul className="text-xs sm:text-sm text-pastry space-y-1 font-medium">
                      <li>&#10003; Bisa mix pastry, roti, kue, dan minuman</li>
                      <li>&#10003; Penyesuaian waktu kirim sesuai jadwal acara</li>
                      <li>&#10003; Opsi pickup langsung atau kurir Solo Raya</li>
                    </ul>
                  </div>
                  <div className="bg-white rounded-3xl p-6 border border-pastry/12 shadow-soft space-y-2.5">
                    <h3 className="font-serif font-bold text-lg text-pastry">Metode Pembayaran</h3>
                    <p className="text-xs sm:text-sm text-cocoa leading-relaxed">
                      Mendukung <strong>BRI (BRImo)</strong>, <strong>Mandiri (Livin&apos;)</strong>,{' '}
                      <strong>QRIS</strong>, <strong>DANA</strong>, <strong>GoPay</strong>,{' '}
                      <strong>ShopeePay</strong>, dan <strong>SakuKu</strong> setelah konfirmasi pesanan via WhatsApp.
                    </p>
                  </div>
                </div>
              </div>

              <CommercialFooter activeSlideIndex={activeSlideIndex} onGoToSlide={goToSlide} />
            </div>
          </section>

          {/* SLIDE 05: ARTIKEL */}
          <section
            ref={(el) => {
              slideRefs.current[4] = el;
            }}
            aria-label="Artikel"
            className="qb-slide px-4 sm:px-8 lg:px-14"
          >
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-pastry/12 shadow-editorial space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-block px-3 py-1 rounded-full bg-sand text-caramelDeep text-xs font-extrabold uppercase tracking-wide">
                    05 &bull; Tips &amp; Edukasi Pastry
                  </span>
                  <span className="text-xs text-cocoa font-medium">Queenaell Bakery &bull; Solo Raya</span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-pastry leading-tight">
                  Rahasia Kelezatan Croissant &amp; Pastry Renyah Berlapis Khas Queenaell Bakery
                </h2>
                <p className="text-sm text-cocoa leading-relaxed">
                  Pernahkah Anda bertanya mengapa croissant dan pastry di <strong>Queenaell Bakery</strong> memiliki
                  lapisan yang renyah halus di bagian luar, namun tetap empuk, bersarang, dan harum mentega di bagian
                  dalam? Kuncinya ada pada laminasi dingin dan fermentasi yang terukur.
                </p>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-cream p-4 border border-pastry/12 space-y-1.5">
                    <h3 className="font-serif font-bold text-base text-pastry">1. Laminasi Dingin yang Presisi</h3>
                    <p className="text-xs sm:text-sm text-cocoa leading-relaxed">
                      Adonan dan lapisan mentega dijaga bersuhu sejuk saat dilipat bertahap agar lemak tidak meleleh
                      terlalu dini dan membentuk lapisan terpisah saat dipanggang.
                    </p>
                  </div>
                  <div className="rounded-2xl bg-cream p-4 border border-pastry/12 space-y-1.5">
                    <h3 className="font-serif font-bold text-base text-pastry">2. Fermentasi (Proofing) Seimbang</h3>
                    <p className="text-xs sm:text-sm text-cocoa leading-relaxed">
                      Waktu istirahat adonan diatur agar ragi menciptakan rongga udara halus yang ringan, gurih, dan
                      tidak padat.
                    </p>
                  </div>
                  <div className="rounded-2xl bg-cream p-4 border border-pastry/12 space-y-1.5">
                    <h3 className="font-serif font-bold text-base text-pastry">3. Pemanggangan Bertahap</h3>
                    <p className="text-xs sm:text-sm text-cocoa leading-relaxed">
                      Suhu oven diatur bertahap agar lapisan luar berwarna cokelat keemasan merata sementara bagian
                      dalam tetap lembap.
                    </p>
                  </div>
                  <div className="rounded-2xl bg-cream p-4 border border-pastry/12 space-y-1.5">
                    <h3 className="font-serif font-bold text-base text-pastry">4. Panduan Menghangatkan Ulang</h3>
                    <p className="text-xs sm:text-sm text-cocoa leading-relaxed">
                      Hangatkan croissant atau garlic cheese toast di oven/air fryer selama 2–4 menit pada suhu rendah
                      agar kerenyahannya kembali terasa.
                    </p>
                  </div>
                </div>
                <div className="pt-3 border-t border-pastry/10 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs sm:text-sm text-cocoa">
                    Ingin langsung mencicipi Butter Croissant &amp; Pain au Chocolat hangat?
                  </span>
                  <button
                    type="button"
                    onClick={() => quickJumpCategory('Pastry & Croissant')}
                    className="px-5 py-2.5 rounded-xl bg-caramel hover:bg-caramelDeep text-cream text-xs sm:text-sm font-bold transition"
                  >
                    + Pesan Croissant &amp; Pastry
                  </button>
                </div>
              </div>

              <CommercialFooter activeSlideIndex={activeSlideIndex} onGoToSlide={goToSlide} />
            </div>
          </section>

          {/* SLIDE 06: CONTACT US */}
          <section
            ref={(el) => {
              slideRefs.current[5] = el;
            }}
            aria-label="Contact Us"
            className="qb-slide px-4 sm:px-8 lg:px-14"
          >
            <div className="max-w-7xl mx-auto space-y-6">
              {/* Contact Hero Card */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 lg:p-10 border border-pastry/12 shadow-editorial flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-3 max-w-2xl">
                  <span className="inline-block px-3.5 py-1 rounded-full bg-sand text-caramelDeep text-xs font-extrabold uppercase tracking-wide">
                    06 &bull; Contact Us
                  </span>
                  <h2 className="font-serif text-2xl sm:text-4xl font-bold text-pastry leading-tight">
                    Hubungi Dapur &amp; Layanan Pelanggan{' '}
                    <span className="italic text-caramelDeep">Queenaell Bakery</span>
                  </h2>
                  <p className="text-sm sm:text-base text-cocoa leading-relaxed">
                    Punya pertanyaan seputar ketersediaan croissant &amp; pastry harian, pemesanan hampers acara, atau
                    jadwal pengiriman di area Solo Raya? Silakan isi formulir di bawah ini atau hubungi kami langsung.
                  </p>
                </div>
                <div className="bg-sand/80 rounded-2xl p-5 border border-pastry/12 space-y-2 shrink-0">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-caramelDeep">
                    Kontak Utama WhatsApp
                  </div>
                  <div className="font-serif text-2xl font-bold text-pastry">0857-4277-9507</div>
                  <div className="text-xs text-cocoa">Admin Queenaell Bakery (QueenEats Bakery)</div>
                  <div className="pt-1 flex flex-wrap gap-2">
                    <a
                      href={`https://wa.me/${WA_PHONE}?text=Halo%20Queenaell%20Bakery%2C%20saya%20ingin%20bertanya%20tentang%20produk%20%26%20pemesanan.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-xl bg-sage hover:bg-sageDeep text-cream text-xs font-bold transition"
                    >
                      Chat WhatsApp Sekarang &rarr;
                    </a>
                    <button
                      type="button"
                      onClick={copyBakeryPhone}
                      className="px-3.5 py-2 rounded-xl bg-white hover:bg-cream text-pastry border border-pastry/15 text-xs font-bold transition"
                    >
                      Salin Nomor
                    </button>
                  </div>
                </div>
              </div>

              {/* Grid 2 Kolom */}
              <div className="grid lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-pastry/12 shadow-editorial space-y-5">
                  <div>
                    <h3 className="font-serif font-bold text-xl text-pastry">Formulir Pesan &amp; Pertanyaan</h3>
                    <p className="text-xs sm:text-sm text-cocoa mt-1">
                      Isi data di bawah ini dan pesan Anda akan langsung terformat rapi untuk dikirim ke WhatsApp admin{' '}
                      <strong>0857-4277-9507</strong>.
                    </p>
                  </div>
                  <form onSubmit={submitSlideContactForm} onReset={resetContactForm} className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="slideContactName" className="block text-xs font-bold uppercase text-cocoa mb-1.5">
                          Nama Lengkap <span className="text-caramelDeep">*</span>
                        </label>
                        <input
                          id="slideContactName"
                          type="text"
                          required
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="Contoh: Nadia Putri"
                          className="w-full rounded-xl border border-pastry/20 bg-cream px-3.5 py-2.5 text-xs sm:text-sm font-medium text-pastry focus:outline-none focus:border-caramel"
                        />
                      </div>
                      <div>
                        <label htmlFor="slideContactPhone" className="block text-xs font-bold uppercase text-cocoa mb-1.5">
                          Nomor WhatsApp Anda <span className="text-caramelDeep">*</span>
                        </label>
                        <input
                          id="slideContactPhone"
                          type="tel"
                          required
                          value={contactPhone}
                          onChange={(e) => setContactPhone(e.target.value)}
                          placeholder="Contoh: 0812xxxxxxxx"
                          className="w-full rounded-xl border border-pastry/20 bg-cream px-3.5 py-2.5 text-xs sm:text-sm font-medium text-pastry focus:outline-none focus:border-caramel"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="slideContactTopic" className="block text-xs font-bold uppercase text-cocoa mb-1.5">
                          Keperluan / Topik
                        </label>
                        <select
                          id="slideContactTopic"
                          value={contactTopic}
                          onChange={(e) => setContactTopic(e.target.value)}
                          className="w-full rounded-xl border border-pastry/20 bg-cream px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-pastry focus:outline-none focus:border-caramel"
                        >
                          <option value="Tanya Stok Menu Harian">Tanya Stok Menu Harian</option>
                          <option value="Pre-Order Hampers / Box Acara">Pre-Order Hampers / Box Acara</option>
                          <option value="Cek Jadwal & Ongkir Solo Raya">Cek Jadwal &amp; Ongkir Solo Raya</option>
                          <option value="Pesanan Jumlah Banyak (Snack Meeting)">
                            Pesanan Jumlah Banyak (Snack Meeting)
                          </option>
                          <option value="Saran & Masukan Pelanggan">Saran &amp; Masukan Pelanggan</option>
                          <option value="Komplain Pesanan / Produk">Komplain Pesanan / Produk</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="slideContactArea" className="block text-xs font-bold uppercase text-cocoa mb-1.5">
                          Area Domisili / Pengiriman
                        </label>
                        <select
                          id="slideContactArea"
                          value={contactArea}
                          onChange={(e) => setContactArea(e.target.value)}
                          className="w-full rounded-xl border border-pastry/20 bg-cream px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-pastry focus:outline-none focus:border-caramel"
                        >
                          <option value="Grogol / Manang / Babad (Rp 3.000)">
                            Grogol / Manang / Babad (Rp 3.000)
                          </option>
                          <option value="Sukoharjo Kota (Rp 6.000)">Sukoharjo Kota (Rp 6.000)</option>
                          <option value="Solo Kota / Surakarta (Rp 8.000)">Solo Kota / Surakarta (Rp 8.000)</option>
                          <option value="Karanganyar / Colomadu / Palur (Rp 12.000)">
                            Karanganyar / Colomadu / Palur (Rp 12.000)
                          </option>
                          <option value="Boyolali / Klaten (Rp 15.000)">Boyolali / Klaten (Rp 15.000)</option>
                          <option value="Ambil Langsung di Dapur (Gratis)">
                            Ambil Langsung di Dapur (Gratis)
                          </option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="slideContactDate" className="block text-xs font-bold uppercase text-cocoa mb-1.5">
                        Tanggal / Jam Kebutuhan (Opsional)
                      </label>
                      <input
                        id="slideContactDate"
                        type="text"
                        value={contactDate}
                        onChange={(e) => setContactDate(e.target.value)}
                        placeholder="Contoh: Besok pagi pukul 09.30 WIB"
                        className="w-full rounded-xl border border-pastry/20 bg-cream px-3.5 py-2.5 text-xs sm:text-sm font-medium text-pastry focus:outline-none focus:border-caramel"
                      />
                    </div>

                    <div>
                      <label htmlFor="slideContactMessage" className="block text-xs font-bold uppercase text-cocoa mb-1.5">
                        Isi Pesan / Detail Pertanyaan <span className="text-caramelDeep">*</span>
                      </label>
                      <textarea
                        id="slideContactMessage"
                        rows={4}
                        required
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder="Tuliskan detail menu, jumlah box, atau pertanyaan Anda di sini..."
                        className="w-full rounded-xl border border-pastry/20 bg-cream px-3.5 py-2.5 text-xs sm:text-sm font-medium text-pastry focus:outline-none focus:border-caramel"
                      />
                    </div>

                    <div className="rounded-2xl bg-cream p-4 border border-pastry/15 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <label htmlFor="slideContactImageInput" className="block text-xs font-bold uppercase text-cocoa">
                          Tambah Foto / Gambar (Opsional &bull; Untuk Komplain)
                        </label>
                        {complaintImageName && (
                          <button
                            type="button"
                            onClick={clearSlideComplaintImage}
                            className="text-[11px] font-bold text-caramelDeep hover:underline"
                          >
                            Hapus Gambar
                          </button>
                        )}
                      </div>
                      <input
                        id="slideContactImageInput"
                        type="file"
                        accept="image/*"
                        onChange={handleSlideComplaintImage}
                        className="block w-full text-xs text-cocoa file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-sand file:text-pastry hover:file:bg-caramel hover:file:text-cream transition cursor-pointer"
                      />
                      {complaintImagePreview && (
                        <div className="pt-1 flex items-center gap-3">
                          <img
                            src={complaintImagePreview}
                            alt="Pratinjau gambar komplain"
                            className="w-16 h-16 rounded-xl object-cover border border-pastry/15 bg-white shrink-0"
                          />
                          <div className="min-w-0 text-[11px] text-cocoa">
                            <div className="font-bold text-pastry truncate">{complaintImageName}</div>
                            <div>Foto siap dilampirkan di chat WhatsApp setelah terbuka.</div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-1 flex flex-wrap items-center gap-3">
                      <button
                        type="submit"
                        className="px-6 py-3 rounded-2xl bg-caramel hover:bg-caramelDeep text-cream text-xs sm:text-sm font-extrabold shadow-soft transition"
                      >
                        Kirim Pesan via WhatsApp &rarr;
                      </button>
                      <button
                        type="reset"
                        className="px-4 py-3 rounded-2xl border border-pastry/20 hover:bg-sand text-xs sm:text-sm font-bold text-pastry transition"
                      >
                        Reset Form
                      </button>
                    </div>
                  </form>
                </div>

                <div className="lg:col-span-5 space-y-5">
                  <div className="bg-white rounded-3xl p-6 border border-pastry/12 shadow-soft space-y-3">
                    <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-caramelDeep">
                      <span>&#128205;</span> Lokasi Dapur &amp; Pickup Point
                    </div>
                    <h3 className="font-serif font-bold text-lg text-pastry">Queenaell Bakery (QueenEats Bakery)</h3>
                    <p className="text-xs sm:text-sm text-cocoa leading-relaxed">
                      Kawasan <strong>Babad, Manang, Kecamatan Grogol, Kabupaten Sukoharjo</strong>, Jawa Tengah (Area
                      Layanan Solo Raya).
                    </p>
                    <div className="pt-1">
                      <a
                        href="https://www.google.com/maps/search/?api=1&query=Manang+Grogol+Sukoharjo"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sand hover:bg-sand/80 text-pastry border border-pastry/15 text-xs font-bold transition"
                      >
                        Buka Titik Area di Google Maps &rarr;
                      </a>
                    </div>
                  </div>

                  <div className="bg-white rounded-3xl p-6 border border-pastry/12 shadow-soft space-y-3">
                    <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sageDeep">
                      <span>&#128337;</span> Jam Operasional &amp; Jadwal Kirim
                    </div>
                    <div className="space-y-2 text-xs sm:text-sm">
                      <div className="flex justify-between py-1.5 border-b border-pastry/10">
                        <span className="text-cocoa">Senin – Sabtu</span>
                        <span className="font-bold text-pastry">08.00 – 20.00 WIB</span>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-pastry/10">
                        <span className="text-cocoa">Minggu / Hari Libur</span>
                        <span className="font-bold text-pastry">08.30 – 19.00 WIB</span>
                      </div>
                      <div className="flex justify-between py-1.5">
                        <span className="text-cocoa">Pre-Order Hampers / Acara</span>
                        <span className="font-bold text-caramelDeep">Konfirmasi H-1 / H-2</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-3xl p-6 border border-pastry/12 shadow-soft space-y-3">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-caramelDeep">
                      Media Sosial &amp; Saluran Resmi
                    </div>
                    <div className="space-y-2 text-xs sm:text-sm text-pastry">
                      <div className="p-3 rounded-2xl bg-cream border border-pastry/10 flex items-center justify-between">
                        <span className="font-semibold">Instagram Utama</span>
                        <span className="font-extrabold text-caramelDeep">@queen_eatss</span>
                      </div>
                      <div className="p-3 rounded-2xl bg-cream border border-pastry/10 flex items-center justify-between">
                        <span className="font-semibold">Instagram Patisserie</span>
                        <span className="font-extrabold text-caramelDeep">@bakes.queenaell</span>
                      </div>
                      <div className="p-3 rounded-2xl bg-cream border border-pastry/10 flex items-center justify-between">
                        <span className="font-semibold">WhatsApp Admin</span>
                        <span className="font-extrabold text-sageDeep">0857-4277-9507</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <CommercialFooter activeSlideIndex={activeSlideIndex} onGoToSlide={goToSlide} />
            </div>
          </section>
        </div>
      </main>

      {/* Floating Quick Cart Pill */}
      <button
        type="button"
        onClick={() => setIsCartOpen(true)}
        className="fixed bottom-4 right-4 sm:right-6 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-pastry hover:bg-cocoa text-cream text-xs sm:text-sm font-bold shadow-editorial border border-cream/15 transition"
        aria-label="Ringkasan Keranjang"
      >
        <span className="w-5 h-5 rounded-full bg-caramel text-cream inline-flex items-center justify-center text-xs font-extrabold">
          +
        </span>
        <span className="tabular-nums">Keranjang ({totalQty})</span>
        <span className="text-[#F4B97A] font-extrabold tabular-nums">{formatIDR(cartSubtotal)}</span>
      </button>

      {/* Shopping Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        cartItems={cartItems}
        selectedZone={selectedZone}
        onClose={() => setIsCartOpen(false)}
        onSetQty={setCartQty}
        onClearCart={clearAllCartItems}
        onZoneChange={handleZoneChangeFromCart}
        onGoToCatalog={() => goToSlide(2)}
        onShowToast={showToast}
      />

      {/* Toast Notification */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed top-28 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-pastry text-cream text-xs font-semibold shadow-editorial border border-cream/15 transition-all duration-200 pointer-events-none ${
          toastVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
        }`}
      >
        {toastMsg}
      </div>
    </div>
  );
}
