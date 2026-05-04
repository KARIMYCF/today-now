import React, { useState, useEffect, useRef, useMemo } from 'react';
import type { Product, CartItem, Category, Client } from '../types';
import { CATEGORIES, ICONS, cleanCategoryName } from '../constants';
import Icon from './Icon';
import Modal from './Modal';
import AnimatedNumber from './AnimatedNumber';
import ProductCard from './ProductCard';

interface PosViewProps {
  products: Product[];
  clients: Client[];
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  updateCartItemPrice: (productId: string, price: number) => void;
  updateCartItemDiscount: (productId: string, discount: number) => void;
  completeSale: (cart: CartItem[], date: string, clientId?: string) => void;
  isAdmin: boolean;
  showToast: (message: string, type: 'success' | 'error') => void;
}

const PosView: React.FC<PosViewProps> = ({ products, clients, cart, addToCart, removeFromCart, updateCartQuantity, updateCartItemPrice, updateCartItemDiscount, completeSale, isAdmin, showToast }) => {
  const [selectedCategory, setSelectedCategory] = useState<Category | 'Tous'>('Tous');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClientId, setSelectedClientId] = useState<string | undefined>(undefined);
  const [clientSearchTerm, setClientSearchTerm] = useState('');
  
  const [mode, setMode] = useState<'standard' | 'weight'>('standard');
  const [calculatingProduct, setCalculatingProduct] = useState<Product | null>(null);
  const [weightValues, setWeightValues] = useState({ weightGrams: '', totalPrice: '' });

  const barcodeRef = useRef('');
  const barcodeTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        if (mode !== 'standard' || calculatingProduct) return;

        if (e.key === 'Enter') {
            if (barcodeRef.current.length > 3) {
                const foundProduct = products.find(p => p.id === barcodeRef.current || p.id.slice(-8) === barcodeRef.current);
                if (foundProduct) {
                    addToCart(foundProduct);
                    showToast(`${foundProduct.name} ajouté au panier.`, 'success');
                } else {
                    showToast(`Produit non trouvé pour le code: ${barcodeRef.current}`, 'error');
                }
            }
            barcodeRef.current = '';
            return;
        }

        if (e.key.length === 1 && !e.ctrlKey && !e.altKey) {
            barcodeRef.current += e.key;
        }

        if (barcodeTimeoutRef.current) {
            clearTimeout(barcodeTimeoutRef.current);
        }

        barcodeTimeoutRef.current = window.setTimeout(() => {
            barcodeRef.current = '';
        }, 200);
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
        window.removeEventListener('keydown', handleKeyDown);
        if (barcodeTimeoutRef.current) clearTimeout(barcodeTimeoutRef.current);
    };
  }, [products, addToCart, showToast, mode, calculatingProduct]);

  const getInitialDateString = () => {
    const now = new Date();
    const timezoneOffset = now.getTimezoneOffset() * 60000;
    const localDate = new Date(now.getTime() - timezoneOffset);
    return localDate.toISOString().slice(0, 16);
  };
  const [saleDateTime, setSaleDateTime] = useState(getInitialDateString());

  const filteredClients = clients.filter(client =>
    client.name.toLowerCase().includes(clientSearchTerm.toLowerCase()) ||
    client.phone.toLowerCase().includes(clientSearchTerm.toLowerCase())
  );

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      // Robust category matching using a centralized cleaner
      const cleanedProductCat = cleanCategoryName(product.category);
      
      const matchesCategory = selectedCategory === 'Tous' || 
        cleanedProductCat === selectedCategory;

      const matchesSearch = 
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        product.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.flavor && product.flavor.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesMode = selectedCategory !== 'Tous' || (
        mode === 'standard' 
          ? (!product.unitType || product.unitType === 'unit')
          : product.unitType === 'weight'
      );

      return matchesMode && matchesCategory && matchesSearch;
    });
  }, [products, mode, selectedCategory, searchTerm]);

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity) - (item.discount || 0), 0);

  const handleProductClick = (product: Product) => {
    if (product.unitType === 'weight') {
      handleOpenCalculator(product);
    } else {
      addToCart(product);
    }
  };

  const handlePayment = () => {
    if (cart.length > 0) {
      const saleDateISO = new Date(saleDateTime).toISOString();
      completeSale(cart, saleDateISO, selectedClientId);
      setSaleDateTime(getInitialDateString());
      setSelectedClientId(undefined);
    } else {
      showToast("Le panier est vide.", 'error');
    }
  };

  const handleOpenCalculator = (product: Product) => {
    setCalculatingProduct(product);
    setWeightValues({ weightGrams: '', totalPrice: '' });
  };
  
  const handleCalculatorChange = (field: 'weightGrams' | 'totalPrice', value: string) => {
    if (value && !/^\d*\.?\d*$/.test(value)) return;
    if (!calculatingProduct || !calculatingProduct.pricePerKg) return;

    setWeightValues(prevState => {
      const newState = { ...prevState, [field]: value };
      const pricePerKg = calculatingProduct.pricePerKg || 0;
      
      if (field === 'weightGrams') {
        const weightGrams = parseFloat(value) || 0;
        const newTotalPrice = (weightGrams / 1000) * pricePerKg;
        newState.totalPrice = newTotalPrice > 0 ? newTotalPrice.toFixed(2) : '';
      } else if (field === 'totalPrice') {
        const totalPrice = parseFloat(value) || 0;
        let newWeightGrams = 0;
        if (pricePerKg > 0) newWeightGrams = (totalPrice / pricePerKg) * 1000;
        newState.weightGrams = newWeightGrams > 0 ? newWeightGrams.toFixed(2) : '';
      }
      return newState;
    });
  };

  const handleAddWeightedItem = () => {
    if (!calculatingProduct) return;
    const finalWeight = parseFloat(weightValues.weightGrams) || 0;
    const finalPrice = parseFloat(weightValues.totalPrice) || 0;

    if (finalWeight <= 0 || finalPrice <= 0) {
      showToast('Veuillez entrer un poids ou un prix valide.', 'error');
      return;
    }
    if (finalWeight > calculatingProduct.stock) {
      showToast(`Stock insuffisant. ${calculatingProduct.stock.toLocaleString('fr-FR')}g restants.`, 'error');
      return;
    }

    const wholesalePriceForWeight = (finalWeight / 1000) * calculatingProduct.wholesalePrice;

    const weightedProduct: Product & { originalId: string; weightGrams: number } = {
        ...calculatingProduct,
        id: `weight_${calculatingProduct.id}_${Date.now()}`,
        originalId: calculatingProduct.id,
        name: `${calculatingProduct.name} (${finalWeight.toFixed(0)}g)`,
        price: finalPrice,
        wholesalePrice: wholesalePriceForWeight,
        weightGrams: finalWeight,
    };
    
    addToCart(weightedProduct);
    setCalculatingProduct(null); // Close modal
    showToast(`${weightedProduct.name} ajouté au panier.`, 'success');
  };

  return (
    <>
      <div className="flex flex-1 p-6 bg-transparent text-white gap-6 h-full overflow-hidden">
        {/* Product Selection Area */}
        <div className="flex-[3] flex flex-col h-full overflow-hidden">
          <header className="mb-6 space-y-4">
            <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
               <div>
                  <h2 className="text-3xl font-bold font-oswald text-white flex items-center gap-3">
                     <Icon className="w-8 h-8 text-cyan-500">{ICONS.pos}</Icon>
                     Point de Vente
                  </h2>
               </div>
               
               <div className="flex bg-gray-900/60 p-1.5 rounded-xl border border-white/5 backdrop-blur-sm self-stretch xl:self-auto">
                  <button 
                    onClick={() => setMode('standard')} 
                    className={`flex-1 xl:flex-none px-6 py-2 rounded-lg text-sm font-bold transition-all ${mode === 'standard' ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20' : 'text-gray-400 hover:text-white'}`}
                  >
                    Vente Standard
                  </button>
                  <button 
                    onClick={() => setMode('weight')} 
                    className={`flex-1 xl:flex-none px-6 py-2 rounded-lg text-sm font-bold transition-all ${mode === 'weight' ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20' : 'text-gray-400 hover:text-white'}`}
                  >
                    Vente au Poids
                  </button>
               </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-4 bg-gray-900/40 p-4 rounded-2xl border border-white/5 backdrop-blur-sm">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                  </div>
                  <input
                    type="text"
                    placeholder="Rechercher par nom, marque ou saveur..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-gray-800/50 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
                  />
                </div>
                
                <div className="flex overflow-x-auto pb-1 gap-2 lg:flex-nowrap max-w-full lg:max-w-md xl:max-w-lg">
                  <button
                    onClick={() => setSelectedCategory('Tous')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                      selectedCategory === 'Tous' 
                        ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20' 
                        : 'bg-gray-800/50 text-gray-400 border border-white/5 hover:text-white'
                    }`}
                  >
                    Tous
                  </button>
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                        selectedCategory === cat 
                          ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20' 
                          : 'bg-gray-800/50 text-gray-400 border border-white/5 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {filteredProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
                    {filteredProducts.map(product => (
                        <ProductCard 
                          key={product.id} 
                          product={product} 
                          onClick={() => handleProductClick(product)} 
                        />
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center bg-gray-900/20 rounded-2xl border border-dashed border-white/5">
                    <p className="text-gray-500 font-medium">Aucun produit ne correspond à votre recherche.</p>
                </div>
            )}
          </div>
        </div>

        {/* Cart Area */}
        <div className="w-[320px] min-w-[320px] glass-card flex flex-col h-full border-white/10 shadow-2xl overflow-hidden">
          <div className="shrink-0 p-3 border-b border-gray-700 bg-gray-900/40">
            <h2 className="text-lg font-bold font-oswald flex items-center gap-2">
              <Icon className="text-cyan-400 w-4 h-4">{ICONS.pos}</Icon>
              Panier
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar bg-gray-900/10 relative">
            <div className="p-3 space-y-3 min-h-0">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center opacity-40">
                  <Icon className="w-16 h-16 mb-4">{ICONS.pos}</Icon>
                  <p className="text-lg">Votre panier est vide</p>
                  <p className="text-xs">Ajoutez des produits pour commencer</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="p-3 border border-white/5 bg-gray-800/30 rounded-xl hover:bg-gray-800/50 transition-colors">
                    <div className="flex gap-4 mb-3">
                        {item.image ? (
                            <img 
                                src={item.image} 
                                alt={item.name} 
                                className="w-16 h-16 object-cover rounded-lg border border-white/10 bg-gray-900 shrink-0"
                                referrerPolicy="no-referrer"
                            />
                        ) : (
                            <div className="w-16 h-16 bg-gray-900 rounded-lg flex items-center justify-center border border-white/10 shrink-0">
                                <Icon className="text-gray-700 w-8 h-8">{ICONS.products}</Icon>
                            </div>
                        )}
                        <div className="flex-1 min-w-0">
                            <p className="font-bold text-gray-100 text-base leading-tight mb-0.5">{item.name}</p>
                            <p className="text-xs text-gray-500 uppercase tracking-wider">{item.brand}</p>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between items-center text-sm">
                          <div className="flex items-center gap-2">
                              <div className="flex flex-col">
                                  <label className="text-[9px] text-gray-500 uppercase font-bold mb-0.5">Prix</label>
                                  <input 
                                      type="number"
                                      value={item.price}
                                      onChange={(e) => updateCartItemPrice(item.id, parseFloat(e.target.value) || 0)}
                                      className="w-20 bg-gray-800 border border-gray-700 rounded px-2 py-1 text-right focus:outline-none focus:ring-1 focus:ring-cyan-500/50 text-sm"
                                      disabled={!isAdmin}
                                  />
                              </div>
                              <span className="text-gray-600 mt-4 font-bold">&times;</span>
                              <div className="flex flex-col">
                                  <label className="text-[9px] text-gray-500 uppercase font-bold mb-0.5">Qté</label>
                                  <input 
                                      type="number"
                                      min="1"
                                      value={item.quantity}
                                      onChange={(e) => updateCartQuantity(item.id, parseInt(e.target.value, 10))}
                                      className="w-14 bg-gray-800 border border-gray-700 text-center rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 text-sm font-bold"
                                      disabled={item.unitType === 'weight'}
                                  />
                              </div>
                          </div>
                          <div className="flex flex-col items-end pt-3">
                              <p className="font-bold text-gray-200 text-base">
                                  {(item.price * item.quantity).toLocaleString('fr-DZ')}
                              </p>
                          </div>
                      </div>
                      
                      <div className="flex justify-between items-center gap-3 pt-1">
                          <div className="flex items-center gap-2 flex-1">
                              <span className="text-[10px] text-cyan-500/70 uppercase font-black">Remise</span>
                              <input 
                                  type="number"
                                  value={item.discount || 0}
                                  onChange={(e) => updateCartItemDiscount(item.id, parseFloat(e.target.value) || 0)}
                                  className="w-full bg-gray-900/50 border border-cyan-500/20 text-cyan-400 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500/50 font-bold"
                                  disabled={!isAdmin}
                              />
                          </div>
                          <div className="flex gap-2 items-center">
                                <div className="text-right">
                                    <p className="font-bold text-cyan-400 text-sm">
                                        {((item.price * item.quantity) - (item.discount || 0)).toLocaleString('fr-DZ')} <span className="text-[10px]">DZD</span>
                                    </p>
                                </div>
                                <button onClick={() => removeFromCart(item.id)} className="text-gray-600 hover:text-red-500 transition-colors p-1" title="Retirer">
                                    <Icon className="w-5 h-5">{ICONS.delete}</Icon>
                                </button>
                          </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* DYNAMIC ACTION PANEL - sits below items if few, sticks to bottom if many */}
            <div className="sticky bottom-0 bg-gray-900/95 border-t border-gray-700 p-4 space-y-3 shadow-[0_-15px_30px_rgba(0,0,0,0.6)] z-20 backdrop-blur-md">
                <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col">
                        <label className="text-[9px] font-bold text-gray-500 uppercase mb-1 tracking-wider">Client</label>
                        <select 
                            value={selectedClientId || ''}
                            onChange={(e) => setSelectedClientId(e.target.value || undefined)}
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-xs outline-none focus:ring-1 focus:ring-cyan-500/50 appearance-none"
                        >
                            <option value="">Anonyme</option>
                            {filteredClients.map(client => (
                                <option key={client.id} value={client.id}>{client.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex flex-col">
                        <label className="text-[10px] font-bold text-gray-500 uppercase mb-1 tracking-wider">Date</label>
                        <input
                            type="datetime-local"
                            value={saleDateTime}
                            onChange={(e) => setSaleDateTime(e.target.value)}
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-[11px] outline-none focus:ring-1 focus:ring-cyan-500/50"
                        />
                    </div>
                </div>

                <div className="flex justify-between items-end py-1 border-t border-gray-700/50">
                    <div className="flex flex-col">
                        <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Total à payer</span>
                        <span className="text-2xl font-black text-cyan-400 font-oswald tracking-tighter">
                            <AnimatedNumber value={total} formatter={(v) => `${Math.round(v).toLocaleString('fr-DZ')} DZD`} />
                        </span>
                    </div>
                </div>

                <button
                    onClick={handlePayment}
                    className="w-full bg-linear-to-r from-cyan-600 to-cyan-500 text-white font-bold py-3 rounded-xl text-sm hover:from-cyan-500 hover:to-cyan-400 transition-all active:scale-[0.98] font-oswald disabled:bg-gray-800 disabled:text-gray-600 disabled:border-gray-700 disabled:cursor-not-allowed shadow-xl shadow-cyan-500/20 uppercase tracking-widest"
                    disabled={cart.length === 0 || !isAdmin}
                >
                    VALIDER LE PAIEMENT
                </button>
            </div>
          </div>
        </div>
      </div>
      <Modal isOpen={!!calculatingProduct} onClose={() => setCalculatingProduct(null)} title={`Vente: ${calculatingProduct?.name || ''}`}>
        {calculatingProduct && (
            <div className="space-y-4">
                <div className="flex items-center gap-4 p-3 bg-gray-900 rounded-lg">
                    <img src={calculatingProduct.image || 'https://placehold.co/100x100/1F2937/FFFFFF?text=⚖️'} alt={calculatingProduct.name} className="w-20 h-20 rounded-md object-cover"/>
                    <div>
                        <h4 className="font-bold text-lg">{calculatingProduct.name}</h4>
                        <p className="text-cyan-400 font-semibold">{(calculatingProduct.pricePerKg || 0).toLocaleString('fr-DZ')} DZD / kg</p>
                    </div>
                </div>

                <div className="flex items-center gap-4 pt-2">
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-300 mb-1">Poids (grammes)</label>
                        <input
                            type="text"
                            placeholder="0"
                            value={weightValues.weightGrams}
                            onChange={(e) => handleCalculatorChange('weightGrams', e.target.value)}
                            className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1 focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                        />
                    </div>
                    <div className="text-gray-400 font-bold text-2xl mt-6">⇌</div>
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-300 mb-1">Prix Total (DZD)</label>
                        <input
                            type="text"
                            placeholder="0"
                            value={weightValues.totalPrice}
                            onChange={(e) => handleCalculatorChange('totalPrice', e.target.value)}
                            className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1 focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                        />
                    </div>
                </div>
                <div className="pt-4">
                    <button
                        onClick={handleAddWeightedItem}
                        className="w-full bg-cyan-500 text-white font-bold py-3 rounded-lg text-lg hover:bg-cyan-400 transition-all duration-200 transform hover:-translate-y-1 font-oswald disabled:bg-gray-600"
                        disabled={(parseFloat(weightValues.totalPrice) || 0) <= 0}
                    >
                        + Ajouter au Panier
                    </button>
                </div>
            </div>
        )}
      </Modal>
    </>
  );
};

export default PosView;