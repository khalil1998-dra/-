
import React, { useState, useRef } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { PhotoIcon, XMarkIcon, SpinnerIcon } from '../Icons';

type Props = {
    isOpen: boolean;
    onClose: () => void;
    storeId: string;
    onProductAdded: () => void;
};

const AddProductModal = ({ isOpen, onClose, storeId, onProductAdded }: Props) => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const formRef = useRef<HTMLFormElement>(null);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        } else {
            setImagePreview(null);
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        const formData = new FormData(e.currentTarget);
        const name = formData.get('name') as string;
        const price = parseFloat(formData.get('price') as string);
        const stock = parseInt(formData.get('stock') as string, 10);
        const description = formData.get('description') as string;
        const imageFile = formData.get('image') as File;

        let imageUrl: string | null = null;

        try {
            // 1. Upload image if it exists
            if (imageFile && imageFile.size > 0) {
                const filePath = `${storeId}/${Date.now()}-${imageFile.name}`;
                const { error: uploadError } = await supabase.storage
                    .from('product-images')
                    .upload(filePath, imageFile);

                if (uploadError) throw uploadError;

                const { data: publicUrlData } = supabase.storage
                    .from('product-images')
                    .getPublicUrl(filePath);
                
                imageUrl = publicUrlData.publicUrl;
            }

            // 2. Insert product data into the database
            const { error: insertError } = await supabase.from('products').insert({
                name,
                price,
                stock,
                description,
                image_url: imageUrl,
                store_id: storeId,
            });

            if (insertError) throw insertError;

            // 3. Success
            onProductAdded();
            handleClose();

        } catch (err: any) {
            console.error('Error adding product:', err.message || err);
            setError(err.message || 'فشل في إضافة المنتج. يرجى المحاولة مرة أخرى.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleClose = () => {
        formRef.current?.reset();
        setImagePreview(null);
        setError(null);
        setIsLoading(false);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex justify-center items-center p-4" onClick={handleClose}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
                    <h2 className="text-xl font-bold text-gray-800">إضافة منتج جديد</h2>
                    <button onClick={handleClose} className="text-gray-400 hover:text-gray-700">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>
                <form ref={formRef} onSubmit={handleSubmit} className="p-6 space-y-6">
                     <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">اسم المنتج</label>
                        <input type="text" id="name" name="name" className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-brand-orange-500 focus:border-brand-orange-500" required />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">السعر (جنيه سوداني)</label>
                            <input type="number" id="price" name="price" step="0.01" dir="ltr" className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-brand-orange-500 focus:border-brand-orange-500 text-left" required />
                        </div>
                        <div>
                            <label htmlFor="stock" className="block text-sm font-medium text-gray-700 mb-1">الكمية في المخزون</label>
                            <input type="number" id="stock" name="stock" dir="ltr" className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-brand-orange-500 focus:border-brand-orange-500 text-left" required />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">وصف المنتج (اختياري)</label>
                        <textarea id="description" name="description" rows={4} className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-brand-orange-500 focus:border-brand-orange-500"></textarea>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">صورة المنتج</label>
                        <div className="mt-2 flex items-center gap-6">
                            <div className="w-24 h-24 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 overflow-hidden">
                                {imagePreview ? (
                                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                ) : (
                                    <PhotoIcon className="w-10 h-10" />
                                )}
                            </div>
                            <label htmlFor="image-upload" className="cursor-pointer bg-white py-2 px-3 border border-gray-300 rounded-md shadow-sm text-sm leading-4 font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-orange-500">
                                <span>تحميل صورة</span>
                                <input id="image-upload" name="image" type="file" className="sr-only" onChange={handleImageChange} accept="image/*" />
                            </label>
                        </div>
                    </div>

                    {error && <p className="text-red-500 text-sm text-center bg-red-50 p-3 rounded-lg">{error}</p>}
                    
                    <div className="pt-4 flex justify-end gap-4">
                         <button type="button" onClick={handleClose} className="py-2 px-5 bg-gray-100 text-gray-700 font-semibold rounded-lg hover:bg-gray-200 transition-colors">
                            إلغاء
                        </button>
                        <button type="submit" disabled={isLoading} className="py-2 px-5 bg-brand-orange-500 text-white font-bold rounded-lg hover:bg-brand-orange-600 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-orange-500 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2 min-w-[120px]">
                            {isLoading ? <SpinnerIcon className="w-5 h-5 animate-spin"/> : 'إضافة المنتج'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddProductModal;
