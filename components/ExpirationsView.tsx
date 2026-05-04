
import React from 'react';
import type { Product } from '../types';

interface ExpirationsViewProps {
  products: Product[];
}

const ExpirationsView: React.FC<ExpirationsViewProps> = ({ products }) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const sixtyDaysFromNow = new Date();
  sixtyDaysFromNow.setDate(today.getDate() + 60);

  const expiringSoon = products.filter(p => {
    const expiryDate = new Date(p.expiryDate);
    return expiryDate >= today && expiryDate <= sixtyDaysFromNow;
  }).sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());

  const expired = products.filter(p => new Date(p.expiryDate) < today)
    .sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());

  const ProductTable: React.FC<{products: Product[], title: string, titleColor: string}> = ({products, title, titleColor}) => (
     <div className="glass-card p-6 mb-8">
        <h3 className={`text-2xl font-bold font-oswald mb-4 ${titleColor}`}>{title}</h3>
         <div className="overflow-hidden">
             <table className="w-full text-left">
               <thead className="bg-gray-800 uppercase text-sm text-gray-400 font-oswald">
                 <tr>
                   <th className="p-4">Produit</th>
                   <th className="p-4">Stock</th>
                   <th className="p-4">Date d'expiration</th>
                 </tr>
               </thead>
               <tbody>
                 {products.length > 0 ? (
                    products.map(product => (
                       <tr key={product.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                         <td className="p-4 font-semibold">{product.name} <span className="text-gray-400 font-normal">({product.brand})</span></td>
                         <td className="p-4 font-bold text-gray-300">{product.stock}</td>
                         <td className={`p-4 font-bold ${titleColor}`}>{new Date(product.expiryDate).toLocaleDateString('fr-FR')}</td>
                       </tr>
                     ))
                 ) : (
                    <tr>
                        <td colSpan={3} className="p-4 text-center text-gray-400">Aucun produit dans cette catégorie.</td>
                    </tr>
                 )}
               </tbody>
             </table>
         </div>
      </div>
  );

  return (
    <div className="flex-1 p-6 bg-transparent text-white h-full overflow-y-auto">
      <h2 className="text-3xl font-bold font-oswald mb-6">Suivi des Expirations</h2>
      <ProductTable products={expiringSoon} title="Produits Bientôt Expirés (dans les 60 jours)" titleColor="text-yellow-400" />
      <ProductTable products={expired} title="Produits Expirés" titleColor="text-red-400" />
    </div>
  );
};

export default ExpirationsView;