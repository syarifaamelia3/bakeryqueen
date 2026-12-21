import { useState } from 'react';
import {
  computeShippingFee,
  formatIDR,
  MenuItem,
  SOLO_RAYA_ZONES,
  WA_PHONE,
} from '../data/bakeryData';

export interface CartLineItem extends MenuItem {
  qty: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  cartItems: CartLineItem[];
  selectedZone: string;
  onClose: () => void;
  onSetQty: (productId: string, qty: number) => void;
  onClearCart: () => void;
  onZoneChange: (zoneId: string) => void;
  onGoToCatalog: () => void;
  onShowToast: (msg: string) => void;
}

export function CartDrawer({
  isOpen,
  cartItems,
  selectedZone,
  onClose,
  onSetQty,
  onClearCart,
  onZoneChange,
  onGoToCatalog,
  onShowToast,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('QRIS');

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shippingFee = computeShippingFee(subtotal, selectedZone);
  const grandTotal = subtotal + shippingFee;

  const sendOrderToWhatsApp = () => {
    if (cartItems.length === 0) {
      onShowToast('Tambahkan minimal 1 menu ke keranjang terlebih dahulu');
      return;
    }
    const zone = SOLO_RAYA_ZONES.find((z) => z.id === selectedZone) || SOLO_RAYA_ZONES[0];
    const lines = ['Halo Queenaell Bakery (QueenEats Bakery), saya ingin memesan:', ''];
    if (customerName.trim()) lines.push(`Nama: ${customerName.trim()}`);
    lines.push(`Area Solo Raya: ${zone.label}`);
    lines.push(`Metode Bayar: ${paymentMethod}`);
    lines.push('', 'Pesanan:');
    cartItems.forEach((item, idx) => {
      lines.push(`${idx + 1}. ${item.name} (${item.qty}x) = ${formatIDR(item.price * item.qty)}`);
    });
    lines.push('');
    lines.push(`Subtotal: ${formatIDR(subtotal)}`);
    lines.push(`Estimasi Ongkir: ${formatIDR(shippingFee)}`);
    lines.push(`Total Perkiraan: ${formatIDR(grandTotal)}`);
    if (customerNote.trim()) lines.push('', `Alamat / Catatan: ${customerNote.trim()}`);
    const waUrl = `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(lines.join('\n'))}`;
    const link = document.createElement('a');
    link.href = waUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 z-50 bg-pastry/55 backdrop-blur-[2px] transition-opacity duration-200 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />
      <aside
        aria-label="Keranjang Pemesanan"
        className={`fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-cream text-pastry border-l border-pastry/15 shadow-editorial flex flex-col transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="p-4 sm:p-5 bg-pastry text-cream flex items-center justify-between">
          <div>
            <h2 className="font-serif font-bold text-lg">Keranjang Pemesanan</h2>
            <p className="text-[11px] text-[#F4B97A]">Kirim pesanan ke WhatsApp 0857-4277-9507</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-cream/10 hover:bg-cream/20 flex items-center justify-center font-bold text-lg"
            aria-label="Tutup Keranjang"
          >
            &times;
          </button>
        </div>

        <div className="qb-drawer-scroll flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {cartItems.length === 0 ? (
            <div className="text-center py-10 space-y-3">
              <div className="text-sm font-serif font-bold text-pastry">Keranjang Masih Kosong</div>
              <p className="text-xs text-cocoa">
                Tambahkan butter croissant, toast, cake, atau minuman favorit Anda dari katalog menu.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToCatalog();
                }}
                className="px-4 py-2 rounded-xl bg-caramel hover:bg-caramelDeep text-cream text-xs font-bold transition"
              >
                + Buka Katalog Menu
              </button>
            </div>
          ) : (
            cartItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-3.5 border border-pastry/12 flex items-center justify-between gap-3 shadow-soft"
              >
                <div className="min-w-0">
                  <div className="font-serif font-bold text-sm text-pastry truncate">{item.name}</div>
                  <div className="text-[11px] text-cocoa">
                    {formatIDR(item.price)} &times; {item.qty}
                  </div>
                  <div className="text-xs font-extrabold text-caramelDeep mt-0.5 tabular-nums">
                    {formatIDR(item.price * item.qty)}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSetQty(item.id, item.qty - 1)}
                    className="w-7 h-7 rounded-lg bg-sand hover:bg-sand/80 text-pastry font-bold text-sm"
                  >
                    &minus;
                  </button>
                  <span className="w-6 text-center text-xs font-extrabold tabular-nums">{item.qty}</span>
                  <button
                    type="button"
                    onClick={() => onSetQty(item.id, item.qty + 1)}
                    className="w-7 h-7 rounded-lg bg-caramel hover:bg-caramelDeep text-cream font-bold text-sm"
                  >
                    +
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-4 sm:p-5 bg-white border-t border-pastry/12 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="cartShippingZone" className="block text-[11px] font-bold uppercase text-cocoa mb-1">
                Area Solo Raya
              </label>
              <select
                id="cartShippingZone"
                value={selectedZone}
                onChange={(e) => onZoneChange(e.target.value)}
                className="w-full rounded-xl border border-pastry/20 bg-cream px-2.5 py-2 text-xs font-semibold text-pastry focus:outline-none focus:border-caramel"
              >
                {SOLO_RAYA_ZONES.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.label} ({formatIDR(z.fee)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="cartPaymentMethod" className="block text-[11px] font-bold uppercase text-cocoa mb-1">
                Metode Bayar
              </label>
              <select
                id="cartPaymentMethod"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full rounded-xl border border-pastry/20 bg-cream px-2.5 py-2 text-xs font-semibold text-pastry focus:outline-none focus:border-caramel"
              >
                <option value="QRIS">QRIS</option>
                <option value="BRI / BRImo">BRI / BRImo</option>
                <option value="Mandiri / Livin'">Mandiri / Livin&apos;</option>
                <option value="DANA">DANA</option>
                <option value="GoPay">GoPay</option>
                <option value="ShopeePay">ShopeePay</option>
                <option value="SakuKu">SakuKu</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="cartCustomerName" className="block text-[11px] font-bold uppercase text-cocoa mb-1">
                Nama Pemesan
              </label>
              <input
                id="cartCustomerName"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nama Anda"
                className="w-full rounded-xl border border-pastry/20 bg-cream px-3 py-2 text-xs font-medium text-pastry focus:outline-none focus:border-caramel"
              />
            </div>
            <div>
              <label htmlFor="cartCustomerNote" className="block text-[11px] font-bold uppercase text-cocoa mb-1">
                Alamat / Catatan
              </label>
              <input
                id="cartCustomerNote"
                type="text"
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder="Manang / Jam kirim"
                className="w-full rounded-xl border border-pastry/20 bg-cream px-3 py-2 text-xs font-medium text-pastry focus:outline-none focus:border-caramel"
              />
            </div>
          </div>

          <div className="space-y-1 pt-1 text-xs border-t border-pastry/10 tabular-nums">
            <div className="flex justify-between text-cocoa">
              <span>Subtotal Produk</span>
              <span className="font-bold text-pastry">{formatIDR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-cocoa">
              <span>Estimasi Ongkir</span>
              <span className="font-bold text-pastry">{formatIDR(shippingFee)}</span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-pastry pt-1">
              <span>Total Perkiraan</span>
              <span className="text-caramelDeep">{formatIDR(grandTotal)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onClearCart}
              className="px-3.5 py-2.5 rounded-xl border border-pastry/20 hover:bg-sand text-xs font-bold text-pastry transition"
            >
              Kosongkan
            </button>
            <button
              type="button"
              onClick={sendOrderToWhatsApp}
              className="flex-1 px-4 py-2.5 rounded-xl bg-sage hover:bg-sageDeep text-cream text-xs sm:text-sm font-bold shadow-sm transition"
            >
              Checkout ke WhatsApp &rarr;
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
