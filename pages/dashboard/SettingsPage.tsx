

import React, { useState, useEffect } from 'react';
import { supabase, Database } from '../../lib/supabaseClient';
import { SpinnerIcon, TrashIcon } from '../../components/Icons';
import { useNavigate } from 'react-router-dom';

const SettingsPage = () => {
    const [store, setStore] = useState<Database['public']['Tables']['stores']['Row'] | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const navigate = useNavigate();

    // Form state
    const [formData, setFormData] = useState({
        store_name: '',
        description: '',
        whatsapp: ''
    });

    useEffect(() => {
        const fetchStore = async () => {
            setIsLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                navigate('/login');
                return;
            }
            const { data, error } = await supabase
                .from('stores')
                .select('*')
                .eq('user_id', user.id)
                .single();

            if (error) {
                setError('فشل في تحميل إعدادات المتجر.');
                console.error(error);
            } else if (data) {
                setStore(data);
                setFormData({
                    store_name: data.store_name || '',
                    description: data.description || '',
                    whatsapp: data.whatsapp || ''
                });
            }
            setIsLoading(false);
        };
        fetchStore();
    }, [navigate]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    
    const handleSaveChanges = async () => {
        if (!store) return;
        setIsSaving(true);
        setError(null);
        setSuccess(null);

        try {
            const { error: updateError } = await supabase
                .from('stores')
                .update({ ...formData })
                .eq('id', store.id);

            if (updateError) throw updateError;
            
            setSuccess('تم حفظ التغييرات بنجاح!');
        } catch (err: any) {
            setError(err.message || 'حدث خطأ غير متوقع.');
            console.error(err);
        } finally {
            setIsSaving(false);
        }
    };
    
    const handleDeleteStore = async () => {
        if (!store) return;
        const confirmation = window.prompt('لحذف متجرك، يرجى كتابة "تأكيد" في المربع أدناه. هذا الإجراء لا يمكن التراجع عنه.');
        if (confirmation === 'تأكيد') {
            setIsSaving(true);
            const { error } = await supabase.from('stores').delete().eq('id', store.id);
            if (error) {
                setError('فشل حذف المتجر. يرجى المحاولة مرة أخرى.');
                console.error(error);
                setIsSaving(false);
            } else {
                await supabase.auth.signOut();
                navigate('/');
            }
        }
    };

    if (isLoading) {
        return <div className="flex justify-center items-center h-64"><SpinnerIcon className="w-8 h-8 animate-spin text-gray-500" /></div>;
    }

    if (error && !store) {
        return <div className="text-center p-6 bg-red-50 text-red-600 rounded-lg">{error}</div>;
    }

    return (
        <div className="space-y-8">
            <h1 className="text-2xl font-bold text-gray-800">إعدادات المتجر</h1>
            
            {success && <div className="p-3 bg-green-50 text-green-700 rounded-lg">{success}</div>}
            {error && <div className="p-3 bg-red-50 text-red-600 rounded-lg">{error}</div>}

            <div className="bg-white p-6 rounded-2xl shadow-sm">
                <h2 className="text-xl font-semibold text-gray-700 border-b pb-4 mb-6">المعلومات الأساسية</h2>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="store_name" className="block text-sm font-medium text-gray-700 mb-1">اسم المتجر</label>
                        <input type="text" id="store_name" name="store_name" value={formData.store_name} onChange={handleInputChange} className="w-full input-style" />
                    </div>
                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">وصف المتجر</label>
                        <textarea id="description" name="description" value={formData.description || ''} onChange={handleInputChange} rows={4} className="w-full input-style"></textarea>
                    </div>
                    <div>
                        <label htmlFor="whatsapp" className="block text-sm font-medium text-gray-700 mb-1">رقم الواتساب</label>
                        <input type="text" id="whatsapp" name="whatsapp" value={formData.whatsapp} onChange={handleInputChange} dir="ltr" className="w-full input-style text-left" />
                    </div>
                </div>
            </div>

            <div className="flex justify-end">
                <button 
                    onClick={handleSaveChanges} 
                    disabled={isSaving} 
                    className="flex items-center justify-center gap-2 min-w-[120px] px-6 py-2.5 bg-brand-orange-500 text-white font-bold rounded-lg hover:bg-brand-orange-600 transition-colors shadow-sm disabled:bg-gray-400"
                >
                    {isSaving ? <SpinnerIcon className="w-5 h-5 animate-spin"/> : 'حفظ التغييرات'}
                </button>
            </div>
            
             <div className="bg-red-50 p-6 rounded-2xl shadow-sm border border-red-200">
                <h2 className="text-xl font-semibold text-red-800">منطقة الخطر</h2>
                <p className="text-red-600 mt-2 mb-4 text-sm">بمجرد حذف متجرك، سيتم حذف جميع بياناته ومنتجاته بشكل دائم. لا يمكن التراجع عن هذا الإجراء.</p>
                <button
                    onClick={handleDeleteStore}
                    disabled={isSaving}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white text-sm font-semibold rounded-lg hover:bg-red-700 transition-colors disabled:bg-gray-400"
                >
                    <TrashIcon className="w-5 h-5" />
                    <span>حذف المتجر نهائياً</span>
                </button>
            </div>
             <style>{`.input-style { background-color: #f9fafb; border: 1px solid #d1d5db; border-radius: 0.5rem; padding: 0.5rem 1rem; width: 100%; } .input-style:focus { outline: none; ring: 2px; ring-color: #F97316; border-color: #F97316; }`}</style>
        </div>
    );
};

export default SettingsPage;