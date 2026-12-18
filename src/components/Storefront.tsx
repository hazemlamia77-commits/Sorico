import { lazy, Suspense, useEffect, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft, ArrowUpLeft, Award, BadgeCheck, Boxes, Candy, Check, ChevronLeft, Coffee,
  Cookie, CupSoda, Facebook, Globe2, Heart, Instagram, Leaf, LockKeyhole, MapPin,
  Menu, MessageCircle, PackageCheck, Phone, Play, Search, ShieldCheck, ShoppingBag,
  ShoppingBasket, Soup, Sparkles, SprayCan, Star, Truck, X,
} from 'lucide-react';
import { categories, formatPrice, products as fallbackProducts, social } from '../data';
import { assetUrl } from '../utils/assets';
import type { CartItem, CategoryId, CustomerDetails, Order, Product } from '../types';
import Logo, { LogoMark } from './Logo';
import ProductCard from './ProductCard';
import Catalog from './Catalog';
import { CartDrawer, CheckoutModal, ProductModal } from './CommerceModals';

const HeroScene = lazy(() => import('./HeroScene'));

interface StorefrontProps {
  products: Product[];
  cart: CartItem[];
  onAdd: (product: Product, quantity?: number) => void;
  onUpdateCart: (id: string, quantity: number) => void;
  onRemoveCart: (id: string) => void;
  onClearCart: () => void;
  onPlaceOrder: (details: CustomerDetails) => Order;
  onOpenCrm: () => void;
  notify: (message: string) => void;
}

const categoryIcons: Record<string, ReactNode> = {
  chips: <ShoppingBasket />, chocolate: <Candy />, biscuits: <Cookie />, drinks: <CupSoda />,
  coffee: <Coffee />, noodles: <Soup />, home: <SprayCan />,
};

const categoryColors: Record<string, string> = {
  chips: '#fff0e8', chocolate: '#f2edfa', biscuits: '#f7f0e4', drinks: '#e8f7f4', coffee: '#f3ece5', noodles: '#fff0eb', home: '#edf5ff',
};

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function Storefront({ products, cart, onAdd, onUpdateCart, onRemoveCart, onClearCart, onPlaceOrder, onOpenCrm, notify }: StorefrontProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeCategory, setActiveCategory] = useState<CategoryId | 'all'>('all');
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('soriaco_wishlist') || '[]'); } catch { return []; }
  });
  const [leadSent, setLeadSent] = useState(false);
  const [leadForm, setLeadForm] = useState({ name: '', business: '', phone: '', message: '' });

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const featured = ['pringles-original', 'milka-hazelnut', 'snickers', 'nescafe-gold'].map((id) => products.find((p) => p.id === id)!).filter(Boolean);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { localStorage.setItem('soriaco_wishlist', JSON.stringify(wishlist)); }, [wishlist]);

  const toggleWish = (product: Product) => {
    const exists = wishlist.includes(product.id);
    setWishlist((current) => exists ? current.filter((id) => id !== product.id) : [...current, product.id]);
    notify(exists ? 'أزلنا المنتج من المفضلة' : 'أضفنا المنتج إلى مفضلتك');
  };

  const selectCategory = (category: CategoryId | 'all') => {
    setActiveCategory(category);
    window.setTimeout(() => scrollToId('shop'), 50);
  };

  const openSearch = () => {
    scrollToId('shop');
    window.setTimeout(() => document.getElementById('catalog-search')?.focus(), 650);
  };

  const submitLead = (event: FormEvent) => {
    event.preventDefault();
    let leads: unknown[] = [];
    try { leads = JSON.parse(localStorage.getItem('soriaco_leads') || '[]'); } catch { leads = []; }
    const lead = { id: `LD-${Date.now()}`, ...leadForm, date: new Date().toISOString(), status: 'جديد' };
    localStorage.setItem('soriaco_leads', JSON.stringify([lead, ...leads]));
    setLeadSent(true); setLeadForm({ name: '', business: '', phone: '', message: '' });
    notify('وصل طلب عرض السعر إلى لوحة المبيعات');
  };

  const navItems = [{ label: 'الرئيسية', id: 'home' }, { label: 'المتجر', id: 'shop' }, { label: 'لماذا سورياكو', id: 'about' }, { label: 'اطلب بالجملة', id: 'wholesale' }, { label: 'تواصل معنا', id: 'contact' }];

  return (
    <div className="storefront">
      <div className="announcement-bar">
        <div className="container announcement-bar__inner">
          <p><Sparkles size={14} /> من حمص إلى كل سوريا <span /> منتجات أصلية للجملة والمفرق</p>
          <div><a href={`tel:${social.phone}`} dir="ltr"><Phone size={13} /> {social.phoneDisplay}</a><a href={social.instagram} target="_blank" rel="noreferrer" aria-label="إنستغرام"><Instagram size={15} /></a><a href={social.facebook} target="_blank" rel="noreferrer" aria-label="فيسبوك"><Facebook size={15} /></a></div>
        </div>
      </div>
      <header className={`site-header ${scrolled ? 'site-header--scrolled' : ''}`}>
        <div className="container site-header__inner">
          <button className="logo-button" onClick={() => scrollToId('home')} aria-label="سورياكو — الرئيسية"><Logo /></button>
          <nav className="desktop-nav" aria-label="التنقل الرئيسي">
            {navItems.map((item) => <button key={item.id} onClick={() => scrollToId(item.id)}>{item.label}</button>)}
          </nav>
          <div className="header-actions">
            <button className="icon-button header-search" onClick={openSearch} aria-label="بحث"><Search size={20} /></button>
            <button className="crm-link" onClick={onOpenCrm}><LockKeyhole size={16} /><span>دخول الفريق</span></button>
            <button className="cart-button" onClick={() => setCartOpen(true)} aria-label={`سلة التسوق، ${cartCount} منتجات`}><ShoppingBag size={20} /><span>السلة</span>{cartCount > 0 && <b>{cartCount}</b>}</button>
            <button className="icon-button mobile-menu-button" onClick={() => setMenuOpen(true)} aria-label="فتح القائمة"><Menu size={23} /></button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <div className="drawer-layer mobile-nav-layer">
            <motion.button className="drawer-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenuOpen(false)} aria-label="إغلاق القائمة" />
            <motion.aside className="mobile-nav" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 28 }}>
              <div className="mobile-nav__header"><Logo /><button onClick={() => setMenuOpen(false)}><X /></button></div>
              <nav>{navItems.map((item, index) => <motion.button key={item.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.05 }} onClick={() => { scrollToId(item.id); setMenuOpen(false); }}>{item.label}<ChevronLeft size={18} /></motion.button>)}</nav>
              <button className="button button--outline button--full" onClick={() => { setMenuOpen(false); onOpenCrm(); }}><LockKeyhole size={17} /> دخول فريق سورياكو</button>
              <div className="mobile-nav__social"><a href={social.instagram} target="_blank" rel="noreferrer"><Instagram /></a><a href={social.facebook} target="_blank" rel="noreferrer"><Facebook /></a><a href={`tel:${social.phone}`}><Phone /></a></div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-grid-pattern" />
          <div className="container hero-section__inner">
            <motion.div className="hero-copy" initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75 }}>
              <div className="hero-kicker"><span className="live-dot" /> التجارة الغذائية، بطريقة مختلفة <Sparkles size={15} /></div>
              <h1>نكهات العالم،<br /><span>بوصولٍ يليق بثقتك.</span></h1>
              <p>من قلب حمص نختار لك أفضل العلامات الغذائية العالمية. منتجات أصلية، تشكيلة متجددة، وخدمة تصل إلى بابك — مفرقًا كان طلبك أو جملة.</p>
              <div className="hero-actions">
                <button className="button button--primary button--large" onClick={() => scrollToId('shop')}>تسوّق التشكيلة <ArrowLeft size={19} /></button>
                <button className="button button--ghost button--large" onClick={() => scrollToId('about')}><span className="play-circle"><Play size={15} fill="currentColor" /></span> اكتشف حكايتنا</button>
              </div>
              <div className="hero-trust-row">
                <div className="avatar-stack"><span>س</span><span>و</span><span>ر</span><span><Heart size={15} fill="currentColor" /></span></div>
                <div><div className="stars"><Star size={13} fill="currentColor" /><Star size={13} fill="currentColor" /><Star size={13} fill="currentColor" /><Star size={13} fill="currentColor" /><Star size={13} fill="currentColor" /></div><p>مجتمع يكبر بثقتكم، <strong dir="ltr">16K+</strong> متابع</p></div>
              </div>
            </motion.div>
            <motion.div className="hero-visual" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, delay: 0.15 }}>
              <Suspense fallback={<div className="hero-fallback"><LogoMark animated className="hero-fallback__logo" /><img src={assetUrl('/images/pringles.webp')} alt="برينغلز" /></div>}>
                <HeroScene />
              </Suspense>
              <motion.div className="floating-note floating-note--top" animate={{ y: [0, -8, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}><span><BadgeCheck size={20} /></span><div><strong>الأصلي... وبس</strong><small>جودة تختارها بعناية</small></div></motion.div>
              <motion.button className="floating-product" onClick={() => setSelectedProduct(products.find((p) => p.id === 'pringles-original') || fallbackProducts[0])} animate={{ y: [0, 7, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
                <div className="floating-product__image"><img src={assetUrl('/images/pringles.webp')} alt="" /></div><div><small>الأكثر طلبًا</small><strong>برينغلز أوريجينال</strong><span dir="ltr">{formatPrice(2.75)} <ArrowUpLeft size={13} /></span></div>
              </motion.button>
              <div className="hero-visual__caption"><span>01</span><p>تجربة تسوق<br /><strong>تستحقها نكهتك</strong></p></div>
            </motion.div>
          </div>
          <div className="container hero-bottom-line"><span><Truck size={17} /> توصيل إلى جميع المحافظات</span><span><ShieldCheck size={17} /> منتجات أصلية ومختارة</span><span><Boxes size={17} /> أسعار خاصة لطلبات الجملة</span></div>
        </section>

        <section className="brands-strip" aria-label="علامات تجارية متوفرة">
          <div className="container brands-strip__inner"><span className="brands-strip__label">علامات نختارها<br /><strong>بعناية</strong></span><div className="brands-marquee"><div className="brands-marquee__track">{[...Array(2)].map((_, index) => <div className="brands-set" key={index} aria-hidden={index === 1}>{['Pringles', 'ETİ', 'Milka', 'Nescafé', 'Indomie', 'Snickers', 'Doritos', 'Twix'].map((brand) => <span key={brand} dir="ltr">{brand}</span>)}</div>)}</div></div></div>
        </section>

        <section className="categories-section section" id="categories">
          <div className="container">
            <div className="section-heading section-heading--row"><div><span className="eyebrow">تسوّق حسب ذوقك</span><h2>لكل رغبة، <em>ركنها الخاص.</em></h2></div><button className="text-link" onClick={() => selectCategory('all')}>استكشف كل الفئات <ArrowLeft size={17} /></button></div>
            <div className="category-cards">
              {categories.slice(1).map((category, index) => (
                <motion.button key={category.id} className="category-card" style={{ '--category-color': categoryColors[category.id] } as React.CSSProperties} onClick={() => selectCategory(category.id)} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.06 }} whileHover={{ y: -6 }}>
                  <span className="category-card__icon">{categoryIcons[category.id]}</span><span className="category-card__text"><strong>{category.name}</strong><small dir="ltr">{category.english}</small></span><span className="category-card__arrow"><ArrowUpLeft size={18} /></span>
                </motion.button>
              ))}
            </div>
          </div>
        </section>

        <section className="featured-section section">
          <div className="container">
            <div className="section-heading section-heading--row"><div><span className="eyebrow">مختارات فريق سورياكو</span><h2>نكهات تستحق <em>مكانها في سلتك.</em></h2></div><button className="text-link" onClick={() => scrollToId('shop')}>عرض كل المنتجات <ArrowLeft size={17} /></button></div>
            <div className="products-grid featured-grid">{featured.map((product) => <ProductCard key={product.id} product={product} onView={setSelectedProduct} onAdd={(p) => onAdd(p)} wished={wishlist.includes(product.id)} onToggleWish={toggleWish} />)}</div>
          </div>
        </section>

        <section className="service-ribbon"><div className="container service-ribbon__grid"><div><span><ShieldCheck /></span><p><strong>الأصالة أولًا</strong><small>علامات تثق بها، من مصدر تثق به</small></p></div><div><span><Truck /></span><p><strong>نوصل إلى بابك</strong><small>شبكة توصيل تغطي جميع المحافظات</small></p></div><div><span><Boxes /></span><p><strong>شريكك في الجملة</strong><small>عروض وكميات تناسب نشاطك التجاري</small></p></div></div></section>

        <Catalog products={products} activeCategory={activeCategory} onCategoryChange={setActiveCategory} onView={setSelectedProduct} onAdd={(p) => onAdd(p)} wishlist={wishlist} onToggleWish={toggleWish} />

        <section className="story-section section" id="about">
          <div className="container story-section__grid">
            <motion.div className="story-visual" initial={{ opacity: 0, x: 35 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}>
              <div className="story-visual__backdrop" /><img className="story-visual__image" src={assetUrl('/images/soriaco-original.jpg')} alt="شعار شركة سورياكو لتجارة المواد الغذائية" />
              <motion.div className="award-card" animate={{ y: [0, -7, 0] }} transition={{ duration: 4.5, repeat: Infinity }}><span><Award size={28} /></span><div><small>إنجاز نفخر به</small><strong>المركز الأول</strong><p>جائزة إخراجات تركيا</p></div></motion.div>
              <div className="story-visual__stamp"><LogoMark light animated /><span>حِرفية الاختيار<br />منذ البداية</span></div>
            </motion.div>
            <motion.div className="story-copy" initial={{ opacity: 0, y: 25 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}>
              <span className="eyebrow eyebrow--light">حكايتنا تبدأ من حمص</span><h2>لسنا مجرد موزّع،<br /><em>نحن شريكك في الاختيار.</em></h2>
              <p>ولدت سورياكو من شغف جمع أفضل ما تنتجه المصانع العالمية وتقديمه بجودة تليق بكم. بين مستودعاتنا في حمص وموائدكم في كل سوريا، نعتني بكل تفاصيل الرحلة.</p>
              <div className="story-values"><div><span><BadgeCheck /></span><p><strong>الأصلي... وبس</strong><small>هذا وعدنا الذي نعرفه به على حساباتنا.</small></p></div><div><span><Globe2 /></span><p><strong>العالم أقرب إليك</strong><small>منتجات تركية وأوروبية وعالمية في تشكيلة واحدة.</small></p></div><div><span><Leaf /></span><p><strong>التفرّد شعارنا</strong><small>نختار ما يميّز رفّك ويصنع فرقًا لزبائنك.</small></p></div></div>
              <button className="button button--light" onClick={() => scrollToId('contact')}>تعرّف إلى سورياكو عن قرب <ArrowLeft size={18} /></button>
            </motion.div>
          </div>
        </section>

        <section className="wholesale-section section" id="wholesale">
          <div className="container wholesale-card">
            <div className="wholesale-copy"><span className="eyebrow">حلول الأعمال</span><h2>رفوفك تستحق<br /><em>تشكيلة أكبر.</em></h2><p>سواء كنت سوبرماركت، ميني ماركت أو موزعًا، أخبرنا بما تحتاجه وسنجهز لك عرض سعر يناسب حجم نشاطك.</p><ul><li><Check size={16} /> أسعار تنافسية للكميات</li><li><Check size={16} /> تنويع بين العلامات والفئات</li><li><Check size={16} /> متابعة مباشرة من فريق المبيعات</li></ul><div className="wholesale-copy__note"><MessageCircle size={20} /><span>تفضّل الحديث مباشرة؟<a href={`https://wa.me/${social.phone}`} target="_blank" rel="noreferrer">راسلنا على واتساب <ArrowUpLeft size={14} /></a></span></div></div>
            <div className="wholesale-form-wrap">
              {leadSent ? <motion.div className="lead-success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}><span><PackageCheck size={38} /></span><h3>وصلنا طلبك!</h3><p>شكرًا {leadForm.name || 'لك'}، سجّلنا بياناتك وسيتواصل معك فريق المبيعات لتحضير عرض السعر المناسب.</p><button className="button button--outline" onClick={() => setLeadSent(false)}>إرسال طلب آخر</button></motion.div> : (
                <form className="wholesale-form" onSubmit={submitLead}><div className="wholesale-form__heading"><span>اطلب عرض سعر مخصّص</span><small>مجاني وبدون التزام</small></div><div className="form-grid"><label className="form-field"><span>الاسم *</span><input required value={leadForm.name} onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })} placeholder="اسمك الكامل" /></label><label className="form-field"><span>اسم النشاط التجاري *</span><input required value={leadForm.business} onChange={(e) => setLeadForm({ ...leadForm, business: e.target.value })} placeholder="مثال: سوبرماركت الأمانة" /></label><label className="form-field form-field--full"><span>رقم الهاتف / واتساب *</span><input required type="tel" dir="ltr" value={leadForm.phone} onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })} placeholder="+963 9xx xxx xxx" /></label><label className="form-field form-field--full"><span>ما الذي تبحث عنه؟</span><textarea rows={3} value={leadForm.message} onChange={(e) => setLeadForm({ ...leadForm, message: e.target.value })} placeholder="الفئات، العلامات أو الكميات التقريبية..." /></label></div><button className="button button--primary button--full" type="submit">أرسل طلب عرض السعر <ArrowLeft size={18} /></button><small className="form-disclaimer">بياناتك تُحفظ محليًا في هذه النسخة التجريبية.</small></form>
              )}
            </div>
            <div className="wholesale-decoration"><LogoMark /><span>SORIACO<br /><small>WHOLESALE</small></span></div>
          </div>
        </section>

        <section className="social-section section">
          <div className="container social-card">
            <div className="social-card__visual"><div className="social-card__circle" /><img src={assetUrl('/images/pringles-sour.webp')} alt="برينغلز من تشكيلة سورياكو" /><img className="social-card__secondary" src={assetUrl('/images/doritos.webp')} alt="دوريتوس" /><span className="social-card__play"><Play fill="currentColor" /></span></div>
            <div className="social-card__copy"><span className="eyebrow"><Instagram size={15} /> من واقع حضورنا الرقمي</span><h2>نكهة واحدة،<br /><em>وصل صداها إلى الملايين.</em></h2><p>فيديو برينغلز بمناسبة مونديال 2026 كان أحد أبرز منشورات حسابنا، ونفخر أن مجتمع سورياكو يتفاعل مع ما نشاركه كل يوم.</p><div className="social-metrics"><div><strong dir="ltr">1.4M+</strong><span>مشاهدة</span></div><div><strong dir="ltr">2,042</strong><span>إعجاب</span></div><div><strong dir="ltr">100</strong><span>تعليق</span></div></div><a className="button button--dark" href="https://instagram.com/p/DZsorfkg_s-" target="_blank" rel="noreferrer"><Instagram size={18} /> شاهد المنشور على إنستغرام <ArrowUpLeft size={17} /></a></div>
          </div>
        </section>
      </main>

      <footer className="site-footer" id="contact">
        <div className="container footer-main">
          <div className="footer-brand"><Logo light /><p>نختار نكهات العالم بعناية،<br />ونوصلها إليك بثقة حمص.</p><div className="footer-social"><a href={social.instagram} target="_blank" rel="noreferrer" aria-label="إنستغرام"><Instagram size={19} /></a><a href={social.facebook} target="_blank" rel="noreferrer" aria-label="فيسبوك"><Facebook size={19} /></a><a href={`https://wa.me/${social.phone}`} target="_blank" rel="noreferrer" aria-label="واتساب"><MessageCircle size={19} /></a></div></div>
          <div className="footer-column"><h3>روابط سريعة</h3><button onClick={() => scrollToId('shop')}>جميع المنتجات</button><button onClick={() => selectCategory('chips')}>الشيبس والمقرمشات</button><button onClick={() => scrollToId('wholesale')}>البيع بالجملة</button><button onClick={onOpenCrm}>لوحة فريق المبيعات</button></div>
          <div className="footer-column"><h3>فئات مختارة</h3><button onClick={() => selectCategory('chocolate')}>الشوكولا والحلويات</button><button onClick={() => selectCategory('coffee')}>القهوة والمشروبات</button><button onClick={() => selectCategory('noodles')}>المعكرونة سريعة التحضير</button><button onClick={() => scrollToId('about')}>قصتنا وقيمنا</button></div>
          <div className="footer-column footer-contact"><h3>تواصل معنا</h3><a href={`tel:${social.phone}`}><Phone size={17} /><span dir="ltr">{social.phoneDisplay}</span></a><p><MapPin size={18} /><span>{social.address}</span></p><p><MessageCircle size={17} /><span>للاستفسار وطلبات الجملة<br />نحن هنا لخدمتكم</span></p></div>
        </div>
        <div className="container footer-bottom"><span>© 2026 سورياكو لتجارة المواد الغذائية. جميع الحقوق محفوظة.</span><span>صُمم بعناية، <Heart size={13} fill="currentColor" /> في حمص</span></div>
      </footer>

      <a className="whatsapp-float" href={`https://wa.me/${social.phone}`} target="_blank" rel="noreferrer" aria-label="تواصل معنا على واتساب"><MessageCircle size={25} /><span>كيف نساعدك؟</span></a>

      <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} onAdd={onAdd} />
      <CartDrawer open={cartOpen} items={cart} onClose={() => setCartOpen(false)} onUpdate={onUpdateCart} onRemove={onRemoveCart} onCheckout={() => { setCartOpen(false); setCheckoutOpen(true); }} />
      <CheckoutModal open={checkoutOpen} items={cart} onClose={() => setCheckoutOpen(false)} onPlaceOrder={onPlaceOrder} onClearCart={onClearCart} />
    </div>
  );
}
