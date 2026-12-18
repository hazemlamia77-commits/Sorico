import { motion } from 'framer-motion';
import { Heart, Plus, Star } from 'lucide-react';
import { formatPrice } from '../data';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onView: (product: Product) => void;
  onAdd: (product: Product) => void;
  wished: boolean;
  onToggleWish: (product: Product) => void;
  listView?: boolean;
}

export default function ProductCard({ product, onView, onAdd, wished, onToggleWish, listView = false }: ProductCardProps) {
  const soldOut = product.stock === 0;
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.35 }}
      className={`product-card ${listView ? 'product-card--list' : ''} ${soldOut ? 'product-card--soldout' : ''}`}
      style={{ '--product-color': product.color } as React.CSSProperties}
    >
      <div className="product-card__visual">
        <button className="product-card__image-button" onClick={() => onView(product)} aria-label={`عرض تفاصيل ${product.name}`}>
          <img src={product.image} alt={product.latinName} className="product-card__image" loading="lazy" />
        </button>
        {product.badge && <span className={`product-badge ${soldOut ? 'product-badge--muted' : ''}`}>{product.badge}</span>}
        <button
          className={`wish-button ${wished ? 'is-active' : ''}`}
          onClick={() => onToggleWish(product)}
          aria-label={wished ? `إزالة ${product.name} من المفضلة` : `إضافة ${product.name} إلى المفضلة`}
        >
          <Heart size={18} fill={wished ? 'currentColor' : 'none'} />
        </button>
        <button className="product-card__quick-view" onClick={() => onView(product)}>نظرة سريعة</button>
      </div>
      <div className="product-card__body">
        <div className="product-card__meta">
          <span className="product-card__brand" dir="ltr">{product.brand}</span>
          <span className="product-card__rating"><Star size={13} fill="currentColor" /> {product.rating}</span>
        </div>
        <button className="product-card__title" onClick={() => onView(product)}>{product.name}</button>
        <p className="product-card__latin" dir="ltr">{product.latinName}</p>
        <div className="product-card__details">
          <span>{product.weight}</span><i /> <span>{product.origin}</span>
          {listView && <p>{product.description}</p>}
        </div>
        <div className="product-card__footer">
          <div className="product-card__price">
            <strong dir="ltr">{formatPrice(product.price)}</strong>
            {product.oldPrice && <del dir="ltr">{formatPrice(product.oldPrice)}</del>}
            <small>/ {product.unit}</small>
          </div>
          <button
            className="add-button"
            disabled={soldOut}
            onClick={() => onAdd(product)}
            aria-label={soldOut ? `${product.name} غير متوفر` : `أضف ${product.name} إلى السلة`}
          >
            {soldOut ? <span>غير متوفر</span> : <Plus size={21} />}
          </button>
        </div>
        {product.stock > 0 && product.stock <= 10 && <div className="low-stock-note">بقيت {product.stock} قطع فقط</div>}
      </div>
    </motion.article>
  );
}
