import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Card } from '../components/ui';
import { getSales, getProducts } from '../services/database';
import { useSettings } from '../context/AppContext';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts';

const Analytics = () => {
    const { t, i18n } = useTranslation();
    const { formatCurrency } = useSettings();
    const sales = useMemo(() => getSales(), []);
    const products = useMemo(() => getProducts(), []);

    // 1. Sales Forecast (Simple linear trend)
    const salesForecast = useMemo(() => {
        if (sales.length < 2) return 0;
        const last30DaysSales = sales.filter(s => new Date(s.date) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
        // FIX: Explicitly typed the accumulator in `reduce` to ensure correct type inference for subsequent calculations.
        const dailyTotals = last30DaysSales.reduce((acc: Record<string, number>, sale) => {
            const date = sale.date.split('T')[0];
            acc[date] = (acc[date] || 0) + sale.total;
            return acc;
        }, {} as Record<string, number>);

        const dailyValues = Object.values(dailyTotals);
        if (dailyValues.length < 2) return (dailyValues[0] || 0) * 30;
        
        const averageDailySale = dailyValues.reduce((a,b) => a + b, 0) / dailyValues.length;
        return averageDailySale * 30; // Simple forecast
    }, [sales]);

    // 2. Top Selling Products
    const topSellingProducts = useMemo(() => {
        // FIX: Explicitly typed the accumulator in `reduce` to ensure correct type inference for subsequent calculations.
        const productSales = sales.flatMap(s => s.items).reduce((acc: Record<string, number>, item) => {
            acc[item.id] = (acc[item.id] || 0) + item.quantity;
            return acc;
        }, {} as Record<string, number>);
        
        return Object.entries(productSales)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([id, quantity]) => ({
                product: products.find(p => p.id === id),
                quantity
            }));
    }, [sales, products]);

    // 3. Stock Depletion Forecast
    const stockDepletion = useMemo(() => {
        return topSellingProducts.map(({ product, quantity }) => {
            if (!product) return null;
            const salesLast30Days = quantity;
            const dailyAvgSale = salesLast30Days / 30;
            const daysLeft = dailyAvgSale > 0 ? Math.floor(product.stock / dailyAvgSale) : Infinity;
            return { product, daysLeft };
        }).filter(Boolean);
    }, [topSellingProducts]);

    // 4. Monthly Performance
    const monthlyPerformanceData = useMemo(() => {
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const data = Array(12).fill(null).map((_, i) => ({
            name: monthNames[i],
            revenue: 0,
        }));
        sales.forEach(sale => {
            const month = new Date(sale.date).getMonth();
            data[month].revenue += sale.total;
        });
        return data;
    }, [sales]);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">{t('Analytics')}</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="p-6 col-span-1 md:col-span-2 lg:col-span-4">
                    <h2 className="text-xl font-semibold mb-2">{t('Sales Forecast')}</h2>
                    <p className="text-4xl font-bold text-blue-400">{formatCurrency(salesForecast)}</p>
                    <p className="text-gray-500 dark:text-gray-400">{t('Next Month Forecast')}</p>
                </Card>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="p-4">
                    <h2 className="text-xl font-semibold mb-4">{t('Top Selling Products')}</h2>
                    <div className="space-y-3">
                        {topSellingProducts.map(({product, quantity}) => product && (
                            <div key={product.id} className="flex justify-between items-center bg-white/10 dark:bg-black/10 p-2 rounded-md">
                                <span>{i18n.language === 'ar' ? product.name_ar : product.name}</span>
                                <span className="font-bold">{quantity} {t('Units Sold')}</span>
                            </div>
                        ))}
                    </div>
                </Card>
                <Card className="p-4">
                    <h2 className="text-xl font-semibold mb-4">{t('Stock Depletion Forecast')}</h2>
                     <div className="space-y-3">
                        {stockDepletion.map(item => item && (
                            <div key={item.product.id} className="flex justify-between items-center bg-white/10 dark:bg-black/10 p-2 rounded-md">
                                <span>{i18n.language === 'ar' ? item.product.name_ar : item.product.name}</span>
                                <span className="font-bold text-red-500">
                                    {isFinite(item.daysLeft) ? `${t('Will run out in approx.')} ${item.daysLeft} ${t('days')}` : 'N/A'}
                                </span>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>
            <Card className="p-4">
                <h2 className="text-xl font-semibold mb-4">{t('Monthly Performance Analysis')}</h2>
                <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyPerformanceData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.2} />
                        <XAxis dataKey="name" stroke="currentColor"/>
                        <YAxis stroke="currentColor" tickFormatter={(value) => formatCurrency(Number(value)).replace(/(\.00|,[0-9]+)/, '')}/>
                        <Tooltip 
                            contentStyle={{ 
                                backgroundColor: 'rgba(31, 41, 55, 0.8)', 
                                border: '1px solid rgba(255,255,255,0.2)',
                                borderRadius: '0.75rem'
                            }}
                            formatter={(value) => [formatCurrency(Number(value)), t('Revenue')]}
                        />
                        <Legend />
                        <Bar dataKey="revenue" fill="#3b82f6" />
                    </BarChart>
                </ResponsiveContainer>
                </div>
            </Card>
        </div>
    );
};

export default Analytics;