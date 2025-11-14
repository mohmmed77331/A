import React, { useMemo, useState } from 'react';
import { Card } from '../components/ui';
import { useTranslation } from 'react-i18next';
import { getSales, getProducts } from '../services/database';
import { useSettings } from '../context/AppContext';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { Icons } from '../components/Icons';
import { Product } from '../types';

type FilterPeriod = 'today' | '7d' | '30d';

const Dashboard = () => {
  const { t, i18n } = useTranslation();
  const { formatCurrency } = useSettings();
  const [filter, setFilter] = useState<FilterPeriod>('today');

  const sales = useMemo(() => getSales(), []);
  const products = useMemo(() => getProducts(), []);

  // --- Data Calculations ---
  const { revenue, salesCount, salesChartData } = useMemo(() => {
    const now = new Date();
    let startDate = new Date();
    let daysToChart = 1;

    switch (filter) {
      case '7d':
        startDate.setDate(now.getDate() - 7);
        daysToChart = 7;
        break;
      case '30d':
        startDate.setDate(now.getDate() - 30);
        daysToChart = 30;
        break;
      case 'today':
      default:
        startDate.setHours(0, 0, 0, 0);
        break;
    }

    const filteredSales = sales.filter(s => new Date(s.date) >= startDate);
    
    const revenue = filteredSales.reduce((acc, s) => acc + s.total, 0);
    const salesCount = filteredSales.length;

    const salesByDay: { [key: string]: number } = {};
    for (const sale of filteredSales) {
      const day = new Date(sale.date).toLocaleDateString('en-CA');
      salesByDay[day] = (salesByDay[day] || 0) + sale.total;
    }

    const salesChartData = Array.from({ length: daysToChart }, (_, i) => {
      const d = new Date();
      d.setDate(now.getDate() - (daysToChart - 1 - i));
      const dayKey = d.toLocaleDateString('en-CA');
      return { name: dayKey, sales: salesByDay[dayKey] || 0 };
    });

    return { revenue, salesCount, salesChartData };
  }, [sales, filter]);

  const monthlyRevenue = useMemo(() => {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    return sales
      .filter(s => new Date(s.date) >= firstDayOfMonth)
      .reduce((acc, s) => acc + s.total, 0);
  }, [sales]);

  const lowStockProducts = products.filter(p => p.stock <= p.lowStockThreshold).slice(0, 5);

  const filterButtons: { id: FilterPeriod, label: string }[] = [
    { id: 'today', label: 'Today' },
    { id: '7d', label: 'Last 7 Days' },
    { id: '30d', label: 'Last 30 Days' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold">{t('Dashboard')}</h1>
        <div className="flex items-center gap-2 p-1 rounded-lg bg-[var(--color-card)] border border-[var(--color-border)]">
          {filterButtons.map(btn => (
            <button
              key={btn.id}
              onClick={() => setFilter(btn.id)}
              className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-colors ${filter === btn.id ? 'bg-[var(--color-primary)] text-[var(--color-primary-text)] shadow' : 'text-[var(--color-text-muted)] hover:bg-[var(--color-secondary)]'}`}
            >
              {t(btn.label)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={<Icons.Dollar />} title={t('Revenue')} value={formatCurrency(revenue)} color="green" />
        <StatCard icon={<Icons.POS />} title={t('Sales')} value={salesCount.toString()} color="blue" />
        <StatCard icon={<Icons.Dollar />} title={t('Monthly Revenue')} value={formatCurrency(monthlyRevenue)} color="red" />
        <StatCard icon={<Icons.Warning />} title={t('Low Stock Items')} value={lowStockProducts.length.toString()} color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-4">
          <h3 className="text-lg font-semibold mb-4 text-[var(--color-text-base)]">{t('Sales Overview')}</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesChartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="name" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(str) => new Date(str).toLocaleDateString(i18n.language, {day: 'numeric', month: 'short'})}/>
                <YAxis stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => formatCurrency(Number(value)).replace(/(\.00|,[0-9]+)/, '')}/>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'var(--color-card)', 
                    border: '1px solid var(--color-border)',
                    borderRadius: '0.75rem'
                  }} 
                  formatter={(value) => [formatCurrency(Number(value)), t('Sales')]}
                />
                <Area type="monotone" dataKey="sales" stroke="var(--color-primary)" fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="text-lg font-semibold mb-4 text-[var(--color-text-base)]">{t('Low Stock Items')}</h3>
          <div className="space-y-3">
            {lowStockProducts.length > 0 ? (
              lowStockProducts.map(p => <LowStockItem key={p.id} product={p} />)
            ) : (
              <p className="text-center text-[var(--color-text-muted)] py-4">{t('No low stock items')}</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

const StatCard = ({ icon, title, value, color }: { icon: React.ReactElement, title: string, value: string, color: 'green' | 'blue' | 'red' | 'orange' }) => {
    const colors = {
        green: 'bg-[#10b981]',
        blue: 'bg-[#3b82f6]',
        red: 'bg-[#ef4444]',
        orange: 'bg-[#f97316]',
    }
    return (
        <div className={`p-6 rounded-xl text-white shadow-lg ${colors[color]}`}>
            <div className="flex items-center gap-4">
                 {React.cloneElement(icon, { size: 28 })}
                <p className="font-semibold">{title}</p>
            </div>
            <p className="text-3xl font-bold mt-2 text-right">{value}</p>
        </div>
    )
};

const LowStockItem: React.FC<{ product: Product }> = ({ product }) => {
  const { i18n } = useTranslation();
  const productName = i18n.language === 'ar' ? product.name_ar : product.name;
  return (
    <div className="flex justify-between items-center text-sm p-2 rounded-md bg-[var(--color-background)]">
        <span className="text-[var(--color-text-base)]">{productName}</span>
        <span className="font-semibold text-red-500">{product.stock} {i18n.t('Remaining')}</span>
    </div>
  )
}

export default Dashboard;