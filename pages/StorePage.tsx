
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase, Database } from '../lib/supabaseClient';
import { MapPinIcon, PhotoIcon, SpinnerIcon, QrCodeIcon, ChatBubbleLeftRightIcon } from '../components/Icons';
import QRCode from 'qrcode';
import ProductDetailModal from '../components/ProductDetailModal';

// Define types for store and product using the generated Database types
type Product = Database['public']['Tables']['products']['Row'];
type Store = Database['public']['Tables']['stores']['Row'] & {
    products: Product[];
};

const ProductCard = ({ product, onProductClick, onContactClick }: { product: Product; onProductClick: () => void; onContactClick: () => void; }) => (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden flex flex-col transition-shadow hover:shadow-lg hover:-translate-y-1 duration-300">
        <div onClick={onProductClick} className="cursor-pointer">
            <div className="h-48 bg-gray-100 flex items-center justify-center overflow-hidden">
                {product.image_url ? (
                    <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                    <PhotoIcon className="w-12 h-12 text-gray-300" />
                )}
            </div>
            <div className="p-4 flex flex-col flex-grow">
                <h3 className="font-bold text-gray-800 truncate">{product.name}</h3>
                <p className="font-mono font-semibold text-brand-orange-600 text-lg mt-2">
                    {new Intl.NumberFormat('ar-SD', { style: 'currency', currency: 'SDG', minimumFractionDigits: 0 }).format(product.price)}
                </p>
            </div>
        </div>
        <div className="p-4 pt-0 mt-auto">
            <button onClick={onContactClick} className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-brand-teal-500 rounded-lg hover:bg-brand-teal-400 transition-colors">
                <ChatBubbleLeftRightIcon className="w-5 h-5"/>
                <span>تواصل مع البائع</span>
            </button>
        </div>
    </div>
);

const StorePage = () => {
    const { storeId } = useParams<{ storeId: string }>();
    const [store, setStore] = useState<Store | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showQrCode, setShowQrCode] = useState(false);
    const [qrCodeDataUrl, setQrCodeDataUrl] = useState('');
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

    useEffect(() => {
        const fetchStoreData = async () => {
            if (!storeId) return;

            setIsLoading(true);
            setError(null);
            try {
                const { data, error: storeError } = await supabase
                    .from('stores')
                    .select(`
                        *,
                        products (
                            *
                        )
                    `)
                    .eq('id', storeId)
                    .single();
                
                if (storeError) throw storeError;

                if (data) {
                    setStore(data as unknown as Store);
                } else {
                    setError("لم يتم العثور على المتجر.");
                }

            } catch (err: any) {
                console.error("Error fetching store page:", err.message || err);
                setError(err.message || "حدث خطأ أثناء تحميل بيانات المتجر.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchStoreData();
    }, [storeId]);
    
    const handleShare = async () => {
        if (showQrCode) {
            setShowQrCode(false);
            return;
        }

        try {
            const url = window.location.href;
            const dataUrl = await QRCode.toDataURL(url, {
                width: 256,
                margin: 2,
                color: {
                    dark: '#334155', // slate-700
                    light: '#FFFFFF'
                }
            });
            setQrCodeDataUrl(dataUrl);
            setShowQrCode(true);
        } catch (err: any) {
            console.error('Failed to generate QR code:', err.message || err);
            setError(err.message || 'فشل في إنشاء كود المشاركة.');
        }
    };
    
    const openWhatsApp = () => {
        if (store?.whatsapp) {
            window.open(`https://wa.me/${store.whatsapp}`, '_blank');
        }
    }

    if (isLoading) {
        return (
            <div className="text-center py-20 flex flex-col items-center justify-center text-gray-500">
                <SpinnerIcon className="w-10 h-10 animate-spin mb-4" />
                <p className="text-gray-600 text-lg">جاري تحميل المتجر...</p>
            </div>
        );
    }

    if (error) {
         return (
            <div className="text-center py-20 text-red-500 bg-red-50 p-6 rounded-lg">
                <p className="font-semibold text-lg">{error}</p>
                <p className="mt-2">قد يكون الرابط غير صحيح أو تمت إزالة المتجر.</p>
            </div>
        );
    }
    
    if (!store) {
        return null; // Should be handled by error state
    }

    return (
        <div className="space-y-8">
            <div className="bg-white p-6 rounded-2xl shadow-md">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div className="flex items-center gap-4">
                         <div className="w-20 h-20 bg-gray-700 rounded-full flex items-center justify-center text-white font-bold text-4xl flex-shrink-0 overflow-hidden">
                           {store.logo_image_url ? (
                                <img src={store.logo_image_url} alt={`${store.store_name} logo`} className="w-full h-full object-cover" />
                           ) : store.store_name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-gray-800">{store.store_name}</h1>
                            <div className="flex items-center gap-2 text-gray-500 mt-2">
                            <MapPinIcon className="w-5 h-5" />
                            <span>{store.city}</span>
                            </div>
                        </div>
                    </div>
                     <button
                        onClick={handleShare}
                        className="flex-shrink-0 flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors w-full sm:w-auto justify-center"
                    >
                        <QrCodeIcon className="w-5 h-5" />
                        <span>{showQrCode ? 'إخفاء الكود' : 'مشاركة بالكود'}</span>
                    </button>
                </div>
                
                <div className="mt-4 pt-4 border-t border-gray-100">
                    <p className="text-gray-600">
                        {store.description || <span className="italic text-gray-500">لا يوجد وصف لهذا المتجر.</span>}
                    </p>
                </div>

                {showQrCode && (
                    <div className="mt-6 pt-6 border-t border-gray-200 flex flex-col items-center animate-fade-in">
                        <h3 className="text-lg font-semibold text-gray-700 mb-4">امسح الكود لمشاركة المتجر</h3>
                        {qrCodeDataUrl ? (
                            <img src={qrCodeDataUrl} alt={`QR Code for ${store.store_name}`} className="rounded-lg shadow-md border-4 border-white" />
                        ) : (
                           <div className="flex items-center gap-2 text-gray-500">
                               <SpinnerIcon className="w-5 h-5 animate-spin" />
                               <span>جاري توليد الكود...</span>
                           </div>
                        )}
                    </div>
                )}
            </div>
            
            <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-6">منتجات من {store.store_name}</h2>
                {store.products && store.products.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                        {store.products.map(product => (
                            <ProductCard 
                                key={product.id} 
                                product={product} 
                                onProductClick={() => setSelectedProduct(product)}
                                onContactClick={openWhatsApp}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-white rounded-2xl shadow-sm text-gray-500">
                        <p className="font-semibold text-lg">لا توجد منتجات في هذا المتجر بعد.</p>
                        <p className="mt-2">يرجى التحقق مرة أخرى قريبًا!</p>
                    </div>
                )}
            </div>

            {selectedProduct && store && (
                <ProductDetailModal
                    product={selectedProduct}
                    storeWhatsApp={store.whatsapp}
                    onClose={() => setSelectedProduct(null)}
                />
            )}
        </div>
    );
};

export default StorePage;
