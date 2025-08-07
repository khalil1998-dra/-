
import React, { useState, useRef, useEffect } from 'react';
import { supabase, Database } from '../../lib/supabaseClient';
import { PhotoIcon, XMarkIcon, SpinnerIcon } from '../Icons';

type Product = Database['public']['Tables']['products']['Row'];

type Props = {
    isOpen: boolean;
    onClose: () => void;
    product: Product;
    storeId: string;
    onProductUpdated: () => void;
};

const EditProductModal = ({ isOpen, onClose, product, storeId, onProductUpdated }: Props) => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        price: 0,
        stock: 0,
        description: ''
    });
    const formRef = useRef<HTMLFormElement>(null);

    useEffect(() => {
        if (product) {
            setFormData({
                name: product.name,
                price: product.price,
                stock: product.stock,
                description: product.description || ''
            });
            setImagePreview(product.image_url);
        }
    }, [product]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        const formElements = e.currentTarget.elements;
        const name = (formElements.namedItem('name') as HTMLInputElement).value;
        const price = parseFloat((formElements.namedItem('price') as HTMLInputElement).value);
        const stock = parseInt((formElements.namedItem('stock') as HTMLInputElement).value, 10);
        const description = (formElements.namedItem('description') as HTMLInputElement).value;
        const imageFile = (formElements.namedItem('image') as HTMLInputElement).files?.[0];

        let imageUrl = product.image_url;

        try {
            // 1. Upload new image if it exists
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

                // Optional: Delete old image if it exists
                if (product.image_url) {
                    const oldImageName = product.image_url.split('/').pop();
                    if(oldImageName) {
                        await supabase.storage.from('product-images').remove([`${storeId}/${oldImageName}`]);
                    }
                }
            }

            // 2. Update product data in the database
            const { error: updateError } = await supabase
                .from('products')
                .update({
                    name,
                    price,
                    stock,
                    description,
                    image_url: imageUrl,
                })
                .eq('id', product.id);

            if (updateError) throw updateError;

            // 3. Success
            onProductUpdated();
            handleClose();

        } catch (err: any) {
            console.error('Error updating product:', err.message || err);
            setError(err.message || 'فشل في تحديث المنتج. يرجى المحاولة مرة أخرى.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleClose = () => {
        setError(null);
        setIsLoading(false);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex justify-center items-center p-4" onClick={handleClose}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
                    <h2 className="text-xl font-bold text-gray-800">تعديل المنتج</h2>
                    <button onClick={handleClose} className="text-gray-400 hover:text-gray-700">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>
                <form ref={formRef} onSubmit={handleSubmit} className="p-6 space-y-6">
                     <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">اسم المنتج</label>
                        <input type="text" id="name" name="name" defaultValue={formData.name} className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-brand-orange-500 focus:border-brand-orange-500" required />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">السعر (جنيه سوداني)</label>
                            <input type="number" id="price" name="price" step="0.01" dir="ltr" defaultValue={formData.price} className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-brand-orange-500 focus:border-brand-orange-500 text-left" required />
                        </div>
                        <div>
                            <label htmlFor="stock" className="block text-sm font-medium text-gray-700 mb-1">الكمية في المخزون</label>
                            <input type="number" id="stock" name="stock" dir="ltr" defaultValue={formData.stock} className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-brand-orange-500 focus:border-brand-orange-500 text-left" required />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">وصف المنتج (اختياري)</label>
                        <textarea id="description" name="description" rows={4} defaultValue={formData.description} className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-brand-orange-500 focus:border-brand-orange-500"></textarea>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">تغيير صورة المنتج</label>
                        <div className="mt-2 flex items-center gap-6">
                            <div className="w-24 h-24 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 overflow-hidden">
                                {imagePreview ? (
                                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                ) : (
                                    <PhotoIcon className="w-10 h-10" />
                                )}
                            </div>
                            <label htmlFor="image-upload-edit" className="cursor-pointer bg-white py-2 px-3 border border-gray-300 rounded-md shadow-sm text-sm leading-4 font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-orange-500">
                                <span>تغيير الصورة</span>
                                <input id="image-upload-edit" name="image" type="file" className="sr-only" onChange={handleImageChange} accept="image/*" />
                            </label>
                        </div>
                    </div>

                    {error && <p className="text-red-500 text-sm text-center bg-red-50 p-3 rounded-lg">{error}</p>}
                    
                    <div className="pt-4 flex justify-end gap-4">
                         <button type="button" onClick={handleClose} className="py-2 px-5 bg-gray-100 text-gray-700 font-semibold rounded-lg hover:bg-gray-200 transition-colors">
                            إلغاء
                        </button>
                        <button type="submit" disabled={isLoading} className="py-2 px-5 bg-brand-orange-500 text-white font-bold rounded-lg hover:bg-brand-orange-600 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-orange-500 disabled:bg-gray-400 flex items-center justify-center gap-2 min-w-[120px]">
                            {isLoading ? <SpinnerIcon className="w-5 h-5 animate-spin"/> : 'حفظ التعديلات'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditProductModal;
