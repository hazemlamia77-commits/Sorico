import type { CategoryId, Order, Product } from './types';
import { assetUrl } from './utils/assets';

export const categories: { id: CategoryId | 'all'; name: string; english: string }[] = [
  { id: 'all', name: 'كل المنتجات', english: 'All products' },
  { id: 'chips', name: 'الشيبس والمقرمشات', english: 'Snacks' },
  { id: 'chocolate', name: 'الشوكولا والحلويات', english: 'Chocolate' },
  { id: 'biscuits', name: 'البسكويت', english: 'Biscuits' },
  { id: 'drinks', name: 'المشروبات', english: 'Drinks' },
  { id: 'coffee', name: 'القهوة', english: 'Coffee' },
  { id: 'noodles', name: 'المعكرونة سريعة التحضير', english: 'Noodles' },
  { id: 'home', name: 'العناية المنزلية', english: 'Home care' },
];

export const products: Product[] = [
  {
    id: 'pringles-original', name: 'برينغلز أوريجينال', latinName: 'Pringles Original', category: 'chips', brand: 'Pringles', origin: 'أوروبا',
    price: 2.75, oldPrice: 3.1, stock: 46, unit: 'علبة', weight: '165 غ', image: assetUrl('/images/pringles.webp'), badge: 'الأكثر مبيعًا', rating: 4.9, reviews: 128,
    description: 'رقائق بطاطس مقرمشة بنكهتها الأصلية الشهيرة، اختيار مثالي للتجمعات ولإعادة البيع.', color: '#fff0ed', featured: true,
  },
  {
    id: 'pringles-sour', name: 'برينغلز كريمة حامضة وبصل', latinName: 'Pringles Sour Cream & Onion', category: 'chips', brand: 'Pringles', origin: 'أوروبا',
    price: 2.75, stock: 18, unit: 'علبة', weight: '165 غ', image: assetUrl('/images/pringles-sour.webp'), badge: 'وصل حديثًا', rating: 4.8, reviews: 86,
    description: 'مزيج متوازن من الكريمة الحامضة والبصل داخل علبة برينغلز المميزة.', color: '#edf7ee', featured: true,
  },
  {
    id: 'doritos-nacho', name: 'دوريتوس ناتشو تشيز', latinName: 'Doritos Nacho Cheese', category: 'chips', brand: 'Doritos', origin: 'أمريكا',
    price: 3.4, stock: 0, unit: 'كيس', weight: '282 غ', image: assetUrl('/images/doritos.webp'), badge: 'نفدت مؤقتًا', rating: 4.7, reviews: 94,
    description: 'رقائق تورتيلا مثلثة بنكهة جبنة الناتشو الغنية والقرمشة المميزة.', color: '#fff2e8',
  },
  {
    id: 'eti-canga', name: 'إيتي كانغا دارك', latinName: 'ETİ Canga Dark', category: 'chocolate', brand: 'ETİ', origin: 'تركيا',
    price: 1.35, stock: 75, unit: 'قطعة', weight: '55 غ', image: assetUrl('/images/eti.webp'), badge: 'اختيار سورياكو', rating: 4.8, reviews: 72,
    description: 'بار شوكولا داكنة غني الطعم من إنتاج ETİ التركية.', color: '#f1f0ed', featured: true,
  },
  {
    id: 'snickers', name: 'سنيكرز شوكولا', latinName: 'Snickers Chocolate Bar', category: 'chocolate', brand: 'Snickers', origin: 'أوروبا',
    price: 1.1, stock: 120, unit: 'قطعة', weight: '50 غ', image: assetUrl('/images/snickers.webp'), rating: 4.9, reviews: 156,
    description: 'شوكولا بالحليب مع الفول السوداني والكراميل والنوجا، في البار الكلاسيكي.', color: '#f2f0eb', featured: true,
  },
  {
    id: 'milka-hazelnut', name: 'ميلكا بالبندق الكامل', latinName: 'Milka Whole Hazelnuts', category: 'chocolate', brand: 'Milka', origin: 'أوروبا',
    price: 2.2, oldPrice: 2.5, stock: 8, unit: 'قطعة', weight: '100 غ', image: assetUrl('/images/milka.webp'), badge: 'كمية محدودة', rating: 4.9, reviews: 111,
    description: 'شوكولا الحليب الناعمة من ميلكا مع قطع البندق الكاملة.', color: '#f3effa', featured: true,
  },
  {
    id: 'twix', name: 'توكس كراميل', latinName: 'Twix Caramel', category: 'chocolate', brand: 'Twix', origin: 'أوروبا',
    price: 1.15, stock: 64, unit: 'قطعة', weight: '50 غ', image: assetUrl('/images/twix.webp'), rating: 4.7, reviews: 63,
    description: 'بسكويت مقرمش وكراميل ناعم مغطى بشوكولا الحليب.', color: '#fff6e7',
  },
  {
    id: 'eti-burcak', name: 'إيتي بورجاك قمح كامل', latinName: 'ETİ Burçak Whole Wheat', category: 'biscuits', brand: 'ETİ', origin: 'تركيا',
    price: 3.2, stock: 30, unit: 'عبوة', weight: '393 غ', image: assetUrl('/images/burcak.webp'), badge: 'وصل حديثًا', rating: 4.6, reviews: 41,
    description: 'بسكويت القمح الكامل من ETİ، عبوة اقتصادية تحتوي ثلاث حزم.', color: '#f5f0e8',
  },
  {
    id: 'indomie-cup', name: 'إندومي مي غورينغ كاب', latinName: 'Indomie Mi Goreng Cup', category: 'noodles', brand: 'Indomie', origin: 'آسيا',
    price: 1.8, stock: 40, unit: 'كوب', weight: '75 غ', image: assetUrl('/images/indomie.webp'), rating: 4.8, reviews: 89,
    description: 'معكرونة سريعة التحضير بنكهة مي غورينغ، جاهزة في دقائق.', color: '#fff0eb',
  },
  {
    id: 'arizona-green', name: 'أريزونا شاي أخضر', latinName: 'Arizona Green Tea', category: 'drinks', brand: 'Arizona', origin: 'أمريكا',
    price: 1.5, stock: 24, unit: 'علبة', weight: '500 مل', image: assetUrl('/images/arizona.webp'), badge: 'منعش', rating: 4.7, reviews: 58,
    description: 'شاي مثلج بالنكهة المنعشة، خيار صيفي خفيف ومنعش.', color: '#eaf7f2',
  },
  {
    id: 'nescafe-gold', name: 'نسكافيه جولد', latinName: 'Nescafé Gold', category: 'coffee', brand: 'Nescafé', origin: 'أوروبا',
    price: 8.9, oldPrice: 9.75, stock: 12, unit: 'برطمان', weight: '200 غ', image: assetUrl('/images/nescafe.webp'), badge: 'خصم خاص', rating: 4.9, reviews: 103,
    description: 'قهوة سريعة الذوبان بنكهة غنية ومتوازنة لعشاق القهوة.', color: '#f5f0e7', featured: true,
  },
  {
    id: 'coffee-mate', name: 'كوفي ميت أوريجينال', latinName: 'Coffee Mate Original', category: 'coffee', brand: 'Coffee Mate', origin: 'أوروبا',
    price: 6.5, stock: 5, unit: 'علبة', weight: '311 غ', image: assetUrl('/images/coffee-mate.webp'), badge: 'كمية محدودة', rating: 4.6, reviews: 37,
    description: 'مبيّض قهوة بودرة بنكهته الأصلية الكريمة والمتوازنة.', color: '#f7f0e8',
  },
  {
    id: 'pril-lemon', name: 'سائل جلي برايلو ليمون', latinName: 'Pril Lemon Dishwashing Liquid', category: 'home', brand: 'Pril', origin: 'أوروبا',
    price: 2.1, stock: 0, unit: 'عبوة', weight: '500 مل', image: assetUrl('/images/pril.webp'), badge: 'نفدت مؤقتًا', rating: 4.5, reviews: 29,
    description: 'سائل جلي فعّال بنكهة الليمون لإزالة الدهون ومنح الأطباق لمعانًا.', color: '#fff8df',
  },
];

export const seedOrders: Order[] = [
  { id: 'SO-1048', date: '2026-12-18T09:30:00.000Z', customer: 'مؤسسة النور', phone: '+963 900 000 001', city: 'حمص', address: 'شارع الدبلان', orderType: 'جملة', total: 176, status: 'جديد', items: [{ productId: 'pringles-original', name: 'برينغلز أوريجينال', image: assetUrl('/images/pringles.webp'), quantity: 40, price: 2.75 }, { productId: 'snickers', name: 'سنيكرز شوكولا', image: assetUrl('/images/snickers.webp'), quantity: 60, price: 1.1 }] },
  { id: 'SO-1047', date: '2026-12-17T14:20:00.000Z', customer: 'سوبرماركت الأمانة', phone: '+963 900 000 002', city: 'دمشق', address: 'المزة', orderType: 'جملة', total: 106.75, status: 'قيد التجهيز', items: [{ productId: 'milka-hazelnut', name: 'ميلكا بالبندق الكامل', image: assetUrl('/images/milka.webp'), quantity: 25, price: 2.2 }, { productId: 'twix', name: 'توكس كراميل', image: assetUrl('/images/twix.webp'), quantity: 45, price: 1.15 }] },
  { id: 'SO-1046', date: '2026-12-17T10:10:00.000Z', customer: 'أحمد الخالد', phone: '+963 900 000 003', city: 'حماة', address: 'حي الصابونية', orderType: 'مفرق', total: 17.4, status: 'تم الشحن', items: [{ productId: 'nescafe-gold', name: 'نسكافيه جولد', image: assetUrl('/images/nescafe.webp'), quantity: 1, price: 8.9 }, { productId: 'pringles-sour', name: 'برينغلز كريمة حامضة وبصل', image: assetUrl('/images/pringles-sour.webp'), quantity: 2, price: 2.75 }, { productId: 'arizona-green', name: 'أريزونا شاي أخضر', image: assetUrl('/images/arizona.webp'), quantity: 2, price: 1.5 }] },
  { id: 'SO-1045', date: '2026-12-16T16:45:00.000Z', customer: 'ميني ماركت السلام', phone: '+963 900 000 004', city: 'حلب', address: 'العزيزية', orderType: 'جملة', total: 129, status: 'مكتمل', items: [{ productId: 'eti-canga', name: 'إيتي كانغا دارك', image: assetUrl('/images/eti.webp'), quantity: 60, price: 1.35 }, { productId: 'eti-burcak', name: 'إيتي بورجاك قمح كامل', image: assetUrl('/images/burcak.webp'), quantity: 15, price: 3.2 }] },
  { id: 'SO-1044', date: '2026-12-15T11:05:00.000Z', customer: 'كافيه لايف', phone: '+963 900 000 005', city: 'اللاذقية', address: 'مشروع الصليبة', orderType: 'جملة', total: 77, status: 'مكتمل', items: [{ productId: 'coffee-mate', name: 'كوفي ميت أوريجينال', image: assetUrl('/images/coffee-mate.webp'), quantity: 5, price: 6.5 }, { productId: 'nescafe-gold', name: 'نسكافيه جولد', image: assetUrl('/images/nescafe.webp'), quantity: 5, price: 8.9 }] },
  { id: 'SO-1043', date: '2026-12-14T08:40:00.000Z', customer: 'بقالة البركة', phone: '+963 900 000 006', city: 'طرطوس', address: 'الكورنيش', orderType: 'جملة', total: 61.9, status: 'ملغي', items: [{ productId: 'indomie-cup', name: 'إندومي مي غورينغ كاب', image: assetUrl('/images/indomie.webp'), quantity: 28, price: 1.8 }, { productId: 'twix', name: 'توكس كراميل', image: assetUrl('/images/twix.webp'), quantity: 10, price: 1.15 }] },
];

export const social = {
  instagram: 'https://www.instagram.com/soriaco__homs/',
  instagramCompany: 'https://www.instagram.com/soriaco_company/',
  facebook: 'https://www.facebook.com/soriaco1/',
  phone: '+963989104110',
  phoneDisplay: '+963 989 104 110',
  address: 'حمص — طريق حماة، إشارة مسجد خالد بن الوليد',
};

export const formatPrice = (value: number) => `$${value.toFixed(2)}`;
