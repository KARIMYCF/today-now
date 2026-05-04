import React, { useState, useMemo } from 'react';
import type { Client, Sale } from '../types';
import Modal from './Modal';
import { ICONS } from '../constants';
import Icon from './Icon';
import AnimatedNumber from './AnimatedNumber';

interface ClientsViewProps {
  clients: Client[];
  sales: Sale[];
  addClient: (client: Omit<Client, 'id'>) => void;
  updateClient: (client: Client) => void;
  deleteClient: (clientId: string) => void;
  isAdmin: boolean;
}

const ClientForm: React.FC<{ client?: Client; onSave: (client: any) => void; onCancel: () => void; }> = ({ client, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        name: client?.name || '',
        phone: client?.phone || '',
        email: client?.email || '',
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
                <label className="block text-sm font-medium text-gray-300">Nom Complet</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1" required />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-300">Téléphone</label>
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

interface ClientHistoryProps {
    client: Client;
    sales: Sale[];
    onEditClient: () => void;
}

const ClientHistory: React.FC<ClientHistoryProps> = ({ client, sales, onEditClient }) => {
    const clientSales = useMemo(() => {
        return sales
            .filter(s => s.clientId === client.id)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [client.id, sales]);

    const stats = useMemo(() => {
        const totalSpent = clientSales.reduce((sum, s) => sum + s.total, 0);
        const lastPurchaseDate = clientSales.length > 0 ? new Date(clientSales[0].date).toLocaleDateString('fr-FR') : 'Aucun achat';
        return { totalSpent, lastPurchaseDate, count: clientSales.length };
    }, [clientSales]);

    return (
        <div className="flex flex-col h-full space-y-6">
            {/* Header & Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="glass-card p-6 flex flex-col justify-between bg-gradient-to-br from-gray-800 to-gray-900">
                    <div>
                        <h3 className="text-2xl font-bold font-oswald text-white mb-1">{client.name}</h3>
                        <p className="text-gray-400 text-sm">{client.phone || 'Pas de téléphone'}</p>
                        <p className="text-gray-400 text-sm">{client.email || 'Pas d\'email'}</p>
                    </div>
                    <button 
                        onClick={onEditClient} 
                        className="mt-4 bg-gray-700 hover:bg-cyan-500 text-white py-2 px-4 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2"
                    >
                        <Icon className="w-4 h-4">{ICONS.edit}</Icon>
                        Modifier Info
                    </button>
                </div>
                
                <div className="glass-card p-6 flex flex-col justify-center items-center text-center">
                    <p className="text-gray-400 text-sm uppercase font-semibold">Total Dépensé</p>
                    <p className="text-4xl font-bold text-cyan-400 mt-2">
                        <AnimatedNumber value={stats.totalSpent} formatter={(v) => `${v.toLocaleString('fr-DZ')} DZD`} />
                    </p>
                </div>

                <div className="glass-card p-6 flex flex-col justify-center items-center text-center">
                    <div className="flex gap-8">
                        <div>
                            <p className="text-gray-400 text-xs uppercase font-semibold">Commandes</p>
                            <p className="text-2xl font-bold text-white mt-1">{stats.count}</p>
                        </div>
                        <div>
                             <p className="text-gray-400 text-xs uppercase font-semibold">Dernier Achat</p>
                             <p className="text-2xl font-bold text-white mt-1">{stats.lastPurchaseDate}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Purchase History */}
            <div className="flex-1 overflow-hidden flex flex-col">
                <h4 className="text-xl font-bold font-oswald mb-4 flex items-center gap-2">
                    <Icon className="w-5 h-5 text-cyan-400">{ICONS.history}</Icon>
                    Historique des Achats
                </h4>
                
                <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                    {clientSales.length > 0 ? (
                        clientSales.map(sale => (
                            <div key={sale.id} className="glass-card border border-gray-700/50 hover:border-cyan-500/30 transition-colors p-0 overflow-hidden">
                                {/* Sale Header */}
                                <div className="bg-gray-800/50 p-4 flex justify-between items-center border-b border-gray-700">
                                    <div className="flex items-center gap-4">
                                        <span className="font-mono text-xs text-gray-500 bg-gray-900 px-2 py-1 rounded">#{sale.id.slice(-6).toUpperCase()}</span>
                                        <span className="font-semibold text-gray-200">
                                            {new Date(sale.date).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })}
                                        </span>
                                    </div>
                                    <span className="text-lg font-bold text-cyan-400">{sale.total.toLocaleString('fr-DZ')} DZD</span>
                                </div>
                                
                                {/* Sale Items Table */}
                                <div className="p-4 bg-gray-900/20">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="text-gray-500 text-left border-b border-gray-700/50">
                                                <th className="pb-2 font-medium">Produit</th>
                                                <th className="pb-2 font-medium text-center">Qté</th>
                                                <th className="pb-2 font-medium text-right">Prix Unitaire</th>
                                                <th className="pb-2 font-medium text-right">Total</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {sale.items.map((item, idx) => (
                                                <tr key={`${sale.id}-item-${idx}`} className="border-b border-gray-800/50 last:border-0">
                                                    <td className="py-2 text-gray-300">{item.name}</td>
                                                    <td className="py-2 text-center text-gray-400">
                                                        {item.quantity} {item.unitType === 'weight' ? 'g' : ''}
                                                    </td>
                                                    <td className="py-2 text-right text-gray-400">{item.price.toLocaleString('fr-DZ')}</td>
                                                    <td className="py-2 text-right font-medium text-gray-200">{(item.price * item.quantity).toLocaleString('fr-DZ')}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-12 text-gray-500 glass-card">
                            <p>Aucun historique d'achat pour ce client.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const ClientsView: React.FC<ClientsViewProps> = ({ clients, sales, addClient, updateClient, deleteClient, isAdmin }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | undefined>(undefined);
  
  // History Modal State
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const openModalForNew = () => {
    if (!isAdmin) return;
    setEditingClient(undefined);
    setIsModalOpen(true);
  };

  const openModalForEdit = (client: Client) => {
    if (!isAdmin) return;
    setEditingClient(client);
    setIsModalOpen(true);
  };

  const handleSave = (clientData: Omit<Client, 'id'> | Client) => {
    if ('id' in clientData && clientData.id) {
        updateClient(clientData as Client);
    } else {
        addClient(clientData);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="flex-1 p-6 bg-transparent text-white h-full overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold font-oswald">Gestion des Clients</h2>
        <button 
            onClick={openModalForNew} 
            disabled={!isAdmin}
            className="bg-cyan-500 text-white font-bold py-2 px-4 rounded-lg flex items-center gap-2 hover:bg-cyan-400 transition-all duration-200 transform hover:-translate-y-0.5 disabled:bg-gray-600 disabled:cursor-not-allowed disabled:transform-none"
            title={!isAdmin ? "Action réservée à l'administrateur" : ""}
        >
          + Ajouter un Client
        </button>
      </div>

      <div className="glass-card overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-800 uppercase text-sm text-gray-400 font-oswald">
            <tr>
              <th className="p-4">Nom du Client</th>
              <th className="p-4">Téléphone</th>
              <th className="p-4">Email</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {clients.map(client => (
              <tr 
                key={client.id} 
                className="border-b border-gray-800 hover:bg-gray-800/50 cursor-pointer transition-colors group"
                onClick={() => setSelectedClient(client)}
              >
                <td className="p-4 font-semibold group-hover:text-cyan-400 transition-colors">{client.name}</td>
                <td className="p-4 text-gray-300">{client.phone}</td>
                <td className="p-4 text-gray-300">{client.email}</td>
                <td className="p-4" onClick={(e) => e.stopPropagation()}>
                  <div className="flex gap-3">
                    <button onClick={() => openModalForEdit(client)} className={`text-gray-400 transition-all duration-200 ${isAdmin ? 'hover:text-white transform hover:-translate-y-0.5' : 'cursor-not-allowed opacity-50'}`} disabled={!isAdmin}><Icon>{ICONS.edit}</Icon></button>
                    <button onClick={() => deleteClient(client.id)} className={`text-gray-400 transition-all duration-200 ${isAdmin ? 'hover:text-red-500 transform hover:-translate-y-0.5' : 'cursor-not-allowed opacity-50'}`} disabled={!isAdmin}><Icon>{ICONS.delete}</Icon></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit/Add Client Modal */}
      {isAdmin && <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingClient ? 'Modifier le Client' : 'Ajouter un Client'}>
        <ClientForm client={editingClient} onSave={handleSave} onCancel={() => setIsModalOpen(false)} />
      </Modal>}

      {/* Client History Detail Modal */}
      <Modal isOpen={!!selectedClient} onClose={() => setSelectedClient(null)} title="Dossier Client" size="4xl">
        {selectedClient && (
            <ClientHistory 
                client={selectedClient} 
                sales={sales} 
                onEditClient={() => {
                    openModalForEdit(selectedClient);
                    // We don't close the history modal here, the Edit modal will open on top (z-index)
                    // or we can close it if preferred. For now, stacking modals or closing one is fine.
                    // Let's keep History open, Edit opens. After Edit save, History updates automatically because of reactive state.
                }}
            />
        )}
      </Modal>

    </div>
  );
};

export default ClientsView;