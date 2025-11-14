
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  ar: {
    translation: {
      // General
      'ShiakaTrack': 'ShiakaTrack - الشياكة للملابس الجاهزة',
      'Dashboard': 'الرئيسية',
      'POS': 'نقطة البيع',
      'Products': 'المنتجات',
      'Analytics': 'التحليلات والتنبؤات',
      'Management': 'الإدارة',
      'Login': 'تسجيل الدخول',
      'Logout': 'تسجيل الخروج',
      'Username': 'اسم المستخدم',
      'Password': 'كلمة المرور',
      'Welcome': 'مرحباً',
      'Save': 'حفظ',
      'Cancel': 'إلغاء',
      'Edit': 'تعديل',
      'Delete': 'حذف',
      'Add New': 'إضافة جديد',
      'Search': 'بحث...',
      'Name': 'الاسم',
      'Price': 'السعر',
      'Stock': 'المخزون',
      'Actions': 'إجراءات',

      // Dashboard
      'Todays Revenue': 'إيرادات اليوم',
      'Todays Sales': 'مبيعات اليوم',
      'Monthly Revenue': 'إيرادات الشهر',
      'Low Stock Items': 'منتجات قارب مخزونها على النفاد',
      'Sales Overview': 'نظرة عامة على المبيعات',
      'View All': 'عرض الكل',
      'Item': 'الصنف',
      'Remaining': 'المتبقي',

      // POS
      'Scan Barcode or Search': 'امسح الباركود أو ابحث عن المنتج...',
      'Cart': 'السلة',
      'Quantity': 'الكمية',
      'Discount': 'خصم',
      'Subtotal': 'المجموع الفرعي',
      'Tax': 'الضريبة',
      'Total': 'المجموع الكلي',
      'Cash': 'نقدي',
      'Card': 'بطاقة',
      'Checkout': 'الدفع',
      'Print Receipt': 'طباعة الفاتورة',

      // Analytics
      'Sales Forecast': 'توقع المبيعات',
      'Next Month Forecast': 'توقع المبيعات للشهر القادم',
      'Top Selling Products': 'المنتجات الأكثر مبيعًا',
      'Stock Depletion Forecast': 'توقع نفاد المخزون',
      'Will run out in approx.': 'سينفد خلال ~',
      'days': 'أيام',
      'Monthly Performance Analysis': 'تحليل الأداء الشهري',
      'Units Sold': 'وحدات مباعة',
      
      // Products
      'Product Management': 'إدارة المنتجات',
      'Product Name': 'اسم المنتج',
      'Barcode': 'الباركود',
      'Category': 'الفئة',
      'Cost Price': 'سعر التكلفة',
      'Selling Price': 'سعر البيع',
      'Low Stock Threshold': 'حد المخزون المنخفض',
      'Image URL': 'رابط الصورة',

      // Management
      'Customers': 'العملاء',
      'Suppliers': 'الموردون',
      'Reports': 'التقارير',
      'Settings': 'الإعدادات',
      'Users': 'المستخدمون',
      'Phone': 'الهاتف',
      'Email': 'البريد الإلكتروني',
      'Address': 'العنوان',
      'Daily Sales Report': 'تقرير المبيعات اليومي',
      'Monthly Sales Report': 'تقرير المبيعات الشهري',
      'Export to PDF': 'تصدير PDF',
      'Export to CSV': 'تصدير CSV',
      
      // Settings
      'General Settings': 'الإعدادات العامة',
      'Store Name': 'اسم المتجر',
      'Language': 'اللغة',
      'Currency': 'العملة',
      'Tax Rate': 'نسبة الضريبة (%)',
      'Theme': 'المظهر',
      'Light': 'فاتح',
      'Dark': 'داكن',
      'Printer Settings': 'إعدادات الطباعة',
      'Printer Type': 'نوع الطابعة',
      'Thermal': 'حرارية',
    }
  },
  en: {
    translation: {
       // General
      'ShiakaTrack': 'ShiakaTrack - For Ready-Made Garments',
      'Dashboard': 'Dashboard',
      'POS': 'POS',
      'Products': 'Products',
      'Analytics': 'Analytics & Forecast',
      'Management': 'Management',
      'Login': 'Login',
      'Logout': 'Logout',
      'Username': 'Username',
      'Password': 'Password',
      'Welcome': 'Welcome',
      'Save': 'Save',
      'Cancel': 'Cancel',
      'Edit': 'Edit',
      'Delete': 'Delete',
      'Add New': 'Add New',
      'Search': 'Search...',
      'Name': 'Name',
      'Price': 'Price',
      'Stock': 'Stock',
      'Actions': 'Actions',

      // Dashboard
      'Todays Revenue': 'Today\'s Revenue',
      'Todays Sales': 'Today\'s Sales',
      'Monthly Revenue': 'Monthly Revenue',
      'Low Stock Items': 'Low Stock Items',
      'Sales Overview': 'Sales Overview',
      'View All': 'View All',
      'Item': 'Item',
      'Remaining': 'Remaining',
      
      // POS
      'Scan Barcode or Search': 'Scan Barcode or Search Product...',
      'Cart': 'Cart',
      'Quantity': 'Qty',
      'Discount': 'Discount',
      'Subtotal': 'Subtotal',
      'Tax': 'Tax',
      'Total': 'Total',
      'Cash': 'Cash',
      'Card': 'Card',
      'Checkout': 'Checkout',
      'Print Receipt': 'Print Receipt',
      
      // Analytics
      'Sales Forecast': 'Sales Forecast',
      'Next Month Forecast': 'Next Month\'s Sales Forecast',
      'Top Selling Products': 'Top Selling Products',
      'Stock Depletion Forecast': 'Stock Depletion Forecast',
      'Will run out in approx.': 'Will run out in approx.',
      'days': 'days',
      'Monthly Performance Analysis': 'Monthly Performance Analysis',
      'Units Sold': 'Units Sold',
      
      // Products
      'Product Management': 'Product Management',
      'Product Name': 'Product Name',
      'Barcode': 'Barcode',
      'Category': 'Category',
      'Cost Price': 'Cost Price',
      'Selling Price': 'Selling Price',
      'Low Stock Threshold': 'Low Stock Threshold',
      'Image URL': 'Image URL',
      
      // Management
      'Customers': 'Customers',
      'Suppliers': 'Suppliers',
      'Reports': 'Reports',
      'Settings': 'Settings',
      'Users': 'Users',
      'Phone': 'Phone',
      'Email': 'Email',
      'Address': 'Address',
      'Daily Sales Report': 'Daily Sales Report',
      'Monthly Sales Report': 'Monthly Sales Report',
      'Export to PDF': 'Export to PDF',
      'Export to CSV': 'Export to CSV',
      
      // Settings
      'General Settings': 'General Settings',
      'Store Name': 'Store Name',
      'Language': 'Language',
      'Currency': 'Currency',
      'Tax Rate': 'Tax Rate (%)',
      'Theme': 'Theme',
      'Light': 'Light',
      'Dark': 'Dark',
      'Printer Settings': 'Printer Settings',
      'Printer Type': 'Printer Type',
      'Thermal': 'Thermal',
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'ar',
    interpolation: {
      escapeValue: false, 
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
  });

export default i18n;
