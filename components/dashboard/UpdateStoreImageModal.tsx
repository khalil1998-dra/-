
import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { PhotoIcon, XMarkIcon, SpinnerIcon } from '../Icons';

type ImageType = 'logo' | 'banner';

type Props = {
    isOpen: boolean;
    onClose: () => void;
    storeId: string;
    imageType: ImageType | null;
    onImageUpdated: () => void;
};

const UpdateStoreImageModal = ({ isOpen, onClose, storeId, imageType, onImageUpdated }: Props) => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const formRef = useRef<HTMLFormElement>(null);

    useEffect(() => {
        // Reset state when modal is reopened for a different type
        if (isOpen) {
            handleClose(false);
        }
    }, [isOpen, imageType]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        } else {
            setImagePreview(null);
            setImageFile(null);
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!imageFile || !imageType) {
            setError('الرجاء اختيار صورة أولاً.');
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            // 1. Construct file path correctly using storeId
            const filePath = `${storeId}/${imageType}-${Date.now()}-${imageFile.name}`;
            
            // 2. Upload image
            const { error: uploadError } = await supabase.storage
                .from('product-images')
                .upload(filePath, imageFile, { upsert: true }); // Use upsert to overwrite if needed

            if (uploadError) throw uploadError;

            // 3. Get public URL
            const { data: publicUrlData } = supabase.storage
                .from('product-images')
                .getPublicUrl(filePath);
            
            const imageUrl = publicUrlData.publicUrl;

            // 4. Update the correct column in the 'stores' table
            const updateColumn = imageType === 'logo' ? 'logo_image_url' : 'banner_image_url';
            const { error: updateError } = await supabase
                .from('stores')
                .update({ [updateColumn]: imageUrl })
                .eq('id', storeId);

            if (updateError) throw updateError;
            
            // 5. Success
            onImageUpdated();
            handleClose();

        } catch (err: any) {
            console.error(`Error updating ${imageType}:`, err.message || err);
            setError(err.message || `فشل في تحديث الـ ${imageType}.`);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleClose = (shouldTriggerCallback = true) => {
        formRef.current?.reset();
        setImagePreview(null);
        setImageFile(null);
        setError(null);
        setIsLoading(false);
        if (shouldTriggerCallback) {
            onClose();
        }
    };

    if (!isOpen || !imageType) return null;

    const title = imageType === 'logo' ? 'تغيير شعار المتجر' : 'تغيير بانر المتجر';
    const imageSizeClass = imageType === 'logo' ? 'w-32 h-32 rounded-full' : 'w-48 h-28 rounded-lg';

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex justify-center items-center p-4" onClick={() => handleClose()}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center p-6 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-800">{title}</h2>
                    <button onClick={() => handleClose()} className="text-gray-400 hover:text-gray-700">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>
                <form ref={formRef} onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">صورة جديدة</label>
                        <div className="mt-2 flex flex-col items-center gap-4">
                            <div className={`${imageSizeClass} bg-gray-100 flex items-center justify-center text-gray-400 overflow-hidden`}>
                                {imagePreview ? (
                                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                ) : (
                                    <PhotoIcon className="w-12 h-12" />
                                )}
                            </div>
                            <label htmlFor="image-update-upload" className="cursor-pointer bg-white py-2 px-3 border border-gray-300 rounded-md shadow-sm text-sm leading-4 font-medium text-gray-700 hover:bg-gray-50">
                                <span>اختر صورة...</span>
                                <input id="image-update-upload" name="image" type="file" className="sr-only" onChange={handleImageChange} accept="image/*" required/>
                            </label>
                        </div>
                    </div>

                    {error && <p className="text-red-500 text-sm text-center bg-red-50 p-3 rounded-lg">{error}</p>}
                    
                    <div className="pt-4 flex justify-end gap-4">
                         <button type="button" onClick={() => handleClose()} className="py-2 px-5 bg-gray-100 text-gray-700 font-semibold rounded-lg hover:bg-gray-200 transition-colors">
                            إلغاء
                        </button>
                        <button type="submit" disabled={isLoading} className="py-2 px-5 bg-brand-orange-500 text-white font-bold rounded-lg hover:bg-brand-orange-600 transition-colors shadow-sm disabled:bg-gray-400 flex items-center justify-center gap-2 min-w-[120px]">
                            {isLoading ? <SpinnerIcon className="w-5 h-5 animate-spin"/> : 'حفظ التغيير'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default UpdateStoreImageModal;
