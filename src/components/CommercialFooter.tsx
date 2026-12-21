import { useState } from 'react';
import { TOTAL_SLIDES, WA_PHONE } from '../data/bakeryData';

interface CommercialFooterProps {
  activeSlideIndex: number;
  onGoToSlide: (index: number) => void;
}

export function CommercialFooter({ activeSlideIndex, onGoToSlide }: CommercialFooterProps) {
  const [note, setNote] = useState('');

  const sendFooterQuickInquiry = () => {
    const trimmed = note.trim();
    const text = trimmed
      ? `Halo Queenaell Bakery (QueenEats), info / pesanan: ${trimmed}`
      : 'Halo Queenaell Bakery (QueenEats), saya ingin tanya menu & jadwal pengiriman Solo Raya.';
    const waUrl = `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(text)}`;
    const link = document.createElement('a');
    link.href = waUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <footer className="mt-8 bg-pastry text-cream rounded-3xl overflow-hidden border border-pastry/20 shadow-editorial">
      {/* Top Footer 4-Column Grid */}
      <div className="p-6 sm:p-8 lg:p-10 grid sm:grid-cols-2 lg:grid-cols-12 gap-8">
        {/* Column 1: Brand, Location & Trust Badges */}
        <div className="lg:col-span-4 space-y-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-caramel text-cream flex items-center justify-center font-serif font-bold text-lg">
              Q
            </div>
            <div>
              <div className="font-serif font-bold text-lg text-cream leading-tight">Queenaell Bakery</div>
              <div className="text-[11px] text-[#F4B97A] font-medium">QueenEats Bakery &bull; Solo Raya</div>
            </div>
          </div>
          <p className="text-xs text-cream/80 leading-relaxed">
            Dapur pastry, roti, kue, dan minuman artisan di <strong>Manang, Grogol, Sukoharjo</strong>. Dipanggang segar untuk menemani pagi, sore, dan momen spesial Anda.
          </p>
          <div className="text-xs text-cream/85 space-y-1">
            <div>
              <strong className="text-[#F4B97A]">Instagram:</strong> @queen_eatss &bull; @bakes.queenaell
            </div>
            <div>
              <strong className="text-[#F4B97A]">WhatsApp:</strong> 0857-4277-9507
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1 text-[10px] font-bold">
            <span className="px-2.5 py-1 rounded-full bg-cream/10 text-cream border border-cream/15">Freshly Baked Daily</span>
            <span className="px-2.5 py-1 rounded-full bg-cream/10 text-cream border border-cream/15">Higienis &amp; Terukur</span>
            <span className="px-2.5 py-1 rounded-full bg-cream/10 text-cream border border-cream/15">Solo Raya Delivery</span>
          </div>
        </div>

        {/* Column 2: Quick Navigation & Categories */}
        <div className="lg:col-span-2 space-y-2.5">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#F4B97A]">Halaman</div>
          <ul className="space-y-1.5 text-xs text-cream/85">
            <li>
              <button type="button" onClick={() => onGoToSlide(0)} className="hover:text-[#F4B97A] transition">
                Home
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onGoToSlide(1)} className="hover:text-[#F4B97A] transition">
                About Us
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onGoToSlide(2)} className="hover:text-[#F4B97A] transition">
                Product Catalog
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onGoToSlide(3)} className="hover:text-[#F4B97A] transition">
                Services &amp; Ongkir
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onGoToSlide(4)} className="hover:text-[#F4B97A] transition">
                Artikel Pastry
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onGoToSlide(5)} className="hover:text-[#F4B97A] transition">
                Contact Us
              </button>
            </li>
          </ul>
        </div>

        {/* Column 3: Delivery & Payment Info */}
        <div className="lg:col-span-3 space-y-2.5">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#F4B97A]">Ongkir &amp; Pembayaran</div>
          <div className="text-[11px] text-cream/80 space-y-1 leading-relaxed">
            <div>
              Grogol / Manang / Babad: <strong>Rp 3.000</strong>
            </div>
            <div>
              Sukoharjo Kota: <strong>Rp 6.000</strong> &bull; Solo: <strong>Rp 8.000</strong>
            </div>
            <div>
              Karanganyar: <strong>Rp 12.000</strong> &bull; Boyolali/Klaten: <strong>Rp 15.000</strong>
            </div>
          </div>
          <div className="pt-1 text-[11px] text-cream/85 leading-relaxed">
            <span className="font-bold text-cream block mb-0.5">Metode Bayar:</span>
            BRI (BRImo), Mandiri (Livin&apos;), QRIS, DANA, GoPay, ShopeePay, SakuKu.
          </div>
        </div>

        {/* Column 4: Quick WhatsApp Promo / Inquiry Box */}
        <div className="lg:col-span-3 space-y-2.5">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#F4B97A]">Pesan Cepat &amp; Info Promo</div>
          <p className="text-[11px] text-cream/80 leading-relaxed">
            Tulis kebutuhan hampers, acara, atau pertanyaan menu Anda untuk terhubung langsung ke WhatsApp.
          </p>
          <div className="space-y-2">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Hampers croissant 2 box"
              className="w-full rounded-xl bg-cream/10 border border-cream/20 px-3 py-2 text-xs text-cream placeholder:text-cream/50 focus:outline-none focus:border-caramel"
            />
            <button
              type="button"
              onClick={sendFooterQuickInquiry}
              className="w-full px-3.5 py-2 rounded-xl bg-caramel hover:bg-caramelDeep text-cream text-xs font-extrabold transition"
            >
              Kirim ke WhatsApp 0857-4277-9507
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Slide Progress Strip */}
      <div className="bg-black/25 px-6 sm:px-8 py-3.5 border-t border-cream/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-cream/80">
        <div>&copy; 2026 Queenaell Bakery. Hak Cipta Dilindungi. &bull; Manang, Grogol, Sukoharjo, Solo Raya</div>
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Indikator Halaman">
          {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => {
            const isActive = idx === activeSlideIndex;
            const labels = ['Home', 'About Us', 'Product', 'Services', 'Artikel', 'Contact Us'];
            return (
              <button
                key={labels[idx]}
                type="button"
                onClick={() => onGoToSlide(idx)}
                aria-label={`Halaman ${idx + 1} ${labels[idx]}`}
                className={`h-2 rounded-full transition-all ${
                  isActive ? 'w-5 bg-caramel' : 'w-2 bg-cream/35 hover:bg-cream/65'
                }`}
              />
            );
          })}
        </div>
      </div>
    </footer>
  );
}
