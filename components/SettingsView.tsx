import React, { useState } from 'react';
import type { Settings } from '../types';

interface SettingsViewProps {
  settings: Settings;
  setSettings: (settings: Settings) => void;
  showToast: (message: string, type: 'success' | 'error') => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ settings, setSettings, showToast }) => {
  const [formData, setFormData] = useState<Settings>(settings);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSettings(formData);
    showToast('Paramètres sauvegardés avec succès !', 'success');
  };

  return (
    <div className="flex-1 p-6 bg-transparent text-white h-full overflow-y-auto">
      <h2 className="text-3xl font-bold font-oswald mb-6">Paramètres du Magasin</h2>
      
      <div className="glass-card p-8 max-w-2xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="storeName" className="block text-sm font-medium text-gray-300 mb-1">
              Nom du Magasin
            </label>
            <input
              type="text"
              id="storeName"
              name="storeName"
              value={formData.storeName}
              onChange={handleChange}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div>
            <label htmlFor="storeAddress" className="block text-sm font-medium text-gray-300 mb-1">
              Adresse du Magasin
            </label>
            <input
              type="text"
              id="storeAddress"
              name="storeAddress"
              value={formData.storeAddress}
              onChange={handleChange}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div>
            <label htmlFor="storePhone" className="block text-sm font-medium text-gray-300 mb-1">
              Téléphone du Magasin
            </label>
            <input
              type="text"
              id="storePhone"
              name="storePhone"
              value={formData.storePhone}
              onChange={handleChange}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div>
            <label htmlFor="backupEmail" className="block text-sm font-medium text-gray-300 mb-1">
              Email de Sauvegarde (Backup)
            </label>
            <input
              type="email"
              id="backupEmail"
              name="backupEmail"
              value={formData.backupEmail}
              onChange={handleChange}
              placeholder="votre@email.com"
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
            <p className="text-[10px] text-gray-500 mt-1">C'est ici que seront envoyées les copies de sécurité.</p>
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              className="px-6 py-2 bg-cyan-500 text-white font-bold rounded-md hover:bg-cyan-400 transition-all duration-200 transform hover:-translate-y-0.5"
            >
              Sauvegarder les Paramètres
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettingsView;