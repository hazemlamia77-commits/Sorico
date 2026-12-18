import { useEffect, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, CheckCircle2, ChevronLeft, Minus, PackageCheck, Plus, ShieldCheck, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { formatPrice, social } from '../data';
import type { CartItem, CustomerDetails, Order, Product } from '../types';

function ModalShell({ children, onClose, className = '', label }: { children: ReactNode; onClose: () => void; className?: string; label: string }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = previous; };
  }, [onClose]);

  return (
    <div className="modal-layer" role="dialog" aria-modal="true" aria-label={label}>
      <motion.button className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} aria-label="إغلاق النافذة" />
      <motion.div className={`modal-panel ${className}`} initial={{ opacity: 0, y: 28, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.98 }} transition={{ type: 'spring', damping: 26, stiffness: 300 }}>
        <button className="modal-close" onClick={onClose} aria-label="إغلاق"><X size={20} /></button>
        {children}
      </motion.div>
    </div>
  );
}

export function ProductModal({ product, onClose, onAdd }: { product: Product | null; onClose: () => void; onAdd: (product: Product, quantity: number) => void }) {
  const [quantity, setQuantity] = useState(1);
  useEffect(() => setQuantity(1), [product?.id]);
  return (
    <AnimatePresence>
      {product && (
        <ModalShell onClose={onClose} className="product-modal" label={`تفاصيل ${product.name}`}>
          <div className="product-modal__grid">
            <div className="product-modal__visual" style={{ background: product.color }}>
              {product.badge && <span className="product-badge">{product.badge}</span>}
              <img src={product.image} alt={product.latinName} />
              <span className="product-modal__origin">منشأ {product.origin}</span>
            </div>
            <div className="product-modal__content">
              <span className="product-modal__brand" dir="ltr">{product.brand}</span>
              <h2>{product.name}</h2>
              <p className="product-modal__latin" dir="ltr">{product.latinName}</p>
              <div className="product-modal__rating">★★★★★ <span>{product.rating} · {product.reviews} تقييمًا</span></div>
              <p className="product-modal__description">{product.description}</p>
              <div className="product-specs">
                <div><span>الوزن / الحجم</span><strong>{product.weight}</strong></div>
                <div><span>وحدة البيع</span><strong>{product.unit}</strong></div>
                <div><span>التوفر</span><strong className={product.stock ? 'in-stock' : 'out-stock'}>{product.stock ? `متوفر (${product.stock})` : 'نفدت الكمية'}</strong></div>
              </div>
              <div className="product-modal__price"><strong dir="ltr">{formatPrice(product.price)}</strong>{product.oldPrice && <del dir="ltr">{formatPrice(product.oldPrice)}</del>}<small>السعر لكل {product.unit}</small></div>
              <div className="product-modal__actions">
                <div className="quantity-control">
                  <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1} aria-label="تقليل الكمية"><Minus size={17} /></button>
                  <span>{quantity}</span>
                  <button onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))} disabled={quantity >= product.stock} aria-label="زيادة الكمية"><Plus size={17} /></button>
                </div>
                <button className="button button--primary" disabled={!product.stock} onClick={() => { onAdd(product, quantity); onClose(); }}><ShoppingBag size={18} /> {product.stock ? 'أضف إلى السلة' : 'غير متوفر حاليًا'}</button>
              </div>
              <div className="product-modal__assurance"><ShieldCheck size={17} /> منتج أصلي <i /> <Truck size={17} /> توصيل إلى جميع المحافظات</div>
            </div>
          </div>
        </ModalShell>
      )}
    </AnimatePresence>
  );
}

export function CartDrawer({ open, items, onClose, onUpdate, onRemove, onCheckout }: { open: boolean; items: CartItem[]; onClose: () => void; onUpdate: (id: string, quantity: number) => void; onRemove: (id: string) => void; onCheckout: () => void }) {
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = previous; };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="drawer-layer" role="dialog" aria-modal="true" aria-label="سلة التسوق">
          <motion.button className="drawer-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} aria-label="إغلاق السلة" />
          <motion.aside className="cart-drawer" initial={{ x: '105%' }} animate={{ x: 0 }} exit={{ x: '105%' }} transition={{ type: 'spring', damping: 28, stiffness: 300 }}>
            <div className="cart-drawer__header"><div><h2>سلة التسوق</h2><span>{count} منتجًا</span></div><button onClick={onClose} aria-label="إغلاق"><X /></button></div>
            {items.length === 0 ? (
              <div className="empty-cart"><div><ShoppingBag size={42} /></div><h3>سلتك بانتظار أول اختيار</h3><p>اكتشف نكهات العالم وأضف ما يعجبك إلى السلة.</p><button className="button button--primary" onClick={onClose}>ابدأ التسوق <ArrowLeft size={17} /></button></div>
            ) : (
              <>
                <div className="cart-drawer__items">
                  {items.map(({ product, quantity }) => (
                    <motion.div layout className="cart-item" key={product.id}>
                      <div className="cart-item__image" style={{ background: product.color }}><img src={product.image} alt={product.name} /></div>
                      <div className="cart-item__info"><h3>{product.name}</h3><span>{product.weight} · {product.unit}</span><strong dir="ltr">{formatPrice(product.price * quantity)}</strong>
                        <div className="cart-item__bottom">
                          <div className="quantity-control quantity-control--small"><button onClick={() => onUpdate(product.id, quantity - 1)} aria-label="تقليل"><Minus size={14} /></button><span>{quantity}</span><button onClick={() => onUpdate(product.id, quantity + 1)} disabled={quantity >= product.stock} aria-label="زيادة"><Plus size={14} /></button></div>
                          <button className="remove-item" onClick={() => onRemove(product.id)} aria-label={`حذف ${product.name}`}><Trash2 size={16} /></button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
                <div className="cart-drawer__footer">
                  <div className="cart-summary"><span>المجموع الفرعي</span><strong dir="ltr">{formatPrice(subtotal)}</strong></div>
                  <div className="cart-summary cart-summary--muted"><span>التوصيل</span><span>يُحسب عند تأكيد الطلب</span></div>
                  <button className="button button--primary button--full" onClick={onCheckout}>إتمام الطلب <ChevronLeft size={18} /></button>
                  <p><ShieldCheck size={15} /> بياناتك محفوظة على هذا الجهاز في النسخة التجريبية</p>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

const emptyForm: CustomerDetails = { name: '', phone: '', city: '', address: '', notes: '', orderType: 'مفرق' };

export function CheckoutModal({ open, items, onClose, onPlaceOrder, onClearCart }: { open: boolean; items: CartItem[]; onClose: () => void; onPlaceOrder: (details: CustomerDetails) => Order; onClearCart: () => void }) {
  const [form, setForm] = useState<CustomerDetails>(emptyForm);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  useEffect(() => { if (open) { setCompletedOrder(null); setForm(emptyForm); } }, [open]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const order = onPlaceOrder(form);
    setCompletedOrder(order);
    onClearCart();
  };

  const close = () => { setCompletedOrder(null); onClose(); };

  return (
    <AnimatePresence>
      {open && (
        <ModalShell onClose={close} className="checkout-modal" label="إتمام الطلب">
          {completedOrder ? (
            <div className="order-success">
              <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', delay: 0.15 }}><CheckCircle2 size={54} /></motion.div>
              <span className="eyebrow">شكرًا لثقتك بسورياكو</span>
              <h2>تم استلام طلبك بنجاح!</h2>
              <p>سجّلنا طلبك رقم <strong dir="ltr">{completedOrder.id}</strong>، وسيتواصل معك فريقنا لتأكيد التوفر والموعد.</p>
              <div className="order-success__card"><PackageCheck size={25} /><div><span>إجمالي الطلب</span><strong dir="ltr">{formatPrice(completedOrder.total)}</strong></div><span className="status-badge status-badge--new">جديد</span></div>
              <div className="order-success__actions"><button className="button button--primary" onClick={close}>متابعة التسوق</button><a className="button button--outline" href={`https://wa.me/${social.phone}`} target="_blank" rel="noreferrer">تواصل معنا</a></div>
              <small>هذه نسخة تجريبية؛ لم يتم إرسال الطلب إلى خادم بعد.</small>
            </div>
          ) : (
            <>
              <div className="checkout-modal__heading"><span className="eyebrow">خطوة واحدة تفصلك عن طلبك</span><h2>إتمام الطلب</h2><p>أدخل بيانات التوصيل وسيتواصل معك فريق سورياكو للتأكيد.</p></div>
              <form onSubmit={submit} className="checkout-form">
                <div className="order-type-toggle">
                  {(['مفرق', 'جملة'] as const).map((type) => <button type="button" key={type} className={form.orderType === type ? 'active' : ''} onClick={() => setForm({ ...form, orderType: type })}>{type === 'مفرق' ? 'طلب مفرق' : 'طلب جملة'}{form.orderType === type && <Check size={15} />}</button>)}
                </div>
                <div className="form-grid">
                  <label className="form-field"><span>الاسم الكامل *</span><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="مثال: أحمد محمد" autoComplete="name" /></label>
                  <label className="form-field"><span>رقم الهاتف *</span><input required type="tel" dir="ltr" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+963 9xx xxx xxx" autoComplete="tel" /></label>
                  <label className="form-field"><span>المحافظة *</span><input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="حمص، دمشق، حلب..." autoComplete="address-level1" /></label>
                  <label className="form-field"><span>العنوان بالتفصيل *</span><input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="الحي، الشارع، أقرب معلم" autoComplete="street-address" /></label>
                  <label className="form-field form-field--full"><span>ملاحظات على الطلب</span><textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="أي تفاصيل تساعدنا في تجهيز طلبك..." rows={3} /></label>
                </div>
                <div className="checkout-total"><div><span>الإجمالي ({items.reduce((sum, item) => sum + item.quantity, 0)} منتجًا)</span><small>شاملًا المواد، قبل احتساب التوصيل</small></div><strong dir="ltr">{formatPrice(total)}</strong></div>
                <button className="button button--primary button--full" type="submit" disabled={!items.length}>تأكيد إرسال الطلب <ArrowLeft size={18} /></button>
                <p className="checkout-privacy"><ShieldCheck size={15} /> بالضغط على التأكيد، أنت توافق على أن يتواصل معك فريق المبيعات.</p>
              </form>
            </>
          )}
        </ModalShell>
      )}
    </AnimatePresence>
  );
}
