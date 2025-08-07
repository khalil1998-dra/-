
import React, { useState, useEffect } from 'react';
import { BuildingStorefrontIcon, ArchiveBoxIcon, PresentationChartLineIcon, SpinnerIcon } from '../../components/Icons';
import { supabase } from '../../lib/supabaseClient';

type Store = { id: string; store_name: string };

const StatCard = ({ title, value, change, icon: Icon, note = false, isLoading = false }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm flex flex-col gap-4 transition-shadow hover:shadow-md">
        <div className="flex justify-between items-center">
            <span className="text-gray-500 font-medium">{title}</span>
            <div className="text-gray-400">{Icon}</div>
        </div>
        <div>
            {isLoading ? (
                <div className="h-12 flex items-center">
                    <SpinnerIcon className="w-6 h-6 animate-spin text-gray-400" />
                </div>
            ) : (
                <>
                    <p className="text-3xl font-bold text-gray-800">{value}</p>
                    <p className={`text-sm mt-1 ${note ? 'text-gray-400' : 'text-green-600'}`}>{change}</p>
                </>
            )}
        </div>
    </div>
);

const DashboardOverview = ({ store }: { store: Store | null }) => {
    const [stats, setStats] = useState({ inventoryValue: 0, productCount: 0 });
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchStats = async () => {
            if (!store) {
                setIsLoading(false);
                return;
            };

            setIsLoading(true);
            setError(null);
            try {
                // Fetch all products for the store
                const { data: products, error: productsError } = await supabase
                    .from('products')
                    .select('price, stock')
                    .eq('store_id', store.id);
                
                if (productsError) throw productsError;

                // Calculate stats
                const inventoryValue = products.reduce((acc, p) => acc + (p.price * p.stock), 0);
                const productCount = products.length;

                setStats({ inventoryValue, productCount });

            } catch (err: any) {
                console.error("Error fetching dashboard stats:", err.message || err);
                setError(err.message || "فشل في تحميل الإحصائيات.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchStats();
    }, [store]);
    
    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('ar-SD', { style: 'currency', currency: 'SDG', minimumFractionDigits: 0 }).format(value);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">لوحة تحكم {store?.store_name || 'متجرك'}</h1>
            
            {error && <p className="text-red-500 bg-red-50 p-3 rounded-lg text-center">{error}</p>}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard 
                    title="قيمة المخزون"
                    value={formatCurrency(stats.inventoryValue)}
                    change="القيمة الإجمالية للمنتجات"
                    note={true}
                    icon={<BuildingStorefrontIcon className="w-7 h-7" />}
                    isLoading={isLoading}
                />
                <StatCard 
                    title="إجمالي المنتجات"
                    value={stats.productCount.toString()}
                    change="عدد المنتجات المضافة"
                    note={true}
                    icon={<ArchiveBoxIcon className="w-7 h-7" />}
                    isLoading={isLoading}
                />
                 <StatCard 
                    title="النشطون الآن"
                    value="٠"
                    change="لا يوجد زوار حاليا"
                    note={true}
                    icon={<PresentationChartLineIcon className="w-7 h-7" />}
                    isLoading={false} // This stat is not loaded dynamically yet
                />
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm">
                <h2 className="text-xl font-bold text-gray-800 mb-4">أحدث الطلبات</h2>
                <div className="text-center py-12 text-gray-500">
                    <p>لا توجد طلبات لعرضها بعد.</p>
                </div>
            </div>
        </div>
    );
};

export default DashboardOverview;
