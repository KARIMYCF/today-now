
import React, { useRef } from 'react';
import type { Product, Supplier, Sale, Expense, Client, Settings, Purchase, Note } from '../types';
import { ICONS } from '../constants';
import Icon from './Icon';

interface BackupRestoreProps {
  data: {
    products: Product[];
    suppliers: Supplier[];
    sales: Sale[];
    expenses: Expense[];
    clients: Client[];
    purchases: Purchase[];
    settings: Settings;
    notes: Note[];
  };
  setData: (data: Omit<BackupRestoreProps['data'], 'settings'>) => void;
}

const BackupRestore: React.FC<BackupRestoreProps> = ({ data, setData }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleBackup = () => {
        try {
            const { settings, ...rest } = data; // We don't backup settings as they are more like config
            const backupData = JSON.stringify(rest, null, 2);
            const blob = new Blob([backupData], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            const date = new Date().toISOString().slice(0, 10);
            a.href = url;
            a.download = `backup-deux-freres-nutrition-${date}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            // alert('Sauvegarde des données exportée avec succès !'); // Removed intrusive alert
        } catch (error) {
            console.error("Erreur lors de la sauvegarde :", error);
            alert('Une erreur est survenue lors de la sauvegarde.');
        }
    };

    const handleRestoreClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const text = e.target?.result;
                if (typeof text !== 'string') {
                    throw new Error("Le fichier est invalide.");
                }
                const restoredData = JSON.parse(text);

                // Validation logic: Ensure essential arrays exist. 
                // We check for 'notes' optionally to support older backups.
                const isValid = 
                    'products' in restoredData && Array.isArray(restoredData.products) &&
                    'suppliers' in restoredData && Array.isArray(restoredData.suppliers) &&
                    'sales' in restoredData && Array.isArray(restoredData.sales) &&
                    'expenses' in restoredData && Array.isArray(restoredData.expenses) &&
                    'clients' in restoredData && Array.isArray(restoredData.clients) &&
                    'purchases' in restoredData && Array.isArray(restoredData.purchases);
                
                // If notes are present, they must be an array
                const notesValid = !('notes' in restoredData) || Array.isArray(restoredData.notes);

                if (isValid && notesValid) {
                    if (window.confirm("⚠️ Attention : Cette action va écraser toutes les données actuelles par celles du fichier de sauvegarde. Voulez-vous continuer ?")) {
                        setData(restoredData);
                    }
                } else {
                    throw new Error("Le fichier de sauvegarde est corrompu ou incomplet.");
                }
            } catch (error) {
                console.error("Erreur lors de la restauration :", error);
                alert(`Une erreur est survenue lors de la restauration : ${error instanceof Error ? error.message : 'Fichier corrompu'}`);
            } finally {
                // Reset file input value to allow re-uploading the same file
                if(fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            }
        };
        reader.readAsText(file);
    };

    return (
        <div className="mt-4 pt-4 border-t border-gray-700 space-y-2">
            <h3 className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Exporter / Importer</h3>
            <button
                onClick={handleBackup}
                className="w-full flex items-center p-3 rounded-lg text-gray-200 transition-all duration-200 transform hover:-translate-y-0.5 hover:bg-gray-700"
                title="Exporter toutes les données dans un fichier JSON."
            >
                <Icon className="w-6 h-6 mr-4">{ICONS.backup}</Icon>
                <span className="font-semibold">Sauvegarder (Backup)</span>
            </button>
            <button
                onClick={handleRestoreClick}
                className="w-full flex items-center p-3 rounded-lg text-gray-200 transition-all duration-200 transform hover:-translate-y-0.5 hover:bg-gray-700"
                title="Restaurer les données depuis un fichier JSON."
            >
                <Icon className="w-6 h-6 mr-4">{ICONS.restore}</Icon>
                <span className="font-semibold">Restaurer</span>
            </button>
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".json"
                className="hidden"
            />
        </div>
    );
};

export default BackupRestore;
