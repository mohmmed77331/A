import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { getProducts, saveProduct, deleteProduct, getCategories } from '../services/database';
import { Product, Category } from '../types';
import { Card, Button, Input, Modal } from '../components/ui';
import { Icons } from '../components/Icons';
import { useSettings } from '../context/AppContext';

declare var JsBarcode: any;

const ProductForm = ({ product, onSave, onClose }: { product: Partial<Product> | null; onSave: (product: Product) => void; onClose: () => void; }): React.ReactElement => {
    const { t, i18n } = useTranslation();
    const [formData, setFormData] = useState<Partial<Product>>({});
    const categories = useMemo(() => getCategories(), []);

    useEffect(() => {
        setFormData(product || {
            name: '', name_ar: '', barcode: '', price: 0, cost: 0, stock: 0,
            lowStockThreshold: 10, categoryId: categories[0]?.id || '', color: '', color_ar: '',
            size: '', imageUrl: '', notes: ''
        });
    }, [product, categories]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const target = e.target as HTMLInputElement;
        const isNumber = target.type === 'number';
        setFormData(prev => ({ ...prev, [name]: isNumber ? parseFloat(value) || 0 : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData as Product);
    };

    const formElementStyles = "bg-[var(--color-input-bg)] border border-[var(--color-border)] text-[var(--color-text-base)] placeholder-[var(--color-text-muted)] text-sm rounded-lg focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)] block w-full p-2.5 transition duration-300";

    return (
      <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto p-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input name="name" placeholder={`${t('Product Name')} (EN)`} value={formData.name || ''} onChange={handleChange} required />
              <Input name="name_ar" placeholder={`${t('Product Name')} (AR)`} value={formData.name_ar || ''} onChange={handleChange} required />
              <Input name="barcode" placeholder={`${t('Barcode')} (leave empty to auto-generate)`} value={formData.barcode || ''} onChange={handleChange} />
              
              <select name="categoryId" value={formData.categoryId} onChange={handleChange} className={formElementStyles}>
                  {categories.map(cat => (
                      <option key={cat.id} value={cat.id} className="bg-[var(--color-card)] text-[var(--color-text-base)]">
                          {i18n.language === 'ar' ? cat.name_ar : cat.name}
                      </option>
                  ))}
              </select>

              <Input name="price" type="number" step="0.01" placeholder={t('Selling Price')} value={formData.price || ''} onChange={handleChange} />
              <Input name="cost" type="number" step="0.01" placeholder={t('Cost Price')} value={formData.cost || ''} onChange={handleChange} />
              <Input name="stock" type="number" placeholder={t('Stock')} value={formData.stock || ''} onChange={handleChange} />
              <Input name="lowStockThreshold" type="number" placeholder={t('Low Stock Threshold')} value={formData.lowStockThreshold || ''} onChange={handleChange} />
              <Input name="color" placeholder="Color (EN)" value={formData.color || ''} onChange={handleChange} />
              <Input name="color_ar" placeholder="اللون (AR)" value={formData.color_ar || ''} onChange={handleChange} />
              <Input name="size" placeholder="Size / المقاس" value={formData.size || ''} onChange={handleChange} />
              <Input name="width" placeholder="Width / العرض" value={formData.width || ''} onChange={handleChange} />
              <Input name="imageUrl" className="md:col-span-2" placeholder={t('Image URL')} value={formData.imageUrl || ''} onChange={handleChange} />
              <textarea name="notes" placeholder="Notes / ملاحظات" value={formData.notes || ''} onChange={handleChange} className={`md:col-span-2 ${formElementStyles}`} />
          </div>
          <div className="flex justify-end gap-4 pt-4">
              <Button type="button" variant="secondary" onClick={onClose}>{t('Cancel')}</Button>
              <Button type="submit">{t('Save')}</Button>
          </div>
      </form>
    );
};


const Products = (): React.ReactElement => {
    const { t, i18n } = useTranslation();
    const { formatCurrency } = useSettings();
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
    const barcodeRef = useRef<HTMLDivElement>(null);
    const [barcodeProduct, setBarcodeProduct] = useState<Product | null>(null);

    useEffect(() => {
        setProducts(getProducts());
        setCategories(getCategories());
    }, []);

    useEffect(() => {
        if (barcodeProduct && barcodeRef.current) {
            const canvas = barcodeRef.current.querySelector('canvas');
            if(canvas) {
                JsBarcode(canvas, barcodeProduct.barcode, {
                    format: "CODE128",
                    displayValue: true,
                    fontSize: 14,
                    width: 1.5,
                    height: 60,
                });
                
                const printWindow = window.open('', '_blank');
                printWindow?.document.write(`<html><head><title>Print Barcode</title><style>body{text-align:center; margin: 20px;} canvas{max-width: 100%;} h4, p { margin: 5px 0; font-family: sans-serif; }</style></head><body>`);
                printWindow?.document.write(barcodeRef.current.innerHTML);
                printWindow?.document.write(`</body></html>`);
                printWindow?.document.close();
                printWindow?.focus();
                printWindow?.print();
                printWindow?.close();
                setBarcodeProduct(null); // Reset after printing
            }
        }
    }, [barcodeProduct]);

    const categoryMap = useMemo(() => {
        return categories.reduce((acc, cat) => {
            acc[cat.id] = cat;
            return acc;
        }, {} as Record<string, Category>);
    }, [categories]);

    const filteredProducts = useMemo(() => {
        return products.filter(p =>
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.name_ar.includes(searchTerm) ||
            p.barcode.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [products, searchTerm]);

    const handleOpenModal = (product: Partial<Product> | null = null) => {
        setEditingProduct(product);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingProduct(null);
    };

    const handleSave = (product: Product) => {
        const productToSave = { ...product };
        if (!productToSave.id) {
            productToSave.id = `PROD-${Date.now()}`;
        }
        if (!productToSave.barcode) {
            productToSave.barcode = Date.now().toString();
        }
        saveProduct(productToSave);
        setProducts(getProducts());
        handleCloseModal();
    };

    const handleDelete = (id: string) => {
        if(window.confirm(t('Are you sure you want to delete this product?'))) {
            deleteProduct(id);
            setProducts(getProducts());
        }
    };

    const handlePrintBarcode = (product: Product) => {
        setBarcodeProduct(product);
    };
    
    return (
        <div className="space-y-6">
            <Card className="p-4 flex flex-wrap justify-between items-center gap-4">
                <h1 className="text-2xl font-bold">{t('Product Management')}</h1>
                <div className="flex gap-4">
                    <Input 
                        placeholder={t('Search')} 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        icon={<Icons.Search />}
                    />
                    <Button onClick={() => handleOpenModal()} icon={<Icons.Add/>}>{t('Add New')}</Button>
                </div>
            </Card>
            
            <Card className="overflow-x-auto">
                <table className="w-full text-sm text-left rtl:text-right text-[var(--color-text-base)]">
                    <thead className="text-xs uppercase bg-[var(--color-background)] text-[var(--color-text-muted)]">
                        <tr>
                            <th scope="col" className="px-6 py-3">{t('Product Name')}</th>
                            <th scope="col" className="px-6 py-3">{t('Barcode')}</th>
                            <th scope="col" className="px-6 py-3">{t('Category')}</th>
                            <th scope="col" className="px-6 py-3">{t('Price')}</th>
                            <th scope="col" className="px-6 py-3">{t('Stock')}</th>
                            <th scope="col" className="px-6 py-3 text-center">{t('Actions')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredProducts.map(p => (
                            <tr key={p.id} className="border-b border-[var(--color-border)] hover:bg-[var(--color-background)] transition-colors">
                                <td className="px-6 py-4 font-medium flex items-center gap-3">
                                    <img src={p.imageUrl} alt={p.name} className="w-10 h-10 rounded-md object-cover"/>
                                    <span>{i18n.language === 'ar' ? p.name_ar : p.name} {p.size ? `(${p.size})` : ''}</span>
                                </td>
                                <td className="px-6 py-4 font-mono">{p.barcode}</td>
                                <td className="px-6 py-4">{categoryMap[p.categoryId] ? (i18n.language === 'ar' ? categoryMap[p.categoryId].name_ar : categoryMap[p.categoryId].name) : 'N/A'}</td>
                                <td className="px-6 py-4">{formatCurrency(p.price)}</td>
                                <td className="px-6 py-4">
                                    <span className={p.stock <= p.lowStockThreshold ? 'text-red-500 font-bold' : ''}>
                                        {p.stock}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <div className="flex justify-center gap-2">
                                        <Button variant="secondary" onClick={() => handlePrintBarcode(p)} className="!p-2"><Icons.Print size={16}/></Button>
                                        <Button variant="secondary" onClick={() => handleOpenModal(p)} className="!p-2"><Icons.Edit size={16}/></Button>
                                        <Button variant="danger" onClick={() => handleDelete(p.id)} className="!p-2"><Icons.Trash size={16}/></Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Card>
            
            {isModalOpen && (
                 <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingProduct ? t('Edit') : t('Add New')}>
                    <ProductForm
                        product={editingProduct}
                        onSave={handleSave}
                        onClose={handleCloseModal}
                    />
                 </Modal>
            )}

            {/* Hidden div for barcode printing */}
            <div ref={barcodeRef} style={{ display: 'none' }}>
                {barcodeProduct && (
                    <div>
                        <h4>{i18n.language === 'ar' ? barcodeProduct.name_ar : barcodeProduct.name}</h4>
                        <canvas id="barcode-canvas"></canvas>
                        <p>{formatCurrency(barcodeProduct.price)}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Products;