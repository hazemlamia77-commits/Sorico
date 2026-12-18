export type CategoryId = 'chips' | 'chocolate' | 'biscuits' | 'drinks' | 'coffee' | 'noodles' | 'home';

export interface Product {
  id: string;
  name: string;
  latinName: string;
  category: CategoryId;
  brand: string;
  origin: string;
  price: number;
  oldPrice?: number;
  stock: number;
  unit: string;
  weight: string;
  image: string;
  badge?: string;
  rating: number;
  reviews: number;
  description: string;
  color: string;
  featured?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus = 'جديد' | 'قيد التجهيز' | 'تم الشحن' | 'مكتمل' | 'ملغي';

export interface Order {
  id: string;
  date: string;
  customer: string;
  phone: string;
  city: string;
  address: string;
  notes?: string;
  orderType: 'مفرق' | 'جملة';
  items: { productId: string; name: string; image: string; quantity: number; price: number }[];
  total: number;
  status: OrderStatus;
}

export interface CustomerDetails {
  name: string;
  phone: string;
  city: string;
  address: string;
  notes: string;
  orderType: 'مفرق' | 'جملة';
}
