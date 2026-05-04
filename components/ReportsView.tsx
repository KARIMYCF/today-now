import React, { useState, useMemo } from 'react';
import type { Sale, Product, Expense } from '../types';
import MonthlyProfitChart from './MonthlyProfitChart';

interface ReportsViewProps {
  sales: Sale[];
  products: Product[];
  expenses: Expense[];
}

const ReportsView: React.FC<ReportsViewProps> = ({ sales, products, expenses }) => {
  const today = new Date();
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
  const todayISO = today.toISOString().split('T')[0];

  const [startDate, setStartDate] = useState(firstDayOfMonth);
  const [endDate, setEndDate] = useState(todayISO);

  const resetToAllTime = () => {
    setStartDate('2020-01-01');
    setEndDate(todayISO);
  };

  const filteredData = useMemo(() => {
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    const filteredSales = sales.filter(sale => {
      const saleDate = new Date(sale.date);
      return saleDate >= start && saleDate <= end;
    });

    const filteredExpenses = expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate >= start && expenseDate <= end;
    });

    return { sales: filteredSales, expenses: filteredExpenses };
  }, [sales, expenses, startDate, endDate]);

  const reportStats = useMemo(() => {
    const totalRevenue = filteredData.sales.reduce((sum, sale) => sum + sale.total, 0);
    const grossProfit = filteredData.sales.reduce((sum, sale) => sum + sale.profit, 0);
    const totalExpenses = filteredData.expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const netProfit = grossProfit - totalExpenses;
    const totalSales = filteredData.sales.length;

    const productSales = new Map<string, { quantity: number; revenue: number; name: string }>();
    filteredData.sales.forEach(sale => {
      sale.items.forEach(item => {
        const existing = productSales.get(item.id);
        if (existing) {
          existing.quantity += item.quantity;
          existing.revenue += item.price * item.quantity;
        } else {
          productSales.set(item.id, {
            quantity: item.quantity,
            revenue: item.price * item.quantity,
            name: item.name,
          });
        }
      });
    });

    const bestSellers = [...productSales.entries()]
      .sort((a, b) => b[1].quantity - a[1].quantity)
      .slice(0, 10)
      .map(entry => entry[1]);

    const categoryPerformance = new Map<string, { quantity: number; revenue: number }>();
     filteredData.sales.forEach(sale => {
      sale.items.forEach(item => {
        const existing = categoryPerformance.get(item.category);
        if (existing) {
          existing.quantity += item.quantity;
          existing.revenue += item.price * item.quantity;
        } else {
          categoryPerformance.set(item.category, {
            quantity: item.quantity,
            revenue: item.price * item.quantity,
          });
        }
      });
    });

    const topCategories = [...categoryPerformance.entries()]
        .sort((a,b) => b[1].revenue - a[1].revenue)
        .map(([name, data]) => ({name, ...data}));


    return { totalRevenue, grossProfit, totalExpenses, netProfit, totalSales, bestSellers, topCategories };
  }, [filteredData]);

  const StatCard: React.FC<{ title: string; value: string; }> = ({ title, value }) => (
    <div className="glass-card p-4">
        <p className="text-sm text-gray-400 font-semibold uppercase">{title}</p>
        <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  );

  const Table: React.FC<{headers: string[], data: (string|number)[][], title: string}> = ({headers, data, title}) => (
      <div className="glass-card p-6">
        <h3 className="text-xl font-bold font-oswald mb-4">{title}</h3>
         <div className="overflow-hidden">
             <table className="w-full text-left">
               <thead className="bg-gray-800 uppercase text-sm text-gray-400 font-oswald">
                 <tr>
                    {headers.map(h => <th key={h} className="p-4">{h}</th>)}
                 </tr>
               </thead>
               <tbody>
                 {data.length > 0 ? (
                    data.map((row, idx) => (
                       <tr key={idx} className="border-b border-gray-800 hover:bg-gray-800/50">
                        {row.map((cell, cellIdx) => (
                             <td key={cellIdx} className={`p-4 ${cellIdx > 0 ? 'text-gray-300' : 'font-semibold'}`}>
                                {typeof cell === 'number' ? cell.toLocaleString('fr-DZ') : cell}
                             </td>
                        ))}
                       </tr>
                     ))
                 ) : (
                    <tr>
                        <td colSpan={headers.length} className="p-4 text-center text-gray-400">Aucune donnée disponible.</td>
                    </tr>
                 )}
               </tbody>
             </table>
         </div>
      </div>
  )

  return (
    <div className="flex-1 p-6 bg-transparent text-white h-full overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold font-oswald">Rapports</h2>
        <div className="flex items-center gap-4 bg-gray-900 p-2 rounded-lg">
            <button 
                onClick={resetToAllTime}
                className="px-3 py-1 bg-gray-800 hover:bg-gray-700 text-cyan-400 text-xs font-bold rounded uppercase transition-colors border border-cyan-500/30"
            >
                Tout
            </button>
            <div className="h-6 w-[1px] bg-gray-700"></div>
            <label htmlFor="start-date" className="font-semibold">De :</label>
            <input 
                type="date" 
                id="start-date" 
                value={startDate} 
                onChange={e => setStartDate(e.target.value)}
                className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
            <label htmlFor="end-date" className="font-semibold">À :</label>
            <input 
                type="date" 
                id="end-date" 
                value={endDate} 
                onChange={e => setEndDate(e.target.value)}
                className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <StatCard title="Revenu Total" value={`${reportStats.totalRevenue.toLocaleString('fr-DZ')} DZD`} />
        <StatCard title="Bénéfice Brut" value={`${reportStats.grossProfit.toLocaleString('fr-DZ')} DZD`} />
        <StatCard title="Total Dépenses" value={`${reportStats.totalExpenses.toLocaleString('fr-DZ')} DZD`} />
        <StatCard title="Bénéfice Net" value={`${reportStats.netProfit.toLocaleString('fr-DZ')} DZD`} />
        <StatCard title="Nombre de Ventes" value={reportStats.totalSales.toLocaleString('fr-FR')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Table 
            title="Meilleures Ventes (par Quantité)"
            headers={['Produit', 'Quantité Vendue', 'Revenu Généré (DZD)']}
            data={reportStats.bestSellers.map(p => [p.name, p.quantity, p.revenue])}
        />
        <Table 
            title="Performance par Catégorie"
            headers={['Catégorie', 'Quantité Vendue', 'Revenu Généré (DZD)']}
            data={reportStats.topCategories.map(c => [c.name, c.quantity, c.revenue])}
        />
      </div>

    </div>
  );
};

export default ReportsView;