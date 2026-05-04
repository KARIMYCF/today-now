import React, { useMemo, useState } from 'react';
import type { Sale, Product, Expense, View } from '../types';
import MonthlyProfitChart from './MonthlyProfitChart';
import DailyProfitChart from './DailyProfitChart';
import Modal from './Modal';
import AnimatedNumber from './AnimatedNumber';
import { motion } from 'motion/react';

interface DashboardViewProps {
  sales: Sale[];
  products: Product[];
  expenses: Expense[];
  setCurrentView: (view: View) => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.05
    }
  }
};

const itemVariants = {
  hidden: { y: 10, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.3,
      ease: "easeOut"
    }
  }
};

const StatCard: React.FC<{ title: string; value: React.ReactNode; icon: string; onDetailsClick?: () => void }> = ({ title, value, icon, onDetailsClick }) => {
    return (
        <motion.div variants={itemVariants} className="glass-card p-6 flex flex-col justify-between h-full">
            <div>
                <div className="flex items-center">
                    <div className="p-3 bg-gray-700 rounded-full mr-4">
                        <span className="text-2xl">{icon}</span>
                    </div>
                    <div>
                        <p className="text-sm text-gray-400 font-semibold uppercase">{title}</p>
                        <div className="text-3xl font-bold text-white">
                            {value}
                        </div>
                    </div>
                </div>
            </div>
            {onDetailsClick && (
                <button
                    onClick={onDetailsClick}
                    className="w-full mt-4 text-center text-sm bg-gray-700 hover:bg-cyan-500 text-white font-bold py-2 px-3 rounded-lg transition-all duration-200 transform hover:-translate-y-0.5"
                >
                    Voir les Détails
                </button>
            )}
        </motion.div>
    );
};


const DashboardView: React.FC<DashboardViewProps> = ({ sales, products, expenses, setCurrentView }) => {
  const [isStockDetailModalOpen, setIsStockDetailModalOpen] = useState(false);
  const [isProfitDetailModalOpen, setIsProfitDetailModalOpen] = useState(false);
  const [isMonthlyChartDetailModalOpen, setIsMonthlyChartDetailModalOpen] = useState(false);
  const [isDailyChartDetailModalOpen, setIsDailyChartDetailModalOpen] = useState(false);
  const [isSalesDetailModalOpen, setIsSalesDetailModalOpen] = useState(false);

  const [filter, setFilter] = useState({
    month: 'all',
    year: 'all',
  });
  
  const [salesModalFilter, setSalesModalFilter] = useState({
    month: 'all',
    year: 'all',
  });

  const months = Array.from({ length: 12 }, (_, i) => ({
    value: i + 1,
    label: new Date(2000, i, 1).toLocaleString('fr-FR', { month: 'long' }),
  }));

  const availableYears = useMemo(() => {
    const years = new Set<number>();
    sales.forEach(s => years.add(new Date(s.date).getFullYear()));
    expenses.forEach(e => years.add(new Date(e.date).getFullYear()));
    if (!years.has(new Date().getFullYear())) {
        years.add(new Date().getFullYear());
    }
    return Array.from(years).sort((a, b) => b - a);
  }, [sales, expenses]);
  
  const filteredData = useMemo(() => {
    const { month, year } = filter;
    
    const filteredSales = sales.filter(sale => {
      const saleDate = new Date(sale.date);
      const saleYear = saleDate.getFullYear();
      const saleMonth = saleDate.getMonth() + 1;
      const yearMatch = year === 'all' || saleYear === parseInt(year, 10);
      const monthMatch = month === 'all' || saleMonth === parseInt(month, 10);
      return yearMatch && monthMatch;
    });

    const filteredExpenses = expenses.filter(expense => {
      const [eYear, eMonth] = expense.date.split('-').map(Number);
      const yearMatch = year === 'all' || eYear === parseInt(year, 10);
      const monthMatch = month === 'all' || eMonth === parseInt(month, 10);
      return yearMatch && monthMatch;
    });

    return { sales: filteredSales, expenses: filteredExpenses };
  }, [sales, expenses, filter]);

  const filteredModalSales = useMemo(() => {
    const { month, year } = salesModalFilter;
    if (month === 'all' && year === 'all') {
      return sales.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }
    return sales.filter(sale => {
      const saleDate = new Date(sale.date);
      const saleYear = saleDate.getFullYear();
      const saleMonth = saleDate.getMonth() + 1;
      const yearMatch = year === 'all' || saleYear === parseInt(year, 10);
      const monthMatch = month === 'all' || saleMonth === parseInt(month, 10);
      return yearMatch && monthMatch;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [sales, salesModalFilter]);
  
  const periodStats = useMemo(() => {
    const totalRevenue = filteredData.sales.reduce((sum, sale) => sum + sale.total, 0);
    const grossProfit = filteredData.sales.reduce((sum, sale) => sum + sale.profit, 0);
    const totalExpenses = filteredData.expenses.reduce((sum, expense) => sum + expense.amount, 0);
    
    // Profit 2: Total Net (All expenses deducted)
    const netProfitComplet = grossProfit - totalExpenses;
    
    // Profit 3: Adjusted Net (Excluding Karim & Imad withdrawals, but including Utilitaires)
    // Formula: Total Sales - Total Achats - Dépenses (excluding Karim & Imad Retrait Partenaire)
    const excludedWithdrawals = filteredData.expenses.reduce((sum, expense) => {
        const isPartnerWithdrawal = expense.category === 'Retrait Partenaire';
        const isTargetPartner = expense.partner === 'Karim' || expense.partner === 'Aimad'; // Using Aimad as per types/mock
        if (isPartnerWithdrawal && isTargetPartner) {
            return sum + expense.amount;
        }
        return sum;
    }, 0);
    
    const operationalProfit = grossProfit - (totalExpenses - excludedWithdrawals);

    const totalItemsSold = filteredData.sales.reduce((sum, sale) =>
      sum + sale.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
      0
    );

    return { 
        totalRevenue, 
        grossProfit, 
        netProfitComplet, 
        operationalProfit, 
        totalItemsSold,
        totalExpenses
    };
  }, [filteredData]);

  
  const stockValueWholesale = products.reduce((sum, product) => {
    if (product.unitType === 'weight') {
      return sum + (product.wholesalePrice * (product.stock / 1000));
    }
    return sum + (product.wholesalePrice * product.stock);
  }, 0);

  const lowStockProducts = products.filter(p => {
    const isWeight = p.unitType === 'weight';
    const threshold = isWeight ? 20000 : 20; // 20kg for weight, 20 units for standard
    return p.stock < threshold;
  }).sort((a,b) => a.stock - b.stock);

  const monthlyProfitData = useMemo(() => {
    const monthlyData: Map<string, { profit: number; expenses: number }> = new Map();
    const today = new Date();
    for (let i = 11; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const key = d.toISOString().slice(0, 7); // YYYY-MM
        monthlyData.set(key, { profit: 0, expenses: 0 });
    }
    sales.forEach(sale => {
        const key = new Date(sale.date).toISOString().slice(0, 7);
        if (monthlyData.has(key)) {
            monthlyData.get(key)!.profit += sale.profit;
        }
    });
    expenses.forEach(expense => {
        const key = new Date(expense.date).toISOString().slice(0, 7);
        if (monthlyData.has(key)) {
            monthlyData.get(key)!.expenses += expense.amount;
        }
    });
    const chartData = [];
    for (const [key, value] of monthlyData.entries()) {
        const date = new Date(key + '-02T00:00:00');
        chartData.push({
            month: date.toLocaleString('fr-FR', { month: 'short', year: '2-digit' }),
            profit: value.profit - value.expenses,
        });
    }
    return chartData;
  }, [sales, expenses]);

  const dailyProfitData = useMemo(() => {
    const dailyData: Map<string, { profit: number; expenses: number }> = new Map();
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    for (let i = 29; i >= 0; i--) {
        const d = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
        const key = d.toISOString().slice(0, 10); // YYYY-MM-DD
        dailyData.set(key, { profit: 0, expenses: 0 });
    }
    sales.forEach(sale => {
        const key = new Date(sale.date).toISOString().slice(0, 10);
        if (dailyData.has(key)) {
            dailyData.get(key)!.profit += sale.profit;
        }
    });
    expenses.forEach(expense => {
        const key = new Date(expense.date).toISOString().slice(0, 10);
        if (dailyData.has(key)) {
            dailyData.get(key)!.expenses += expense.amount;
        }
    });
    const chartData = [];
    for (const [key, value] of dailyData.entries()) {
        const date = new Date(key + 'T12:00:00');
        chartData.push({
            day: date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
            profit: value.profit - value.expenses,
        });
    }
    return chartData;
}, [sales, expenses]);

  return (
    <>
      <motion.div 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="flex-1 p-6 bg-transparent text-white h-full overflow-y-auto"
      >
        <motion.h2 variants={itemVariants} className="text-3xl font-bold font-oswald mb-6">Tableau de bord</motion.h2>

        <motion.div variants={itemVariants} className="glass-card p-4 mb-6">
            <h3 className="text-lg font-oswald mb-3 text-cyan-400">Filtrer par Période</h3>
            <div className="flex items-center gap-4">
                <div>
                    <label htmlFor="month-select" className="sr-only">Mois</label>
                    <select
                        id="month-select"
                        value={filter.month}
                        onChange={(e) => setFilter(prev => ({ ...prev, month: e.target.value }))}
                        className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    >
                        <option value="all">Tous les mois</option>
                        {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="year-select" className="sr-only">Année</label>
                    <select
                        id="year-select"
                        value={filter.year}
                        onChange={(e) => setFilter(prev => ({ ...prev, year: e.target.value }))}
                        className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    >
                         <option value="all">Toutes les années</option>
                        {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                </div>
            </div>
        </motion.div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
            <StatCard 
                title="Revenu" 
                icon="💰" 
                onDetailsClick={() => setIsProfitDetailModalOpen(true)}
                value={<AnimatedNumber value={periodStats.totalRevenue} formatter={(v) => `${Math.round(v).toLocaleString('fr-DZ')} DZD`} />}
            />
            <StatCard 
                title="Profit 1 (Brut)" 
                icon="📈" 
                onDetailsClick={() => setIsProfitDetailModalOpen(true)}
                value={<AnimatedNumber value={periodStats.grossProfit} formatter={(v) => `${Math.round(v).toLocaleString('fr-DZ')} DZD`} />}
            />
            <StatCard 
                title="Profit 3 (Exploit.)" 
                icon="🛠️" 
                onDetailsClick={() => setIsProfitDetailModalOpen(true)}
                value={<AnimatedNumber value={periodStats.operationalProfit} formatter={(v) => `${Math.round(v).toLocaleString('fr-DZ')} DZD`} />}
            />
            <StatCard 
                title="Profit 2 (Net Total)" 
                icon="✅" 
                onDetailsClick={() => setIsProfitDetailModalOpen(true)}
                value={<AnimatedNumber value={periodStats.netProfitComplet} formatter={(v) => `${Math.round(v).toLocaleString('fr-DZ')} DZD`} />}
            />
            <StatCard 
                title="Articles Vendus" 
                icon="🛒" 
                onDetailsClick={() => setIsSalesDetailModalOpen(true)}
                value={<AnimatedNumber value={periodStats.totalItemsSold} formatter={(v) => `${Math.round(v).toLocaleString('fr-FR')}`} />}
            />
            <StatCard
                title="Valeur Stock"
                icon="🏦"
                onDetailsClick={() => setIsStockDetailModalOpen(true)}
                value={<AnimatedNumber value={stockValueWholesale} formatter={(v) => `${Math.round(v).toLocaleString('fr-DZ')} DZD`} />}
            />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
          <motion.div variants={itemVariants} className="glass-card p-6 h-full flex flex-col justify-between relative overflow-hidden">
              <MonthlyProfitChart data={monthlyProfitData} />
              <button
                  onClick={() => setIsMonthlyChartDetailModalOpen(true)}
                  className="w-full mt-4 text-center text-sm bg-gray-700 hover:bg-cyan-500 text-white font-bold py-2 px-3 rounded-lg transition-all duration-200 transform hover:-translate-y-0.5 z-10"
              >
                  Voir les Données
              </button>
          </motion.div>
          <motion.div variants={itemVariants} className="glass-card p-6 h-full flex flex-col justify-between relative overflow-hidden">
              <DailyProfitChart data={dailyProfitData} />
              <button
                  onClick={() => setIsDailyChartDetailModalOpen(true)}
                  className="w-full mt-4 text-center text-sm bg-gray-700 hover:bg-cyan-500 text-white font-bold py-2 px-3 rounded-lg transition-all duration-200 transform hover:-translate-y-0.5 z-10"
              >
                  Voir les Données
              </button>
          </motion.div>
        </div>

        <motion.div variants={itemVariants} className="glass-card p-6">
          <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-bold font-oswald">Produits à faible stock ({'<'} 20 unités ou 20kg)</h3>
              <button
                  onClick={() => setCurrentView('products')}
                  className="text-center text-sm bg-gray-700 hover:bg-cyan-500 text-white font-bold py-2 px-3 rounded-lg transition-all duration-200 transform hover:-translate-y-0.5"
              >
                  Gérer le Stock
              </button>
          </div>
           <div className="overflow-hidden">
               <table className="w-full text-left">
                 <thead className="bg-gray-800 uppercase text-sm text-gray-400 font-oswald">
                   <tr>
                     <th className="p-4">Produit</th>
                     <th className="p-4">Catégorie</th>
                     <th className="p-4">Stock Restant</th>
                   </tr>
                 </thead>
                 <tbody>
                   {lowStockProducts.length > 0 ? (
                      lowStockProducts.map(product => (
                         <tr key={product.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                           <td className="p-4 font-semibold">{product.name} <span className="text-gray-400 font-normal">({product.brand})</span></td>
                           <td className="p-4 text-gray-300">{product.category}</td>
                           <td className="p-4 font-bold text-red-500">
                                <AnimatedNumber value={product.stock} formatter={(v) => `${Math.round(v).toLocaleString('fr-FR')} ${product.unitType === 'weight' ? 'g' : ''}`} />
                           </td>
                         </tr>
                       ))
                   ) : (
                      <tr>
                          <td colSpan={3} className="p-4 text-center text-gray-400">Aucun produit à faible stock.</td>
                      </tr>
                   )}
                 </tbody>
               </table>
           </div>
        </motion.div>
      </motion.div>

      <Modal isOpen={isStockDetailModalOpen} onClose={() => setIsStockDetailModalOpen(false)} title="Détail de la Valeur du Stock" size="4xl">
        <div className="max-h-[60vh] overflow-y-auto">
           <table className="w-full text-left">
              <thead className="bg-gray-700 uppercase text-xs text-gray-300 font-oswald sticky top-0">
                  <tr>
                      <th className="p-3">Produit</th>
                      <th className="p-3 text-right">Stock</th>
                      <th className="p-3 text-right">Prix de Gros</th>
                      <th className="p-3 text-right">Valeur</th>
                  </tr>
              </thead>
              <tbody>
                  {products.map(product => {
                      const rowValue = product.unitType === 'weight'
                          ? (product.wholesalePrice * (product.stock / 1000))
                          : (product.wholesalePrice * product.stock);
                      
                      return (
                          <tr key={product.id} className="border-b border-gray-700">
                              <td className="p-3 font-semibold text-sm">{product.name}</td>
                              <td className="p-3 text-right text-gray-300">
                                <AnimatedNumber value={product.stock} formatter={(v) => `${Math.round(v).toLocaleString('fr-FR')} ${product.unitType === 'weight' ? 'g' : 'unités'}`} />
                              </td>
                              <td className="p-3 text-right text-gray-300">
                                <AnimatedNumber value={product.wholesalePrice} formatter={(v) => `${v.toLocaleString('fr-DZ')} DZD ${product.unitType === 'weight' ? '/ kg' : ''}`} />
                              </td>
                              <td className="p-3 text-right font-bold text-cyan-400">
                                <AnimatedNumber value={rowValue} formatter={(v) => `${v.toLocaleString('fr-DZ', { minimumFractionDigits: 2 })} DZD`} />
                              </td>
                          </tr>
                      );
                  })}
              </tbody>
              <tfoot className="bg-gray-700 font-bold sticky bottom-0">
                  <tr>
                      <td colSpan={3} className="p-3 text-right uppercase font-oswald">Total</td>
                      <td className="p-3 text-right text-cyan-400 text-lg">
                        <AnimatedNumber value={stockValueWholesale} formatter={(v) => `${v.toLocaleString('fr-DZ', { minimumFractionDigits: 2 })} DZD`} />
                      </td>
                  </tr>
              </tfoot>
           </table>
        </div>
      </Modal>

      <Modal isOpen={isProfitDetailModalOpen} onClose={() => setIsProfitDetailModalOpen(false)} title="Analyse des Profits et Finances" size="5xl">
        <div className="space-y-6 max-h-[75vh] overflow-y-auto pr-2 custom-scrollbar">
            {/* Calculation Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gray-800/50 p-4 rounded-xl border border-white/5">
                    <h4 className="text-cyan-400 font-bold mb-2 flex items-center gap-2">
                        <span>1.</span> Profit 1 (Brut)
                    </h4>
                    <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-400">Total Ventes:</span>
                            <span className="text-white font-semibold">+{periodStats.totalRevenue.toLocaleString('fr-DZ')} DZD</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-400">Coût Achats:</span>
                            <span className="text-red-400">-{Math.round(periodStats.totalRevenue - periodStats.grossProfit).toLocaleString('fr-DZ')} DZD</span>
                        </div>
                        <div className="pt-2 mt-2 border-t border-white/10 flex justify-between font-bold text-lg">
                            <span>TOTAL:</span>
                            <span className="text-cyan-400">{periodStats.grossProfit.toLocaleString('fr-DZ')} DZD</span>
                        </div>
                    </div>
                </div>

                <div className="bg-gray-800/50 p-4 rounded-xl border border-white/5">
                    <h4 className="text-yellow-400 font-bold mb-2 flex items-center gap-2">
                        <span>2.</span> Profit 2 (Net Total)
                    </h4>
                    <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-400">Profit 1 (Brut):</span>
                            <span className="text-white">+{periodStats.grossProfit.toLocaleString('fr-DZ')} DZD</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-400">Total Dépenses:</span>
                            <span className="text-red-400">-{periodStats.totalExpenses.toLocaleString('fr-DZ')} DZD</span>
                        </div>
                        <div className="pt-2 mt-2 border-t border-white/10 flex justify-between font-bold text-lg">
                            <span>TOTAL:</span>
                            <span className={` ${periodStats.netProfitComplet >= 0 ? 'text-yellow-400' : 'text-red-500'}`}>{periodStats.netProfitComplet.toLocaleString('fr-DZ')} DZD</span>
                        </div>
                    </div>
                </div>

                <div className="bg-gray-800/50 p-4 rounded-xl border border-white/5">
                    <h4 className="text-green-400 font-bold mb-2 flex items-center gap-2">
                        <span>3.</span> Profit 3 (Exploitation)
                    </h4>
                    <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-400">Profit 1 (Brut):</span>
                            <span className="text-white">+{periodStats.grossProfit.toLocaleString('fr-DZ')} DZD</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-400">Dépenses (Filtrées):</span>
                            <span className="text-red-400">-{Math.round(periodStats.grossProfit - periodStats.operationalProfit).toLocaleString('fr-DZ')} DZD</span>
                        </div>
                        <div className="pt-2 mt-2 border-t border-white/10 flex justify-between font-bold text-lg">
                            <span>TOTAL:</span>
                            <span className="text-green-400">{periodStats.operationalProfit.toLocaleString('fr-DZ')} DZD</span>
                        </div>
                        <p className="text-[10px] text-gray-500 mt-2 italic">*Exclut les retraits personnels de Karim & Aimad.</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                    <h4 className="font-oswald text-xl mb-3 text-cyan-400 flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20"/><path d="m17 5-5-3-5 3"/><path d="m17 19-5 3-5-3"/><rect width="18" height="14" x="3" y="5" rx="2"/></svg>
                        Détail des Ventes
                    </h4>
                    <div className="glass-card overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-gray-800/80 uppercase text-[10px] text-gray-400 font-bold sticky top-0">
                                <tr>
                                    <th className="p-3">Date</th>
                                    <th className="p-3 text-right">Total</th>
                                    <th className="p-3 text-right">Bénéfice</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredData.sales.map(sale => (
                                    <tr key={sale.id} className="border-b border-gray-800 hover:bg-gray-800/40 text-xs">
                                        <td className="p-3 font-medium">{new Date(sale.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</td>
                                        <td className="p-3 text-right">{sale.total.toLocaleString('fr-DZ')} DZD</td>
                                        <td className="p-3 text-right text-green-400 font-bold">{sale.profit.toLocaleString('fr-DZ')} DZD</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
                <div>
                    <h4 className="font-oswald text-xl mb-3 text-red-400 flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                        Détail des Dépenses
                    </h4>
                    <div className="glass-card overflow-hidden">
                        <table className="w-full text-left">
                             <thead className="bg-gray-800/80 uppercase text-[10px] text-gray-400 font-bold sticky top-0">
                                <tr>
                                    <th className="p-3">Description</th>
                                    <th className="p-3">Catégorie</th>
                                    <th className="p-3 text-right">Montant</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredData.expenses.map(expense => (
                                    <tr key={expense.id} className="border-b border-gray-800 hover:bg-gray-800/40 text-xs">
                                        <td className="p-3">
                                            <div className="font-semibold">{expense.description}</div>
                                            <div className="text-[10px] text-gray-500">{new Date(expense.date).toLocaleDateString('fr-FR')}</div>
                                        </td>
                                        <td className="p-3">
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${expense.category === 'Retrait Partenaire' ? 'bg-orange-950 text-orange-400' : 'bg-gray-800 text-gray-400'}`}>
                                                {expense.category}
                                                {expense.partner && expense.partner !== 'Magasin' && ` (${expense.partner})`}
                                            </span>
                                        </td>
                                        <td className="p-3 text-right text-red-400 font-bold">{expense.amount.toLocaleString('fr-DZ')} DZD</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
      </Modal>
      
       <Modal isOpen={isSalesDetailModalOpen} onClose={() => setIsSalesDetailModalOpen(false)} title="Détails des Ventes" size="4xl">
        <div className="flex items-center gap-4 mb-4 p-3 bg-gray-900 rounded-lg">
             <label htmlFor="sales-month-select" className="font-semibold text-sm">Mois :</label>
             <select
                 id="sales-month-select"
                 value={salesModalFilter.month}
                 onChange={(e) => setSalesModalFilter(prev => ({ ...prev, month: e.target.value }))}
                 className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
             >
                 <option value="all">Tous les mois</option>
                 {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
             </select>
             <label htmlFor="sales-year-select" className="font-semibold text-sm">Année :</label>
             <select
                 id="sales-year-select"
                 value={salesModalFilter.year}
                 onChange={(e) => setSalesModalFilter(prev => ({ ...prev, year: e.target.value }))}
                 className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
             >
                  <option value="all">Toutes les années</option>
                 {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
             </select>
        </div>
        <div className="max-h-[60vh] overflow-y-auto">
           <table className="w-full text-left">
              <thead className="bg-gray-700 uppercase text-xs text-gray-300 font-oswald sticky top-0">
                  <tr>
                      <th className="p-3">Date</th>
                      <th className="p-3">Client</th>
                      <th className="p-3">Produits</th>
                      <th className="p-3 text-right">Total</th>
                      <th className="p-3 text-right">Bénéfice</th>
                  </tr>
              </thead>
              <tbody>
                  {filteredModalSales.length > 0 ? filteredModalSales.map(sale => (
                      <tr key={sale.id} className="border-b border-gray-700">
                          <td className="p-3 font-semibold text-sm align-top">{new Date(sale.date).toLocaleString('fr-FR')}</td>
                          <td className="p-3 text-gray-300 align-top">{sale.clientName || 'Anonyme'}</td>
                          <td className="p-3 text-sm">
                              <ul className="space-y-1">
                                {sale.items.map(item => (
                                    <li key={`${sale.id}-${item.originalId || item.id}-${Math.random()}`}>{item.name} <span className="text-gray-400">(x{item.quantity})</span></li>
                                ))}
                              </ul>
                          </td>
                          <td className="p-3 text-right font-bold text-cyan-400 align-top">
                            {sale.total.toLocaleString('fr-DZ')} DZD
                          </td>
                           <td className="p-3 text-right font-bold text-green-400 align-top">
                            {sale.profit.toLocaleString('fr-DZ')} DZD
                          </td>
                      </tr>
                  )) : (
                     <tr>
                        <td colSpan={5} className="p-4 text-center text-gray-400">Aucune vente pour la période sélectionnée.</td>
                    </tr>
                  )}
              </tbody>
           </table>
        </div>
      </Modal>

      <Modal isOpen={isMonthlyChartDetailModalOpen} onClose={() => setIsMonthlyChartDetailModalOpen(false)} title="Données Mensuelles du Bénéfice Net">
          <div className="max-h-[60vh] overflow-y-auto">
              <table className="w-full text-left">
                  <thead className="bg-gray-700 uppercase text-xs text-gray-300 font-oswald sticky top-0">
                      <tr>
                          <th className="p-3">Mois</th>
                          <th className="p-3 text-right">Bénéfice Net</th>
                      </tr>
                  </thead>
                  <tbody>
                      {monthlyProfitData.map(d => (
                          <tr key={d.month} className="border-b border-gray-700">
                              <td className="p-3 font-semibold">{d.month}</td>
                              <td className={`p-3 text-right font-bold ${d.profit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                  {d.profit.toLocaleString('fr-DZ', { minimumFractionDigits: 2 })} DZD
                              </td>
                          </tr>
                      ))}
                  </tbody>
              </table>
          </div>
      </Modal>

      <Modal isOpen={isDailyChartDetailModalOpen} onClose={() => setIsDailyChartDetailModalOpen(false)} title="Données Journalières du Bénéfice Net (30 jours)" size="xl">
          <div className="max-h-[60vh] overflow-y-auto">
              <table className="w-full text-left">
                  <thead className="bg-gray-700 uppercase text-xs text-gray-300 font-oswald sticky top-0">
                      <tr>
                          <th className="p-3">Jour</th>
                          <th className="p-3 text-right">Bénéfice Net</th>
                      </tr>
                  </thead>
                  <tbody>
                      {[...dailyProfitData].reverse().map(d => (
                          <tr key={d.day} className="border-b border-gray-700">
                              <td className="p-3 font-semibold">{d.day}</td>
                              <td className={`p-3 text-right font-bold ${d.profit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                  {d.profit.toLocaleString('fr-DZ', { minimumFractionDigits: 2 })} DZD
                              </td>
                          </tr>
                      ))}
                  </tbody>
              </table>
          </div>
      </Modal>
    </>
  );
};

export default DashboardView;
