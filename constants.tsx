
import type { Category, ExpenseCategory } from './types';
import type { ReactNode } from 'react';

export const CATEGORIES: Category[] = ['Protéine', 'Gainers', 'Créatine', 'Vitamines', 'BCAA', 'Pre-workout', 'Brûleurs de graisse', 'Avoine', 'Accessoires'];
export const EXPENSE_CATEGORIES: ExpenseCategory[] = ['Marketing', 'Transport', 'Loyer', 'Utilitaires', 'Retrait Partenaire', 'Autre'];

// Helper to clean category names from database encoding issues or typos
export const cleanCategoryName = (cat: string): string => {
  if (!cat) return '';
  // Fix common encoding issues ( -> é) and normalize
  const cleaned = cat.replace(/\uFFFD/g, 'é')
                    .replace(/Prot[ie]ines?/i, 'Protéine') // Handle Protine, Protine, Proteins
                    .replace(/br[uûe]leurs?\s+de\s+graisses?/i, 'Brûleurs de graisse') // Catch all variations of Fat Burners
                    .trim();
  
  // Try to find exact match in CATEGORIES (case insensitive and plural/singular handled)
  const normalized = cleaned.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  
  const found = CATEGORIES.find(c => {
    const cNorm = c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    
    // Exact or nearly exact match
    if (cNorm === normalized) return true;
    
    // Check if plural variations of first word match
    // e.g. "bruleurs de graisse" matches "bruleur de graisse"
    const firstWordC = cNorm.split(' ')[0].replace(/s$/, '');
    const firstWordN = normalized.split(' ')[0].replace(/s$/, '');
    const restC = cNorm.split(' ').slice(1).join(' ');
    const restN = normalized.split(' ').slice(1).join(' ');
    
    if (firstWordC === firstWordN && restC === restN) return true;
    
    return false;
  });

  return found || cleaned;
};

// SVG Icons
export const ICONS: { [key: string]: ReactNode } = {
  dashboard: <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125-1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125-1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />,
  pos: <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 1.5m-5-11.25h15.75" />,
  products: <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />,
  sales: <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v16.5h16.5M3.75 19.5v-1.5h1.5a1.5 1.5 0 011.5 1.5v1.5h1.5v-1.5a1.5 1.5 0 011.5-1.5h1.5v1.5h1.5v-1.5a1.5 1.5 0 011.5-1.5h1.5v1.5H21" />,
  suppliers: <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.125-.504 1.125-1.125V14.25m-17.25 4.5v-1.875a3.375 3.375 0 013.375-3.375h9.75a3.375 3.375 0 013.375 3.375v1.875m-17.25 4.5L5.625 18m12.75 0L18.375 18m-9-1.5a3 3 0 11-6 0 3 3 0 016 0z" />,
  expirations: <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0h18M12 12.75h.008v.008H12v-.008zm-3.002 0h.008v.008h-.008v-.008zm6.004 0h.008v.008h-.008v-.008zm-3.002 3h.008v.008h-.008v-.008zm3.002 0h.008v.008h-.008v-.008z" />,
  expenses: <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />,
  clients: <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m-7.042 2.72a3 3 0 00-4.682-2.72M12 18.72M12 18.72a9.094 9.094 0 013.741-.479m-7.482 0a9.093 9.093 0 013.741-.479M12 18.72M12 5.25A2.25 2.25 0 0114.25 3v1.5a2.25 2.25 0 01-4.5 0V3A2.25 2.25 0 0112 5.25zm-3 8.25V11.25a3 3 0 016 0v2.25m-6 0h6" />,
  reports: <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6a7.5 7.5 0 100 15 7.5 7.5 0 000-15zM21 21l-6-6" />,
  settings: <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-1.007 1.11-1.11h2.592c.55.103 1.02.57 1.11 1.11l.09 1.586c.27.043.53.11.77.202l1.49-1.096c.47-.345 1.12.016 1.12.606v2.592c0 .59-.65.95-1.12.606l-1.49-1.096c-.24.092-.5.16-.77.202l-.09 1.586c-.09.542-.56 1.007-1.11 1.11H10.704c-.55-.103-1.02-.57-1.11-1.11l-.09-1.586c-.27-.043-.53-.11-.77-.202l-1.49 1.096c-.47.345-1.12-.016-1.12-.606V6.152c0-.59.65.95 1.12-.606l1.49 1.096c.24-.092.5-.16.77.202l.09-1.586zM12 15.75a3.75 3.75 0 100-7.5 3.75 3.75 0 000 7.5z" />,
  edit: <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />,
  delete: <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.134-2.033-2.134H8.033c-1.12 0-2.033.954-2.033 2.134v.916m7.5 0a48.667 48.667 0 00-7.5 0" />,
  duplicate: <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 8.25V6a2.25 2.25 0 00-2.25-2.25H6A2.25 2.25 0 003.75 6v8.25A2.25 2.25 0 006 16.5h2.25m8.25-8.25H18a2.25 2.25 0 012.25 2.25v8.25A2.25 2.25 0 0118 21H9.75A2.25 2.25 0 017.5 18.75V16.5m8.25-8.25h-6.75" />,
  logout: <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />,
  backup: <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />,
  restore: <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />,
  print: <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0110.56 0m-10.56 0L6 18.25m10.56-4.421c.24.03.48.062.72.096m-.72-.096L18 18.25m-9-3.75h9.75m-9.75 0a1.5 1.5 0 01-1.5-1.5V5.25a1.5 1.5 0 011.5-1.5h9.75a1.5 1.5 0 011.5 1.5v3.75m-9.75 0h9.75m-9.75 0a1.5 1.5 0 01-1.5-1.5V5.25a1.5 1.5 0 011.5-1.5h9.75a1.5 1.5 0 011.5 1.5v3.75M9 13.5h6M9 16.5h6" />,
  history: <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0011.664 0l3.181-3.183m-4.991-2.696a8.25 8.25 0 01-11.664 0l-3.181 3.183" />,
  sync: <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0011.664 0l3.181-3.183m-4.991-2.696a8.25 8.25 0 01-11.664 0l-3.181 3.183" />,
  notes: <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />, // Reused edit icon for simplicity or similar
};
