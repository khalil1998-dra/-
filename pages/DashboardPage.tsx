
import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { HomeIcon, BoxIcon, Cog6ToothIcon, XMarkIcon, Bars3Icon, ArrowRightOnRectangleIcon } from '../components/Icons';
import DashboardOverview from './dashboard/DashboardOverview';
import ProductsPage from './dashboard/ProductsPage';
import SettingsPage from './dashboard/SettingsPage';
import { supabase } from '../lib/supabaseClient';

const DashboardSidebar = ({ isOpen, setIsOpen, storeName }) => {
    const location = useLocation();
    const navigate = useNavigate();
    
    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/login');
    };

    const navItems = [
        { name: 'متجري', href: '/dashboard', icon: HomeIcon },
        { name: 'المنتجات', href: '/dashboard/products', icon: BoxIcon },
        { name: 'الإعدادات', href: '/dashboard/settings', icon: Cog6ToothIcon },
    ];

    const baseLinkClasses = "flex items-center gap-4 px-4 py-3 rounded-lg transition-colors";
    const activeLinkClasses = "bg-orange-100 text-brand-orange-600 font-semibold";
    const inactiveLinkClasses = "text-gray-600 hover:bg-gray-100";

    return (
        <>
            <div className={`fixed inset-0 bg-black/40 z-40 transition-opacity lg:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setIsOpen(false)} aria-hidden="true"></div>
            <aside className={`fixed top-0 right-0 h-full bg-stone-50 w-72 shadow-xl z-50 transform transition-transform ${isOpen ? 'translate-x-0' : 'translate-x-full'} lg:translate-x-0 lg:relative lg:w-64 lg:shadow-none lg:border-l lg:border-stone-200`}>
                <div className="flex justify-between items-center p-4 border-b border-stone-200 lg:justify-end">
                    <div className="font-bold text-xl text-brand-orange-600 lg:hidden">{storeName || 'ردمو'}</div>
                    <button onClick={() => setIsOpen(false)} className="text-gray-500 hover:text-gray-800 lg:hidden" aria-label="Close menu">
                        <XMarkIcon className="w-7 h-7" />
                    </button>
                </div>
                <nav className="p-4">
                    <ul>
                        {navItems.map(item => (
                            <li key={item.name}>
                                <Link
                                    to={item.href}
                                    onClick={() => setIsOpen(false)}
                                    className={`${baseLinkClasses} ${location.pathname === item.href || (item.href !== '/dashboard' && location.pathname.startsWith(item.href)) ? activeLinkClasses : inactiveLinkClasses}`}
                                    aria-current={location.pathname === item.href ? 'page' : undefined}
                                >
                                    <item.icon className="w-6 h-6" />
                                    <span>{item.name}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-stone-200">
                    <button onClick={handleLogout} className="flex items-center justify-center gap-3 text-gray-600 hover:text-brand-orange-600 w-full py-2 px-4 rounded-lg hover:bg-orange-50">
                        <span>تسجيل الخروج</span>
                        <ArrowRightOnRectangleIcon className="w-5 h-5" />
                    </button>
                </div>
            </aside>
        </>
    );
};

const DashboardHeader = ({ setIsOpen, storeName }) => (
    <header className="bg-white/80 backdrop-blur-sm sticky top-0 z-30 flex items-center justify-between px-6 py-3 border-b border-gray-200 lg:justify-end">
        <div className="flex items-center gap-4 lg:hidden">
             <div className="flex items-center gap-2">
                <p className="font-semibold text-lg text-gray-800">{storeName || 'ردمو'}</p>
            </div>
        </div>
        <button onClick={() => setIsOpen(true)} className="text-gray-600 lg:hidden" aria-label="Open menu">
            <Bars3Icon className="w-7 h-7" />
        </button>
         <div className="hidden lg:flex items-center gap-2">
             <p className="font-semibold text-lg text-gray-800">{storeName || 'ردمو'}</p>
             <div className="w-9 h-9 bg-gray-200 rounded-full flex items-center justify-center font-bold text-gray-600">
                {storeName ? storeName.charAt(0).toUpperCase() : 'N'}
            </div>
        </div>
    </header>
);

const DashboardPage = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [store, setStore] = useState<{ id: string; store_name: string } | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchSessionAndStore = async () => {
            setIsLoading(true);
            const { data: { session }, error: sessionError } = await supabase.auth.getSession();
            
            if (sessionError || !session) {
                navigate('/login', { replace: true });
                return;
            }
            
            const { data: storeData, error: storeError } = await supabase
                .from('stores')
                .select('id, store_name')
                .eq('user_id', session.user.id)
                .single();

            if (storeError) {
                console.error('Database query failed while fetching store:', storeError.message || storeError);
                // PGRST116: "exact one row not found" - means user is auth'd but has no store
                if (storeError.code === 'PGRST116') {
                    console.warn('User authenticated but no store found. Redirecting to complete profile.');
                    navigate('/complete-profile', { replace: true });
                } else {
                    // For other critical DB errors, log out to be safe
                    await supabase.auth.signOut();
                    navigate('/login', { replace: true });
                }
                return;
            } 
            
            setStore(storeData);
            setIsLoading(false);
        };

        fetchSessionAndStore();
    }, [navigate]);

    if (isLoading) {
        return <div className="flex items-center justify-center min-h-screen bg-gray-50"><p>جاري التحميل...</p></div>;
    }

    // This check ensures that we don't render the dashboard without store data.
    // The useEffect hook will have already initiated a redirect if store is null.
    if (!store) {
        return <div className="flex items-center justify-center min-h-screen bg-gray-50"><p>جاري التحويل...</p></div>;
    }

    return (
        <div className="bg-gray-50 min-h-screen flex flex-row-reverse" lang="ar" dir="rtl">
            <DashboardSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} storeName={store?.store_name}/>
            <div className="flex-1 flex flex-col max-w-full overflow-hidden">
                <DashboardHeader setIsOpen={setIsSidebarOpen} storeName={store?.store_name} />
                <main className="flex-1 p-4 sm:p-6 bg-gray-100/50 overflow-y-auto">
                    <Routes>
                        <Route index element={<DashboardOverview store={store} />} />
                        <Route path="products" element={<ProductsPage store={store} />} />
                        <Route path="settings" element={<SettingsPage />} />
                        <Route path="*" element={<Navigate to="/dashboard" replace />} />
                    </Routes>
                </main>
            </div>
        </div>
    );
};

export default DashboardPage;
