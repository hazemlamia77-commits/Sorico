import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Grid2X2, List, PackageSearch, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { categories } from '../data';
import type { CategoryId, Product } from '../types';
import ProductCard from './ProductCard';

interface CatalogProps {
  products: Product[];
  activeCategory: CategoryId | 'all';
  onCategoryChange: (category: CategoryId | 'all') => void;
  onView: (product: Product) => void;
  onAdd: (product: Product) => void;
  wishlist: string[];
  onToggleWish: (product: Product) => void;
}

export default function Catalog({ products, activeCategory, onCategoryChange, onView, onAdd, wishlist, onToggleWish }: CatalogProps) {
  const [query, setQuery] = useState('');
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(10);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [origin, setOrigin] = useState('all');
  const [sort, setSort] = useState('featured');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(8);

  const brands = useMemo(() => Array.from(new Set(products.map((p) => p.brand))).sort(), [products]);
  const origins = useMemo(() => Array.from(new Set(products.map((p) => p.origin))).sort(), [products]);

  const filtered = useMemo(() => {
    const result = products.filter((product) => {
      const searchText = `${product.name} ${product.latinName} ${product.brand}`.toLowerCase();
      return (
        (activeCategory === 'all' || product.category === activeCategory) &&
        searchText.includes(query.trim().toLowerCase()) &&
        (selectedBrands.length === 0 || selectedBrands.includes(product.brand)) &&
        product.price >= minPrice && product.price <= maxPrice &&
        (!availableOnly || product.stock > 0) &&
        (origin === 'all' || product.origin === origin)
      );
    });
    return [...result].sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      if (sort === 'rating') return b.rating - a.rating;
      if (sort === 'name') return a.name.localeCompare(b.name, 'ar');
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || b.reviews - a.reviews;
    });
  }, [products, activeCategory, query, selectedBrands, minPrice, maxPrice, availableOnly, origin, sort]);

  const clearFilters = () => {
    setQuery(''); setSelectedBrands([]); setMinPrice(0); setMaxPrice(10); setAvailableOnly(false); setOrigin('all'); setSort('featured'); onCategoryChange('all'); setVisibleCount(8);
  };

  const toggleBrand = (brand: string) => {
    setSelectedBrands((current) => current.includes(brand) ? current.filter((b) => b !== brand) : [...current, brand]);
    setVisibleCount(8);
  };

  const activeFilterCount = selectedBrands.length + Number(availableOnly) + Number(origin !== 'all') + Number(minPrice > 0 || maxPrice < 10) + Number(activeCategory !== 'all');

  const filterContent = (
    <>
      <div className="filter-group">
        <h3>الفئات</h3>
        <div className="category-filter-list">
          {categories.map((category) => {
            const count = category.id === 'all' ? products.length : products.filter((p) => p.category === category.id).length;
            return (
              <button key={category.id} className={activeCategory === category.id ? 'active' : ''} onClick={() => { onCategoryChange(category.id); setVisibleCount(8); }}>
                <span>{category.name}</span><small>{count}</small>
              </button>
            );
          })}
        </div>
      </div>
      <div className="filter-group">
        <h3>العلامة التجارية</h3>
        <div className="brand-filter-list">
          {brands.map((brand) => (
            <label key={brand} className="check-label">
              <input type="checkbox" checked={selectedBrands.includes(brand)} onChange={() => toggleBrand(brand)} />
              <span className="custom-check">{selectedBrands.includes(brand) && <Check size={13} />}</span>
              <span dir="ltr">{brand}</span>
            </label>
          ))}
        </div>
      </div>
      <div className="filter-group">
        <h3>نطاق السعر <small>بالدولار</small></h3>
        <div className="price-inputs">
          <label><span>من</span><input type="number" min="0" max={maxPrice} value={minPrice} onChange={(e) => setMinPrice(Math.max(0, Number(e.target.value)))} /></label>
          <label><span>إلى</span><input type="number" min={minPrice} max="20" value={maxPrice} onChange={(e) => setMaxPrice(Math.max(minPrice, Number(e.target.value)))} /></label>
        </div>
        <input className="price-range" aria-label="الحد الأقصى للسعر" type="range" min="1" max="10" step="0.25" value={Math.min(maxPrice, 10)} onChange={(e) => setMaxPrice(Number(e.target.value))} style={{ '--range-progress': `${Math.min(maxPrice, 10) * 10}%` } as React.CSSProperties} />
        <div className="range-labels" dir="ltr"><span>$1</span><span>$10+</span></div>
      </div>
      <div className="filter-group">
        <h3>بلد المنشأ</h3>
        <div className="select-wrap">
          <select value={origin} onChange={(e) => setOrigin(e.target.value)} aria-label="فلترة حسب المنشأ">
            <option value="all">جميع المنشآت</option>
            {origins.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <ChevronDown size={16} />
        </div>
      </div>
      <div className="filter-group filter-group--availability">
        <label className="switch-label">
          <span><strong>المتوفر فقط</strong><small>إخفاء المنتجات نفدت كميتها</small></span>
          <input type="checkbox" checked={availableOnly} onChange={(e) => setAvailableOnly(e.target.checked)} />
          <i className="switch" />
        </label>
      </div>
      <button className="clear-filters" onClick={clearFilters}><RotateCcw size={15} /> مسح كل الفلاتر</button>
    </>
  );

  return (
    <section className="catalog-section section" id="shop">
      <div className="container">
        <div className="section-heading catalog-heading">
          <div><span className="eyebrow">كتالوج سورياكو</span><h2>كل ما تبحث عنه،<br /><em>في مكان واحد.</em></h2></div>
          <p>تصفح تشكيلة مختارة من العلامات العالمية، واطلب بالمفرق أو بالجملة بسهولة.</p>
        </div>
        <div className="catalog-search-row">
          <div className="catalog-search">
            <Search size={21} />
            <input id="catalog-search" type="search" value={query} onChange={(e) => { setQuery(e.target.value); setVisibleCount(8); }} placeholder="ابحث بالاسم أو العلامة التجارية..." aria-label="البحث في المنتجات" />
            {query && <button onClick={() => setQuery('')} aria-label="مسح البحث"><X size={17} /></button>}
          </div>
          <button className="mobile-filter-button" onClick={() => setFiltersOpen(true)}><SlidersHorizontal size={18} /> الفلاتر {activeFilterCount > 0 && <span>{activeFilterCount}</span>}</button>
          <div className="catalog-sort">
            <span>ترتيب حسب:</span>
            <div className="select-wrap">
              <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="ترتيب المنتجات">
                <option value="featured">الأكثر تميزًا</option>
                <option value="price-asc">السعر: الأقل أولًا</option>
                <option value="price-desc">السعر: الأعلى أولًا</option>
                <option value="rating">الأعلى تقييمًا</option>
                <option value="name">الاسم أبجديًا</option>
              </select>
              <ChevronDown size={16} />
            </div>
          </div>
        </div>
        <div className="catalog-layout">
          <aside className="filters-panel">
            <div className="filters-panel__title"><span><SlidersHorizontal size={18} /> تصفية النتائج</span>{activeFilterCount > 0 && <small>{activeFilterCount}</small>}</div>
            {filterContent}
          </aside>
          <div className="catalog-results">
            <div className="results-toolbar">
              <p>عرض <strong>{Math.min(visibleCount, filtered.length)}</strong> من <strong>{filtered.length}</strong> منتج</p>
              <div className="view-toggle">
                <button className={view === 'grid' ? 'active' : ''} onClick={() => setView('grid')} aria-label="عرض شبكي"><Grid2X2 size={17} /></button>
                <button className={view === 'list' ? 'active' : ''} onClick={() => setView('list')} aria-label="عرض قائمة"><List size={18} /></button>
              </div>
            </div>
            {filtered.length > 0 ? (
              <>
                <motion.div layout className={`products-grid ${view === 'list' ? 'products-grid--list' : ''}`}>
                  <AnimatePresence mode="popLayout">
                    {filtered.slice(0, visibleCount).map((product) => (
                      <ProductCard key={product.id} product={product} onView={onView} onAdd={onAdd} wished={wishlist.includes(product.id)} onToggleWish={onToggleWish} listView={view === 'list'} />
                    ))}
                  </AnimatePresence>
                </motion.div>
                {visibleCount < filtered.length && <button className="load-more" onClick={() => setVisibleCount((count) => count + 4)}>عرض المزيد من المنتجات <span>+{Math.min(4, filtered.length - visibleCount)}</span></button>}
              </>
            ) : (
              <div className="empty-results"><PackageSearch size={48} /><h3>لم نجد منتجًا مطابقًا</h3><p>جرّب تعديل كلمات البحث أو إزالة بعض الفلاتر.</p><button onClick={clearFilters}>مسح الفلاتر وعرض الكل</button></div>
            )}
          </div>
        </div>
      </div>
      <AnimatePresence>
        {filtersOpen && (
          <div className="drawer-layer">
            <motion.button className="drawer-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setFiltersOpen(false)} aria-label="إغلاق الفلاتر" />
            <motion.aside className="mobile-filters" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', damping: 28, stiffness: 280 }}>
              <div className="mobile-filters__header"><h2>تصفية المنتجات</h2><button onClick={() => setFiltersOpen(false)}><X /></button></div>
              <div className="mobile-filters__body">{filterContent}</div>
              <button className="button button--primary mobile-filters__apply" onClick={() => setFiltersOpen(false)}>عرض {filtered.length} منتج</button>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
