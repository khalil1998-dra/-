
import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES, REGIONS } from '../constants';
import { HomeIcon, ComputerDesktopIcon, MapPinIcon, MagnifyingGlassIcon, ShoppingBagIcon, SpinnerIcon } from '../components/Icons';
import { supabase, Database } from '../lib/supabaseClient';

type CategoryIconMap = {
    [key: string]: React.FC<{className?: string}>;
}

const categoryIcons: CategoryIconMap = {
    'electronics': ComputerDesktopIcon,
    'fashion': ShoppingBagIcon,
    'home': HomeIcon,
    'food': HomeIcon, // Placeholder
    'health': HomeIcon, // Placeholder
    'books': HomeIcon, // Placeholder
    'services': HomeIcon, // Placeholder
};


const CategoryIcon = ({ id, className }: { id: string, className?: string }) => {
    const Icon = categoryIcons[id];
    return Icon ? <Icon className={className} /> : null;
};

type Store = Database['public']['Tables']['stores']['Row'];

const StoreCard = ({ store }: { store: Store }) => (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden group transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
        <div className="relative h-40 bg-gray-200">
            <img 
                src={store.banner_image_url || `https://placehold.co/400x200/e2e8f0/475569?text=${encodeURI(store.store_name)}`} 
                alt={`${store.store_name} banner`} 
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            <div className="absolute bottom-3 right-3 flex items-end gap-3">
                <div className="text-right">
                    <h3 className="font-bold text-lg text-white shadow-black [text-shadow:0_1px_3px_var(--tw-shadow-color)]">{store.store_name}</h3>
                    <div className="flex items-center justify-end gap-1 text-gray-200 text-sm">
                       <span>{store.city}</span>
                       <MapPinIcon className="w-4 h-4" />
                    </div>
                </div>
                <div className="w-16 h-16 rounded-xl bg-white shadow-lg flex-shrink-0 flex items-center justify-center text-gray-700 font-bold text-3xl border-2 border-white overflow-hidden">
                    {store.logo_image_url ? (
                        <img src={store.logo_image_url} alt={`${store.store_name} logo`} className="w-full h-full object-cover" />
                    ) : (
                        store.store_name.charAt(0).toUpperCase()
                    )}
                </div>
            </div>
        </div>
    </div>
);


const HomePage = () => {
    const [activeCategory, setActiveCategory] = useState('all');
    const [activeRegion, setActiveRegion] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [stores, setStores] = useState<Store[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    // Debounce search query
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(searchQuery);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearchQuery(searchQuery);
        }, 500); // 500ms delay

        return () => {
            clearTimeout(handler);
        };
    }, [searchQuery]);


    useEffect(() => {
        const fetchStores = async () => {
            setIsLoading(true);
            setError(null);
            
            try {
                let query = supabase
                    .from('stores')
                    .select('*')
                    .order('created_at', { ascending: false });

                if (debouncedSearchQuery) {
                    query = query.ilike('store_name', `%${debouncedSearchQuery}%`);
                }
                
                if (activeCategory !== 'all') {
                    query = query.eq('category', activeCategory);
                }

                if (activeRegion !== 'all') {
                    query = query.eq('city', activeRegion);
                }

                const { data: storesData, error: storesError } = await query.limit(20);

                if (storesError) throw storesError;

                // Set banner to first product image if not set
                const storesWithBanners = await Promise.all(
                    (storesData || []).map(async (store) => {
                        if (store.banner_image_url) {
                            return store;
                        }
                        const { data: product } = await supabase
                            .from('products')
                            .select('image_url')
                            .eq('store_id', store.id)
                            .not('image_url', 'is', null)
                            .limit(1)
                            .single();
                        return { ...store, banner_image_url: product?.image_url || null };
                    })
                );

                setStores(storesWithBanners);

            } catch (err: any) {
                console.error("Error fetching stores from DB:", err.message || err);
                setError(err.message || "فشل في تحميل المتاجر. الرجاء المحاولة مرة أخرى.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchStores();
    }, [activeCategory, activeRegion, debouncedSearchQuery]);

    return (
        <div className="space-y-8">
            {/* Search Bar */}
            <div className="relative">
                <input
                    type="text"
                    placeholder="ابحث عن متاجر..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-white rounded-full shadow-md text-lg focus:outline-none focus:ring-2 focus:ring-brand-orange-500 transition"
                />
                <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">تصفح حسب الفئة</label>
                    <select
                        value={activeCategory}
                        onChange={(e) => setActiveCategory(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-full focus:ring-brand-orange-500 focus:border-brand-orange-500 shadow-sm"
                    >
                        {CATEGORIES.map(category => (
                            <option key={category.id} value={category.id}>{category.name}</option>
                        ))}
                    </select>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">تصفح حسب المنطقة</label>
                     <select
                        value={activeRegion}
                        onChange={(e) => setActiveRegion(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-full focus:ring-brand-orange-500 focus:border-brand-orange-500 shadow-sm"
                    >
                         {REGIONS.map(region => (
                            <option key={region.id} value={region.id}>{region.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Local Stores */}
            <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800">اكتشف المتاجر</h2>
                {isLoading ? (
                     <div className="text-center py-10 flex flex-col items-center justify-center text-gray-500">
                        <SpinnerIcon className="w-8 h-8 animate-spin mb-3" />
                        <p className="text-gray-600">جاري تحميل المتاجر...</p>
                    </div>
                ) : error ? (
                    <div className="text-center py-10 text-red-500 bg-red-50 p-4 rounded-lg">
                        <p>{error}</p>
                    </div>
                ) : stores.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {stores.map(store => (
                            <Link to={`/store/${store.id}`} key={store.id} className="block">
                                <StoreCard store={store} />
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-10 text-gray-500 bg-white rounded-2xl shadow-sm">
                        <p className="font-semibold text-lg">لم يتم العثور على متاجر تطابق بحثك.</p>
                        <p className="text-sm mt-2">حاول تغيير كلمات البحث أو الفلاتر.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default HomePage;
