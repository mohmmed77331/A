import React, { useState, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { getProducts, saveSale, getCustomers, saveCustomer } from '../services/database';
import { useSettings, useAuth } from '../context/AppContext';
import { Card, Input, Button, Modal } from '../components/ui';
import { Icons } from '../components/Icons';
import { CartItem, Product, Sale, Customer } from '../types';
import jsPDF from 'jspdf';
import { motion, AnimatePresence } from 'framer-motion';
import { AmiriFontBase64 } from '../lib/AmiriFontBase64';

const POS = (): React.ReactElement => {
    const { t, i18n } = useTranslation();
    const { settings, formatCurrency } = useSettings();
    const { user } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    const [cart, setCart] = useState<CartItem[]>([]);
    const [customers, setCustomers] = useState(() => getCustomers());
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
    
    const products = useMemo(() => getProducts(), []);
    
    const filteredProducts = useMemo(() => {
        if (!searchTerm) return [];
        return products.filter(p =>
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.name_ar.includes(searchTerm) ||
            p.barcode.includes(searchTerm)
        ).slice(0, 5);
    }, [searchTerm, products]);

    const addToCart = (product: Product) => {
        setCart(prevCart => {
            const existingItem = prevCart.find(item => item.id === product.id);
            if (existingItem) {
                return prevCart.map(item =>
                    item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
                );
            }
            return [...prevCart, { ...product, quantity: 1, discount: 0 }];
        });
        setSearchTerm('');
    };

    const updateCartItem = (id: string, newQuantity: number, newDiscount: number) => {
        setCart(cart.map(item => 
            item.id === id ? { ...item, quantity: Math.max(0, newQuantity), discount: Math.max(0, Math.min(100, newDiscount)) } : item
        ).filter(item => item.quantity > 0));
    };

    const subtotal = useMemo(() => cart.reduce((acc, item) => acc + item.price * item.quantity, 0), [cart]);
    const totalDiscount = useMemo(() => cart.reduce((acc, item) => acc + (item.price * item.quantity * item.discount / 100), 0), [cart]);
    const tax = useMemo(() => (subtotal - totalDiscount) * (settings.taxRate / 100), [subtotal, totalDiscount, settings.taxRate]);
    const total = useMemo(() => subtotal - totalDiscount + tax, [subtotal, totalDiscount, tax]);

    const handleCheckout = (paymentMethod: 'cash' | 'card') => {
        if (cart.length === 0) return;
        
        const newSale: Sale = {
            id: `SALE-${Date.now()}`,
            date: new Date().toISOString(),
            items: cart.map(item => ({...item, finalPrice: item.price * (1 - item.discount / 100)})),
            subtotal,
            discount: totalDiscount,
            tax,
            total,
            paymentMethod,
            cashierId: user?.id || 'N/A',
            customerId: selectedCustomer?.id,
            customerName: selectedCustomer?.name,
        };

        saveSale(newSale);
        printReceipt(newSale);
        setCart([]);
        setSelectedCustomer(null);
    };

    const handleSaveCustomer = (customer: Customer) => {
        const newCustomer = saveCustomer(customer);
        setCustomers(getCustomers());
        setSelectedCustomer(newCustomer);
        setIsCustomerModalOpen(false);
    };

    const printReceipt = (sale: Sale) => {
        const doc = new jsPDF({
            orientation: 'p',
            unit: 'mm',
            format: [80, 297] // Thermal printer roll
        });

        // Add the Amiri font to jsPDF
        doc.addFileToVFS("Amiri-Regular.ttf", AmiriFontBase64);
        doc.addFont("Amiri-Regular.ttf", "Amiri", "normal");
        doc.setFont("Amiri");

        const isRTL = i18n.language === 'ar';
        const page_width = doc.internal.pageSize.getWidth();
        const margin = 5;
        let y = 10;
        
        const reverseText = (text: string) => isRTL ? text.split('').reverse().join('') : text;
        const alignRight = (text: string) => isRTL ? doc.text(text, page_width - margin, y, { align: 'right' }) : doc.text(text, margin, y, { align: 'left' });
        const alignLeft = (text: string) => isRTL ? doc.text(text, margin, y, { align: 'left' }) : doc.text(text, page_width - margin, y, { align: 'right' });

        doc.setFontSize(12);
        alignRight(reverseText(settings.storeName));
        y += 8;

        doc.setFontSize(8);
        alignRight(`${reverseText(t('Receipt'))}: ${sale.id}`);
        y += 5;
        alignRight(new Date(sale.date).toLocaleString());
        y += 5;
        if(sale.customerName) {
            alignRight(`${reverseText(t('Customer'))}: ${reverseText(sale.customerName)}`);
            y += 5;
        }

        y += 5;
        doc.line(margin, y, page_width - margin, y);
        y += 5;

        sale.items.forEach(item => {
            const itemName = isRTL ? reverseText(item.name_ar) : item.name;
            const priceText = formatCurrency(item.finalPrice * item.quantity);
            alignRight(`${item.quantity} x ${itemName}`);
            alignLeft(priceText);
            y += 7;
        });

        y += 5;
        doc.line(margin, y, page_width - margin, y);
        y += 5;
        
        doc.setFontSize(10);
        alignRight(reverseText(t('Subtotal')));
        alignLeft(formatCurrency(sale.subtotal));
        y += 7;
        alignRight(reverseText(t('Discount')));
        alignLeft(`- ${formatCurrency(sale.discount)}`);
        y += 7;
        alignRight(reverseText(t('Tax')));
        alignLeft(`+ ${formatCurrency(sale.tax)}`);
        y += 7;

        doc.setFontSize(12);
        doc.setFont('Amiri', 'bold');
        alignRight(reverseText(t('Total')));
        alignLeft(formatCurrency(sale.total));
        
        doc.autoPrint();
        window.open(doc.output('bloburl'), '_blank');
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-8rem)]">
            <div className="lg:col-span-2 flex flex-col gap-4">
                <Card className="p-4">
                    <Input 
                        placeholder={t('Scan Barcode or Search')}
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        icon={<Icons.Search />}
                    />
                </Card>
                {filteredProducts.length > 0 && (
                    <Card className="p-2 space-y-1 z-10">
                        {filteredProducts.map(p => (
                            <div key={p.id} onClick={() => addToCart(p)} className="flex justify-between items-center p-2 hover:bg-[var(--color-secondary)] rounded-md cursor-pointer">
                                <span>{i18n.language === 'ar' ? p.name_ar : p.name} ({p.stock})</span>
                                <span>{formatCurrency(p.price)}</span>
                            </div>
                        ))}
                    </Card>
                )}
                <Card className="flex-1 p-4 overflow-y-auto">
                    <h2 className="text-lg font-semibold mb-2">{t('Cart')}</h2>
                    <div className="space-y-2">
                        <AnimatePresence>
                        {cart.map(item => (
                            <motion.div
                                key={item.id}
                                layout
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                transition={{ duration: 0.3 }}
                                className="flex items-center gap-2 p-2 bg-[var(--color-background)] rounded-lg"
                            >
                                <img src={item.imageUrl} alt={item.name} className="w-12 h-12 rounded-md object-cover"/>
                                <div className="flex-1">
                                    <p className="font-semibold text-sm">{i18n.language === 'ar' ? item.name_ar : item.name}</p>
                                    <p className="text-xs text-[var(--color-text-muted)]">{formatCurrency(item.price)}</p>
                                </div>
                                <Input type="number" value={item.quantity} onChange={(e) => updateCartItem(item.id, parseInt(e.target.value) || 0, item.discount)} className="w-16 text-center" />
                                <Input type="number" value={item.discount} onChange={(e) => updateCartItem(item.id, item.quantity, parseInt(e.target.value) || 0)} className="w-20 text-center" placeholder={`${t('Discount')} %`} />
                                <Button variant="danger" onClick={() => updateCartItem(item.id, 0, 0)} className="!p-2"><Icons.Trash size={16}/></Button>
                            </motion.div>
                        ))}
                        </AnimatePresence>
                         {cart.length === 0 && <p className="text-center text-[var(--color-text-muted)] py-8">{t('Cart is empty')}</p>}
                    </div>
                </Card>
            </div>
            
            <Card className="p-6 flex flex-col">
                <div className="mb-4">
                  <label className="text-sm font-medium text-[var(--color-text-muted)]">{t('Customer')}</label>
                  <div className="flex gap-2">
                    <select
                      value={selectedCustomer?.id || ''}
                      onChange={(e) => setSelectedCustomer(customers.find(c => c.id === e.target.value) || null)}
                      className="bg-[var(--color-input-bg)] border border-[var(--color-border)] text-[var(--color-text-base)] text-sm rounded-lg focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)] block w-full p-2.5"
                    >
                      <option value="">{t('Walk-in Customer')}</option>
                      {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    <Button onClick={() => setIsCustomerModalOpen(true)} className="!p-2.5"><Icons.Add size={20}/></Button>
                  </div>
                </div>
                <h2 className="text-2xl font-bold mb-6">{t('Total')}</h2>
                <div className="space-y-3 text-lg flex-1">
                    <div className="flex justify-between"><span>{t('Subtotal')}</span><span>{formatCurrency(subtotal)}</span></div>
                    <div className="flex justify-between text-red-500"><span>{t('Discount')}</span><span>- {formatCurrency(totalDiscount)}</span></div>
                    <div className="flex justify-between"><span>{t('Tax')} ({settings.taxRate}%)</span><span>+ {formatCurrency(tax)}</span></div>
                    <hr className="my-4 border-[var(--color-border)]" />
                    <div className="flex justify-between font-bold text-2xl"><span>{t('Total')}</span><span>{formatCurrency(total)}</span></div>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-6">
                    <Button onClick={() => handleCheckout('cash')} className="!py-4 text-xl" disabled={cart.length === 0}><Icons.Dollar />{t('Cash')}</Button>
                    <Button onClick={() => handleCheckout('card')} className="!py-4 text-xl" disabled={cart.length === 0}><Icons.POS />{t('Card')}</Button>
                </div>
            </Card>
            
            <Modal isOpen={isCustomerModalOpen} onClose={() => setIsCustomerModalOpen(false)} title={t('Add New Customer')}>
                <CrudForm<Customer> item={null} onSave={handleSaveCustomer} onClose={() => setIsCustomerModalOpen(false)} />
            </Modal>
        </div>
    );
};


const CrudForm = <T extends { id?: string; name: string; phone?: string; email?: string; address?: string }>({ item, onSave, onClose }: { item: T | null; onSave: (item: T) => void; onClose: () => void; }) => {
    const { t } = useTranslation();
    const [formData, setFormData] = useState<T>(item || { name: '', id: `CUST-${Date.now()}` } as T);
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Input name="name" placeholder={t('Name')} value={formData.name} onChange={handleChange} required />
            <Input name="phone" placeholder={t('Phone')} value={formData.phone || ''} onChange={handleChange} />
            <Input name="email" type="email" placeholder={t('Email')} value={formData.email || ''} onChange={handleChange} />
            <Input name="address" placeholder={t('Address')} value={formData.address || ''} onChange={handleChange} />
            <div className="flex justify-end gap-4 pt-4">
                <Button type="button" variant="secondary" onClick={onClose}>{t('Cancel')}</Button>
                <Button type="submit">{t('Save')}</Button>
            </div>
        </form>
    );
};


export default POS;