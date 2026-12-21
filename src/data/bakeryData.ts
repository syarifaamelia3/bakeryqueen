export const WA_PHONE = '6285742779507';
export const TOTAL_SLIDES = 6;

export const PROMO_MESSAGES = [
  'Dipanggang segar harian di Manang, Grogol, Sukoharjo • Ongkir Solo Raya mulai Rp 3.000',
  'Potongan ongkir Rp 3.000 otomatis untuk pemesanan mulai Rp 150.000 di Solo Raya',
  'Pre-order Hampers & Snack Box acara tersedia • Hubungi WhatsApp 0857-4277-9507',
];

export const MENU_CATEGORIES = [
  'Semua',
  'Pastry & Croissant',
  'Bread & Toast',
  'Cakes & Tarts',
  'Cookies & Biscuits',
  'Pudding & Donuts',
  'Specialty Beverages',
] as const;

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  tag: string;
  desc: string;
  img: string;
}

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'butter-croissant',
    name: 'Butter Croissant',
    category: 'Pastry & Croissant',
    price: 18000,
    tag: 'Signature',
    desc: 'Lapisan renyah keemasan dengan aroma mentega harum dan tekstur bersarang lembut di dalam.',
    img: '/src/assets/images/menu_butter_croissant_1797429479196.jpg',
  },
  {
    id: 'pain-au-chocolat',
    name: 'Pain au Chocolat',
    category: 'Pastry & Croissant',
    price: 20000,
    tag: 'Favorit',
    desc: 'Adonan pastry berlapis yang renyah berpadu isian cokelat pekat yang lumer saat hangat.',
    img: '/src/assets/images/crop_pain_au_chocolat.jpg',
  },
  {
    id: 'cromboloni-pistachio',
    name: 'Cromboloni Pistachio Choco',
    category: 'Pastry & Croissant',
    price: 25000,
    tag: 'Menu Baru',
    desc: 'Pastry bulat berlapis renyah dengan isian krim cokelat pekat dan taburan pistachio panggang gurih.',
    img: '/src/assets/images/crop_cromboloni_pistachio.jpg',
  },
  {
    id: 'garlic-cheese-toast',
    name: 'Garlic Cheese Toast',
    category: 'Bread & Toast',
    price: 19000,
    tag: 'Gurih',
    desc: 'Roti panggang tebal dengan olesan bawang putih harum, keju gurih, dan aroma panggang yang menggugah.',
    img: '/src/assets/images/menu_garlic_cheese_toast_1797429477628.jpg',
  },
  {
    id: 'japanese-milk-bun',
    name: 'Japanese Milk Bun (Isi 4)',
    category: 'Bread & Toast',
    price: 24000,
    tag: 'Menu Baru',
    desc: 'Roti susu panggang super lembut berisi krim vanilla susu dingin dengan taburan susu bubuk halus.',
    img: '/src/assets/images/menu_japanese_milk_bun_1797431877727.jpg',
  },
  {
    id: 'black-forest-cake',
    name: 'Black Forest Slice',
    category: 'Cakes & Tarts',
    price: 26000,
    tag: 'Klasik',
    desc: 'Spons cokelat lembut berlapis krim dan sentuhan rasa ceri-cokelat yang seimbang dan tidak enek.',
    img: '/src/assets/images/menu_black_forest_cake_1797429480479.jpg',
  },
  {
    id: 'burnt-basque-cheesecake',
    name: 'Burnt Basque Cheesecake',
    category: 'Cakes & Tarts',
    price: 29000,
    tag: 'Menu Baru',
    desc: 'Cheesecake panggang berkaramel harum di permukaan dengan bagian tengah creamy lembut yang lumer.',
    img: '/src/assets/images/menu_basque_cheesecake_1797431879065.jpg',
  },
  {
    id: 'choco-chunk-cookies',
    name: 'Choco Chunk Cookies (3 pcs)',
    category: 'Cookies & Biscuits',
    price: 22000,
    tag: 'Camilan',
    desc: 'Cookies dengan tepi renyah, bagian tengah chewy, dan potongan cokelat di setiap gigitan.',
    img: '/src/assets/images/crop_choco_chunk_cookies.jpg',
  },
  {
    id: 'almond-butter-biscotti',
    name: 'Almond Butter Biscotti (6 pcs)',
    category: 'Cookies & Biscuits',
    price: 23000,
    tag: 'Menu Baru',
    desc: 'Biskuit panggang dua kali yang renyah ringan dengan irisan kacang almond panggang dan aroma mentega.',
    img: '/src/assets/images/menu_almond_biscotti_1797431879126.jpg',
  },
  {
    id: 'caramel-donuts',
    name: 'Glazed Caramel Donuts (2 pcs)',
    category: 'Pudding & Donuts',
    price: 18000,
    tag: 'Empuk',
    desc: 'Donat empuk ringan dengan glaze karamel manis gurih yang pas untuk teman minum teh atau kopi.',
    img: '/src/assets/images/crop_caramel_donuts.jpg',
  },
  {
    id: 'pumpkin-coconut-pudding',
    name: 'Pumpkin Pudding & Coconut Vla',
    category: 'Pudding & Donuts',
    price: 17000,
    tag: 'Musiman',
    desc: 'Puding labu lembut dengan siraman vla santan gurih yang menenangkan dan menyegarkan.',
    img: '/src/assets/images/menu_pumpkin_pudding_1797431879220.jpg',
  },
  {
    id: 'tiramisu-dessert-cup',
    name: 'Tiramisu Dessert Cup',
    category: 'Pudding & Donuts',
    price: 22000,
    tag: 'Menu Baru',
    desc: 'Lapisan sponge espresso lembut berpadu krim mascarpone ringan dan taburan cokelat bubuk pekat.',
    img: '/src/assets/images/menu_tiramisu_cup_1797431880083.jpg',
  },
  {
    id: 'avocado-mint-cold-brew-shake',
    name: 'Avocado Mint Cold Brew Shake',
    category: 'Specialty Beverages',
    price: 23000,
    tag: 'Signature Drink',
    desc: 'Perpaduan alpukat lembut, kesegaran mint tipis, dan cold brew kopi yang creamy dan unik.',
    img: '/src/assets/images/crop_avocado_cold_brew.jpg',
  },
  {
    id: 'matcha-latte',
    name: 'Matcha Latte',
    category: 'Specialty Beverages',
    price: 21000,
    tag: 'Minuman',
    desc: 'Perpaduan bubuk matcha pilihan dan susu segar yang lembut, earthy, dan menyegarkan.',
    img: '/src/assets/images/crop_matcha_latte.jpg',
  },
  {
    id: 'caramel-sea-salt-latte',
    name: 'Caramel Sea Salt Latte (Iced)',
    category: 'Specialty Beverages',
    price: 22000,
    tag: 'Menu Baru',
    desc: 'Espresso house blend dengan susu segar dingin dan saus karamel gurih dengan sentuhan garam laut.',
    img: '/src/assets/images/menu_caramel_latte_1797431880989.jpg',
  },
];

export interface ShippingZone {
  id: string;
  label: string;
  fee: number;
}

export const SOLO_RAYA_ZONES: ShippingZone[] = [
  { id: 'grogol-manang-babad', label: 'Grogol / Manang / Babad (Sekitar Dapur)', fee: 3000 },
  { id: 'sukoharjo-kota', label: 'Sukoharjo Kota & Sekitarnya', fee: 6000 },
  { id: 'solo-kota', label: 'Solo Kota (Surakarta)', fee: 8000 },
  { id: 'karanganyar', label: 'Karanganyar / Colomadu / Palur', fee: 12000 },
  { id: 'boyolali-klaten', label: 'Boyolali / Klaten (Area Terjangkau)', fee: 15000 },
  { id: 'pickup-dapur', label: 'Ambil Langsung / Pickup di Dapur', fee: 0 },
];

export function formatIDR(amount: number): string {
  return 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
}

export function computeShippingFee(subtotal: number, zoneId: string): number {
  const zone = SOLO_RAYA_ZONES.find((z) => z.id === zoneId) || SOLO_RAYA_ZONES[0];
  if (zone.fee === 0) return 0;
  const discount = subtotal >= 150000 ? 3000 : 0;
  return Math.max(0, zone.fee - discount);
}

export const HOME_FEATURED_IDS = [
  'butter-croissant',
  'garlic-cheese-toast',
  'black-forest-cake',
  'avocado-mint-cold-brew-shake',
];
