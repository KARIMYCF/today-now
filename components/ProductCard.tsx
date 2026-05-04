import React, { useState } from 'react';
import type { Product } from '../types';
import { cleanCategoryName } from '../constants';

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

const ExpiryBadge: React.FC<{ status: 'expired' | 'soon' | 'valid' }> = React.memo(({ status }) => {
    if (status === 'expired') return <span className="text-xs bg-red-500 text-white font-bold px-2 py-1 rounded-full">Expiré</span>;
    if (status === 'soon') return <span className="text-xs bg-yellow-500 text-black font-bold px-2 py-1 rounded-full">Bientôt expiré</span>;
    return null;
});

interface ProductCardProps {
    product: Product;
    onClick?: () => void;
    onEdit?: (product: Product) => void;
    onDelete?: (productId: string) => void;
    onDuplicate?: (product: Product) => void;
    isAdmin?: boolean;
}

const ProductCard: React.FC<ProductCardProps> = React.memo(({ 
    product, 
    onClick, 
    onEdit, 
    onDelete, 
    onDuplicate,
    isAdmin = false 
}) => {
    const [isClicked, setIsClicked] = useState(false);
    
    const expiryStatus = getExpiryStatus(product.expiryDate);
    const isExpired = expiryStatus === 'expired';
    const isWeight = product.unitType === 'weight';
    const stockIsLow = product.stock < (isWeight ? 20000 : 20);

    const handleClick = () => {
        if (onClick) {
            if (isExpired) return;
            setIsClicked(true);
            onClick();
            setTimeout(() => setIsClicked(false), 300); // Duration of the animation
        }
    };

    return (
      <div 
        className={`glass-card flex flex-col overflow-hidden shadow-lg border border-white/5 group ${isExpired ? 'opacity-60' : 'hover:bg-white/5 transition-colors duration-200'} ${onClick ? 'cursor-pointer' : ''} ${isClicked ? 'product-clicked' : ''}`} 
        onClick={handleClick}
      >
          <div className="relative">
              <img 
                  src={product.image || 'https://placehold.co/400x400/1F2937/FFFFFF?text=Produit'} 
                  alt={product.name} 
                  className="w-full h-44 object-cover bg-gray-700"
              />
              <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
                  <ExpiryBadge status={expiryStatus} />
                  {isWeight && (
                      <span className="text-[10px] bg-cyan-600 text-white font-bold px-2 py-0.5 rounded-full uppercase">Au Poids</span>
                  )}
              </div>
              
              {/* Management Actions Overlay */}
              {(onEdit || onDelete || onDuplicate) && isAdmin && (
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                      {onEdit && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); onEdit(product); }}
                            className="p-2 bg-white/20 hover:bg-white/40 backdrop-blur-md rounded-full text-white transition-colors"
                            title="Modifier"
                          >
                              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                          </button>
                      )}
                      {onDuplicate && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); onDuplicate(product); }}
                            className="p-2 bg-white/20 hover:bg-white/40 backdrop-blur-md rounded-full text-white transition-colors"
                            title="Dupliquer"
                          >
                              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                          </button>
                      )}
                      {onDelete && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); onDelete(product.id); }}
                            className="p-2 bg-white/20 hover:bg-red-500/60 backdrop-blur-md rounded-full text-white transition-colors"
                            title="Supprimer"
                          >
                              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                          </button>
                      )}
                  </div>
              )}
          </div>

          <div className="p-4 flex flex-col flex-grow">
              <div className="mb-3">
                  <h3 className="text-base font-bold font-oswald mb-0.5 leading-tight text-white line-clamp-1">{product.name}</h3>
                  <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider font-semibold">
                      <span className="text-cyan-400">{product.brand}</span>
                      {product.flavor && (
                          <>
                              <span className="text-gray-600">•</span>
                              <span className="text-gray-400">{product.flavor}</span>
                          </>
                      )}
                  </div>
              </div>

              <div className="mt-auto space-y-3">
                  <div className="flex justify-between items-end">
                      <div className="flex flex-col">
                          <span className="text-[10px] text-gray-500 uppercase font-bold">Prix</span>
                          <p className="text-lg font-bold text-cyan-400">
                            {isWeight 
                                ? `${Math.round(product.pricePerKg || 0).toLocaleString('fr-DZ')} DZD/kg` 
                                : `${Math.round(product.price).toLocaleString('fr-DZ')} DZD`
                            }
                          </p>
                      </div>
                      <div className="flex flex-col items-end">
                          <span className="text-[10px] text-gray-500 uppercase font-bold text-right">Stock</span>
                          <div className={`font-bold text-sm ${stockIsLow ? 'text-red-400' : 'text-green-400'}`}>
                            {Math.round(product.stock).toLocaleString('fr-FR')}{isWeight ? 'g' : ''}
                          </div>
                      </div>
                  </div>
                  
                  <div className="pt-2 border-t border-gray-800 flex justify-between items-center text-[10px]">
                      <span className="text-gray-500">EXP: {new Date(product.expiryDate).toLocaleDateString('fr-FR')}</span>
                      <span className="bg-gray-800 text-gray-400 px-2 py-0.5 rounded uppercase font-bold tracking-tighter">
                          {cleanCategoryName(product.category)}
                      </span>
                  </div>
              </div>
          </div>
      </div>
    );
});

export default ProductCard;
