
export type Category = 'Protéine' | 'Gainers' | 'Créatine' | 'Vitamines' | 'BCAA' | 'Pre-workout' | 'Brûleurs de graisse' | 'Avoine' | 'Accessoires';

export interface Product {
  id: string;
  name: string;
  category: Category;
  brand: string;
  flavor: string;
  price: number; // Price per unit for standard products
  wholesalePrice: number; // Wholesale price per unit or per kg
  stock: number; // Units for standard, grams for weight-based
  expiryDate: string; // YYYY-MM-DD
  image?: string;
  unitType?: 'unit' | 'weight'; // New: Type of unit for sale
  pricePerKg?: number; // New: Price per KG for weight-based products
  supplier?: string; // New: Selected supplier name
}

export interface CartItem extends Product {
  quantity: number;
  originalId?: string; // New: To trace back to the original product for stock management
  weightGrams?: number; // New: To store the sold weight for weight-based items
  discount?: number; // New: Optional discount amount per unit/item
}

export interface Supplier {
  id: string;
  name: string;
  contactName: string;
  phone: string;
  email: string;
}

export interface Sale {
    id: string;
    date: string;
    items: CartItem[];
    total: number;
    profit: number;
    clientId?: string;
    clientName?: string;
}

export type ExpenseCategory = 'Marketing' | 'Transport' | 'Loyer' | 'Utilitaires' | 'Retrait Partenaire' | 'Autre';
export type Partner = 'Karim' | 'Aimad' | 'Magasin';

export interface Expense {
  id: string;
  date: string; // YYYY-MM-DD
  description: string;
  category: ExpenseCategory;
  amount: number;
  partner?: Partner;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
}

export interface Settings {
    storeName: string;
    storeAddress: string;
    storePhone: string;
    backupEmail: string;
}

export interface PurchaseItem {
  productId: string;
  productName: string; // denormalized for display
  quantity: number;
  purchasePrice: number; // This is the wholesale price at time of purchase
}

export interface Purchase {
  id: string;
  supplierId: string;
  date: string; // YYYY-MM-DD
  items: PurchaseItem[];
  total: number;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  date: string; // YYYY-MM-DD
}


export type View = 'dashboard' | 'pos' | 'products' | 'sales' | 'suppliers' | 'expirations' | 'expenses' | 'clients' | 'reports' | 'settings' | 'notes' | 'backup';
