
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CITIES } from '../constants';
import { supabase } from '../lib/supabaseClient';
import type { User } from '@supabase/supabase-js';

const CompleteProfilePage = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        const fetchUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                navigate('/login', { replace: true });
            } else {
                setUser(user);
            }
        };
        fetchUser();
    }, [navigate]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!user) {
            setError('المستخدم غير موجود. يرجى تسجيل الدخول مرة أخرى.');
            return;
        }

        setIsLoading(true);
        setError(null);
        
        const formData = new FormData(e.currentTarget);
        const storeDetails = {
            user_id: user.id,
            owner_name: formData.get('ownerName') as string,
            store_name: formData.get('storeName') as string,
            whatsapp: user.email?.split('@')[0] || '',
            city: formData.get('city') as string,
        };

        const { error: insertError } = await supabase
            .from('stores')
            .insert(storeDetails);

        setIsLoading(false);

        if (insertError) {
            console.error('Error creating store details:', insertError.message || insertError);
            let finalError = 'فشل في إنشاء المتجر. يرجى المحاولة مرة أخرى.';
            if (insertError.message.includes('violates row-level security policy')) {
                finalError = 'فشل في إنشاء المتجر. السبب: لم يتم تطبيق صلاحيات الأمان (RLS) في قاعدة البيانات. يرجى مراجعة إعدادات RLS في مشروع Supabase الخاص بك والتأكد من أنها تسمح للمستخدمين بإضافة متاجرهم.';
            } else {
                 finalError = `فشل في إنشاء المتجر: ${insertError.message}`;
            }
            setError(finalError);
        } else {
            navigate('/dashboard', { replace: true });
        }
    };

    if (!user) {
        return <div className="flex items-center justify-center min-h-screen bg-gray-50"><p>جاري التحميل...</p></div>;
    }

    return (
        <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-md">
            <div className="text-center mb-8">
                <h1 className="text-2xl font-bold text-gray-800">إكمال إعداد متجرك</h1>
                <p className="text-gray-500 mt-2">فقط بعض التفاصيل الإضافية لتشغيل متجرك.</p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
                 <div>
                    <label htmlFor="ownerName" className="block text-sm font-medium text-gray-700 mb-1">الاسم الكامل للمالك</label>
                    <input type="text" id="ownerName" name="ownerName" className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-brand-orange-500 focus:border-brand-orange-500" required />
                </div>
                <div>
                    <label htmlFor="storeName" className="block text-sm font-medium text-gray-700 mb-1">اسم المتجر</label>
                    <input type="text" id="storeName" name="storeName" className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-brand-orange-500 focus:border-brand-orange-500" required />
                </div>
                 <div>
                    <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">المدينة</label>
                    <select id="city" name="city" className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-brand-orange-500 focus:border-brand-orange-500" required>
                        <option value="" disabled selected>اختر مدينة</option>
                        {CITIES.map(city => <option key={city} value={city}>{city}</option>)}
                    </select>
                </div>
                {error && <p className="text-red-500 text-sm text-center bg-red-50 p-3 rounded-lg">{error}</p>}
                <div className="pt-4">
                    <button type="submit" disabled={isLoading} className="w-full bg-brand-orange-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-brand-orange-600 transition-colors shadow-sm hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-orange-500 disabled:bg-gray-400 disabled:cursor-not-allowed">
                        {isLoading ? 'جاري الحفظ...' : 'حفظ والمتابعة إلى لوحة التحكم'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CompleteProfilePage;
