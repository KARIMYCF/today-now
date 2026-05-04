import React, { useState, useMemo } from 'react';
import type { Sale } from '../types';
import { ICONS } from '../constants';
import Icon from './Icon';

interface SalesViewProps {
  sales: Sale[];
  updateSale: (sale: Sale) => void;
  deleteSale: (saleId: string) => void;
  isAdmin: boolean;
  printReceipt: (sale: Sale) => void;
}

const SalesView: React.FC<SalesViewProps> = ({ sales, updateSale, deleteSale, isAdmin, printReceipt }) => {
  const [editingSaleId, setEditingSaleId] = useState<string | null>(null);
  const [editedDate, setEditedDate] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredSales = useMemo(() => {
    if (!searchTerm) return sales;
    const term = searchTerm.toLowerCase();
    return sales.filter(sale => 
      (sale.clientName || 'anonyme').toLowerCase().includes(term) ||
      sale.items.some(item => item.name.toLowerCase().includes(term)) ||
      sale.id.toLowerCase().includes(term)
    );
  }, [sales, searchTerm]);

  const handleEditClick = (sale: Sale) => {
    setEditingSaleId(sale.id);
    const saleDate = new Date(sale.date);
    const timezoneOffset = saleDate.getTimezoneOffset() * 60000;
    const localDate = new Date(saleDate.getTime() - timezoneOffset);
    const formattedDate = localDate.toISOString().slice(0, 16);
    setEditedDate(formattedDate);
  };

  const handleCancelEdit = () => {
    setEditingSaleId(null);
  };

  const handleSaveEdit = (saleToUpdate: Sale) => {
    if (!editingSaleId) return;
    const newIsoDate = new Date(editedDate).toISOString();
    updateSale({ ...saleToUpdate, date: newIsoDate });
    setEditingSaleId(null);
  };

  const groupedSales = filteredSales.reduce((acc, sale) => {
    const saleDate = new Date(sale.date).toISOString().split('T')[0]; // YYYY-MM-DD
    if (!acc[saleDate]) {
      acc[saleDate] = [];
    }
    acc[saleDate].push(sale);
    return acc;
  }, {} as Record<string, Sale[]>);

  const sortedDates = Object.keys(groupedSales).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  const formatDateHeader = (dateString: string) => {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    
    const todayStr = today.toISOString().split('T')[0];
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (dateString === todayStr) return "Aujourd'hui";
    if (dateString === yesterdayStr) return "Hier";

    const [year, month, day] = dateString.split('-').map(Number);
    const saleDate = new Date(year, month - 1, day);

    return saleDate.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="flex-1 p-6 bg-transparent text-white h-full overflow-y-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h2 className="text-3xl font-bold font-oswald tracking-tight">Historique des Ventes</h2>
          <div className="relative w-full sm:w-80">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-gray-500">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              </div>
              <input
                type="text"
                placeholder="Client, produit ou transaction..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-800/50 border border-white/10 rounded-xl pl-10 pr-4 py-2 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all placeholder:text-gray-600"
              />
          </div>
      </div>
      
      {sortedDates.length > 0 ? sortedDates.map(date => (
        <div key={date} className="mb-8">
            <h3 className="text-xl font-oswald text-gray-400 border-b border-gray-700 pb-2 mb-4">
                {formatDateHeader(date)}
            </h3>
            <div className="glass-card overflow-hidden border border-white/5 shadow-xl">
                <table className="w-full text-left">
                  <thead className="bg-gray-800/80 uppercase text-xs text-gray-500 font-oswald tracking-widest">
                    <tr>
                      <th className="p-4">Heure</th>
                      <th className="p-4">ID Transaction</th>
                      <th className="p-4">Client</th>
                      <th className="p-4">Produits</th>
                      <th className="p-4">Total Vendu</th>
                      <th className="p-4">Bénéfice</th>
                      <th className="p-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupedSales[date].map(sale => (
                      <tr key={sale.id} className="border-b border-gray-800 last:border-b-0 hover:bg-gray-800/40 transition-colors">
                        <td className="p-4 font-medium">
                           {editingSaleId === sale.id ? (
                                <input
                                    type="datetime-local"
                                    value={editedDate}
                                    onChange={e => setEditedDate(e.target.value)}
                                    className="bg-gray-900 border border-gray-600 rounded-lg p-2 w-full text-sm outline-none focus:border-cyan-500 transition-colors"
                                />
                            ) : (
                                new Date(sale.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
                            )}
                        </td>
                        <td className="p-4 font-mono text-gray-500 text-xs">#{sale.id.slice(-6).toUpperCase()}</td>
                        <td className="p-4">
                            <div className="font-semibold text-gray-200">{sale.clientName || 'Anonyme'}</div>
                        </td>
                        <td className="p-4">
                             <div className="flex flex-wrap gap-1">
                                {sale.items.map(item => (
                                    <span key={`${sale.id}-${item.id}`} className="inline-flex items-center px-2 py-0.5 rounded text-[10px] bg-gray-800 text-gray-300 border border-white/5 whitespace-nowrap">
                                        {item.name} <span className="ml-1 text-cyan-400 font-bold">x{item.quantity}</span>
                                    </span>
                                ))}
                            </div>
                        </td>
                        <td className="p-4 font-bold text-cyan-400">{Math.round(sale.total).toLocaleString('fr-DZ')} DZD</td>
                        <td className="p-4 font-bold text-green-400">{Math.round(sale.profit).toLocaleString('fr-DZ')} DZD</td>
                        <td className="p-4">
                           {editingSaleId === sale.id ? (
                                <div className="flex items-center justify-start gap-2">
                                    <button onClick={() => handleSaveEdit(sale)} className="text-green-400 hover:text-green-300 transition-colors p-2 rounded-lg bg-gray-900 border border-green-500/30 hover:border-green-500/60" title="Sauvegarder">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                                    </button>
                                    <button onClick={handleCancelEdit} className="text-red-400 hover:text-red-300 transition-colors p-2 rounded-lg bg-gray-900 border border-red-500/30 hover:border-red-500/60" title="Annuler">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.607a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                                    </button>
                                </div>
                            ) : (
                                <div className="flex gap-2">
                                    <button 
                                      onClick={() => printReceipt(sale)}
                                      className="p-2 text-gray-400 hover:text-cyan-400 transition-all hover:bg-gray-800 rounded-lg border border-transparent hover:border-white/10"
                                      title="Imprimer le reçu"
                                    >
                                      <Icon className="w-5 h-5">{ICONS.print}</Icon>
                                    </button>
                                    <button 
                                      onClick={() => handleEditClick(sale)}
                                      className={`p-2 text-gray-400 transition-all rounded-lg border border-transparent ${isAdmin ? 'hover:text-white hover:bg-gray-800 hover:border-white/10' : 'cursor-not-allowed opacity-50'}`}
                                      disabled={!isAdmin}
                                      title="Modifier la date"
                                    >
                                      <Icon className="w-5 h-5">{ICONS.edit}</Icon>
                                    </button>
                                    <button 
                                      onClick={() => deleteSale(sale.id)} 
                                      className={`p-2 text-gray-400 transition-all rounded-lg border border-transparent ${isAdmin ? 'hover:text-red-500 hover:bg-red-500/10 hover:border-red-500/20' : 'cursor-not-allowed opacity-50'}`}
                                      disabled={!isAdmin}
                                      title={!isAdmin ? "Action réservée à l'administrateur" : "Supprimer"}
                                    >
                                        <Icon className="w-5 h-5">{ICONS.delete}</Icon>
                                    </button>
                                </div>
                            )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
        </div>
      )) : (
          <div className="flex flex-col items-center justify-center py-24 glass-card border border-dashed border-white/10 bg-gray-900/10 rounded-2xl">
              <div className="p-6 bg-gray-800/50 rounded-full mb-6">
                <Icon className="w-12 h-12 text-gray-600">{ICONS.pos}</Icon>
              </div>
              <p className="text-gray-400 font-oswald text-xl uppercase tracking-widest font-bold">Aucune vente enregistrée</p>
              <p className="text-gray-600 mt-2">Commencez à vendre pour voir l'historique ici.</p>
          </div>
      )}
    </div>
  );
};

export default SalesView;