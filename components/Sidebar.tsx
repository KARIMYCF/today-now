
import React from 'react';
import type { View, Product, Supplier, Sale, Expense, Client, Settings, Purchase, Note } from '../types';
import { ICONS } from '../constants';
import Icon from './Icon';
import BackupRestore from './BackupRestore';
import SaveStatusIndicator from './SaveStatusIndicator';

interface SidebarProps {
  currentView: View;
  setCurrentView: (view: View) => void;
  appData: {
    products: Product[];
    suppliers: Supplier[];
    sales: Sale[];
    expenses: Expense[];
    clients: Client[];
    purchases: Purchase[];
    settings: Settings;
    notes: Note[];
  };
  setAppData: (data: Omit<SidebarProps['appData'], 'settings'>) => void;
  saveIndicatorTrigger: number;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setCurrentView, appData, setAppData, saveIndicatorTrigger }) => {
  const mainNavItems: { view: View; label: string; icon: React.ReactNode }[] = [
    { view: 'dashboard', label: 'Tableau de bord', icon: ICONS.dashboard },
    { view: 'pos', label: 'Point de Vente', icon: ICONS.pos },
  ];
  
  const managementNavItems: { view: View; label: string; icon: React.ReactNode }[] = [
    { view: 'sales', label: 'Ventes', icon: ICONS.sales },
    { view: 'products', label: 'Produits', icon: ICONS.products },
    { view: 'clients', label: 'Clients', icon: ICONS.clients },
    { view: 'suppliers', label: 'Fournisseurs', icon: ICONS.suppliers },
    { view: 'expenses', label: 'Dépenses', icon: ICONS.expenses },
    { view: 'notes', label: 'Notes', icon: ICONS.notes }, // Added Notes here
  ];

  const analysisNavItems: { view: View; label: string; icon: React.ReactNode }[] = [
     { view: 'reports', label: 'Rapports', icon: ICONS.reports },
     { view: 'expirations', label: 'Expirations', icon: ICONS.expirations },
     { view: 'backup', label: 'Sauvegarde', icon: ICONS.backup },
  ];
  
  // FIX: Explicitly type `settingsNavItem` to match the expected prop type of `NavButton`.
  const settingsNavItem: { view: View; label: string; icon: React.ReactNode } = { view: 'settings', label: 'Paramètres', icon: ICONS.settings };

  const NavButton: React.FC<{item: {view: View, label: string, icon: React.ReactNode}}> = ({item}) => (
      <button
        key={item.view}
        onClick={() => setCurrentView(item.view)}
        className={`flex items-center p-3 rounded-lg transition-colors duration-150 ${
          currentView === item.view
            ? 'bg-cyan-500 text-white'
            : 'hover:bg-gray-800'
        }`}
      >
        <Icon className="w-6 h-6 mr-4">{item.icon}</Icon>
        <span className="font-semibold">{item.label}</span>
      </button>
  );

  return (
    <div className="w-64 bg-gray-900 text-gray-200 flex flex-col min-h-screen p-4 border-r border-white/5">
      {/* Brand Logo Section - Compact */}
      <div className="mb-6 mt-2 flex flex-col items-center">
        <div className="relative">
          <img 
            src="/logo.png" 
            alt="Deux Frères Nutrition" 
            className="w-16 h-16 object-contain relative z-10"
            onError={(e) => {
               const target = e.target as HTMLImageElement;
               target.src = "https://via.placeholder.com/150?text=Logo";
               target.className = "w-16 h-16 object-contain relative z-10 opacity-30";
            }}
          />
        </div>
        <div className="mt-2 text-center">
          <h1 className="text-sm font-black font-oswald tracking-tighter text-white">DEUX FRÈRES</h1>
          <p className="text-[8px] font-bold text-red-500 tracking-[0.2em] uppercase opacity-80">Nutrition</p>
        </div>
      </div>
      <nav className="flex flex-col space-y-1 flex-grow">
        {mainNavItems.map((item) => <NavButton key={item.view} item={item} />)}
        
        <div className="pt-4 pb-2">
            <h3 className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Gestion</h3>
        </div>
        {managementNavItems.map((item) => <NavButton key={item.view} item={item} />)}

        <div className="pt-4 pb-2">
            <h3 className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Analyse</h3>
        </div>
        {analysisNavItems.map((item) => <NavButton key={item.view} item={item} />)}

      </nav>
      <div>
        <NavButton item={settingsNavItem} />
        <SaveStatusIndicator trigger={saveIndicatorTrigger} />
        <div className="text-center mt-4">
          <p className="text-[10px] text-gray-600 uppercase tracking-widest font-mono">
            Developed by Karim Youcefi
          </p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
