
import React from 'react';
import { PhotoIcon, XMarkIcon, ChatBubbleLeftRightIcon } from './Icons';
import { Database } from '../lib/supabaseClient';

type Product = Database['public']['Tables']['products']['Row'];

type Props = {
    product: Product;
    storeWhatsApp: string;
    onClose: () => void;
};

const ProductDetailModal = ({ product, storeWhatsApp, onClose }: Props) => {
    
    const openWhatsApp = () => {
        if (storeWhatsApp) {
            window.open(`https://wa.me/${storeWhatsApp}?text=I'm interested in the product: ${product.name}`, '_blank');
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center p-4 animate-fade-in" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col md:flex-row overflow-hidden" onClick={(e) => e.stopPropagation()}>
                <div className="w-full md:w-1/2 h-64 md:h-auto bg-gray-100 flex items-center justify-center overflow-hidden">
                    {product.image_url ? (
                         <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                    ) : (
                        <PhotoIcon className="w-20 h-20 text-gray-300" />
                    )}
                </div>
                <div className="w-full md:w-1/2 flex flex-col p-6 overflow-y-auto">
                     <div className="flex justify-between items-start">
                        <h2 className="text-2xl font-bold text-gray-800">{product.name}</h2>
                         <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
                            <XMarkIcon className="w-6 h-6" />
                        </button>
                    </div>
                    <p className="font-mono font-bold text-brand-orange-600 text-3xl mt-2">
                        {new Intl.NumberFormat('ar-SD', { style: 'currency', currency: 'SDG', minimumFractionDigits: 0 }).format(product.price)}
                    </p>
                    <div className="mt-2">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${product.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {product.stock > 0 ? `متوفر (${product.stock} قطعة)` : 'نفذ المخزون'}
                        </span>
                    </div>
                     <div className="mt-6 border-t pt-4 text-gray-600 space-y-2 flex-grow">
                        <p>{product.description || 'لا يوجد وصف لهذا المنتج.'}</p>
                    </div>
                    <div className="mt-6 pt-4 border-t">
                        <button onClick={openWhatsApp} className="w-full flex items-center justify-center gap-3 px-4 py-3 text-base font-semibold text-white bg-green-500 rounded-lg hover:bg-green-600 transition-colors">
                            <ChatBubbleLeftRightIcon className="w-6 h-6"/>
                            <span>تواصل مع البائع عبر واتساب</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetailModal;
