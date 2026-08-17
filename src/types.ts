export interface ProductVariant {
  id: string;
  productId: string;
  size: string;
  color: string;
  stock: number;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  images: [string, string]; // Exactly 2 URLs
  sizes: string[]; // e.g., ['S', 'M', 'L']
  colors: string[]; // Hex codes, e.g., ['#000000', '#FFFFFF']
  category: string; // e.g., 'Manteaux', 'Robes', etc.
  tags?: string[]; // e.g., ['hiver', 'chaud', 'laine', 'soirée']
  variants?: ProductVariant[];
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'Client' | 'Admin';
  createdAt: string;
}

export interface Order {
  id: string;
  userId: string;
  user?: User;
  variantId: string;
  variant?: ProductVariant & { product?: Product };
  status: 'En préparation' | 'Expédiée';
  quantity: number;
  totalPrice: number;
  createdAt: string;
}

