
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { View, Product, CartItem, Supplier, Sale, Expense, Client, Settings, Purchase, Note } from './types';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import PosView from './components/PosView';
import ProductsView from './components/ProductsView';
import SalesView from './components/SalesView';
import SuppliersView from './components/SuppliersView';
import ExpirationsView from './components/ExpirationsView';
import ExpensesView from './components/ExpensesView';
import ClientsView from './components/ClientsView';
import ReportsView from './components/ReportsView';
import SettingsView from './components/SettingsView';
import BackupView from './components/BackupView';
import NotesView from './components/NotesView';
import ConfirmationModal from './components/ConfirmationModal';
import Toast from './components/Toast';
import ThemeToggle from './components/ThemeToggle';
import { MOCK_PRODUCTS, MOCK_SUPPLIERS, MOCK_SALES, MOCK_EXPENSES, MOCK_CLIENTS, MOCK_PURCHASES, MOCK_NOTES } from './mockData';

type DeletionConfirmation = {
  type: 'product' | 'supplier' | 'sale' | 'expense' | 'client' | 'note';
  id: string;
} | null;

type ToastMessage = {
  id: number;
  message: string;
  type: 'success' | 'error';
}

// --- INDEXED DB UTILITIES ---
const DB_NAME = 'DeuxFreresDB';
const DB_VERSION = 1;
const STORE_NAME = 'app_data';

const openDB = (): Promise<IDBDatabase> => {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
        request.onupgradeneeded = (event) => {
            const db = (event.target as IDBOpenDBRequest).result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME);
            }
        };
    });
};

const idbGet = async <T,>(key: string): Promise<T | null> => {
    try {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(STORE_NAME, 'readonly');
            const store = transaction.objectStore(STORE_NAME);
            const request = store.get(key);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result as T);
        });
    } catch (e) {
        console.error("IDB Get Error", e);
        return null;
    }
};

const idbSet = async (key: string, value: any): Promise<void> => {
    try {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(STORE_NAME, 'readwrite');
            const store = transaction.objectStore(STORE_NAME);
            const request = store.put(value, key);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve();
        });
    } catch (e) {
        console.error("IDB Set Error", e);
    }
};

const idbClear = async (): Promise<void> => {
    try {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(STORE_NAME, 'readwrite');
            const store = transaction.objectStore(STORE_NAME);
            const request = store.clear();
            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve();
        });
    } catch (e) {
         console.error("IDB Clear Error", e);
    }
};


// Custom hook to manage state with IndexedDB persistence and auto-save
function usePersistentState<T>(key: string, initialValue: T, isLoaded: boolean): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [value, setValue] = useState<T>(initialValue);
  const lastSavedStringRef = useRef<string>(JSON.stringify(initialValue));
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const saveToStorage = useCallback((val: T) => {
    if (!isLoaded) return;
    const currentString = JSON.stringify(val);
    if (currentString !== lastSavedStringRef.current) {
        idbSet(key, val).then(() => {
            lastSavedStringRef.current = currentString;
        });
    }
  }, [key, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    
    // Skip saving on initial load when value matches initialValue
    if (JSON.stringify(value) === lastSavedStringRef.current) return;

    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    
    // Save after 2 seconds of inactivity
    debounceTimerRef.current = setTimeout(() => {
      saveToStorage(value);
    }, 2000);

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [value, saveToStorage, isLoaded]);

  // Handle page unloads
  useEffect(() => {
     const handleBeforeUnload = () => {
         if (debounceTimerRef.current) {
             clearTimeout(debounceTimerRef.current);
             saveToStorage(value);
         }
     };
     window.addEventListener('beforeunload', handleBeforeUnload);
     return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [value, saveToStorage]);

  return [value, setValue];
}

interface SplashScreenProps {
    isVisible: boolean;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ isVisible }) => {
    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div 
                    initial={{ opacity: 1 }}
                    exit={{ 
                        opacity: 0,
                        transition: { duration: 0.3, ease: "easeOut" }
                    }}
                    className="fixed inset-0 z-[100] bg-[#0f172a] flex flex-col items-center justify-center overflow-hidden text-white"
                >
                    <div className="relative z-10 flex flex-col items-center">
                        {/* Interactive Logo Reveal */}
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5 }}
                            className="text-center space-y-4 mb-20"
                        >
                            <div className="flex flex-col items-center overflow-hidden">
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ duration: 0.4, delay: 0.1 }}
                                >
                                    <h1 className="text-6xl md:text-8xl font-bold font-oswald tracking-tight text-white">
                                        DEUX FRÈRES
                                    </h1>
                                </motion.div>
                                <div className="w-full h-[1px] bg-cyan-500/30 my-2" />
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ duration: 0.4, delay: 0.3 }}
                                >
                                    <h2 className="text-2xl md:text-4xl text-cyan-400 font-oswald tracking-[0.6em] uppercase font-light">
                                        Nutrition
                                    </h2>
                                </motion.div>
                            </div>
                        </motion.div>

                        {/* Creative Loading Indicator */}
                        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex flex-col items-center gap-6 w-full max-w-xs">
                             <div className="relative w-full h-1 bg-white/5 rounded-full overflow-hidden">
                                <motion.div 
                                    className="absolute inset-y-0 left-0 bg-cyan-500 shadow-[0_0_20px_rgba(6,182,212,0.8)]"
                                    initial={{ width: "0%" }}
                                    animate={{ width: "100%" }}
                                    transition={{ duration: 0.8, ease: "linear" }}
                                />
                             </div>
                             <div className="flex items-center gap-2">
                                <span className="text-[10px] uppercase font-mono tracking-[0.3em] text-cyan-400/60">
                                    Chargement...
                                </span>
                             </div>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};


const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [isLoading, setIsLoading] = useState(true);
  const [splashVisible, setSplashVisible] = useState(true);
  
  const isAdmin = true;
  
  const [products, setProducts] = usePersistentState<Product[]>('dfn-products', MOCK_PRODUCTS, !isLoading);
  const [suppliers, setSuppliers] = usePersistentState<Supplier[]>('dfn-suppliers', MOCK_SUPPLIERS, !isLoading);
  const [sales, setSales] = usePersistentState<Sale[]>('dfn-sales', MOCK_SALES, !isLoading);
  const [expenses, setExpenses] = usePersistentState<Expense[]>('dfn-expenses', MOCK_EXPENSES, !isLoading);
  const [clients, setClients] = usePersistentState<Client[]>('dfn-clients', MOCK_CLIENTS, !isLoading);
  const [purchases, setPurchases] = usePersistentState<Purchase[]>('dfn-purchases', MOCK_PURCHASES, !isLoading);
  const [notes, setNotes] = usePersistentState<Note[]>('dfn-notes', MOCK_NOTES, !isLoading);
  const [settings, setSettings] = usePersistentState<Settings>('dfn-settings', {
      storeName: 'Deux Frères Nutrition',
      storeAddress: 'Bouira, Chorfa',
      storePhone: '0560321223',
      backupEmail: ''
  }, !isLoading);
  const [theme, setTheme] = usePersistentState<'light' | 'dark'>('dfn-theme', 'light', !isLoading);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [deletionConfirmation, setDeletionConfirmation] = useState<DeletionConfirmation>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [saveIndicatorTrigger, setSaveIndicatorTrigger] = useState(0);

  const isInitialMount = useRef(true);

  useEffect(() => {
      const loadData = async () => {
          try {
              const [p, s, sl, e, c, pur, n, set, th] = await Promise.all([
                  idbGet<Product[]>('dfn-products'),
                  idbGet<Supplier[]>('dfn-suppliers'),
                  idbGet<Sale[]>('dfn-sales'),
                  idbGet<Expense[]>('dfn-expenses'),
                  idbGet<Client[]>('dfn-clients'),
                  idbGet<Purchase[]>('dfn-purchases'),
                  idbGet<Note[]>('dfn-notes'),
                  idbGet<Settings>('dfn-settings'),
                  idbGet<'light' | 'dark'>('dfn-theme')
              ]);
              if (p) setProducts(p);
              if (s) setSuppliers(s);
              if (sl) setSales(sl);
              if (e) setExpenses(e);
              if (c) setClients(c);
              if (pur) setPurchases(pur);
              if (n) setNotes(n);
              if (set) setSettings(set);
              if (th) setTheme(th);
          } catch (error) {
              console.error("Failed to load from DB", error);
          } finally {
              setIsLoading(false);
          }
      };
      loadData();
  }, []);

  useEffect(() => {
      if (!isLoading) {
          const minDisplayTime = 1000;
          const timer = setTimeout(() => {
              setSplashVisible(false);
          }, minDisplayTime);
          return () => clearTimeout(timer);
      }
  }, [isLoading]);

  useEffect(() => {
    if (isInitialMount.current || isLoading) {
        if (!isLoading) isInitialMount.current = false;
        return;
    }
    setSaveIndicatorTrigger(prev => prev + 1);
  }, [products, suppliers, sales, expenses, clients, purchases, notes, settings, isLoading]);

  useEffect(() => {
    if (theme === 'light') {
        document.body.classList.add('light');
    } else {
        document.body.classList.remove('light');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };
  
  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
        setToasts(prev => prev.filter(toast => toast.id !== id));
    }, 3000);
  }, []);
  
  const appData = { products, suppliers, sales, expenses, clients, settings, purchases, notes };
  
  const setAppData = async (data: Omit<typeof appData, 'settings'>) => {
    try {
        setSplashVisible(true); 
        setIsLoading(true); 
        await idbClear();
        await Promise.all([
            idbSet('dfn-products', data.products || []),
            idbSet('dfn-suppliers', data.suppliers || []),
            idbSet('dfn-sales', data.sales || []),
            idbSet('dfn-expenses', data.expenses || []),
            idbSet('dfn-clients', data.clients || []),
            idbSet('dfn-purchases', data.purchases || []),
            idbSet('dfn-notes', data.notes || [])
        ]);
        setProducts(data.products || []);
        setSuppliers(data.suppliers || []);
        setSales(data.sales || []);
        setExpenses(data.expenses || []);
        setClients(data.clients || []);
        setPurchases(data.purchases || []);
        setNotes(data.notes || []);
        showToast('Backup restauré avec succès.', 'success');
    } catch (e) {
        console.error("Critical Error: Failed to restore backup", e);
        showToast('Erreur critique lors de la restauration.', 'error');
    } finally {
        setIsLoading(false);
    }
  };

  const printReceipt = useCallback((sale: Sale) => {
        const receiptWindow = window.open('', '_blank', 'width=300,height=500');
        if (receiptWindow) {
            const clientName = sale.clientName || 'Client de passage';
            receiptWindow.document.write(`
                <html>
                    <head>
                        <title>Reçu de Vente</title>
                        <style>
                            body { font-family: 'Courier New', monospace; font-size: 12px; margin: 0; padding: 10px; background: #fff; color: #000; }
                            .header { text-align: center; margin-bottom: 15px; }
                            .header h1 { font-size: 16px; margin: 0; }
                            .header p { margin: 2px 0; }
                            .items-table { width: 100%; border-collapse: collapse; }
                            .items-table th, .items-table td { text-align: left; padding: 3px 0; }
                            .items-table .price, .items-table .total-col { text-align: right; }
                            .separator { border-top: 1px dashed #000; margin: 5px 0; }
                            .totals { margin-top: 15px; }
                            .totals div { display: flex; justify-content: space-between; font-weight: bold; }
                            .totals .grand-total { font-size: 16px; margin-top: 5px; }
                            .footer { text-align: center; margin-top: 20px; font-size: 10px; }
                        </style>
                    </head>
                    <body>
                        <div class="header">
                            <h1>${settings.storeName}</h1>
                            <p>${settings.storeAddress}</p>
                            <p>${settings.storePhone}</p>
                            <p>Date: ${new Date(sale.date).toLocaleString('fr-FR')}</p>
                            <p>Client: ${clientName}</p>
                        </div>
                        <div class="separator"></div>
                        <table class="items-table">
                            <thead>
                                <tr>
                                    <th>Produit</th>
                                    <th class="price">Prix</th>
                                    <th class="total-col">Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${sale.items.map(item => `
                                    <tr>
                                        <td colspan="3">${item.name}</td>
                                    </tr>
                                    <tr>
                                        <td>${item.quantity} x</td>
                                        <td class="price">${item.price.toLocaleString('fr-DZ')}</td>
                                        <td class="total-col">${(item.quantity * item.price).toLocaleString('fr-DZ')}</td>
                                    </tr>
                                    ${item.discount ? `
                                    <tr>
                                        <td colspan="2" style="font-style: italic; color: #555;">- Remise</td>
                                        <td class="total-col" style="font-style: italic; color: #555;">-${item.discount.toLocaleString('fr-DZ')}</td>
                                    </tr>
                                    ` : ''}
                                `).join('')}
                            </tbody>
                        </table>
                        <div class="separator"></div>
                        <div class="totals">
                            <div class="grand-total">
                                <span>TOTAL</span>
                                <span>${sale.total.toLocaleString('fr-DZ')} DZD</span>
                            </div>
                        </div>
                        <div class="footer">
                            <p>Merci pour votre visite !</p>
                        </div>
                    </body>
                </html>
            `);
            receiptWindow.document.close();
            setTimeout(() => {
                receiptWindow.print();
                receiptWindow.close();
            }, 250);
        }
    }, [settings]);
    
  const addToCart = (product: Product) => {
    const isWeightBased = product.unitType === 'weight';
    if (!isWeightBased && product.stock <= 0) {
      showToast("Produit en rupture de stock.", 'error');
      return;
    }
    setCart(prevCart => {
        const existingItem = prevCart.find(item => item.id === product.id);
        if (existingItem && !isWeightBased) {
            if (existingItem.quantity < product.stock) {
                const updatedItem = { ...existingItem, quantity: existingItem.quantity + 1 };
                const otherItems = prevCart.filter(item => item.id !== product.id);
                return [updatedItem, ...otherItems];
            } else {
                showToast("Quantité maximale en stock atteinte.", 'error');
                return prevCart;
            }
        }
        const newItem = { ...product, quantity: 1 };
        return [newItem, ...prevCart];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    const product = products.find(p => p.id === productId);
    if (product && quantity > product.stock) {
        showToast(`Stock insuffisant. ${product.stock} unités restantes.`, 'error');
        setCart(prev => prev.map(item => item.id === productId ? { ...item, quantity: product.stock } : item));
        return;
    }
    if (quantity < 1) {
        setCart(prev => prev.filter(item => item.id !== productId));
    } else {
        setCart(prev => prev.map(item => item.id === productId ? { ...item, quantity } : item));
    }
  };

  const updateCartItemPrice = (productId: string, price: number) => {
    setCart(prev => prev.map(item => item.id === productId ? { ...item, price } : item));
  };

  const updateCartItemDiscount = (productId: string, discount: number) => {
    setCart(prev => prev.map(item => item.id === productId ? { ...item, discount } : item));
  };

  const completeSale = (cartItems: CartItem[], date: string, clientId?: string) => {
    if (cartItems.length === 0) return;
    const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity) - (item.discount || 0), 0);
    const profit = cartItems.reduce((sum, item) => sum + ((item.price - (item.wholesalePrice || 0)) * item.quantity) - (item.discount || 0), 0);
    const clientName = clients.find(c => c.id === clientId)?.name;

    const newSale: Sale = {
        id: `sale_${Date.now()}`,
        date,
        items: cartItems,
        total,
        profit,
        clientId,
        clientName,
    };
    setSales(prev => [newSale, ...prev].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    
    // FIX: Pure state update to avoid double decrement in StrictMode
    setProducts(prevProducts => {
        return prevProducts.map(product => {
            const soldItem = cartItems.find(item => (item.originalId || item.id) === product.id);
            if (soldItem) {
                const stockToSubtract = product.unitType === 'weight' ? (soldItem.weightGrams || 0) : soldItem.quantity;
                return { ...product, stock: product.stock - stockToSubtract };
            }
            return product;
        });
    });
    
    setCart([]);
    showToast('Vente complétée avec succès!', 'success');
  };

  const requestDelete = (type: 'product' | 'supplier' | 'sale' | 'expense' | 'client' | 'note', id: string) => {
    setDeletionConfirmation({ type, id });
  };
  
  const handleConfirmDelete = () => {
    if (!deletionConfirmation) return;
    const { type, id } = deletionConfirmation;
    let message = '';
    switch (type) {
        case 'product':
            setProducts(prev => prev.filter(p => p.id !== id));
            message = 'Produit supprimé!';
            break;
        case 'supplier':
            setSuppliers(prev => prev.filter(s => s.id !== id));
            message = 'Fournisseur supprimé!';
            break;
        case 'sale':
            const saleToDelete = sales.find(s => s.id === id);
            if (saleToDelete) {
                // FIX: Pure state update for restoration
                setProducts(prevProducts => {
                    return prevProducts.map(product => {
                        const itemToRestore = saleToDelete.items.find(item => (item.originalId || item.id) === product.id);
                        if (itemToRestore) {
                            const stockToAdd = product.unitType === 'weight' ? (itemToRestore.weightGrams || 0) : itemToRestore.quantity;
                            return { ...product, stock: product.stock + stockToAdd };
                        }
                        return product;
                    });
                });
                setSales(prev => prev.filter(s => s.id !== id));
                message = 'Vente supprimée et stock restauré !';
            } else {
                setSales(prev => prev.filter(s => s.id !== id));
                message = 'Vente supprimée!';
            }
            break;
        case 'expense':
            setExpenses(prev => prev.filter(e => e.id !== id));
            message = 'Dépense supprimée!';
            break;
        case 'client':
            setClients(prev => prev.filter(c => c.id !== id));
            message = 'Client supprimé!';
            break;
        case 'note':
            setNotes(prev => prev.filter(n => n.id !== id));
            message = 'Note supprimée!';
            break;
    }
    showToast(message, 'success');
    setDeletionConfirmation(null);
  };
  
  const getDeletionMessage = () => {
      if (!deletionConfirmation) return { title: '', message: '' };
      const { type } = deletionConfirmation;
      switch (type) {
          case 'product': return { title: 'Supprimer le Produit', message: 'Êtes-vous sûr de vouloir supprimer ce produit ? Cette action est irréversible.' };
          case 'supplier': return { title: 'Supprimer le Fournisseur', message: 'Êtes-vous sûr de vouloir supprimer ce fournisseur ?' };
          case 'sale': return { title: 'Supprimer la Vente', message: "Êtes-vous sûr de vouloir supprimer cette vente ? Le stock des produits sera automatiquement restauré." };
          case 'expense': return { title: 'Supprimer la Dépense', message: 'Êtes-vous sûr de vouloir supprimer cette dépense ?' };
          case 'client': return { title: 'Supprimer le Client', message: 'Êtes-vous sûr de vouloir supprimer ce client ?' };
          case 'note': return { title: 'Supprimer la Note', message: 'Êtes-vous sûr de vouloir supprimer cette note ?' };
          default: return { title: '', message: '' };
      }
  };

  const addProduct = (product: Omit<Product, 'id'>) => {
    setProducts(prev => [{ ...product, id: `prod_${Date.now()}` }, ...prev]);
    showToast('Produit ajouté!', 'success');
  };
  const updateProduct = (product: Product) => {
    setProducts(prev => prev.map(p => p.id === product.id ? product : p));
    showToast('Produit mis à jour!', 'success');
  };

  const addSupplier = (supplier: Omit<Supplier, 'id'>) => {
    setSuppliers(prev => [{ ...supplier, id: `sup_${Date.now()}` }, ...prev]);
    showToast('Fournisseur ajouté!', 'success');
  };
  const updateSupplier = (supplier: Supplier) => {
    setSuppliers(prev => prev.map(s => s.id === supplier.id ? supplier : s));
    showToast('Fournisseur mis à jour!', 'success');
  };
  
  const addExpense = (expense: Omit<Expense, 'id'>) => {
    setExpenses(prev => [{ ...expense, id: `exp_${Date.now()}` }, ...prev].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    showToast('Dépense ajoutée!', 'success');
  };
  const updateExpense = (expense: Expense) => {
    setExpenses(prev => prev.map(e => e.id === expense.id ? expense : e).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    showToast('Dépense mise à jour!', 'success');
  };
  
  const addClient = (client: Omit<Client, 'id'>) => {
    setClients(prev => [{ ...client, id: `cli_${Date.now()}` }, ...prev]);
    showToast('Client ajouté!', 'success');
  };
  const updateClient = (client: Client) => {
    setClients(prev => prev.map(c => c.id === client.id ? client : c));
    showToast('Client mis à jour!', 'success');
  };

  const addPurchase = (purchaseData: Omit<Purchase, 'id' | 'total'>) => {
    const total = purchaseData.items.reduce((sum, item) => sum + item.purchasePrice * item.quantity, 0);
    const newPurchase: Purchase = {
        ...purchaseData,
        id: `purch_${Date.now()}`,
        total,
    };
    setPurchases(prev => [newPurchase, ...prev].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));

    // FIX: Pure state update for purchases
    setProducts(prevProducts => {
        return prevProducts.map(product => {
            const purchasedItem = newPurchase.items.find(item => item.productId === product.id);
            if (purchasedItem) {
                const stockToAdd = product.unitType === 'weight' ? (purchasedItem.quantity * 1000) : purchasedItem.quantity;
                return { ...product, stock: product.stock + stockToAdd };
            }
            return product;
        });
    });
    showToast('Achat enregistré et stock mis à jour!', 'success');
  };

  const updatePurchase = (purchase: Purchase) => {
    setPurchases(prev => prev.map(p => p.id === purchase.id ? purchase : p).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    showToast("Date de l'achat mise à jour!", 'success');
  };
  
  const updateSale = (sale: Sale) => {
    setSales(prev => prev.map(s => s.id === sale.id ? sale : s).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    showToast("Date de la vente mise à jour!", 'success');
  };

  const addNote = (note: Omit<Note, 'id'>) => {
    setNotes(prev => [{ ...note, id: `note_${Date.now()}` }, ...prev].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    showToast('Note ajoutée!', 'success');
  };

  const updateNote = (note: Note) => {
    setNotes(prev => prev.map(n => n.id === note.id ? note : n).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    showToast('Note mise à jour!', 'success');
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <DashboardView sales={sales} products={products} expenses={expenses} setCurrentView={setCurrentView} />;
      case 'pos': return <PosView products={products} clients={clients} cart={cart} addToCart={addToCart} removeFromCart={removeFromCart} updateCartQuantity={updateCartQuantity} updateCartItemPrice={updateCartItemPrice} updateCartItemDiscount={updateCartItemDiscount} completeSale={completeSale} isAdmin={isAdmin} showToast={showToast} />;
      case 'products': return <ProductsView products={products} addProduct={addProduct} updateProduct={updateProduct} deleteProduct={(id) => requestDelete('product', id)} isAdmin={isAdmin} suppliers={suppliers} />;
      case 'sales': return <SalesView sales={sales} updateSale={updateSale} deleteSale={(id) => requestDelete('sale', id)} isAdmin={isAdmin} printReceipt={printReceipt} />;
      case 'suppliers': return <SuppliersView suppliers={suppliers} addSupplier={addSupplier} updateSupplier={updateSupplier} deleteSupplier={(id) => requestDelete('supplier', id)} isAdmin={isAdmin} products={products} purchases={purchases} addPurchase={addPurchase} updatePurchase={updatePurchase} />;
      case 'expirations': return <ExpirationsView products={products} />;
      case 'expenses': return <ExpensesView expenses={expenses} addExpense={addExpense} updateExpense={updateExpense} deleteExpense={(id) => requestDelete('expense', id)} isAdmin={isAdmin} />;
      case 'clients': return <ClientsView clients={clients} sales={sales} addClient={addClient} updateClient={updateClient} deleteClient={(id) => requestDelete('client', id)} isAdmin={isAdmin} />;
      case 'reports': return <ReportsView sales={sales} products={products} expenses={expenses} />;
      case 'settings': return <SettingsView settings={settings} setSettings={setSettings} showToast={showToast} />;
      case 'notes': return <NotesView notes={notes} addNote={addNote} updateNote={updateNote} deleteNote={(id) => requestDelete('note', id)} />;
      case 'backup': return (
        <BackupView 
          data={{ products, suppliers, sales, expenses, clients, purchases, notes }} 
          settings={settings} 
          updateSettings={setSettings}
          setAppData={setAppData}
          showToast={showToast}
        />
      );
      default: return <DashboardView sales={sales} products={products} expenses={expenses} setCurrentView={setCurrentView} />;
    }
  };

  return (
    <>
        <SplashScreen isVisible={splashVisible} />
        {!splashVisible && (
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
                className="flex min-h-screen"
            >
            <Sidebar currentView={currentView} setCurrentView={setCurrentView} appData={appData} setAppData={setAppData} saveIndicatorTrigger={saveIndicatorTrigger} />
            <main className="flex-1 relative">
                <div className="h-full">{renderView()}</div>
            </main>
            <div className="fixed bottom-20 right-5 z-50 space-y-2">
                {toasts.map(toast => (
                    <Toast key={toast.id} message={toast.message} type={toast.type} onClose={() => setToasts(p => p.filter(t => t.id !== toast.id))} />
                ))}
            </div>
            <ConfirmationModal 
                isOpen={!!deletionConfirmation}
                onClose={() => setDeletionConfirmation(null)}
                onConfirm={handleConfirmDelete}
                title={getDeletionMessage().title}
                message={getDeletionMessage().message}
            />
            <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
            </motion.div>
        )}
    </>
  );
};

export default App;
