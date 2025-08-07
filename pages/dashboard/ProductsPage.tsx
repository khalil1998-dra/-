
import React, { useState, useEffect, useCallback } from 'react';
import { PlusIcon, PhotoIcon, SpinnerIcon, ArrowUpOnSquareIcon, PencilIcon, TrashIcon, XMarkIcon } from '../../components/Icons';
import { supabase, Database } from '../../lib/supabaseClient';
import AddProductModal from '../../components/dashboard/AddProductModal';
import EditProductModal from '../../components/dashboard/EditProductModal';
import UpdateStoreImageModal from '../../components/dashboard/UpdateStoreImageModal';

type Product = Database['public']['Tables']['products']['Row'];
type ImageUpdateType = 'logo' | 'banner';

const ProductsPage = ({ store }: { store: { id: string; store_name: string } | null }) => {
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [productToEdit, setProductToEdit] = useState<Product | null>(null);
    const [isUpdateImageModalOpen, setIsUpdateImageModalOpen] = useState(false);
    const [imageUpdateType, setImageUpdateType] = useState<ImageUpdateType | null>(null);
    const [isDeleting, setIsDeleting] = useState<number | null>(null); // Track which product is being deleted

    const fetchProducts = useCallback(async () => {
        if (!store) return;
        
        setIsLoading(true);
        try {
            const { data, error: fetchError } = await supabase
                .from('products')
                .select('*')
                .eq('store_id', store.id)
                .order('created_at', { ascending: false });

            if (fetchError) throw fetchError;
            setProducts(data || []);
        } catch (err: any) {
            const errorMessage = err.message || 'فشل في تحميل المنتجات.';
            setError(errorMessage);
            console.error("Error fetching products:", err);
        } finally {
            setIsLoading(false);
        }
    }, [store]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const handleProductAdded = () => {
        fetchProducts();
    };

    const handleProductUpdated = () => {
        fetchProducts();
    };
    
    const handleEditClick = (product: Product) => {
        setProductToEdit(product);
        setIsEditModalOpen(true);
    };

    const handleDeleteClick = async (productId: number) => {
        const productToDelete = products.find(p => p.id === productId);
        if (!productToDelete) return;

        if (window.confirm(`هل أنت متأكد من أنك تريد حذف المنتج "${productToDelete.name}"؟ لا يمكن التراجع عن هذا الإجراء.`)) {
            setIsDeleting(productId); // Start loading spinner for this specific product
            setError(null);
            try {
                // Call the new, secure database function
                const { error: rpcError } = await supabase.rpc('delete_product', {
                    product_id_to_delete: productId
                });

                if (rpcError) {
                    throw rpcError;
                }
                
                // Success! Refetch products to update UI
                await fetchProducts();

            } catch (err: any) {
                console.error("Error during product deletion:", err);
                let finalMessage = 'فشل في حذف المنتج.';
                if (err.message && err.message.includes('PERMISSION_DENIED')) {
                    finalMessage = 'فشل الحذف: ليس لديك الصلاحية لحذف هذا المنتج. تأكد من أنك قمت بتشغيل أحدث سكربت SQL.';
                } else if (err.message) {
                    finalMessage += ` السبب: ${err.message}`;
                } else {
                    finalMessage += ' حدث خطأ غير متوقع.';
                }
                setError(finalMessage);
            } finally {
                setIsDeleting(null); // Stop loading spinner
            }
        }
    };

    const openUpdateImageModal = (type: ImageUpdateType) => {
        setImageUpdateType(type);
        setIsUpdateImageModalOpen(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center flex-wrap gap-4">
                <h1 className="text-2xl font-bold text-gray-800">المنتجات</h1>
                <div className="flex items-center gap-2 flex-wrap">
                    <button
                        onClick={() => openUpdateImageModal('logo')}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors shadow-sm"
                    >
                        <ArrowUpOnSquareIcon className="w-5 h-5" />
                        <span>تغيير الشعار</span>
                    </button>
                     <button
                        onClick={() => openUpdateImageModal('banner')}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors shadow-sm"
                    >
                        <ArrowUpOnSquareIcon className="w-5 h-5" />
                        <span>تغيير البانر</span>
                    </button>
                    <button
                        onClick={() => { setError(null); setIsAddModalOpen(true); }}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-brand-orange-500 rounded-full hover:bg-brand-orange-600 transition-colors shadow-sm hover:shadow-md"
                    >
                        <PlusIcon className="w-5 h-5" />
                        <span>إضافة منتج</span>
                    </button>
                </div>
            </div>

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg" role="alert">
                    <div className="flex justify-between items-center">
                        <div>
                            <strong className="font-bold">حدث خطأ: </strong>
                            <span className="block sm:inline">{error}</span>
                        </div>
                        <button onClick={() => setError(null)} className="p-1 text-red-700 hover:bg-red-200 rounded-full">
                           <XMarkIcon className="w-5 h-5"/>
                        </button>
                    </div>
                </div>
            )}
            
            {isLoading && !error ? (
                <div className="text-center py-16 text-gray-500">
                    <div className="flex justify-center items-center gap-2">
                        <SpinnerIcon className="w-5 h-5 animate-spin" />
                        <span>جاري تحميل المنتجات...</span>
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-2xl shadow-sm overflow-x-auto">
                    {products.length > 0 ? (
                        <table className="w-full text-right min-w-[600px]">
                            <thead className="bg-gray-50/50 border-b border-gray-200">
                                <tr>
                                    <th className="p-4 font-semibold text-sm text-gray-600 text-right">المنتج</th>
                                    <th className="p-4 font-semibold text-sm text-gray-600 text-right">الحالة</th>
                                    <th className="p-4 font-semibold text-sm text-gray-600 text-right">المخزون</th>
                                    <th className="p-4 font-semibold text-sm text-gray-600 text-right">السعر</th>
                                    <th className="p-4 font-semibold text-sm text-gray-600 text-right">إجراءات</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {products.map(product => (
                                    <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="p-4">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-md bg-gray-100 flex items-center justify-center text-gray-400 overflow-hidden">
                                                    {product.image_url ? (
                                                        <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <PhotoIcon className="w-6 h-6" />
                                                    )}
                                                </div>
                                                <span className="font-medium text-gray-800">{product.name}</span>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${product.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                {product.stock > 0 ? 'متوفر' : 'نفذ المخزون'}
                                            </span>
                                        </td>
                                        <td className="p-4 text-gray-600">{product.stock > 0 ? `${product.stock} قطعة` : '—'}</td>
                                        <td className="p-4 text-gray-600 font-mono">{new Intl.NumberFormat('ar-SD', { style: 'currency', currency: 'SDG', minimumFractionDigits: 0 }).format(product.price)}</td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-4">
                                                <button onClick={() => { setError(null); handleEditClick(product); }} className="text-blue-600 hover:text-blue-800 transition-colors p-1" disabled={isDeleting !== null}>
                                                    <PencilIcon className="w-5 h-5"/>
                                                </button>
                                                <button onClick={() => handleDeleteClick(product.id)} className="text-red-600 hover:text-red-800 transition-colors p-1 disabled:opacity-50 disabled:cursor-not-allowed" disabled={isDeleting !== null}>
                                                    {isDeleting === product.id ? <SpinnerIcon className="w-5 h-5 animate-spin"/> : <TrashIcon className="w-5 h-5"/>}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="text-center py-16 text-gray-500">
                            <p className="font-semibold">لم تقم بإضافة أي منتجات بعد.</p>
                            <p className="text-sm mt-2">انقر على "إضافة منتج" للبدء.</p>
                        </div>
                    )}
                </div>
            )}

            {store && (
                <>
                    <AddProductModal 
                        isOpen={isAddModalOpen} 
                        onClose={() => setIsAddModalOpen(false)}
                        storeId={store.id}
                        onProductAdded={handleProductAdded}
                    />
                    {productToEdit && (
                       <EditProductModal
                            isOpen={isEditModalOpen}
                            onClose={() => setIsEditModalOpen(false)}
                            product={productToEdit}
                            storeId={store.id}
                            onProductUpdated={handleProductUpdated}
                       />
                    )}
                    <UpdateStoreImageModal
                        isOpen={isUpdateImageModalOpen}
                        onClose={() => setIsUpdateImageModalOpen(false)}
                        storeId={store.id}
                        imageType={imageUpdateType}
                        onImageUpdated={() => { /* Can add a toast or live update later */ }}
                    />
                </>
            )}
        </div>
    );
};

export default ProductsPage;
