import React, { useState, useEffect, useMemo } from 'react';
import type { Product, Category, Supplier } from '../types';
import Modal from './Modal';
import { CATEGORIES, ICONS, cleanCategoryName } from '../constants';
import Icon from './Icon';
import ProductCard from './ProductCard';

const getExpiryStatus = (expiryDate: string): 'expired' | 'soon' | 'valid' => {
    if (!expiryDate) return 'valid';
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(expiryDate);
    const sixtyDaysFromNow = new Date();
    sixtyDaysFromNow.setDate(today.getDate() + 60);

    if (expiry < today) return 'expired';
    if (expiry <= sixtyDaysFromNow) return 'soon';
    return 'valid';
};

interface ProductsViewProps {
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  isAdmin: boolean;
  suppliers: Supplier[];
}

const ProductForm: React.FC<{ product?: Product; suppliers: Supplier[]; onSave: (product: any) => void; onCancel: () => void; }> = ({ product, suppliers, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        name: product?.name || '',
        category: product?.category || CATEGORIES[0],
        brand: product?.brand || '',
        flavor: product?.flavor || '',
        price: product?.price || 0,
        wholesalePrice: product?.wholesalePrice || 0,
        stock: product?.stock || 0,
        expiryDate: product?.expiryDate || '',
        image: product?.image || '',
        unitType: product?.unitType || 'unit',
        pricePerKg: product?.pricePerKg || 0,
        supplier: product?.supplier || '',
    });
    const [supplierSearch, setSupplierSearch] = useState(product?.supplier || '');
    const [showSupplierSuggestions, setShowSupplierSuggestions] = useState(false);
    
    const supplierSuggestions = useMemo(() => {
        if (!supplierSearch) return [];
        return suppliers
            .map(s => s.name)
            .filter(name => 
                name.toLowerCase().includes(supplierSearch.toLowerCase()) && 
                name !== supplierSearch
            );
    }, [suppliers, supplierSearch]);

    const [imagePreview, setImagePreview] = useState<string | null>(product?.image || null);
    const [calculatorValues, setCalculatorValues] = useState({
        quantityKg: '',
        totalRetailPrice: '',
        totalWholesalePrice: '',
    });

    useEffect(() => {
        if (formData.unitType === 'unit') {
            setCalculatorValues({ quantityKg: '', totalRetailPrice: '', totalWholesalePrice: '' });
        }
    }, [formData.unitType]);

    useEffect(() => {
        const quantity = parseFloat(calculatorValues.quantityKg);
        const totalRetail = parseFloat(calculatorValues.totalRetailPrice);
        const totalWholesale = parseFloat(calculatorValues.totalWholesalePrice);

        if (quantity > 0) {
            const updates: Partial<typeof formData> = {};
            if (!isNaN(totalRetail)) {
                updates.pricePerKg = parseFloat((totalRetail / quantity).toFixed(2));
            }
            if (!isNaN(totalWholesale)) {
                updates.wholesalePrice = parseFloat((totalWholesale / quantity).toFixed(2));
            }
            
            if (Object.keys(updates).length > 0) {
                setFormData(prev => ({ ...prev, ...updates }));
            }
        }
    }, [calculatorValues.quantityKg, calculatorValues.totalRetailPrice, calculatorValues.totalWholesalePrice]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        
        let processedValue: string | number = value;
        if (type === 'number') {
           processedValue = parseFloat(value);
           if (isNaN(processedValue)) processedValue = 0;
        }

        setFormData(prev => ({ ...prev, [name]: processedValue }));
    };

    const handleSupplierInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setSupplierSearch(val);
        setFormData(prev => ({ ...prev, supplier: val }));
        setShowSupplierSuggestions(true);
    };

    const selectSupplier = (name: string) => {
        setSupplierSearch(name);
        setFormData(prev => ({ ...prev, supplier: name }));
        setShowSupplierSuggestions(false);
    };

    const handleCalculatorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        if (value && !/^\d*\.?\d*$/.test(value)) return;
        setCalculatorValues(prev => ({...prev, [name]: value}));
    };
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result as string;
                setFormData(prev => ({ ...prev, image: base64String }));
                setImagePreview(base64String);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.unitType === 'weight' && !formData.image) {
            alert("Une image est obligatoire pour les produits vendus au poids.");
            return;
        }
        // If we are editing (product has an id), pass the full product object back
        if (product?.id) {
          onSave({ ...formData, id: product.id });
        } else {
          onSave(formData);
        }
    };

    return (
         <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center justify-between bg-gray-900 p-3 rounded-lg">
                <label htmlFor="unitType-toggle" className="font-semibold text-white">Vendre ce produit au poids (kg/g)</label>
                <div className="relative inline-block w-10 mr-2 align-middle select-none">
                    <input 
                        type="checkbox" 
                        id="unitType-toggle"
                        checked={formData.unitType === 'weight'}
                        onChange={() => setFormData(p => ({...p, unitType: p.unitType === 'weight' ? 'unit' : 'weight'}))}
                        className="absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer transition-transform duration-200 ease-in-out"
                        style={{transform: formData.unitType === 'weight' ? 'translateX(1.25rem)' : 'translateX(0)'}}
                    />
                    <label htmlFor="unitType-toggle" className="block overflow-hidden h-6 rounded-full bg-gray-600 cursor-pointer"></label>
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-300">Nom du Produit</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1" required />
            </div>

            <div className="relative">
                <label className="block text-sm font-medium text-gray-300">Fournisseur</label>
                <input 
                    type="text" 
                    value={supplierSearch} 
                    onChange={handleSupplierInputChange}
                    onFocus={() => setShowSupplierSuggestions(true)}
                    placeholder="Chercher ou ajouter un fournisseur..."
                    className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1" 
                />
                {showSupplierSuggestions && supplierSuggestions.length > 0 && (
                    <div className="absolute z-50 w-full mt-1 bg-gray-800 border border-gray-600 rounded-md shadow-xl max-h-40 overflow-y-auto">
                        {supplierSuggestions.map((name) => (
                            <button
                                key={name}
                                type="button"
                                onClick={() => selectSupplier(name)}
                                className="w-full text-left px-4 py-2 hover:bg-cyan-500/20 text-sm transition-colors"
                            >
                                {name}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-300">Image du Produit {formData.unitType === 'weight' && <span className="text-red-400">*</span>}</label>
                <div className="mt-1 flex items-center gap-4">
                    {imagePreview ? (
                        <img src={imagePreview} alt="Aperçu" className="w-24 h-24 rounded-md object-cover bg-gray-700" />
                    ) : (
                        <div className="w-24 h-24 rounded-md bg-gray-700 flex items-center justify-center text-center text-gray-400 text-xs p-2">
                            Aucune image
                        </div>
                    )}
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="block w-full text-sm text-gray-400
                                   file:mr-4 file:py-2 file:px-4
                                   file:rounded-full file:border-0
                                   file:text-sm file:font-semibold
                                   file:bg-cyan-500 file:text-white
                                   hover:file:bg-cyan-400 cursor-pointer"
                    />
                </div>
            </div>
             <div>
                <label className="block text-sm font-medium text-gray-300">Catégorie</label>
                <select name="category" value={formData.category} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1">
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-300">Marque</label>
                <input type="text" name="brand" value={formData.brand} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-300">Saveur</label>
                <input type="text" name="flavor" value={formData.flavor} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1" />
            </div>
            
            {formData.unitType === 'weight' && (
                <div className="p-4 bg-gray-900 rounded-lg space-y-3 my-4 border border-cyan-500/30">
                    <h4 className="text-sm font-semibold text-cyan-400 uppercase">Calculateur de Prix au Kilo</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-300 mb-1">Quantité d'Achat (kg)</label>
                            <input 
                                type="text" 
                                name="quantityKg" 
                                value={calculatorValues.quantityKg} 
                                onChange={handleCalculatorChange} 
                                placeholder="Ex: 10" 
                                className="w-full bg-gray-700 border border-gray-600 rounded-md p-2" 
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-300 mb-1">Prix de Gros Total (DZD)</label>
                            <input 
                                type="text" 
                                name="totalWholesalePrice" 
                                value={calculatorValues.totalWholesalePrice} 
                                onChange={handleCalculatorChange} 
                                placeholder="Ex: 17500" 
                                className="w-full bg-gray-700 border border-gray-600 rounded-md p-2" 
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-300 mb-1">Prix de Vente Total (DZD)</label>
                            <input 
                                type="text" 
                                name="totalRetailPrice" 
                                value={calculatorValues.totalRetailPrice} 
                                onChange={handleCalculatorChange} 
                                placeholder="Ex: 25000" 
                                className="w-full bg-gray-700 border border-gray-600 rounded-md p-2" 
                            />
                        </div>
                    </div>
                </div>
            )}

             <div className="flex gap-4">
                <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-300">Prix de Gros (DZD{formData.unitType === 'weight' ? '/kg' : ''})</label>
                    <input type="number" name="wholesalePrice" value={formData.wholesalePrice} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1" required />
                </div>
                {formData.unitType === 'weight' ? (
                  <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-300">Prix de Vente (DZD/kg)</label>
                      <input type="number" name="pricePerKg" value={formData.pricePerKg} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1" required />
                  </div>
                ) : (
                  <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-300">Prix de Vente (DZD/unité)</label>
                      <input type="number" name="price" value={formData.price} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1" required />
                  </div>
                )}
            </div>
            <div className="flex gap-4">
              <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-300">Stock ({formData.unitType === 'weight' ? 'grammes' : 'unités'})</label>
                  <input type="number" name="stock" value={formData.stock} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1" required />
              </div>
               <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-300">Date d'expiration</label>
                  <input type="date" name="expiryDate" value={formData.expiryDate} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1" required />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-600 rounded-md hover:bg-gray-500 transition-all duration-200 transform hover:-translate-y-0.5">Annuler</button>
                <button type="submit" className="px-4 py-2 bg-cyan-500 text-white font-bold rounded-md hover:bg-cyan-400 transition-all duration-200 transform hover:-translate-y-0.5">Sauvegarder</button>
            </div>
        </form>
    );
};

const ProductsView: React.FC<ProductsViewProps> = ({ products, addProduct, updateProduct, deleteProduct, isAdmin, suppliers }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>(undefined);
  const [modalTitle, setModalTitle] = useState('Ajouter un Produit');
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'Tous'>('Tous');

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = 
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.flavor && product.flavor.toLowerCase().includes(searchTerm.toLowerCase()));
      
      // Robust category matching using a centralized cleaner
      const cleanedProductCat = cleanCategoryName(product.category);
      
      const matchesCategory = selectedCategory === 'Tous' || 
        cleanedProductCat === selectedCategory;
      
      return matchesSearch && matchesCategory;
    });
  }, [products, searchTerm, selectedCategory]);

  const openModalForNew = () => {
    if (!isAdmin) return;
    setEditingProduct(undefined);
    setModalTitle('Ajouter un Produit');
    setIsModalOpen(true);
  };

  const openModalForEdit = (product: Product) => {
    if (!isAdmin) return;
    setEditingProduct(product);
    setModalTitle('Modifier le Produit');
    setIsModalOpen(true);
  };
  
  const handleDuplicate = (product: Product) => {
    if (!isAdmin) return;
    const { id, ...productCopy } = product;
    setEditingProduct({
        ...productCopy,
        name: `${product.name} (Copie)`,
    } as Product);
    setModalTitle('Dupliquer le Produit');
    setIsModalOpen(true);
  };

  const handleSave = (productData: Omit<Product, 'id'> | Product) => {
    if ('id' in productData && productData.id) {
        updateProduct(productData as Product);
    } else {
        addProduct(productData);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="flex-1 p-6 bg-transparent text-white h-full overflow-y-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-bold font-oswald text-white flex items-center gap-3">
             <Icon className="w-8 h-8 text-cyan-500">{ICONS.products}</Icon>
             Gestion des Produits
          </h2>
          <p className="text-gray-400 text-sm mt-1">Gérez votre inventaire et vos stocks</p>
        </div>
        <button 
            onClick={openModalForNew} 
            disabled={!isAdmin}
            className="bg-cyan-500 text-white font-bold py-3 px-6 rounded-xl flex items-center gap-2 hover:bg-cyan-400 transition-all duration-200 shadow-lg shadow-cyan-500/20 transform hover:-translate-y-0.5 disabled:bg-gray-600 disabled:cursor-not-allowed disabled:transform-none"
            title={!isAdmin ? "Action réservée à l'administrateur" : ""}
        >
            <span className="text-xl">+</span> Ajouter un Produit
        </button>
      </div>

      {/* Search and Filters Bar */}
      <div className="flex flex-col lg:flex-row gap-4 mb-8 bg-gray-900/40 p-4 rounded-2xl border border-white/5 backdrop-blur-sm">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-gray-500">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </div>
          <input
            type="text"
            placeholder="Rechercher par nom, marque ou saveur..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-gray-800/50 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all placeholder:text-gray-600"
          />
        </div>
        
        <div className="flex overflow-x-auto pb-1 gap-2 lg:flex-wrap">
          <button
            onClick={() => setSelectedCategory('Tous')}
            className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
              selectedCategory === 'Tous' 
                ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20' 
                : 'bg-gray-800/50 text-gray-400 border border-white/5 hover:bg-gray-800 hover:text-white'
            }`}
          >
            Tous
          </button>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat 
                  ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20' 
                  : 'bg-gray-800/50 text-gray-400 border border-white/5 hover:bg-gray-800 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
          {filteredProducts.map(product => (
            <ProductCard 
              key={product.id}
              product={product}
              onEdit={openModalForEdit}
              onDelete={deleteProduct}
              onDuplicate={handleDuplicate}
              isAdmin={isAdmin}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center glass-card">
          <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mb-4 text-gray-600">
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="m21 21-4.3-4.3"/><circle cx="11" cy="11" r="8"/><path d="M11 8v6"/><path d="M8 11h6"/></svg>
          </div>
          <h3 className="text-xl font-bold text-gray-300">Aucun produit trouvé</h3>
          <p className="text-gray-500 mt-1">Essayez d'ajuster votre recherche ou vos filtres.</p>
        </div>
      )}

      {isAdmin && (
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={modalTitle}>
          <ProductForm product={editingProduct} suppliers={suppliers} onSave={handleSave} onCancel={() => setIsModalOpen(false)} />
        </Modal>
      )}
    </div>
  );
};

export default ProductsView;