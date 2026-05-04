
import type { Product, Supplier, Sale, Expense, Client, Purchase, Partner, Note } from './types';

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'prod_1',
    name: 'Whey Isolate Gold Standard',
    category: 'Protéine',
    brand: 'Optimum Nutrition',
    flavor: 'Double Rich Chocolate',
    price: 15000,
    wholesalePrice: 11000,
    stock: 50,
    expiryDate: '2025-12-31',
    image: 'https://i.imgur.com/v1h28pL.jpeg',
    unitType: 'unit',
  },
  {
    id: 'prod_2',
    name: 'Serious Mass Gainer',
    category: 'Gainers',
    brand: 'Optimum Nutrition',
    flavor: 'Vanilla',
    price: 12500,
    wholesalePrice: 9000,
    stock: 30,
    expiryDate: '2025-08-15',
    image: 'https://i.imgur.com/plIY1iK.jpeg',
    unitType: 'unit',
  },
  {
    id: 'prod_3',
    name: 'Creatine Monohydrate',
    category: 'Créatine',
    brand: 'MyProtein',
    flavor: 'Unflavored',
    price: 0,
    wholesalePrice: 9000, // Price per Kg
    stock: 50000, // 50kg in grams
    expiryDate: '2026-05-20',
    image: 'https://i.imgur.com/I1Oq7gW.jpeg',
    unitType: 'weight',
    pricePerKg: 12000,
  },
  {
    id: 'prod_4',
    name: 'Opti-Men Multivitamin',
    category: 'Vitamines',
    brand: 'Optimum Nutrition',
    flavor: 'N/A',
    price: 3800,
    wholesalePrice: 2800,
    stock: 15,
    expiryDate: '2024-10-01',
    image: 'https://i.imgur.com/F3b1vKk.jpeg',
    unitType: 'unit',
  },
   {
    id: 'prod_5',
    name: 'C4 Original Pre-Workout',
    category: 'Pre-workout',
    brand: 'Cellucor',
    flavor: 'Icy Blue Razz',
    price: 6500,
    wholesalePrice: 4800,
    stock: 45,
    expiryDate: '2025-02-28',
    image: 'https://i.imgur.com/2k8PqPz.jpeg',
    unitType: 'unit',
  },
  {
    id: 'prod_6',
    name: 'Lipo-6 Black Ultra Concentrate',
    category: 'Brûleurs de graisse',
    brand: 'Nutrex Research',
    flavor: 'N/A',
    price: 5500,
    wholesalePrice: 4000,
    stock: 25,
    expiryDate: '2024-09-10',
    image: 'https://i.imgur.com/G2x2JvE.jpeg',
    unitType: 'unit',
  },
  {
    id: 'prod_7',
    name: 'Flocons d\'Avoine',
    category: 'Avoine',
    brand: 'Generic',
    flavor: 'Nature',
    price: 0,
    wholesalePrice: 400, // Price per Kg
    stock: 100000, // 100kg in grams
    expiryDate: '2025-12-31',
    image: 'https://i.imgur.com/Y8w7Z8Y.jpeg',
    unitType: 'weight',
    pricePerKg: 600,
  },
];

export const MOCK_SUPPLIERS: Supplier[] = [
    {
        id: 'sup_1',
        name: 'Pro-Supps Distribution',
        contactName: 'Amine Djebbour',
        phone: '0555-123-456',
        email: 'amine@prosupps-dz.com'
    },
    {
        id: 'sup_2',
        name: 'Fitness Nutrition DZ',
        contactName: 'Fatima Zohra',
        phone: '0777-987-654',
        email: 'contact@fitnessnutrition.dz'
    }
];

export const MOCK_CLIENTS: Client[] = [
    {
        id: 'cli_1',
        name: 'Karim Benzema',
        phone: '0666-111-222',
        email: 'karim.b@email.com'
    },
    {
        id: 'cli_2',
        name: 'Sofia Boutella',
        phone: '0662-333-444',
        email: 'sofia.b@email.com'
    }
];


// Generate sales dynamically for the last month to make the dashboard more realistic
const generateMockSales = (): Sale[] => {
    const sales: Sale[] = [];
    const today = new Date();
    for(let i = 0; i < 45; i++) { // 45 sales in the last month
        const product1 = MOCK_PRODUCTS[Math.floor(Math.random() * MOCK_PRODUCTS.length)];
        const product2 = MOCK_PRODUCTS[Math.floor(Math.random() * MOCK_PRODUCTS.length)];
        const quantity1 = Math.floor(Math.random() * 2) + 1;
        const quantity2 = product1.id === product2.id ? 0 : Math.floor(Math.random() * 2);
        
        const items = [{...product1, quantity: quantity1}];
        if (quantity2 > 0) {
            items.push({...product2, quantity: quantity2});
        }

        const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const profit = items.reduce((sum, item) => sum + (item.price - item.wholesalePrice) * item.quantity, 0);

        const saleDate = new Date();
        saleDate.setDate(today.getDate() - Math.floor(Math.random() * 30));
        saleDate.setHours(Math.floor(Math.random() * 12) + 9); // Sales between 9 AM and 9 PM

        sales.push({
            id: `sale_${i + 1}`,
            date: saleDate.toISOString(),
            items: items,
            total,
            profit
        });
    }
    return sales.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};
export const MOCK_SALES: Sale[] = generateMockSales();


const generateMockExpenses = (): Expense[] => {
    const expenses: Expense[] = [];
    const today = new Date();
    const categories: Expense['category'][] = ['Marketing', 'Transport', 'Loyer', 'Utilitaires', 'Autre'];
    for(let i = 0; i < 20; i++) {
        const expenseDate = new Date();
        expenseDate.setDate(today.getDate() - Math.floor(Math.random() * 60));

        const isWithdrawal = Math.random() < 0.4;
        const category = isWithdrawal ? 'Retrait Partenaire' : categories[Math.floor(Math.random() * categories.length)];
        const partner: Partner = isWithdrawal 
            ? (Math.random() < 0.5 ? 'Karim' : 'Aimad')
            : 'Magasin';

        expenses.push({
            id: `exp_${i + 1}`,
            date: expenseDate.toISOString().split('T')[0],
            description: isWithdrawal ? `Retrait personnel` : `Dépense N°${i + 1}`,
            category,
            partner,
            amount: isWithdrawal ? Math.floor(Math.random() * 20000) + 5000 : Math.floor(Math.random() * 15000) + 5000,
        });
    }
     return expenses.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}
export const MOCK_EXPENSES: Expense[] = generateMockExpenses();

export const MOCK_PURCHASES: Purchase[] = [
    {
        id: 'purch_1',
        supplierId: 'sup_1',
        date: '2024-05-15',
        items: [
            { productId: 'prod_1', productName: 'Whey Isolate Gold Standard', quantity: 20, purchasePrice: 10800 },
            { productId: 'prod_2', productName: 'Serious Mass Gainer', quantity: 10, purchasePrice: 8800 },
        ],
        total: (20 * 10800) + (10 * 8800), // 304000
    },
    {
        id: 'purch_2',
        supplierId: 'sup_2',
        date: '2024-05-20',
        items: [
            { productId: 'prod_3', productName: 'Creatine Monohydrate', quantity: 50, purchasePrice: 2900 },
        ],
        total: 50 * 2900, // 145000
    },
    {
        id: 'purch_3',
        supplierId: 'sup_1',
        date: '2024-06-10',
        items: [
            { productId: 'prod_5', productName: 'C4 Original Pre-Workout', quantity: 15, purchasePrice: 4700 },
        ],
        total: 15 * 4700, // 70500
    }
].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

export const MOCK_NOTES: Note[] = [
    { id: 'note_1', title: 'Rappel Stock', content: 'Penser à commander plus de Whey Isolate avant la fin du mois. Vérifier les dispos chez Pro-Supps.', date: new Date().toISOString().split('T')[0] },
    { id: 'note_2', title: 'Idée Marketing', content: 'Lancer une promo sur les brûleurs de graisse pour le début de l\'été.', date: new Date(Date.now() - 86400000).toISOString().split('T')[0] }
];
