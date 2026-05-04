
import React, { useState } from 'react';
import type { Product, Supplier, Sale, Expense, Client, Settings, Purchase, Note } from '../types';
import { ICONS } from '../constants';
import Icon from './Icon';
import { motion, AnimatePresence } from 'motion/react';

interface BackupViewProps {
  data: {
    products: Product[];
    suppliers: Supplier[];
    sales: Sale[];
    expenses: Expense[];
    clients: Client[];
    purchases: Purchase[];
    notes: Note[];
  };
  settings: Settings;
  updateSettings: (settings: Settings) => void;
  setAppData: (data: any) => void;
  showToast: (message: string, type: 'success' | 'error') => void;
}

const BackupView: React.FC<BackupViewProps> = ({ data, settings, updateSettings, setAppData, showToast }) => {
    const [email, setEmail] = useState(settings.backupEmail || '');
    const [isSending, setIsSending] = useState(false);
    const [sendProgress, setSendProgress] = useState(0);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const handleSaveEmail = () => {
        updateSettings({ ...settings, backupEmail: email });
        showToast('Email de sauvegarde mis à jour', 'success');
    };

    const handleSendBackup = () => {
        if (!email) {
            showToast('Veuillez entrer un email valide', 'error');
            return;
        }

        try {
            // 1. Prepare and Download the JSON file
            const date = new Date().toISOString().slice(0, 10);
            const filename = `backup-deux-freres-${date}.json`;
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            
            // 2. Prepare Gmail URL
            const subject = encodeURIComponent(`Sauvegarde Deux Frères - ${date}`);
            const body = encodeURIComponent(`Bonjour,\n\nVeuillez trouver ci-joint le fichier de sauvegarde (${filename}) généré aujourd'hui.\n\nCordialement.`);
            const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${email}&su=${subject}&body=${body}`;
            
            // 3. Open Gmail in a new tab
            window.open(gmailUrl, '_blank');
            
            showToast('Fichier téléchargé ! Joignez-le maintenant dans Gmail.', 'success');
        } catch (err) {
            console.error('Backup error:', err);
            showToast('Erreur lors de la préparation de la sauvegarde', 'error');
        }
    };

    const handleDownloadBackup = () => {
        try {
            const backupData = JSON.stringify(data, null, 2);
            const blob = new Blob([backupData], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            const date = new Date().toISOString().slice(0, 10);
            a.href = url;
            a.download = `backup-deux-freres-${date}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showToast('Fichier de sauvegarde téléchargé', 'success');
        } catch (error) {
            showToast('Erreur lors du téléchargement', 'error');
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

                // Validation logic: Ensure essential arrays exist
                const isValid = 
                    'products' in restoredData && Array.isArray(restoredData.products) &&
                    'suppliers' in restoredData && Array.isArray(restoredData.suppliers) &&
                    'sales' in restoredData && Array.isArray(restoredData.sales) &&
                    'expenses' in restoredData && Array.isArray(restoredData.expenses) &&
                    'clients' in restoredData && Array.isArray(restoredData.clients) &&
                    'purchases' in restoredData && Array.isArray(restoredData.purchases);
                
                if (isValid) {
                    if (window.confirm("⚠️ Attention : Cette action va écraser toutes les données actuelles par celles du fichier de sauvegarde. Voulez-vous continuer ?")) {
                        setAppData(restoredData);
                    }
                } else {
                    throw new Error("Le fichier de sauvegarde est corrompu ou incomplet.");
                }
            } catch (error) {
                showToast(`Erreur lors de la restauration : ${error instanceof Error ? error.message : 'Fichier corrompu'}`, 'error');
            } finally {
                if(fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            }
        };
        reader.readAsText(file);
    };

    return (
        <div className="flex-1 p-6 bg-transparent text-white h-full overflow-y-auto">
            <div className="mb-8">
                <h2 className="text-3xl font-bold font-oswald text-white flex items-center gap-3">
                    <Icon className="w-8 h-8 text-cyan-500">{ICONS.backup}</Icon>
                    Sauvegarde & Restauration
                </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Email Section */}
                <div className="glass-card p-6 border border-white/5 space-y-6">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                            <Icon className="w-5 h-5">{'@'}</Icon>
                        </div>
                        <h3 className="text-lg font-bold">Email de Destination</h3>
                    </div>
                    
                    <p className="text-sm text-gray-400">L'adresse email où les sauvegardes seront envoyées automatiquement.</p>
                    
                    <div className="space-y-4">
                        <input 
                            type="email" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="exemple@email.com"
                            className="w-full bg-gray-900/50 border border-gray-700 rounded-xl p-3 focus:ring-2 focus:ring-cyan-500 outline-none transition-all"
                        />
                        <button 
                            onClick={handleSaveEmail}
                            className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-6 rounded-lg transition-all"
                        >
                            Enregistrer l'email
                        </button>
                    </div>
                </div>

                {/* Actions Section */}
                <div className="glass-card p-6 border border-white/5 space-y-6">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
                            <Icon className="w-5 h-5">{ICONS.settings}</Icon>
                        </div>
                        <h3 className="text-lg font-bold">Gestion des Données</h3>
                    </div>

                    <div className="space-y-4">
                        <button 
                            disabled={isSending}
                            onClick={handleSendBackup}
                            className="w-full bg-cyan-500 hover:bg-cyan-400 disabled:bg-gray-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-3 transition-all transform hover:-translate-y-1 shadow-lg shadow-cyan-500/20"
                        >
                            <Icon className="w-6 h-6">{isSending ? ICONS.sync : ICONS.backup}</Icon>
                            {isSending ? 'Envoi en cours...' : 'Envoyer Backup par Email'}
                        </button>

                        <div className="grid grid-cols-2 gap-4">
                            <button 
                                onClick={handleDownloadBackup}
                                className="bg-white/5 hover:bg-white/10 text-white font-bold py-4 rounded-xl border border-white/10 flex flex-col items-center justify-center gap-2 transition-all"
                            >
                                <Icon className="w-6 h-6">{ICONS.products}</Icon>
                                <span className="text-xs">Exporter (JSON)</span>
                            </button>

                            <button 
                                onClick={handleRestoreClick}
                                className="bg-white/5 hover:bg-white/10 text-white font-bold py-4 rounded-xl border border-white/10 flex flex-col items-center justify-center gap-2 transition-all text-amber-400 border-amber-400/20 hover:border-amber-400/40"
                            >
                                <Icon className="w-6 h-6">{ICONS.restore}</Icon>
                                <span className="text-xs text-white">Importer Backup</span>
                            </button>
                        </div>

                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            onChange={handleFileChange} 
                            accept=".json" 
                            className="hidden" 
                        />
                    </div>

                    <AnimatePresence>
                        {isSending && (
                            <motion.div 
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="space-y-2 pt-4"
                            >
                                <div className="flex justify-between text-xs font-mono text-cyan-400">
                                    <span>Compression des données...</span>
                                    <span>{sendProgress}%</span>
                                </div>
                                <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
                                    <motion.div 
                                        className="h-full bg-cyan-500"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${sendProgress}%` }}
                                    />
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default BackupView;
