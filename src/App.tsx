import { useEffect, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import Storefront from './components/Storefront';
import CRM from './components/CRM';
import { products as initialProducts, seedOrders } from './data';
import type { CartItem, CustomerDetails, Order, OrderStatus, Product } from './types';

function usePersistentState<T>(key: string, initialValue: T | (() => T)): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved) return JSON.parse(saved) as T;
    } catch { /* Use initial data when storage is unavailable or invalid. */ }
    return typeof initialValue === 'function' ? (initialValue as () => T)() : initialValue;
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage can be disabled by the browser. */ }
  }, [key, value]);
  return [value, setValue];
}

export default function App() {
  const [route, setRoute] = useState<'store' | 'crm'>(() => window.location.hash.startsWith('#/crm') ? 'crm' : 'store');
  const [products, setProducts] = usePersistentState<Product[]>('soriaco_products_v1', initialProducts);
  const [orders, setOrders] = usePersistentState<Order[]>('soriaco_orders_v1', seedOrders);
  const [cart, setCart] = usePersistentState<CartItem[]>('soriaco_cart_v1', []);
  const [toast, setToast] = useState('');
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onHashChange = () => setRoute(window.location.hash.startsWith('#/crm') ? 'crm' : 'store');
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [route]);

  const notify = (message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3200);
  };

  const openCrm = () => { window.location.hash = '/crm'; };
  const backToStore = () => { window.location.hash = '/'; };

  const addToCart = (product: Product, quantity = 1) => {
    if (product.stock <= 0) { notify('هذا المنتج غير متوفر حاليًا'); return; }
    const existing = cart.find((item) => item.product.id === product.id);
    const nextQuantity = (existing?.quantity || 0) + quantity;
    if (nextQuantity > product.stock) { notify(`الكمية المتاحة من ${product.name} هي ${product.stock} فقط`); return; }
    setCart((current) => existing
      ? current.map((item) => item.product.id === product.id ? { ...item, quantity: nextQuantity, product } : item)
      : [...current, { product, quantity }]);
    notify(`أضفنا ${product.name} إلى السلة`);
  };

  const updateCart = (id: string, quantity: number) => {
    if (quantity <= 0) { setCart((current) => current.filter((item) => item.product.id !== id)); return; }
    const item = cart.find((cartItem) => cartItem.product.id === id);
    if (item && quantity > item.product.stock) { notify(`الكمية المتاحة هي ${item.product.stock} فقط`); return; }
    setCart((current) => current.map((cartItem) => cartItem.product.id === id ? { ...cartItem, quantity } : cartItem));
  };

  const removeFromCart = (id: string) => { setCart((current) => current.filter((item) => item.product.id !== id)); notify('تم حذف المنتج من السلة'); };

  const placeOrder = (details: CustomerDetails): Order => {
    const order: Order = {
      id: `SO-${String(Date.now()).slice(-6)}`,
      date: new Date().toISOString(),
      customer: details.name,
      phone: details.phone,
      city: details.city,
      address: details.address,
      notes: details.notes,
      orderType: details.orderType,
      items: cart.map((item) => ({ productId: item.product.id, name: item.product.name, image: item.product.image, quantity: item.quantity, price: item.product.price })),
      total: cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
      status: 'جديد',
    };
    setOrders((current) => [order, ...current]);
    setProducts((current) => current.map((product) => {
      const item = cart.find((cartItem) => cartItem.product.id === product.id);
      return item ? { ...product, stock: Math.max(0, product.stock - item.quantity) } : product;
    }));
    notify(`تم تسجيل الطلب ${order.id} بنجاح`);
    return order;
  };

  const updateOrder = (id: string, status: OrderStatus) => setOrders((current) => current.map((order) => order.id === id ? { ...order, status } : order));
  const updateStock = (id: string, stock: number) => setProducts((current) => current.map((product) => product.id === id ? { ...product, stock } : product));

  return (
    <>
      {route === 'crm' ? (
        <CRM products={products} orders={orders} onUpdateOrder={updateOrder} onUpdateStock={updateStock} onBackToStore={backToStore} notify={notify} />
      ) : (
        <Storefront products={products} cart={cart} onAdd={addToCart} onUpdateCart={updateCart} onRemoveCart={removeFromCart} onClearCart={() => setCart([])} onPlaceOrder={placeOrder} onOpenCrm={openCrm} notify={notify} />
      )}
      <AnimatePresence>
        {toast && <motion.div className="toast" role="status" initial={{ opacity: 0, y: 25, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 15, scale: 0.97 }}><CheckCircle2 size={20} /><span>{toast}</span><button onClick={() => setToast('')} aria-label="إغلاق التنبيه">×</button></motion.div>}
      </AnimatePresence>
    </>
  );
}
