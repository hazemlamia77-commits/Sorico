import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle, ArrowLeft, ArrowUpLeft, BarChart3, Bell, Boxes, CheckCircle2,
  ChevronLeft, CircleDollarSign, ClipboardList, Download, ExternalLink, Eye, EyeOff,
  LayoutDashboard, LockKeyhole, LogOut, Menu, MessageSquareText, Package, Search,
  ShieldCheck, ShoppingBag, Sparkles, Truck, UserRound, Users, X,
} from 'lucide-react';
import { formatPrice } from '../data';
import type { Order, OrderStatus, Product } from '../types';
import Logo, { LogoMark } from './Logo';

interface CRMProps {
  products: Product[];
  orders: Order[];
  onUpdateOrder: (id: string, status: OrderStatus) => void;
  onUpdateStock: (id: string, stock: number) => void;
  onBackToStore: () => void;
  notify: (message: string) => void;
}

type Section = 'overview' | 'orders' | 'products' | 'customers' | 'leads';
type Lead = { id: string; name: string; business: string; phone: string; message: string; date: string; status: string };

const statuses: OrderStatus[] = ['جديد', 'قيد التجهيز', 'تم الشحن', 'مكتمل', 'ملغي'];
const sectionTitles: Record<Section, string> = { overview: 'نظرة عامة', orders: 'إدارة الطلبات', products: 'المخزون والمنتجات', customers: 'العملاء', leads: 'طلبات عروض الأسعار' };

function statusClass(status: OrderStatus) {
  return { 'جديد': 'status-badge--new', 'قيد التجهيز': 'status-badge--progress', 'تم الشحن': 'status-badge--shipped', 'مكتمل': 'status-badge--done', 'ملغي': 'status-badge--cancelled' }[status];
}

function formatDate(date: string, withTime = false) {
  return new Intl.DateTimeFormat('ar-SY', { day: 'numeric', month: 'short', year: 'numeric', ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}) }).format(new Date(date));
}

function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a'); link.href = url; link.download = filename; link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function readLeads(): Lead[] {
  try { return JSON.parse(localStorage.getItem('soriaco_leads') || '[]'); } catch { return []; }
}

export default function CRM({ products, orders, onUpdateOrder, onUpdateStock, onBackToStore, notify }: CRMProps) {
  const [authenticated, setAuthenticated] = useState(() => localStorage.getItem('soriaco_crm_session') === 'active');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [section, setSection] = useState<Section>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderQuery, setOrderQuery] = useState('');
  const [orderStatus, setOrderStatus] = useState('all');
  const [productQuery, setProductQuery] = useState('');
  const [customerQuery, setCustomerQuery] = useState('');
  const [leads, setLeads] = useState<Lead[]>(readLeads);

  const login = (event: FormEvent) => {
    event.preventDefault();
    if (username.trim() === 'admin' && password === 'Soriaco@2026') {
      localStorage.setItem('soriaco_crm_session', 'active'); setAuthenticated(true); setLoginError('');
    } else setLoginError('بيانات الدخول غير صحيحة. استخدم البيانات التجريبية الظاهرة أدناه.');
  };

  const logout = () => { localStorage.removeItem('soriaco_crm_session'); setAuthenticated(false); setUsername(''); setPassword(''); };
  const changeSection = (next: Section) => { setSection(next); setSidebarOpen(false); if (next === 'leads') setLeads(readLeads()); };
  const updateOrder = (id: string, status: OrderStatus) => { onUpdateOrder(id, status); setSelectedOrder((current) => current?.id === id ? { ...current, status } : current); notify(`تم تحديث حالة الطلب ${id} إلى «${status}»`); };

  const validOrders = orders.filter((order) => order.status !== 'ملغي');
  const revenue = validOrders.reduce((sum, order) => sum + order.total, 0);
  const customerCount = new Set(orders.map((order) => order.phone)).size;
  const lowStock = products.filter((product) => product.stock <= 10).sort((a, b) => a.stock - b.stock);

  const chart = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const date = new Date(); date.setHours(0, 0, 0, 0); date.setDate(date.getDate() - (6 - index));
    const next = new Date(date); next.setDate(next.getDate() + 1);
    const value = validOrders.filter((order) => { const time = new Date(order.date).getTime(); return time >= date.getTime() && time < next.getTime(); }).reduce((sum, order) => sum + order.total, 0);
    return { label: new Intl.DateTimeFormat('ar-SY', { weekday: 'short' }).format(date), value };
  }), [orders]);
  const chartMax = Math.max(...chart.map((item) => item.value), 1);

  const filteredOrders = orders.filter((order) => `${order.id} ${order.customer} ${order.phone} ${order.city}`.toLowerCase().includes(orderQuery.toLowerCase()) && (orderStatus === 'all' || order.status === orderStatus));
  const filteredProducts = products.filter((product) => `${product.name} ${product.latinName} ${product.brand} ${product.id}`.toLowerCase().includes(productQuery.toLowerCase()));

  const customers = useMemo(() => {
    const map = new Map<string, { name: string; phone: string; city: string; orders: number; total: number; last: string }>();
    [...orders].sort((a, b) => +new Date(b.date) - +new Date(a.date)).forEach((order) => {
      const current = map.get(order.phone) || { name: order.customer, phone: order.phone, city: order.city, orders: 0, total: 0, last: order.date };
      current.orders += 1; current.total += order.status === 'ملغي' ? 0 : order.total; map.set(order.phone, current);
    });
    return Array.from(map.values()).filter((customer) => `${customer.name} ${customer.phone} ${customer.city}`.toLowerCase().includes(customerQuery.toLowerCase()));
  }, [orders, customerQuery]);

  if (!authenticated) {
    return (
      <div className="crm-login">
        <div className="crm-login__form-side">
          <button className="crm-back-link" onClick={onBackToStore}><ArrowLeft size={17} /> العودة إلى المتجر</button>
          <motion.div className="crm-login__form-wrap" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Logo />
            <div className="crm-login__heading"><span className="eyebrow">مساحة فريق سورياكو</span><h1>أهلًا بعودتك</h1><p>سجّل الدخول لإدارة الطلبات والمخزون والعملاء.</p></div>
            <form onSubmit={login} className="crm-login__form">
              <label className="form-field"><span>اسم المستخدم</span><div className="input-with-icon"><UserRound size={18} /><input required autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="أدخل اسم المستخدم" dir="ltr" /></div></label>
              <label className="form-field"><span>كلمة المرور</span><div className="input-with-icon"><LockKeyhole size={18} /><input required type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="أدخل كلمة المرور" dir="ltr" /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
              {loginError && <motion.p className="login-error" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><AlertTriangle size={16} /> {loginError}</motion.p>}
              <button className="button button--primary button--full button--large" type="submit">تسجيل الدخول <ArrowLeft size={18} /></button>
            </form>
            <div className="demo-credentials"><div><ShieldCheck size={20} /><span><strong>بيانات الدخول التجريبية</strong><small>لمعاينة لوحة التحكم فقط</small></span></div><p>اسم المستخدم: <code dir="ltr">admin</code><br />كلمة المرور: <code dir="ltr">Soriaco@2026</code></p><button onClick={() => { setUsername('admin'); setPassword('Soriaco@2026'); setLoginError(''); }}>تعبئة البيانات تلقائيًا</button></div>
            <p className="crm-local-note">نسخة تجريبية: المصادقة والبيانات محفوظة محليًا على هذا المتصفح، وليست بديلًا عن مصادقة الخادم في الإنتاج.</p>
          </motion.div>
        </div>
        <div className="crm-login__visual">
          <div className="crm-login__grid" /><div className="crm-login__glow" />
          <motion.div className="crm-login__logo" initial={{ opacity: 0, rotateY: -70, scale: 0.7 }} animate={{ opacity: 1, rotateY: 0, scale: 1 }} transition={{ duration: 1.1, type: 'spring' }}><LogoMark light /></motion.div>
          <div className="crm-login__visual-copy"><span><Sparkles size={16} /> إدارة أذكى. نمو أسرع.</span><h2>كل تفاصيل عملك،<br />في لوحة واحدة.</h2><p>تابع طلباتك، راقب مخزونك، وابقَ قريبًا من عملائك.</p></div>
          <div className="crm-login__features"><div><CheckCircle2 size={18} /> متابعة لحظية للطلبات</div><div><CheckCircle2 size={18} /> تنبيهات المخزون المنخفض</div><div><CheckCircle2 size={18} /> سجل واضح للعملاء</div></div>
          <span className="crm-login__footer">SORIACO CRM · HOMS, SYRIA</span>
        </div>
      </div>
    );
  }

  const navItems: { id: Section; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'overview', label: 'نظرة عامة', icon: <LayoutDashboard size={19} /> },
    { id: 'orders', label: 'الطلبات', icon: <ClipboardList size={19} />, count: orders.filter((o) => o.status === 'جديد').length },
    { id: 'products', label: 'المنتجات والمخزون', icon: <Package size={19} />, count: lowStock.length },
    { id: 'customers', label: 'العملاء', icon: <Users size={19} /> },
    { id: 'leads', label: 'طلبات عروض الأسعار', icon: <MessageSquareText size={19} />, count: leads.length },
  ];

  return (
    <div className="crm-dashboard">
      <AnimatePresence>{sidebarOpen && <motion.button className="crm-sidebar-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSidebarOpen(false)} aria-label="إغلاق القائمة" />}</AnimatePresence>
      <aside className={`crm-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="crm-sidebar__brand"><Logo light /><button onClick={() => setSidebarOpen(false)}><X /></button></div>
        <div className="crm-sidebar__label">مساحة العمل</div>
        <nav>{navItems.map((item) => <button key={item.id} className={section === item.id ? 'active' : ''} onClick={() => changeSection(item.id)}>{item.icon}<span>{item.label}</span>{Boolean(item.count) && <small className={item.id === 'products' ? 'warning' : ''}>{item.count}</small>}</button>)}</nav>
        <div className="crm-sidebar__spacer" />
        <button className="crm-view-store" onClick={onBackToStore}><ExternalLink size={18} /> مشاهدة المتجر</button>
        <div className="crm-sidebar__user"><div className="crm-avatar">م</div><div><strong>مدير سورياكو</strong><span>صلاحية كاملة</span></div><button onClick={logout} title="تسجيل الخروج" aria-label="تسجيل الخروج"><LogOut size={18} /></button></div>
      </aside>

      <main className="crm-main">
        <header className="crm-topbar"><div><button className="crm-mobile-menu" onClick={() => setSidebarOpen(true)}><Menu /></button><span>سورياكو</span><ChevronLeft size={14} /><strong>{sectionTitles[section]}</strong></div><div><button className="crm-topbar__store" onClick={onBackToStore}>المتجر <ArrowUpLeft size={15} /></button><button className="crm-notification" onClick={() => notify(lowStock.length ? `لديك ${lowStock.length} منتجات تحتاج إلى مراجعة المخزون` : 'لا توجد تنبيهات جديدة')} aria-label="التنبيهات"><Bell size={19} />{lowStock.length > 0 && <i />}</button><div className="crm-avatar crm-avatar--small">م</div></div></header>
        <div className="crm-content">
          <div className="crm-page-heading"><div><span className="crm-date">{new Intl.DateTimeFormat('ar-SY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())}</span><h1>{section === 'overview' ? 'صباح الخير، مدير سورياكو 👋' : sectionTitles[section]}</h1><p>{section === 'overview' ? 'إليك ما يحدث في نشاطك التجاري اليوم.' : ({ orders: 'تابع كل طلب من الاستلام حتى التسليم.', products: 'راقب الكميات وحالة التوفر لكل منتج.', customers: 'تعرف إلى عملائك وتاريخ تعاملاتهم.', leads: 'الطلبات الواردة من نموذج عروض الجملة في المتجر.' })[section]}</p></div>{(section === 'orders' || section === 'products' || section === 'customers') && <button className="button button--outline" onClick={() => { if (section === 'orders') downloadCsv('soriaco-orders.csv', [['الرقم', 'العميل', 'التاريخ', 'المحافظة', 'الإجمالي', 'الحالة'], ...filteredOrders.map((o) => [o.id, o.customer, o.date, o.city, o.total, o.status])]); if (section === 'products') downloadCsv('soriaco-products.csv', [['المنتج', 'العلامة', 'السعر', 'المخزون'], ...filteredProducts.map((p) => [p.name, p.brand, p.price, p.stock])]); if (section === 'customers') downloadCsv('soriaco-customers.csv', [['الاسم', 'الهاتف', 'المدينة', 'الطلبات', 'الإجمالي'], ...customers.map((c) => [c.name, c.phone, c.city, c.orders, c.total])]); notify('تم تجهيز ملف CSV للتنزيل'); }}><Download size={17} /> تصدير CSV</button>}</div>

          {section === 'overview' && (
            <>
              <div className="crm-metrics">
                <motion.div className="metric-card" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}><div className="metric-card__top"><span className="metric-icon metric-icon--green"><CircleDollarSign /></span><small>المبيعات المسجلة</small></div><strong dir="ltr">{formatPrice(revenue)}</strong><p>من الطلبات غير الملغاة</p><div className="metric-card__line"><i style={{ width: '72%' }} /></div></motion.div>
                <motion.div className="metric-card" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }}><div className="metric-card__top"><span className="metric-icon metric-icon--cyan"><ShoppingBag /></span><small>إجمالي الطلبات</small></div><strong>{orders.length}</strong><p><b>{orders.filter((o) => o.status === 'جديد').length}</b> طلبات جديدة بانتظار المتابعة</p><div className="metric-card__line"><i style={{ width: '58%' }} /></div></motion.div>
                <motion.div className="metric-card" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}><div className="metric-card__top"><span className="metric-icon metric-icon--purple"><Users /></span><small>قاعدة العملاء</small></div><strong>{customerCount}</strong><p>عملاء مسجلون من خلال الطلبات</p><div className="metric-card__line"><i style={{ width: '45%' }} /></div></motion.div>
                <motion.div className="metric-card" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}><div className="metric-card__top"><span className="metric-icon metric-icon--orange"><AlertTriangle /></span><small>تنبيهات المخزون</small></div><strong>{lowStock.length}</strong><p>منتجات منخفضة أو غير متوفرة</p><button onClick={() => changeSection('products')}>مراجعة المخزون <ArrowLeft size={14} /></button></motion.div>
              </div>
              <div className="crm-overview-grid">
                <div className="crm-card sales-chart-card"><div className="crm-card__header"><div><h2>حركة المبيعات</h2><p>إجمالي الطلبات خلال آخر 7 أيام</p></div><span className="chart-total"><BarChart3 size={16} /> <b dir="ltr">{formatPrice(chart.reduce((sum, item) => sum + item.value, 0))}</b></span></div><div className="sales-chart"><div className="chart-grid-lines"><i /><i /><i /><i /></div>{chart.map((item, index) => <div className="sales-chart__bar" key={index}><span className="sales-chart__value" dir="ltr">{item.value ? `$${item.value.toFixed(0)}` : ''}</span><div className="sales-chart__track"><motion.i initial={{ height: 0 }} animate={{ height: `${Math.max((item.value / chartMax) * 100, item.value ? 8 : 2)}%` }} transition={{ delay: index * 0.07, duration: 0.6 }} className={item.value ? '' : 'empty'} /></div><small>{item.label}</small></div>)}</div></div>
                <div className="crm-card stock-alert-card"><div className="crm-card__header"><div><h2>يحتاج انتباهك</h2><p>المخزون المنخفض وغير المتوفر</p></div><span className="alert-count">{lowStock.length}</span></div><div className="stock-alert-list">{lowStock.slice(0, 5).map((product) => <button key={product.id} onClick={() => changeSection('products')}><div style={{ background: product.color }}><img src={product.image} alt="" /></div><span><strong>{product.name}</strong><small>{product.stock === 0 ? 'غير متوفر حاليًا' : `بقيت ${product.stock} وحدات`}</small></span><i className={product.stock === 0 ? 'out' : ''}>{product.stock}</i></button>)}</div><button className="crm-card__footer-link" onClick={() => changeSection('products')}>عرض كل المنتجات <ArrowLeft size={15} /></button></div>
              </div>
              <div className="crm-card recent-orders-card"><div className="crm-card__header"><div><h2>أحدث الطلبات</h2><p>آخر الحركات الواردة إلى المتجر</p></div><button onClick={() => changeSection('orders')}>عرض الكل <ArrowLeft size={15} /></button></div><OrdersTable orders={orders.slice(0, 5)} onSelect={setSelectedOrder} onUpdate={updateOrder} compact /></div>
            </>
          )}

          {section === 'orders' && <div className="crm-card crm-table-card"><div className="crm-table-toolbar"><div className="crm-search"><Search size={18} /><input value={orderQuery} onChange={(e) => setOrderQuery(e.target.value)} placeholder="ابحث برقم الطلب أو اسم العميل..." /></div><select value={orderStatus} onChange={(e) => setOrderStatus(e.target.value)}><option value="all">كل الحالات</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select><span>{filteredOrders.length} طلبًا</span></div><OrdersTable orders={filteredOrders} onSelect={setSelectedOrder} onUpdate={updateOrder} /></div>}

          {section === 'products' && <div className="crm-card crm-table-card"><div className="crm-table-toolbar"><div className="crm-search"><Search size={18} /><input value={productQuery} onChange={(e) => setProductQuery(e.target.value)} placeholder="ابحث عن منتج أو علامة..." /></div><span>{filteredProducts.length} منتجًا</span></div><div className="table-scroll"><table className="crm-table products-table"><thead><tr><th>المنتج</th><th>الفئة</th><th>السعر</th><th>المخزون المتوفر</th><th>الحالة</th><th>تحديث الكمية</th></tr></thead><tbody>{filteredProducts.map((product) => <tr key={product.id}><td><div className="table-product"><div style={{ background: product.color }}><img src={product.image} alt="" /></div><span><strong>{product.name}</strong><small dir="ltr">{product.id}</small></span></div></td><td>{product.category}</td><td><b dir="ltr">{formatPrice(product.price)}</b></td><td><div className="stock-level"><span><i style={{ width: `${Math.min(product.stock, 100)}%` }} className={product.stock <= 10 ? 'low' : ''} /></span><small>{product.stock} {product.unit}</small></div></td><td><span className={`stock-status ${product.stock === 0 ? 'out' : product.stock <= 10 ? 'low' : ''}`}>{product.stock === 0 ? 'غير متوفر' : product.stock <= 10 ? 'منخفض' : 'متوفر'}</span></td><td><div className="stock-editor"><input key={`${product.id}-${product.stock}`} type="number" min="0" defaultValue={product.stock} aria-label={`كمية ${product.name}`} onBlur={(e) => { const value = Math.max(0, Number(e.target.value)); if (value !== product.stock) { onUpdateStock(product.id, value); notify(`تم تحديث مخزون ${product.name}`); } }} /><button onClick={(e) => { const input = e.currentTarget.parentElement?.querySelector('input'); if (input) input.blur(); }}><CheckCircle2 size={17} /></button></div></td></tr>)}</tbody></table></div></div>}

          {section === 'customers' && <div className="crm-card crm-table-card"><div className="crm-table-toolbar"><div className="crm-search"><Search size={18} /><input value={customerQuery} onChange={(e) => setCustomerQuery(e.target.value)} placeholder="ابحث بالاسم أو الهاتف أو المدينة..." /></div><span>{customers.length} عميلًا</span></div><div className="table-scroll"><table className="crm-table"><thead><tr><th>العميل</th><th>رقم الهاتف</th><th>المدينة</th><th>عدد الطلبات</th><th>إجمالي المشتريات</th><th>آخر طلب</th></tr></thead><tbody>{customers.map((customer) => <tr key={customer.phone}><td><div className="customer-cell"><span>{customer.name.charAt(0)}</span><strong>{customer.name}</strong></div></td><td dir="ltr">{customer.phone}</td><td>{customer.city}</td><td>{customer.orders}</td><td><b dir="ltr">{formatPrice(customer.total)}</b></td><td>{formatDate(customer.last)}</td></tr>)}</tbody></table>{customers.length === 0 && <div className="crm-empty"><Users size={36} /><p>لا توجد نتائج مطابقة</p></div>}</div></div>}

          {section === 'leads' && <div className="leads-grid">{leads.length ? leads.map((lead) => <motion.article className="lead-card" key={lead.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><div className="lead-card__header"><span className="lead-card__icon"><MessageSquareText /></span><div><h3>{lead.business}</h3><p>{lead.name}</p></div><span className="status-badge status-badge--new">{lead.status}</span></div><p className="lead-card__message">{lead.message || 'لا توجد تفاصيل إضافية، يُرجى التواصل لمعرفة الاحتياج.'}</p><div className="lead-card__meta"><a href={`tel:${lead.phone}`} dir="ltr">{lead.phone}</a><span>{formatDate(lead.date, true)}</span></div><a className="button button--outline button--full" href={`tel:${lead.phone}`}>اتصال بالعميل <ArrowUpLeft size={16} /></a></motion.article>) : <div className="crm-card crm-empty crm-empty--large"><MessageSquareText size={44} /><h3>لا توجد طلبات عروض أسعار بعد</h3><p>ستظهر هنا الطلبات المرسلة من قسم «اطلب بالجملة» في المتجر.</p><button className="button button--primary" onClick={onBackToStore}>فتح المتجر <ArrowLeft size={17} /></button></div>}</div>}
        </div>
      </main>

      <AnimatePresence>{selectedOrder && <div className="modal-layer" role="dialog" aria-modal="true" aria-label={`تفاصيل الطلب ${selectedOrder.id}`}><motion.button className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedOrder(null)} /><motion.div className="modal-panel order-detail-modal" initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}><button className="modal-close" onClick={() => setSelectedOrder(null)}><X /></button><div className="order-detail__header"><span className="eyebrow">تفاصيل الطلب</span><h2 dir="ltr">{selectedOrder.id}</h2><p>{formatDate(selectedOrder.date, true)}</p><span className={`status-badge ${statusClass(selectedOrder.status)}`}>{selectedOrder.status}</span></div><div className="order-detail__customer"><div><UserRound size={19} /><span><small>العميل</small><strong>{selectedOrder.customer}</strong></span></div><div><Truck size={19} /><span><small>التوصيل</small><strong>{selectedOrder.city} — {selectedOrder.address}</strong></span></div><a href={`tel:${selectedOrder.phone}`} dir="ltr">{selectedOrder.phone}</a></div><div className="order-detail__items">{selectedOrder.items.map((item) => <div key={item.productId}><img src={item.image} alt="" /><span><strong>{item.name}</strong><small>{item.quantity} × <b dir="ltr">{formatPrice(item.price)}</b></small></span><b dir="ltr">{formatPrice(item.quantity * item.price)}</b></div>)}</div>{selectedOrder.notes && <div className="order-detail__notes"><strong>ملاحظات العميل</strong><p>{selectedOrder.notes}</p></div>}<div className="order-detail__total"><span>إجمالي الطلب <small>قبل التوصيل</small></span><strong dir="ltr">{formatPrice(selectedOrder.total)}</strong></div><label className="order-detail__status"><span>تحديث حالة الطلب</span><select value={selectedOrder.status} onChange={(e) => updateOrder(selectedOrder.id, e.target.value as OrderStatus)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label></motion.div></div>}</AnimatePresence>
    </div>
  );
}

function OrdersTable({ orders, onSelect, onUpdate, compact = false }: { orders: Order[]; onSelect: (order: Order) => void; onUpdate: (id: string, status: OrderStatus) => void; compact?: boolean }) {
  return <div className="table-scroll"><table className="crm-table orders-table"><thead><tr><th>رقم الطلب</th><th>العميل</th>{!compact && <th>الهاتف</th>}<th>التاريخ</th><th>الإجمالي</th><th>الحالة</th><th /></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td><button className="order-id" onClick={() => onSelect(order)} dir="ltr">{order.id}</button><small className="order-type">{order.orderType}</small></td><td><strong>{order.customer}</strong><small className="table-subline">{order.city}</small></td>{!compact && <td dir="ltr">{order.phone}</td>}<td>{formatDate(order.date)}</td><td><b dir="ltr">{formatPrice(order.total)}</b></td><td><select className={`status-select ${statusClass(order.status)}`} value={order.status} onChange={(e) => onUpdate(order.id, e.target.value as OrderStatus)} aria-label={`حالة الطلب ${order.id}`}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></td><td><button className="table-action" onClick={() => onSelect(order)} aria-label={`عرض الطلب ${order.id}`}><Eye size={17} /></button></td></tr>)}</tbody></table>{orders.length === 0 && <div className="crm-empty"><ClipboardList size={36} /><p>لا توجد طلبات مطابقة للبحث</p></div>}</div>;
}
