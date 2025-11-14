import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Settings as AppSettings, Customer, Supplier, Sale, Product } from '../types';
import { useSettings, useAuth } from '../context/AppContext';
import { Button, Card, Input, Modal } from '../components/ui';
import { Icons } from '../components/Icons';
import { getCustomers, saveCustomer, deleteCustomer, getSuppliers, saveSupplier, deleteSupplier, getSales, getProducts } from '../services/database';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

type Tab = 'customers' | 'suppliers' | 'salesHistory' | 'reports' | 'settings';

const Management = (): React.ReactElement => {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState<Tab>('customers');

    const tabs: { id: Tab; label: string; icon: React.ReactElement }[] = [
        { id: 'customers', label: t('Customers'), icon: <Icons.Customer /> },
        { id: 'suppliers', label: t('Suppliers'), icon: <Icons.Supplier /> },
        { id: 'salesHistory', label: t('Sales History'), icon: <Icons.Receipt /> },
        { id: 'reports', label: t('Reports'), icon: <Icons.Report /> },
        { id: 'settings', label: t('Settings'), icon: <Icons.Settings /> },
    ];

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">{t('Management')}</h1>
            <Card className="p-2 flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-2 md:rtl:space-x-reverse">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex-1 p-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors ${activeTab === tab.id ? 'bg-[var(--color-primary)] text-[var(--color-primary-text)]' : 'hover:bg-[var(--color-secondary)]'}`}
                    >
                        {tab.icon} {tab.label}
                    </button>
                ))}
            </Card>

            <div>
                {activeTab === 'customers' && <CustomersTab />}
                {activeTab === 'suppliers' && <SuppliersTab />}
                {activeTab === 'salesHistory' && <SalesHistoryTab />}
                {activeTab === 'reports' && <ReportsTab />}
                {activeTab === 'settings' && <SettingsTab />}
            </div>
        </div>
    );
};

const SettingsTab = () => {
    const { t } = useTranslation();
    const { settings, updateSetting } = useSettings();

    const handleSettingsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const target = e.target as HTMLInputElement;
        const finalValue = target.type === 'number' ? parseFloat(value) : value;
        updateSetting(name as keyof AppSettings, finalValue as AppSettings[keyof AppSettings]);
    };

    const formElementStyles = "bg-[var(--color-input-bg)] border border-[var(--color-border)] text-[var(--color-text-base)] placeholder-[var(--color-text-muted)] text-sm rounded-lg focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)] block w-full p-2.5 transition duration-300";


    return (
        <Card className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-[var(--color-text-muted)]">{t('Store Name')}</label>
                    <Input name="storeName" value={settings.storeName} onChange={handleSettingsChange} />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-[var(--color-text-muted)]">{t('Language')}</label>
                    <select name="language" value={settings.language} onChange={handleSettingsChange} className={formElementStyles}>
                        <option value="ar" className="bg-[var(--color-card)] text-[var(--color-text-base)]">العربية</option>
                        <option value="en" className="bg-[var(--color-card)] text-[var(--color-text-base)]">English</option>
                    </select>
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-[var(--color-text-muted)]">{t('Currency')}</label>
                    <select name="currency" value={settings.currency} onChange={handleSettingsChange} className={formElementStyles}>
                        <option value="SAR" className="bg-[var(--color-card)] text-[var(--color-text-base)]">ريال سعودي (SAR)</option>
                        <option value="YER" className="bg-[var(--color-card)] text-[var(--color-text-base)]">ريال يمني (YER)</option>
                    </select>
                </div>
                 <div className="space-y-2">
                    <label className="text-sm font-medium text-[var(--color-text-muted)]">{t('Tax Rate')}</label>
                    <Input name="taxRate" type="number" value={settings.taxRate} onChange={handleSettingsChange} />
                </div>
                 <div className="space-y-2">
                    <label className="text-sm font-medium text-[var(--color-text-muted)]">{t('Theme')}</label>
                    <select name="theme" value={settings.theme} onChange={handleSettingsChange} className={formElementStyles}>
                        <option value="dark" className="bg-[var(--color-card)] text-[var(--color-text-base)]">{t('Dark')}</option>
                        <option value="light" className="bg-[var(--color-card)] text-[var(--color-text-base)]">{t('Light')}</option>
                    </select>
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-[var(--color-text-muted)]">{t('Printer Type')}</label>
                    <select name="printerType" value={settings.printerType} onChange={handleSettingsChange} className={formElementStyles}>
                        <option value="A4" className="bg-[var(--color-card)] text-[var(--color-text-base)]">A4</option>
                        <option value="thermal" className="bg-[var(--color-card)] text-[var(--color-text-base)]">{t('Thermal')}</option>
                    </select>
                </div>
            </div>
        </Card>
    );
};

const CrudList = <T extends { id: string; name: string; phone?: string; email?: string }>({ title, getItems, saveItem, deleteItem }: { title: string; getItems: () => T[]; saveItem: (item: T) => T; deleteItem: (id: string) => void; }) => {
    const { t } = useTranslation();
    const [items, setItems] = useState<T[]>(getItems());
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<T | null>(null);

    const handleSave = (item: T) => {
        const itemToSave = item.id ? item : { ...item, id: `ITEM-${Date.now()}` } as T;
        saveItem(itemToSave);
        setItems(getItems());
        setIsModalOpen(false);
        setEditingItem(null);
    };

    const handleDelete = (id: string) => {
        if(window.confirm('Are you sure?')) {
            deleteItem(id);
            setItems(getItems());
        }
    };
    
    return (
        <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">{title}</h2>
                <Button onClick={() => { setEditingItem(null); setIsModalOpen(true); }} icon={<Icons.Add/>}>{t('Add New')}</Button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left rtl:text-right text-[var(--color-text-base)]">
                    <thead className="text-xs uppercase bg-[var(--color-background)] text-[var(--color-text-muted)]">
                      <tr>
                        <th className="p-2">{t('Name')}</th>
                        <th className="p-2">{t('Phone')}</th>
                        <th className="p-2">{t('Email')}</th>
                        <th className="p-2">{t('Actions')}</th>
                      </tr>
                    </thead>
                    <tbody>
                        {items.map(item => (
                            <tr key={item.id} className="border-b border-[var(--color-border)]">
                                <td className="p-2">{item.name}</td>
                                <td className="p-2">{item.phone}</td>
                                <td className="p-2">{item.email}</td>
                                <td className="p-2 flex gap-2">
                                    <Button variant="secondary" onClick={() => { setEditingItem(item); setIsModalOpen(true); }} className="!p-2"><Icons.Edit size={16}/></Button>
                                    <Button variant="danger" onClick={() => handleDelete(item.id)} className="!p-2"><Icons.Trash size={16}/></Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {isModalOpen && (
                <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingItem ? t('Edit') : t('Add New')}>
                  <CrudForm<T>
                      item={editingItem}
                      onSave={handleSave}
                      onClose={() => setIsModalOpen(false)}
                  />
                </Modal>
            )}
        </Card>
    );
};

const CrudForm = <T extends { id?: string; name: string; phone?: string; email?: string; address?: string }>({ item, onSave, onClose }: { item: T | null; onSave: (item: T) => void; onClose: () => void; }): React.ReactElement => {
    const { t } = useTranslation();
    const [formData, setFormData] = useState<T>(item || { name: '' } as T);
    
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

const CustomersTab = () => <CrudList<Customer> title="Customers" getItems={getCustomers} saveItem={saveCustomer} deleteItem={deleteCustomer} />;
const SuppliersTab = () => <CrudList<Supplier> title="Suppliers" getItems={getSuppliers} saveItem={saveSupplier} deleteItem={deleteSupplier} />;

const SalesHistoryTab = () => {
    const { t, i18n } = useTranslation();
    const { formatCurrency } = useSettings();
    const [sales] = useState(() => getSales().sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedSale, setSelectedSale] = useState<Sale | null>(null);

    const filteredSales = useMemo(() => {
        return sales.filter(s => 
            s.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.customerName?.toLowerCase().includes(searchTerm.toLowerCase())
        )
    }, [sales, searchTerm]);

    return (
        <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">{t('Sales History')}</h2>
                <Input 
                    placeholder={t('Search by ID or Customer...')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    icon={<Icons.Search/>}
                    className="max-w-xs"
                />
            </div>
             <div className="overflow-x-auto">
                <table className="w-full text-sm text-left rtl:text-right text-[var(--color-text-base)]">
                    <thead className="text-xs uppercase bg-[var(--color-background)] text-[var(--color-text-muted)]">
                      <tr>
                        <th className="p-2">{t('Sale ID')}</th>
                        <th className="p-2">{t('Date')}</th>
                        <th className="p-2">{t('Customer')}</th>
                        <th className="p-2">{t('Items')}</th>
                        <th className="p-2">{t('Total')}</th>
                        <th className="p-2">{t('Actions')}</th>
                      </tr>
                    </thead>
                    <tbody>
                        {filteredSales.map(sale => (
                            <tr key={sale.id} className="border-b border-[var(--color-border)]">
                                <td className="p-2 font-mono">{sale.id}</td>
                                <td className="p-2">{new Date(sale.date).toLocaleString()}</td>
                                <td className="p-2">{sale.customerName || t('Walk-in Customer')}</td>
                                <td className="p-2">{sale.items.length}</td>
                                <td className="p-2 font-semibold">{formatCurrency(sale.total)}</td>
                                <td className="p-2">
                                    <Button variant="secondary" onClick={() => setSelectedSale(sale)} className="!p-2"><Icons.Receipt size={16}/></Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {selectedSale && (
                <Modal isOpen={!!selectedSale} onClose={() => setSelectedSale(null)} title={`${t('Sale Details')}: ${selectedSale.id}`}>
                    <div className="space-y-4">
                        <p><strong>{t('Date')}:</strong> {new Date(selectedSale.date).toLocaleString()}</p>
                        <p><strong>{t('Customer')}:</strong> {selectedSale.customerName || t('Walk-in Customer')}</p>
                        <div className="border-t border-[var(--color-border)] pt-2 mt-2">
                            {selectedSale.items.map(item => (
                                <div key={item.id} className="flex justify-between text-sm">
                                    <span>{item.quantity} x {i18n.language === 'ar' ? item.name_ar : item.name}</span>
                                    <span>{formatCurrency(item.finalPrice * item.quantity)}</span>
                                </div>
                            ))}
                        </div>
                        <div className="border-t-2 border-[var(--color-border)] pt-2 mt-2 space-y-1 font-semibold">
                            <div className="flex justify-between"><span>{t('Subtotal')}</span><span>{formatCurrency(selectedSale.subtotal)}</span></div>
                            <div className="flex justify-between text-red-500"><span>{t('Discount')}</span><span>- {formatCurrency(selectedSale.discount)}</span></div>
                            <div className="flex justify-between"><span>{t('Tax')}</span><span>+ {formatCurrency(selectedSale.tax)}</span></div>
                            <div className="flex justify-between text-lg"><span>{t('Total')}</span><span>{formatCurrency(selectedSale.total)}</span></div>
                        </div>
                    </div>
                </Modal>
            )}
        </Card>
    );
};


const ReportsTab = () => {
    const { t, i18n } = useTranslation();
    const { settings, formatCurrency } = useSettings();
    const { user } = useAuth();
    
    const generateSalesReport = (period: 'daily' | 'monthly') => {
        const allSales = getSales();
        const allProducts = getProducts();
        const productMap = allProducts.reduce((map, p) => ({...map, [p.id]: p}), {} as Record<string, Product>);

        const now = new Date();
        let salesToReport: Sale[];
        let reportTitle = '';
        
        if (period === 'daily') {
            const todayStr = now.toISOString().split('T')[0];
            salesToReport = allSales.filter(s => s.date.startsWith(todayStr));
            reportTitle = `${t('Daily Sales Report')} - ${now.toLocaleDateString()}`;
        } else {
            const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            salesToReport = allSales.filter(s => new Date(s.date) >= firstDayOfMonth);
            reportTitle = `${t('Monthly Sales Report')} - ${now.toLocaleString(i18n.language, { month: 'long', year: 'numeric' })}`;
        }

        const doc = new (jsPDF as any)();
        doc.setFont('helvetica', 'bold');
        doc.text(settings.storeName, 10, 10);
        doc.setFont('helvetica', 'normal');
        doc.text(reportTitle, 10, 20);
        doc.text(`Generated by: ${user?.username} | ${now.toLocaleString()}`, 10, 25);
        
        const head = [['ID', 'Date', 'Customer', 'Items', 'Total']];
        const body = salesToReport.map(s => ([
            s.id,
            new Date(s.date).toLocaleDateString(),
            s.customerName || 'N/A',
            s.items.length.toString(),
            formatCurrency(s.total)
        ]));

        let totalRevenue = salesToReport.reduce((sum, s) => sum + s.total, 0);
        
        (doc as any).autoTable({
            startY: 35,
            head: head,
            body: body,
            foot: [['Total', '', '', salesToReport.length, formatCurrency(totalRevenue)]],
            showFoot: 'lastPage',
        });
        
        doc.save(`${period}_sales_report_${Date.now()}.pdf`);
    };

    return (
        <Card className="p-6 space-y-4">
             <h2 className="text-xl font-bold">{t('Reports')}</h2>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button onClick={() => generateSalesReport('daily')} className="!py-4" icon={<Icons.Export/>}>{t('Daily Sales Report')}</Button>
                <Button onClick={() => generateSalesReport('monthly')} className="!py-4" icon={<Icons.Export/>}>{t('Monthly Sales Report')}</Button>
             </div>
        </Card>
    )
}

export default Management;