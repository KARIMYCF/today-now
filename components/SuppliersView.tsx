import React, { useState } from 'react';
import type { Supplier, Purchase, PurchaseItem, Product } from '../types';
import Modal from './Modal';
import { ICONS } from '../constants';
import Icon from './Icon';

interface SuppliersViewProps {
  suppliers: Supplier[];
  addSupplier: (supplier: Omit<Supplier, 'id'>) => void;
  updateSupplier: (supplier: Supplier) => void;
  deleteSupplier: (supplierId: string) => void;
  isAdmin: boolean;
  products: Product[];
  purchases: Purchase[];
  addPurchase: (purchase: Omit<Purchase, 'id' | 'total'>) => void;
  updatePurchase: (purchase: Purchase) => void;
}


const AddPurchaseForm: React.FC<{
    products: Product[];
    onSubmit: (items: PurchaseItem[], date: string) => void;
}> = ({ products, onSubmit }) => {
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [items, setItems] = useState<PurchaseItem[]>([]);
    const [currentItem, setCurrentItem] = useState({ productId: '', quantity: 1, purchasePrice: 0 });

    const handleProductSelect = (productId: string) => {
        const product = products.find(p => p.id === productId);
        setCurrentItem({
            productId: productId,
            quantity: 1,
            purchasePrice: product?.wholesalePrice || 0,
        });
    };

    const handleAddItem = () => {
        if (!currentItem.productId || currentItem.quantity <= 0 || currentItem.purchasePrice < 0) {
            alert("Veuillez sélectionner un produit et entrer une quantité et un prix valides.");
            return;
        }
        const product = products.find(p => p.id === currentItem.productId);
        if (!product) return;

        setItems(prev => [...prev, { ...currentItem, productName: product.name }]);
        setCurrentItem({ productId: '', quantity: 1, purchasePrice: 0 });
    };

    const handleRemoveItem = (index: number) => {
        setItems(prev => prev.filter((_, i) => i !== index));
    };

    const total = items.reduce((sum, item) => sum + item.purchasePrice * item.quantity, 0);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(items, date);
    };

    return (
        <form onSubmit={handleSubmit}>
            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-300">Date de l'Achat</label>
                <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1" required />
            </div>
            
            {/* Form to add an item */}
            <div className="grid grid-cols-12 gap-2 p-3 border border-gray-700 rounded-lg mb-4">
                <div className="col-span-5">
                     <select value={currentItem.productId} onChange={(e) => handleProductSelect(e.target.value)} className="w-full h-full bg-gray-700 border border-gray-600 rounded-md p-2">
                        <option value="">-- Choisir un produit --</option>
                        {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                </div>
                <div className="col-span-2">
                     <input type="number" placeholder="Qté" value={currentItem.quantity} onChange={e => setCurrentItem(p=>({...p, quantity: parseInt(e.target.value,10) || 1}))} className="w-full h-full bg-gray-700 border border-gray-600 rounded-md p-2" />
                </div>
                <div className="col-span-3">
                     <input type="number" placeholder="Prix d'achat" value={currentItem.purchasePrice} onChange={e => setCurrentItem(p=>({...p, purchasePrice: parseFloat(e.target.value) || 0}))} className="w-full h-full bg-gray-700 border border-gray-600 rounded-md p-2" />
                </div>
                <div className="col-span-2">
                    <button type="button" onClick={handleAddItem} className="w-full h-full bg-cyan-500 text-white font-bold rounded-md hover:bg-cyan-400">+</button>
                </div>
            </div>

            {/* List of items added */}
            <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
                {items.map((item, index) => (
                    <div key={index} className="flex justify-between items-center bg-gray-700 p-2 rounded-md">
                        <span>{item.productName} (x{item.quantity}) @ {item.purchasePrice.toLocaleString('fr-DZ')} DZD</span>
                        <button type="button" onClick={() => handleRemoveItem(index)} className="text-red-500 hover:text-red-400">&times;</button>
                    </div>
                ))}
            </div>

            <div className="flex justify-between items-center mb-6">
                <span className="text-xl font-bold font-oswald">TOTAL</span>
                <span className="text-2xl font-bold text-cyan-400">{total.toLocaleString('fr-DZ')} DZD</span>
            </div>
            
            <div className="flex justify-end">
                <button type="submit" disabled={items.length === 0} className="px-4 py-2 bg-cyan-500 text-white font-bold rounded-md hover:bg-cyan-400 disabled:bg-gray-600">
                    Sauvegarder l'Achat
                </button>
            </div>
        </form>
    );
};


const PurchaseHistory: React.FC<{
    supplier: Supplier;
    purchases: Purchase[];
    products: Product[];
    onAddPurchase: (purchase: Omit<Purchase, 'id' | 'total'>) => void;
    updatePurchase: (purchase: Purchase) => void;
    isAdmin: boolean;
}> = ({ supplier, purchases, products, onAddPurchase, updatePurchase, isAdmin }) => {
    const [view, setView] = useState<'list' | 'add'>('list');
    const [editingPurchaseId, setEditingPurchaseId] = useState<string | null>(null);
    const [editedDate, setEditedDate] = useState('');

    const handleEditClick = (purchase: Purchase) => {
        setEditingPurchaseId(purchase.id);
        setEditedDate(purchase.date);
    };

    const handleCancelEdit = () => {
        setEditingPurchaseId(null);
    };

    const handleSaveEdit = () => {
        if (!editingPurchaseId) return;
        const purchaseToUpdate = purchases.find(p => p.id === editingPurchaseId);
        if (purchaseToUpdate && editedDate) {
            updatePurchase({ ...purchaseToUpdate, date: editedDate });
        }
        setEditingPurchaseId(null);
    };

    if (view === 'add') {
        return (
            <div>
                 <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold font-oswald">Nouvel Achat</h3>
                    <button onClick={() => setView('list')} className="text-sm text-cyan-400 hover:underline">&larr; Retour à l'historique</button>
                </div>
                <AddPurchaseForm products={products} onSubmit={(items, date) => {
                    onAddPurchase({ supplierId: supplier.id, date, items });
                    setView('list');
                }} />
            </div>
        );
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                 <h3 className="text-xl font-bold font-oswald">Historique des Achats</h3>
                 {isAdmin && <button onClick={() => setView('add')} className="px-4 py-2 bg-cyan-500 text-white font-bold rounded-md hover:bg-cyan-400 text-sm">+ Nouvel Achat</button>}
            </div>
             <div className="glass-card overflow-hidden max-h-96 overflow-y-auto">
                 <table className="w-full text-left">
                   <thead className="bg-gray-800 uppercase text-sm text-gray-400 font-oswald sticky top-0">
                     <tr>
                       <th className="p-3">Date</th>
                       <th className="p-3">Produits</th>
                       <th className="p-3">Total</th>
                       <th className="p-3 w-28 text-center">Actions</th>
                     </tr>
                   </thead>
                   <tbody>
                    {purchases.length > 0 ? purchases.map(purchase => (
                       <tr key={purchase.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                         <td className="p-3 align-top">
                           {editingPurchaseId === purchase.id ? (
                                <input
                                    type="date"
                                    value={editedDate}
                                    onChange={e => setEditedDate(e.target.value)}
                                    className="bg-gray-900 border border-gray-600 rounded-md p-1 w-full"
                                />
                            ) : (
                                new Date(purchase.date).toLocaleDateString('fr-FR')
                            )}
                         </td>
                         <td className="p-3">
                             <ul className="space-y-1 text-sm">
                                {purchase.items.map((item, idx) => (
                                    <li key={idx}>
                                        {item.productName} 
                                        <span className="text-gray-400"> (x{item.quantity} @ {item.purchasePrice.toLocaleString('fr-DZ')} DZD)</span>
                                    </li>
                                ))}
                            </ul>
                         </td>
                         <td className="p-3 font-bold text-cyan-400 align-top">{purchase.total.toLocaleString('fr-DZ')} DZD</td>
                         <td className="p-3 align-top text-center">
                            {editingPurchaseId === purchase.id ? (
                                <div className="flex items-center justify-center gap-2">
                                    <button onClick={handleSaveEdit} className="text-green-400 hover:text-green-300 transition-colors p-1 rounded-md bg-gray-700 hover:bg-gray-600" title="Sauvegarder">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                                    </button>
                                    <button onClick={handleCancelEdit} className="text-red-400 hover:text-red-300 transition-colors p-1 rounded-md bg-gray-700 hover:bg-gray-600" title="Annuler">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.607a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                                    </button>
                                </div>
                            ) : (
                                isAdmin && (
                                    <button
                                        onClick={() => handleEditClick(purchase)}
                                        className="text-gray-400 hover:text-white transition-colors p-1"
                                        title="Modifier la date"
                                    >
                                        <Icon className="w-5 h-5">{ICONS.edit}</Icon>
                                    </button>
                                )
                            )}
                         </td>
                       </tr>
                     )) : (
                        <tr>
                            <td colSpan={4} className="text-center p-6 text-gray-400">Aucun achat enregistré pour ce fournisseur.</td>
                        </tr>
                     )}
                   </tbody>
                 </table>
              </div>
        </div>
    );
};


const SupplierForm: React.FC<{ supplier?: Supplier; onSave: (supplier: any) => void; onCancel: () => void; }> = ({ supplier, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        name: supplier?.name || '',
        contactName: supplier?.contactName || '',
        phone: supplier?.phone || '',
        email: supplier?.email || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-300">Nom du Fournisseur</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1" required />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-300">Nom du Contact</label>
                <input type="text" name="contactName" value={formData.contactName} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-300">Contact (Téléphone)</label>
                <input type="text" name="phone" value={formData.phone} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-300">Email</label>
                <input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1" />
            </div>
            <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-600 rounded-md hover:bg-gray-500 transition-all duration-200 transform hover:-translate-y-0.5">Annuler</button>
                <button type="submit" className="px-4 py-2 bg-cyan-500 text-white font-bold rounded-md hover:bg-cyan-400 transition-all duration-200 transform hover:-translate-y-0.5">Sauvegarder</button>
            </div>
        </form>
    );
};

const SuppliersView: React.FC<SuppliersViewProps> = ({ suppliers, addSupplier, updateSupplier, deleteSupplier, isAdmin, products, purchases, addPurchase, updatePurchase }) => {
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | undefined>(undefined);

  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);


  const openModalForNew = () => {
    if (!isAdmin) return;
    setEditingSupplier(undefined);
    setIsFormModalOpen(true);
  };

  const openModalForEdit = (supplier: Supplier) => {
    if (!isAdmin) return;
    setEditingSupplier(supplier);
    setIsFormModalOpen(true);
  };
  
  const openHistoryModal = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setIsHistoryModalOpen(true);
  };

  const handleSave = (supplierData: Omit<Supplier, 'id'> | Supplier) => {
    if ('id' in supplierData && supplierData.id) {
        updateSupplier(supplierData as Supplier);
    } else {
        addSupplier(supplierData);
    }
    setIsFormModalOpen(false);
  };

  return (
    <div className="flex-1 p-6 bg-transparent text-white h-full overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold font-oswald">Gestion des Fournisseurs</h2>
        <button 
            onClick={openModalForNew} 
            disabled={!isAdmin}
            className="bg-cyan-500 text-white font-bold py-2 px-4 rounded-lg flex items-center gap-2 hover:bg-cyan-400 transition-all duration-200 transform hover:-translate-y-0.5 disabled:bg-gray-600 disabled:cursor-not-allowed disabled:transform-none"
            title={!isAdmin ? "Action réservée à l'administrateur" : ""}
        >
          + Ajouter un Fournisseur
        </button>
      </div>

      <div className="glass-card overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-800 uppercase text-sm text-gray-400 font-oswald">
            <tr>
              <th className="p-4">Nom du Fournisseur</th>
              <th className="p-4">Contact (Téléphone)</th>
              <th className="p-4">Email</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.map(supplier => (
              <tr key={supplier.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                <td className="p-4 font-semibold">{supplier.name}<br/><span className="font-normal text-sm text-gray-400">{supplier.contactName}</span></td>
                <td className="p-4 text-gray-300">{supplier.phone}</td>
                <td className="p-4 text-gray-300">{supplier.email}</td>
                <td className="p-4">
                  <div className="flex gap-4">
                    <button onClick={() => openHistoryModal(supplier)} className="text-gray-400 transition-all duration-200 hover:text-cyan-400 transform hover:-translate-y-0.5" title="Historique des achats"><Icon>{ICONS.history}</Icon></button>
                    <button onClick={() => openModalForEdit(supplier)} className={`text-gray-400 transition-all duration-200 ${isAdmin ? 'hover:text-white transform hover:-translate-y-0.5' : 'cursor-not-allowed opacity-50'}`} disabled={!isAdmin}><Icon>{ICONS.edit}</Icon></button>
                    <button onClick={() => deleteSupplier(supplier.id)} className={`text-gray-400 transition-all duration-200 ${isAdmin ? 'hover:text-red-500 transform hover:-translate-y-0.5' : 'cursor-not-allowed opacity-50'}`} disabled={!isAdmin}><Icon>{ICONS.delete}</Icon></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {isAdmin && <Modal isOpen={isFormModalOpen} onClose={() => setIsFormModalOpen(false)} title={editingSupplier ? 'Modifier le Fournisseur' : 'Ajouter un Fournisseur'}>
        <SupplierForm supplier={editingSupplier} onSave={handleSave} onCancel={() => setIsFormModalOpen(false)} />
      </Modal>}

      <Modal isOpen={isHistoryModalOpen} onClose={() => setIsHistoryModalOpen(false)} title={`Achats chez ${selectedSupplier?.name}`} size="4xl">
        {selectedSupplier && (
            <PurchaseHistory 
                supplier={selectedSupplier}
                purchases={purchases.filter(p => p.supplierId === selectedSupplier.id)}
                products={products}
                onAddPurchase={(purchaseData) => {
                    addPurchase(purchaseData);
                }}
                updatePurchase={updatePurchase}
                isAdmin={isAdmin}
            />
        )}
      </Modal>

    </div>
  );
};

export default SuppliersView;
