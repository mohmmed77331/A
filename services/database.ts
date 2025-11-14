import { Product, Sale, Customer, Supplier, User, Category, InventoryOperation } from '../types';

// --- SEED DATA GENERATION ---

const generateShiakaClassicThobes = (): Product[] => {
  const products: Product[] = [];
  const colors = [
    { en: 'White', ar: 'أبيض' }, { en: 'Cream', ar: 'كريمي' }, { en: 'Blue', ar: 'أزرق' },
    { en: 'Olive', ar: 'زيتوني' }, { en: 'Beige', ar: 'بيج' }, { en: 'Brown', ar: 'بني' },
  ];
  let idCounter = 1;
  for (const color of colors) {
    for (let size = 50; size <= 60; size++) {
      const widths = size <= 52 ? ['S', 'M'] : ['S', 'M', 'L', 'XL'];
      for (const width of widths) {
        products.push({
          id: `PROD-SC-${idCounter++}`,
          name: `Shiaka Classic Thobe ${color.en}`,
          name_ar: `ثوب الشياكة كلاسيك ${color.ar}`,
          barcode: `SC${idCounter.toString().padStart(6, '0')}`,
          price: 100,
          cost: 60,
          stock: 300 / (colors.length * 11 * 3), // Distribute stock
          lowStockThreshold: 5,
          categoryId: 'CAT001',
          color: color.en,
          color_ar: color.ar,
          size: size.toString(),
          width: width,
          imageUrl: `https://picsum.photos/seed/SC${color.en}${size}${width}/400/400`,
        });
      }
    }
  }
  return products;
};

const generateRegularThobes = (): Product[] => {
  const products: Product[] = [];
  let idCounter = 1;
  const types = [{ en: 'White', ar: 'أبيض' }, { en: 'Cream', ar: 'كريمي' }, { en: 'Colored', ar: 'ملون' }];
  const sizeCategories = [
    { name: 'Small', name_ar: 'صغير', range: [30, 39], price: 30, widths: ['15cm', '18cm'] },
    { name: 'Medium', name_ar: 'وسط', range: [40, 49], price: 40, widths: ['18cm', '30cm'] },
    { name: 'Large', name_ar: 'كبير', range: [50, 60], price: 50, widths: ['18cm', '30cm'] },
  ];

  for (const type of types) {
    for (const cat of sizeCategories) {
      for (let size = cat.range[0]; size <= cat.range[1]; size++) {
          for(const width of cat.widths) {
            products.push({
                id: `PROD-REG-${idCounter++}`,
                name: `Regular Thobe ${type.en} ${cat.name}`,
                name_ar: `ثوب عادي ${type.ar} ${cat.name_ar}`,
                barcode: `REG${idCounter.toString().padStart(6, '0')}`,
                price: cat.price,
                cost: cat.price * 0.6,
                stock: 500 / (types.length * 31 * 2), // Distribute stock
                lowStockThreshold: 10,
                categoryId: 'CAT001',
                color: type.en,
                color_ar: type.ar,
                size: size.toString(),
                width: width,
                imageUrl: `https://picsum.photos/seed/REG${type.en}${size}/400/400`,
            });
          }
      }
    }
  }
  return products;
};

const generateMiscProducts = (): Product[] => {
    const twoDozen = 24;
    const sizes = ['S', 'M', 'L', 'XL', 'XXL'];
    const kidsSizes = ['3-4Y', '5-6Y', '7-8Y', '9-10Y', '11-12Y', '13-14Y', '15-16Y'];
    let idCounter = 1;

    const items: Omit<Product, 'id' | 'barcode' | 'imageUrl'>[] = [
        // ... (The large list of items would be here)
        // Nightgowns
        { name: 'Droush Nightgown', name_ar: 'ثوب نوم دروش', price: 25, cost: 15, stock: 40, lowStockThreshold: 8, categoryId: 'CAT002', notes: 'Length 40-60, 2 colors' },
        { name: 'Naseej Nightgown', name_ar: 'ثوب نوم نسيج', price: 45, cost: 28, stock: 40, lowStockThreshold: 8, categoryId: 'CAT002', notes: 'Length 40-60, multi-color' },
        { name: 'Al-Aseel Nightgown', name_ar: 'ثوب نوم الأصيل', price: 30, cost: 18, stock: 40, lowStockThreshold: 8, categoryId: 'CAT002', notes: 'Length 40-60, multi-color' },
        // Striped Thobe
        { name: 'Striped Thobe', name_ar: 'ثوب مقلم', price: 70, cost: 45, stock: 40, lowStockThreshold: 8, categoryId: 'CAT001', notes: 'Length 50-60, Width 18-26, multi-color' },
        // Underwear Vests
        ...['Droush', 'Al-Ghazal', 'Al-Aseel'].flatMap(brand => sizes.map(size => ({ name: `${brand} Vest`, name_ar: `فانيلة ${brand}`, price: 16, cost: 10, stock: twoDozen, lowStockThreshold: 6, categoryId: 'CAT003', size }))),
        ...['Pioneer'].flatMap(brand => sizes.map(size => ({ name: `${brand} Vest`, name_ar: `فانيلة ${brand}`, price: 14, cost: 9, stock: twoDozen, lowStockThreshold: 6, categoryId: 'CAT003', size }))),
        ...['Baijeh', 'Goodbye'].flatMap(brand => sizes.map(size => ({ name: `${brand} Vest`, name_ar: `فانيلة ${brand}`, price: 11, cost: 7, stock: twoDozen, lowStockThreshold: 6, categoryId: 'CAT003', size }))),
        // Trousers
        ...['Pioneer', 'Max Lino'].flatMap(brand => sizes.map(size => ({ name: `${brand} Trousers`, name_ar: `سروال ${brand}`, price: 19, cost: 12, stock: twoDozen, lowStockThreshold: 6, categoryId: 'CAT004', size }))),
        ...['Al-Shiaka'].flatMap(brand => sizes.map(size => ({ name: `${brand} Trousers`, name_ar: `سروال ${brand}`, price: 23, cost: 15, stock: twoDozen, lowStockThreshold: 6, categoryId: 'CAT004', size }))),
        ...['Al-Aseel'].flatMap(brand => sizes.map(size => ({ name: `${brand} Trousers`, name_ar: `سروال ${brand}`, price: 20, cost: 13, stock: twoDozen, lowStockThreshold: 6, categoryId: 'CAT004', size }))),
        // More Vests
        ...['Planio High-Neck', 'Marshal High-Neck'].flatMap(brand => sizes.map(size => ({ name: `${brand} Vest`, name_ar: `فانيلة خناق ${brand.split(' ')[0]}`, price: brand.startsWith('P') ? 16 : 10, cost: brand.startsWith('P') ? 10 : 6, stock: twoDozen, lowStockThreshold: 6, categoryId: 'CAT003', size }))),
        // Shemagh
        { name: 'Luxury Red Shemagh', name_ar: 'شماغ فاخر أحمر', price: 35, cost: 22, stock: twoDozen, lowStockThreshold: 6, categoryId: 'CAT005' },
        { name: 'Luxury White Shemagh', name_ar: 'شماغ فاخر أبيض', price: 35, cost: 22, stock: twoDozen, lowStockThreshold: 6, categoryId: 'CAT005' },
        { name: 'Regular Red Shemagh', name_ar: 'شماغ عادي أحمر', price: 20, cost: 12, stock: twoDozen, lowStockThreshold: 6, categoryId: 'CAT005' },
        { name: 'Colored Shemagh', name_ar: 'شماغ ملون', price: 25, cost: 15, stock: twoDozen, lowStockThreshold: 6, categoryId: 'CAT005' },
        // Perfume
        { name: 'Luxury Perfume', name_ar: 'عطر فاخر', price: 15, cost: 8, stock: 20, lowStockThreshold: 5, categoryId: 'CAT006' },
        { name: 'Regular Perfume', name_ar: 'عطر عادي', price: 10, cost: 5, stock: 20, lowStockThreshold: 5, categoryId: 'CAT006' },
        // Briefs
        ...['Droush', 'Al-Ghazal', 'Al-Aseel'].flatMap(brand => sizes.map(size => ({ name: `${brand} Briefs`, name_ar: `سروال داخلي ${brand}`, price: 14, cost: 9, stock: twoDozen, lowStockThreshold: 6, categoryId: 'CAT003', size }))),
        ...['Pioneer', 'Baijeh', 'Goodbye'].flatMap(brand => sizes.map(size => ({ name: `${brand} Briefs`, name_ar: `سروال داخلي ${brand}`, price: 10, cost: 6, stock: twoDozen, lowStockThreshold: 6, categoryId: 'CAT003', size }))),
        // Shirts
        { name: 'Luxury Plain Shirt', name_ar: 'قميص صافي فاخر', price: 35, cost: 22, stock: twoDozen, lowStockThreshold: 6, categoryId: 'CAT007', color: 'White/Colored' },
        { name: 'Regular Striped Shirt', name_ar: 'قميص عادي مخطط', price: 25, cost: 15, stock: twoDozen, lowStockThreshold: 6, categoryId: 'CAT007', color: 'White/Colored' },
        // Misc
        { name: 'Sarong Abu Qaroora', name_ar: 'صارون أبو قارورة', price: 45, cost: 30, stock: 30, lowStockThreshold: 10, categoryId: 'CAT008' },
        { name: 'White Cap', name_ar: 'قبعة بيضاء', price: 8, cost: 4, stock: 30, lowStockThreshold: 10, categoryId: 'CAT005' },
        // Kids Sets
        ...['Droush', 'Al-Aseel'].flatMap(brand => kidsSizes.map(size => ({ name: `${brand} Kids Set`, name_ar: `طقم أطفال ${brand}`, price: 16, cost: 10, stock: twoDozen, lowStockThreshold: 6, categoryId: 'CAT009', size }))),
        ...['Pioneer', 'Baijeh'].flatMap(brand => kidsSizes.map(size => ({ name: `${brand} Kids Set`, name_ar: `طقم أطفال ${brand}`, price: 12, cost: 7, stock: twoDozen, lowStockThreshold: 6, categoryId: 'CAT009', size }))),
    ];

    return items.map(item => {
        const id = `PROD-MISC-${idCounter++}`;
        return {
            ...item,
            id,
            barcode: `MISC${idCounter.toString().padStart(6, '0')}`,
            imageUrl: `https://picsum.photos/seed/${id}/400/400`,
        } as Product;
    });
};


const SEED_DATA = {
  products: [
    ...generateShiakaClassicThobes(),
    ...generateRegularThobes(),
    ...generateMiscProducts()
  ],
  categories: [
    { id: 'CAT001', name: 'Thobes', name_ar: 'أثواب' },
    { id: 'CAT002', name: 'Nightgowns', name_ar: 'ثياب نوم' },
    { id: 'CAT003', name: 'Underwear', name_ar: 'ملابس داخلية' },
    { id: 'CAT004', name: 'Trousers', name_ar: 'سراويل' },
    { id: 'CAT005', name: 'Headwear', name_ar: 'أغطية رأس' },
    { id: 'CAT006', name: 'Accessories', name_ar: 'اكسسوارات' },
    { id: 'CAT007', name: 'Shirts', name_ar: 'قمصان' },
    { id: 'CAT008', name: 'Sarongs', name_ar: 'صوالين' },
    { id: 'CAT009', name: 'Kids Sets', name_ar: 'أطقم أطفال' },
  ] as Category[],
  users: [
    { id: 'USER001', username: 'admin', passwordHash: '$2a$10$fowjS9ezf8zG9gKO01T54.xmY/23y4s8i4s/..H8y0.w.Q.w.w.Q', role: 'admin' },
    { id: 'USER002', username: 'cashier', passwordHash: '$2a$10$fowjS9ezf8zG9gKO01T54.xmY/23y4s8i4s/..H8y0.w.Q.w.w.Q', role: 'cashier' },
  ] as User[],
  customers: [
      { id: 'CUST001', name: 'Ahmed Ali', phone: '0501234567', email: 'ahmed@example.com' },
      { id: 'CUST002', name: 'Mohammed Saleh', phone: '0559876543' },
  ] as Customer[],
  suppliers: [
      { id: 'SUPP001', name: 'Al-Shiaka Fabrics', phone: '0112345678', email: 'sales@shiakafabrics.com' },
      { id: 'SUPP002', name: 'Modern Tailoring Co.', phone: '0128765432' },
  ] as Supplier[],
  sales: [] as Sale[],
  inventory_operations: [] as InventoryOperation[],
};

const DB_KEY = 'shiakaTrackDB_v2';
const INIT_FLAG_KEY = 'shiakaTrackInitialized_v2';

const getDB = () => {
  const data = localStorage.getItem(DB_KEY);
  return data ? JSON.parse(data) : null;
};

const saveDB = (data: any) => {
  localStorage.setItem(DB_KEY, JSON.stringify(data));
};

export const initDB = () => {
  const isInitialized = localStorage.getItem(INIT_FLAG_KEY);
  if (!isInitialized) {
    saveDB(SEED_DATA);
    localStorage.setItem(INIT_FLAG_KEY, 'true');
    console.log('Database seeded successfully!');
  }
};

// --- API Functions ---
// Products
export const getProducts = (): Product[] => getDB()?.products || [];
export const getProductById = (id: string): Product | undefined => getProducts().find(p => p.id === id);
export const saveProduct = (product: Product): Product => {
  const db = getDB();
  const index = db.products.findIndex((p: Product) => p.id === product.id);
  if (index > -1) {
    db.products[index] = product;
  } else {
    db.products.push(product);
  }
  saveDB(db);
  return product;
};
export const deleteProduct = (id: string): void => {
    const db = getDB();
    db.products = db.products.filter((p: Product) => p.id !== id);
    saveDB(db);
};

// Categories
export const getCategories = (): Category[] => getDB()?.categories || [];

// Sales
export const getSales = (): Sale[] => getDB()?.sales || [];
export const saveSale = (sale: Sale): Sale => {
    const db = getDB();
    db.sales.push(sale);
    // Update stock and log inventory operation
    sale.items.forEach(item => {
        const productIndex = db.products.findIndex((p: Product) => p.id === item.id);
        if (productIndex > -1) {
            db.products[productIndex].stock -= item.quantity;
            db.inventory_operations.push({
              id: `INV-OP-${Date.now()}`,
              productId: item.id,
              type: 'sale',
              quantityChange: -item.quantity,
              date: sale.date,
              notes: `Sale ID: ${sale.id}`
            });
        }
    });
    saveDB(db);
    return sale;
};

// Users
export const getUsers = (): User[] => getDB()?.users || [];
export const getUserByUsername = (username: string): User | undefined => getUsers().find(u => u.username === username);

// Customers
export const getCustomers = (): Customer[] => getDB()?.customers || [];
export const saveCustomer = (customer: Customer): Customer => {
  const db = getDB();
  const index = db.customers.findIndex((c: Customer) => c.id === customer.id);
  if (index > -1) {
    db.customers[index] = customer;
  } else {
    db.customers.push(customer);
  }
  saveDB(db);
  return customer;
};
export const deleteCustomer = (id: string): void => {
    const db = getDB();
    db.customers = db.customers.filter((c: Customer) => c.id !== id);
    saveDB(db);
};

// Suppliers
export const getSuppliers = (): Supplier[] => getDB()?.suppliers || [];
export const saveSupplier = (supplier: Supplier): Supplier => {
  const db = getDB();
  const index = db.suppliers.findIndex((s: Supplier) => s.id === supplier.id);
  if (index > -1) {
    db.suppliers[index] = supplier;
  } else {
    db.suppliers.push(supplier);
  }
  saveDB(db);
  return supplier;
};
export const deleteSupplier = (id: string): void => {
    const db = getDB();
    db.suppliers = db.suppliers.filter((s: Supplier) => s.id !== id);
    saveDB(db);
};