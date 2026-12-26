import type { Category, MenuItem, Promotion, RestaurantInfo } from "../types/foodora";

export const RESTAURANT_INFO: RestaurantInfo = {
  id: "rest-kopi-senja",
  name: "Kopi Senja & Kitchen",
  slug: "kopi-senja-kitchen",
  brandTagline: "Artisan Coffee, Comfort Plates & Warm Gatherings",
  description:
    "Ruang hangat untuk menikmati seduhan kopi spesialti, pastry panggang pagi hari, dan hidangan rumahan modern di Jakarta Selatan.",
  storyTitle: "Diracik Perlahan, Disajikan Hangat.",
  storyBody:
    "Setiap cangkir di Kopi Senja & Kitchen diseduh dari biji arabika pilihan Nusantara yang disangrai mingguan, dipadukan dengan sajian dapur segar tanpa bahan pengawet. Dirancang agar pelanggan bisa bersantai, bekerja, atau berbagi meja bersama orang terdekat.",
  address: "Jl. Kemang Raya No. 48, Jakarta Selatan",
  phone: "021-719-4820",
  whatsappNumber: "6281234567890",
  openingHours: "08:00 - 22:00 WIB",
  openHour: 8,
  closeHour: 22,
  mapsUrl: "https://maps.google.com/?q=Jl.+Kemang+Raya+No.+48+Jakarta+Selatan",
  instagramUrl: "https://instagram.com/kopisenjakitchen",
  instagramHandle: "@kopisenjakitchen",
  tiktokUrl: "https://tiktok.com/@kopisenjakitchen",
  tiktokHandle: "@kopisenjakitchen",
  wifiName: "KopiSenja_FreeWiFi",
  wifiPassword: "senja2026",
};

export const CATEGORIES: Category[] = [
  {
    id: "cat-coffee",
    name: "Specialty Coffee",
    slug: "coffee",
    sortOrder: 1,
    isActive: true,
    iconName: "Coffee",
    imageUrl:
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "cat-non-coffee",
    name: "Matcha & Refreshers",
    slug: "non-coffee",
    sortOrder: 2,
    isActive: true,
    iconName: "CupSoda",
    imageUrl:
      "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "cat-main",
    name: "Comfort Mains",
    slug: "comfort-mains",
    sortOrder: 3,
    isActive: true,
    iconName: "UtensilsCrossed",
    imageUrl:
      "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "cat-pastry",
    name: "Bakery & Bites",
    slug: "bakery-bites",
    sortOrder: 4,
    isActive: true,
    iconName: "Croissant",
    imageUrl:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=400&q=80",
  },
];

export const PROMOTIONS: Promotion[] = [
  {
    id: "promo-1",
    badge: "BUNDLING HARI INI",
    title: "Morning Coffee + Butter Croissant",
    subtitle: "Nikmati 1 Es Kopi Susu Gula Aren & 1 French Butter Croissant hangat lebih hemat.",
    tag: "Rp 45.000 · Hemat Rp 12.000",
    imageUrl:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80",
    isActive: true,
  },
  {
    id: "promo-2",
    badge: "HAPPY HOUR 14.00–17.00",
    title: "Matcha & Signature Non-Coffee",
    subtitle: "Potongan spesial untuk semua minuman Matcha dan Refreshers di sore hari.",
    tag: "Diskon hingga 20%",
    imageUrl:
      "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=900&q=80",
    isActive: true,
  },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: "menu-1",
    categoryId: "cat-coffee",
    categoryName: "Specialty Coffee",
    name: "Es Kopi Susu Gula Aren",
    slug: "es-kopi-susu-gula-aren",
    shortDesc: "Double shot house blend dengan susu segar dan gula aren organik.",
    description:
      "Racikan signature Kopi Senja menggunakan double shot espresso arabika Gayo, fresh milk creamy, dan sirup gula aren organik yang dimasak perlahan.",
    price: 25000,
    originalPrice: 30000,
    imageUrl:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80",
    isAvailable: true,
    isFeatured: true,
    badges: ["Best Seller"],
    variants: {
      label: "Penyajian",
      options: ["Ice", "Hot", "Less Sugar (Ice)"],
    },
  },
  {
    id: "menu-2",
    categoryId: "cat-coffee",
    categoryName: "Specialty Coffee",
    name: "Salted Caramel Macchiato",
    slug: "salted-caramel-macchiato",
    shortDesc: "Espresso aromatik dengan foam susu lembut dan saus caramel gurih.",
    description:
      "Keseimbangan rasa manis dan gurih dari saus salted caramel homemade yang dipadukan dengan susu steamed silky serta espresso pilihan.",
    price: 32000,
    originalPrice: null,
    imageUrl:
      "https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=800&q=80",
    isAvailable: true,
    isFeatured: true,
    badges: ["Baru"],
    variants: {
      label: "Penyajian",
      options: ["Ice", "Hot"],
    },
  },
  {
    id: "menu-3",
    categoryId: "cat-non-coffee",
    categoryName: "Matcha & Refreshers",
    name: "Ceremonial Uji Matcha Latte",
    slug: "ceremonial-uji-matcha-latte",
    shortDesc: "Matcha Jepang grade premium dengan susu creamy tanpa rasa pahit.",
    description:
      "Menggunakan bubuk Uji Matcha asli yang di-whisk segar setiap pesanan, menghasilkan tekstur lembut dan aroma umami yang khas.",
    price: 30000,
    originalPrice: 35000,
    imageUrl:
      "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=800&q=80",
    isAvailable: true,
    isFeatured: true,
    badges: ["Best Seller"],
    variants: {
      label: "Penyajian",
      options: ["Ice", "Hot", "Oat Milk (+8k)"],
    },
  },
  {
    id: "menu-4",
    categoryId: "cat-non-coffee",
    categoryName: "Matcha & Refreshers",
    name: "Sparkling Lychee Jasmine",
    slug: "sparkling-lychee-jasmine",
    shortDesc: "Seduhan teh melati dingin dengan buah leci utuh dan soda ringan.",
    description:
      "Minuman penyegar siang hari dengan seduhan teh melati pilihan, sirup leci alami, buah leci utuh, dan sensasi sparkling ringan.",
    price: 24000,
    originalPrice: null,
    imageUrl:
      "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80",
    isAvailable: false,
    isFeatured: false,
    badges: [],
    variants: {
      label: "Penyajian",
      options: ["Ice"],
    },
  },
  {
    id: "menu-5",
    categoryId: "cat-main",
    categoryName: "Comfort Mains",
    name: "Nasi Goreng Kampung Senja",
    slug: "nasi-goreng-kampung-senja",
    shortDesc: "Nasi goreng bumbu rempah autentik dengan ayam suwir & telur mata sapi.",
    description:
      "Dimasak dengan api besar untuk aroma smoky yang khas, lengkap dengan ayam suwir gurih, telur setengah matang, acar segar, dan kerupuk udang.",
    price: 38000,
    originalPrice: 42000,
    imageUrl:
      "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80",
    isAvailable: true,
    isFeatured: true,
    badges: ["Best Seller", "Pedas"],
    variants: {
      label: "Level Pedas",
      options: ["Tidak Pedas", "Sedang", "Pedas", "Extra Pedas"],
    },
  },
  {
    id: "menu-6",
    categoryId: "cat-main",
    categoryName: "Comfort Mains",
    name: "Chicken Katsu Sambal Matah",
    slug: "chicken-katsu-sambal-matah",
    shortDesc: "Ayam katsu renyah di atas nasi hangat dengan sambal matah khas Bali.",
    description:
      "Fillet dada ayam yang digoreng keemasan renyah, disajikan di atas nasi pulen hangat dengan siraman sambal matah segar serai & daun jeruk.",
    price: 42000,
    originalPrice: null,
    imageUrl:
      "https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=80",
    isAvailable: true,
    isFeatured: false,
    badges: ["Baru", "Pedas"],
    variants: {
      label: "Level Pedas",
      options: ["Sedang", "Pedas", "Extra Pedas"],
    },
  },
  {
    id: "menu-7",
    categoryId: "cat-pastry",
    categoryName: "Bakery & Bites",
    name: "French Butter Croissant",
    slug: "french-butter-croissant",
    shortDesc: "Pastry renyah berlapis-lapis dengan aroma butter Prancis yang wangi.",
    description:
      "Dipanggang segar setiap pagi menggunakan mentega impor berkualitas. Renyah di luar, berongga dan lembut di dalam.",
    price: 27000,
    originalPrice: null,
    imageUrl:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80",
    isAvailable: true,
    isFeatured: true,
    badges: ["Best Seller"],
    variants: {
      label: "Penyajian",
      options: ["Hangat (Reheat)", "Normal"],
    },
  },
  {
    id: "menu-8",
    categoryId: "cat-pastry",
    categoryName: "Bakery & Bites",
    name: "Truffle Parmesan Fries",
    slug: "truffle-parmesan-fries",
    shortDesc: "Kentang goreng garing dengan truffle oil aromatik dan keju parmesan.",
    description:
      "Camilan favorit untuk berbagi di meja. Kentang shoestring renyah berpadu minyak truffle, parsley cincang, dan taburan keju parmesan.",
    price: 29000,
    originalPrice: 34000,
    imageUrl:
      "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80",
    isAvailable: true,
    isFeatured: false,
    badges: ["Baru"],
    variants: {
      label: "Saus Cocol",
      options: ["Garlic Mayo", "Sambal Pedas", "Cheese Sauce"],
    },
  },
];

export const HERO_COLLAGE_IMAGES = [
  {
    src: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80",
    alt: "Hidangan utama khas restoran dengan plating modern",
    badge: "Freshly Made",
  },
  {
    src: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=80",
    alt: "Es Kopi Susu Gula Aren signature cafe",
    badge: "Customer Favorite",
  },
  {
    src: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=700&q=80",
    alt: "French Butter Croissant hangat pagi hari",
    badge: "Baked Daily",
  },
  {
    src: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=700&q=80",
    alt: "Ceremonial Uji Matcha Latte",
    badge: "Matcha Craft",
  },
];

export const GALLERY_PHOTOS = [
  {
    src: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=80",
    alt: "Suasana interior cafe yang hangat dengan pencahayaan natural",
    caption: "Warm Dining Space",
  },
  {
    src: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80",
    alt: "Barista menuangkan latte art di meja bar",
    caption: "Specialty Bar",
  },
  {
    src: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
    alt: "Area meja makan nyaman untuk berkumpul bersama",
    caption: "Cozy Seating",
  },
];

export const TESTIMONIALS = [
  {
    id: "testi-1",
    author: "Nadia Putri",
    role: "Coffee Enthusiast",
    quote:
      "Kopi Susu Gula Aren-nya creamy tapi espressonya tetap berasa. Pesannya cepat tinggal scan dan langsung masuk keranjang.",
  },
  {
    id: "testi-2",
    author: "Raka Pratama",
    role: "Remote Worker",
    quote:
      "Tempatnya nyaman buat kerja seharian, Wi-Fi kencang, dan Chicken Katsu Sambal Matah-nya juara banget!",
  },
  {
    id: "testi-3",
    author: "Sinta Maharani",
    role: "Food Blogger",
    quote:
      "Croissant-nya renyah berlapis dan Uji Matcha Latte-nya seimbang. Menu digitalnya enak banget dilihat di HP.",
  },
];
