import React, { useState } from 'react';
import type { Expense, ExpenseCategory, Partner } from '../types';
import Modal from './Modal';
import { EXPENSE_CATEGORIES, ICONS } from '../constants';
import Icon from './Icon';

interface ExpensesViewProps {
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  updateExpense: (expense: Expense) => void;
  deleteExpense: (expenseId: string) => void;
  isAdmin: boolean;
}

const ExpenseForm: React.FC<{ expense?: Expense; onSave: (expense: any) => void; onCancel: () => void; }> = ({ expense, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        description: expense?.description || '',
        category: expense?.category || EXPENSE_CATEGORIES[0],
        date: expense?.date || new Date().toISOString().split('T')[0],
        amount: expense?.amount || 0,
        partner: expense?.partner || 'Magasin',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        
        let processedValue: string | number = value;
        if (name === 'amount') {
           processedValue = parseFloat(value);
           if (isNaN(processedValue)) processedValue = 0;
        }

        const newFormData = { ...formData, [name]: processedValue };

        if (name === 'category') {
            if (value === 'Retrait Partenaire') {
                newFormData.partner = 'Karim'; // Default to Karim when category is switched to withdrawal
            } else {
                newFormData.partner = 'Magasin';
            }
        }
        
        setFormData(newFormData);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
         <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-300">Description</label>
                <input type="text" name="description" value={formData.description} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1" required />
            </div>
            <div className="flex gap-4">
                <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-300">Catégorie</label>
                    <select name="category" value={formData.category} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1">
                        {EXPENSE_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                </div>
                 <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-300">Date</label>
                    <input type="date" name="date" value={formData.date} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1" required />
                </div>
            </div>

            {formData.category === 'Retrait Partenaire' && (
                <div>
                    <label className="block text-sm font-medium text-gray-300">Partenaire</label>
                    <select name="partner" value={formData.partner} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1">
                        <option value="Karim">Karim</option>
                        <option value="Aimad">Aimad</option>
                    </select>
                </div>
            )}

            <div>
                <label className="block text-sm font-medium text-gray-300">Montant (DZD)</label>
                <input type="number" name="amount" value={formData.amount} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1" required />
            </div>
            <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-600 rounded-md hover:bg-gray-500 transition-all duration-200 transform hover:-translate-y-0.5">Annuler</button>
                <button type="submit" className="px-4 py-2 bg-cyan-500 text-white font-bold rounded-md hover:bg-cyan-400 transition-all duration-200 transform hover:-translate-y-0.5">Sauvegarder</button>
            </div>
        </form>
    );
};

const ExpensesView: React.FC<ExpensesViewProps> = ({ expenses, addExpense, updateExpense, deleteExpense, isAdmin }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | undefined>(undefined);
  const [selectedFilterCategory, setSelectedFilterCategory] = useState<ExpenseCategory | 'All'>('All');

  const today = new Date();
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
  const todayISO = today.toISOString().split('T')[0];

  const [startDate, setStartDate] = useState(firstDayOfMonth);
  const [endDate, setEndDate] = useState(todayISO);

  const resetToAllTime = () => {
    setStartDate('2020-01-01'); // Early date to cover all records
    setEndDate(todayISO);
  };

  const filteredExpenses = React.useMemo(() => {
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    return expenses
      .filter(e => {
        const expenseDate = new Date(e.date);
        const matchesDate = expenseDate >= start && expenseDate <= end;
        const matchesCategory = selectedFilterCategory === 'All' || e.category === selectedFilterCategory;
        return matchesDate && matchesCategory;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [expenses, selectedFilterCategory, startDate, endDate]);

  const categoryTotals = React.useMemo(() => {
    const totals: Record<string, number> = {};
    
    // We want to calculate totals for ALL categories in the filtered date range, 
    // regardless of the selectedFilterCategory state, but usually users want it 
    // to reflect current applied filters. However, "summary by category" implies breakdown.
    // So I will calculate it for the date range only.
    
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    expenses.forEach(e => {
        const expenseDate = new Date(e.date);
        if (expenseDate >= start && expenseDate <= end) {
            totals[e.category] = (totals[e.category] || 0) + e.amount;
        }
    });

    return totals;
  }, [expenses, startDate, endDate]);

  const openModalForNew = () => {
    if (!isAdmin) return;
    setEditingExpense(undefined);
    setIsModalOpen(true);
  };

  const openModalForEdit = (expense: Expense) => {
    if (!isAdmin) return;
    setEditingExpense(expense);
    setIsModalOpen(true);
  };
  
  const handleSave = (expenseData: Omit<Expense, 'id'> | Expense) => {
    if ('id' in expenseData && expenseData.id) {
        updateExpense(expenseData as Expense);
    } else {
        addExpense(expenseData);
    }
    setIsModalOpen(false);
  };

  const karimExpenses = expenses.filter(e => e.partner === 'Karim').sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const aimadExpenses = expenses.filter(e => e.partner === 'Aimad').sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const karimTotal = karimExpenses.reduce((sum, e) => sum + e.amount, 0);
  const aimadTotal = aimadExpenses.reduce((sum, e) => sum + e.amount, 0);

  const PartnerExpenseTable: React.FC<{ expenses: Expense[], total: number }> = ({ expenses, total }) => (
    <div className="glass-card overflow-hidden">
        <div className="max-h-96 overflow-y-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-800 uppercase text-sm text-gray-400 font-oswald sticky top-0">
                <tr>
                  <th className="p-3">Date</th>
                  <th className="p-3">Description</th>
                  <th className="p-3 text-right">Montant</th>
                </tr>
              </thead>
              <tbody>
                {expenses.length > 0 ? expenses.map(expense => (
                  <tr key={expense.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                    <td className="p-3 text-gray-300">{new Date(expense.date).toLocaleDateString('fr-FR')}</td>
                    <td className="p-3">{expense.description}</td>
                    <td className="p-3 text-right font-bold text-cyan-400">{expense.amount.toLocaleString('fr-DZ')} DZD</td>
                  </tr>
                )) : (
                    <tr>
                        <td colSpan={3} className="p-4 text-center text-gray-400">Aucune opération enregistrée.</td>
                    </tr>
                )}
              </tbody>
            </table>
        </div>
        <div className="bg-gray-800 p-3 flex justify-between items-center">
            <span className="font-bold text-right uppercase">Total</span>
            <span className="font-bold text-lg text-cyan-400">{total.toLocaleString('fr-DZ')} DZD</span>
        </div>
    </div>
  );

  return (
    <div className="flex-1 p-6 bg-transparent text-white h-full overflow-y-auto">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 mb-6">
        <h2 className="text-3xl font-bold font-oswald">Gestion des Dépenses</h2>
        <div className="flex flex-wrap gap-4 items-center">
            {/* Date Range Picker */}
            <div className="flex items-center gap-3 bg-gray-900/60 p-2 rounded-xl border border-white/5 backdrop-blur-sm">
                <button 
                    onClick={resetToAllTime}
                    className="px-3 py-1 bg-gray-800 hover:bg-gray-700 text-cyan-400 text-[10px] font-bold rounded uppercase transition-colors border border-cyan-500/30"
                >
                    Tout
                </button>
                <div className="h-4 w-[1px] bg-gray-700 mx-1"></div>
                <div className="flex items-center gap-2">
                    <label className="text-[10px] uppercase font-bold text-gray-500">Du</label>
                    <input 
                        type="date" 
                        value={startDate} 
                        onChange={e => setStartDate(e.target.value)}
                        className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <label className="text-[10px] uppercase font-bold text-gray-500">Au</label>
                    <input 
                        type="date" 
                        value={endDate} 
                        onChange={e => setEndDate(e.target.value)}
                        className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500"
                    />
                </div>
            </div>

            <div className="flex bg-gray-900/60 p-1 rounded-xl border border-white/5 backdrop-blur-sm">
                <button 
                  onClick={() => setSelectedFilterCategory('All')} 
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${selectedFilterCategory === 'All' ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20' : 'text-gray-400 hover:text-white'}`}
                >
                  Tous
                </button>
                {EXPENSE_CATEGORIES.map(cat => (
                   <button 
                    key={cat}
                    onClick={() => setSelectedFilterCategory(cat)} 
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${selectedFilterCategory === cat ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20' : 'text-gray-400 hover:text-white'}`}
                  >
                    {cat}
                  </button>
                ))}
            </div>
            <button 
                onClick={openModalForNew} 
                disabled={!isAdmin}
                className="bg-cyan-500 text-white font-bold py-2.5 px-6 rounded-xl flex items-center gap-2 hover:bg-cyan-400 transition-all duration-200 shadow-lg shadow-cyan-500/20 disabled:bg-gray-600 disabled:cursor-not-allowed"
            >
                <Icon className="w-4 h-4">{ICONS.pos}</Icon>
                Nouveau
            </button>
        </div>
      </div>

      {/* Category Summary Section */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 mb-8">
          {EXPENSE_CATEGORIES.map(cat => (
              <div key={cat} className={`glass-card p-4 border-l-4 ${categoryTotals[cat] ? 'border-cyan-500' : 'border-gray-700 opacity-50'}`}>
                  <p className="text-[10px] uppercase font-bold text-gray-400 mb-1 truncate">{cat}</p>
                  <p className="text-lg font-bold text-white">{(categoryTotals[cat] || 0).toLocaleString('fr-DZ')} <span className="text-xs text-cyan-500">DZD</span></p>
              </div>
          ))}
          <div className="glass-card p-4 border-l-4 border-white/20 bg-white/5">
              <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Total Période</p>
              <p className="text-lg font-bold text-cyan-400">
                {Object.values(categoryTotals).reduce((a, b) => a + b, 0).toLocaleString('fr-DZ')} <span className="text-xs">DZD</span>
              </p>
          </div>
      </div>

       <div className="glass-card overflow-hidden">
         <table className="w-full text-left">
           <thead className="bg-gray-800 uppercase text-sm text-gray-400 font-oswald">
             <tr>
               <th className="p-4">Date</th>
               <th className="p-4">Description</th>
               <th className="p-4">Catégorie</th>
               <th className="p-4">Partenaire</th>
               <th className="p-4">Montant</th>
               <th className="p-4">Actions</th>
             </tr>
           </thead>
           <tbody>
             {filteredExpenses.length > 0 ? filteredExpenses.map(expense => (
                   <tr key={expense.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                     <td className="p-4 text-gray-300">{new Date(expense.date).toLocaleDateString('fr-FR')}</td>
                     <td className="p-4 font-semibold">{expense.description}</td>
                     <td className="p-4 text-gray-400">
                        <span className="px-2 py-1 rounded-full bg-gray-800 text-[10px] text-gray-400 border border-white/5 uppercase font-bold">
                            {expense.category}
                        </span>
                     </td>
                     <td className="p-4 text-gray-400 text-sm">{expense.partner === 'Magasin' ? 'Général' : expense.partner}</td>
                     <td className="p-4 text-cyan-400 font-bold">{expense.amount.toLocaleString('fr-DZ')} DZD</td>
                     <td className="p-4">
                       <div className="flex gap-3">
                         <button onClick={() => openModalForEdit(expense)} className={`text-gray-400 transition-all duration-200 ${isAdmin ? 'hover:text-white transform hover:-translate-y-0.5' : 'cursor-not-allowed opacity-50'}`} disabled={!isAdmin}><Icon className="w-5 h-5">{ICONS.edit}</Icon></button>
                         <button onClick={() => deleteExpense(expense.id)} className={`text-gray-400 transition-all duration-200 ${isAdmin ? 'hover:text-red-500 transform hover:-translate-y-0.5' : 'cursor-not-allowed opacity-50'}`} disabled={!isAdmin}><Icon className="w-5 h-5">{ICONS.delete}</Icon></button>
                       </div>
                     </td>
                   </tr>
                )) : (
                   <tr>
                       <td colSpan={6} className="p-12 text-center text-gray-500 italic">
                           Aucune dépense trouvée dans cette catégorie.
                       </td>
                   </tr>
                )}
           </tbody>
         </table>
      </div>

       <div className="mt-12">
            <h2 className="text-2xl font-bold font-oswald mb-4">Suivi Financier des Partenaires</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                    <h3 className="text-xl font-oswald mb-3 text-cyan-400">Karim</h3>
                    <PartnerExpenseTable expenses={karimExpenses} total={karimTotal} />
                </div>
                <div>
                    <h3 className="text-xl font-oswald mb-3 text-cyan-400">Aimad</h3>
                    <PartnerExpenseTable expenses={aimadExpenses} total={aimadTotal} />
                </div>
            </div>
        </div>

      {isAdmin && <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingExpense ? 'Modifier la Dépense' : 'Ajouter une Dépense'}>
        <ExpenseForm expense={editingExpense} onSave={handleSave} onCancel={() => setIsModalOpen(false)} />
      </Modal>}
    </div>
  );
};

export default ExpensesView;