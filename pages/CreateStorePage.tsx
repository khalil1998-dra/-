
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CITIES, CATEGORIES } from '../constants';
import { supabase } from '../lib/supabaseClient';
import { EyeIcon, EyeSlashIcon } from '../components/Icons';

const CreateStorePage = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [selectedCity, setSelectedCity] = useState(CITIES[0]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        const formData = new FormData(e.currentTarget);
        const password = formData.get('password') as string;
        const confirmPassword = formData.get('confirmPassword') as string;
        const rawWhatsapp = formData.get('whatsapp') as string;
        const ownerName = formData.get('ownerName') as string;
        const storeName = formData.get('storeName') as string;
        const category = formData.get('category') as string;
        const description = formData.get('description') as string;
        
        let city = formData.get('city') as string;
        if (city === 'أخرى') {
            city = formData.get('otherCity') as string;
        }

        if (password.length < 6) {
            setError('يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.');
            setIsLoading(false);
            return;
        }

        if (password !== confirmPassword) {
            setError('كلمات المرور غير متطابقة.');
            setIsLoading(false);
            return;
        }

        // Sanitize the WhatsApp number to only include digits
        const whatsapp = rawWhatsapp.replace(/\D/g, '');

        if (!whatsapp) {
            setError('الرجاء إدخال رقم واتساب صحيح.');
            setIsLoading(false);
            return;
        }

        const email = `${whatsapp}@matager.com`;
        
        // Sign up the user and pass store details in metadata for the trigger.
        const { data: signUpData, error: authError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    owner_name: ownerName,
                    store_name: storeName,
                    whatsapp: whatsapp,
                    city: city,
                    category: category,
                    description: description
                }
            }
        });

        setIsLoading(false);

        if (authError) {
            console.error('Sign up error:', authError.message || authError);
            if (authError.message.includes('User already registered')) {
                setError('هذا الرقم مسجل بالفعل. حاول تسجيل الدخول.');
            } else {
                setError(`فشل في إنشاء الحساب: ${authError.message}`);
            }
        } else if (!signUpData.user) {
            setError('فشل في إنشاء الحساب، لم يتم إرجاع بيانات المستخدم. يرجى المحاولة مرة أخرى.');
        } else {
            // On success, the user and store are created via trigger.
            navigate('/success');
        }
    };

    return (
        <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-md">
            <div className="text-center mb-8">
                <h1 className="text-2xl font-bold text-gray-800">إنشاء متجر جديد</h1>
                <p className="text-gray-500 mt-2">املأ التفاصيل أدناه لإنشاء حسابك ومتجرك.</p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
                 <div>
                    <label htmlFor="ownerName" className="block text-sm font-medium text-gray-700 mb-1">الاسم الكامل للمالك</label>
                    <input type="text" id="ownerName" name="ownerName" defaultValue="أحمد خالد" className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-brand-orange-500 focus:border-brand-orange-500" required />
                </div>
                <div>
                    <label htmlFor="storeName" className="block text-sm font-medium text-gray-700 mb-1">اسم المتجر</label>
                    <input type="text" id="storeName" name="storeName" defaultValue="مركز الخرطوم للإلكترونيات" className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-brand-orange-500 focus:border-brand-orange-500" required />
                </div>
                 <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">وصف المتجر (اختياري)</label>
                    <textarea id="description" name="description" rows={3} placeholder="مثال: أفضل متجر للإلكترونيات في السودان..." className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-brand-orange-500 focus:border-brand-orange-500"></textarea>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div>
                        <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">فئة المتجر</label>
                        <select id="category" name="category" className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-brand-orange-500 focus:border-brand-orange-500" required>
                            {CATEGORIES.filter(c => c.id !== 'all').map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="whatsapp" className="block text-sm font-medium text-gray-700 mb-1">رقم الواتساب (للدخول)</label>
                        <input type="tel" id="whatsapp" name="whatsapp" dir="ltr" defaultValue="249123456789" className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-brand-orange-500 focus:border-brand-orange-500 text-left" required />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">المدينة</label>
                        <select id="city" name="city" className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-brand-orange-500 focus:border-brand-orange-500" value={selectedCity} onChange={(e) => setSelectedCity(e.target.value)} required>
                            {CITIES.map(city => <option key={city} value={city}>{city}</option>)}
                        </select>
                    </div>
                    {selectedCity === 'أخرى' && (
                        <div>
                             <label htmlFor="otherCity" className="block text-sm font-medium text-gray-700 mb-1">أدخل اسم المدينة</label>
                            <input type="text" id="otherCity" name="otherCity" className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-brand-orange-500 focus:border-brand-orange-500" required />
                        </div>
                    )}
                </div>

                <div className="relative">
                    <label htmlFor="password"className="block text-sm font-medium text-gray-700 mb-1">كلمة المرور</label>
                    <input type={showPassword ? "text" : "password"} id="password" name="password" placeholder="******" className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-brand-orange-500 focus:border-brand-orange-500" required />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute left-3 top-[38px] text-gray-500">
                       {showPassword ? <EyeSlashIcon className="w-5 h-5"/> : <EyeIcon className="w-5 h-5"/>}
                    </button>
                </div>

                 <div>
                    <label htmlFor="confirmPassword"className="block text-sm font-medium text-gray-700 mb-1">تأكيد كلمة المرور</label>
                    <input type="password" id="confirmPassword" name="confirmPassword" placeholder="******" className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-brand-orange-500 focus:border-brand-orange-500" required />
                </div>


                {error && <p className="text-red-500 text-sm text-center bg-red-50 p-3 rounded-lg">{error}</p>}

                <div className="pt-4">
                    <button type="submit" disabled={isLoading} className="w-full bg-brand-orange-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-brand-orange-600 transition-colors shadow-sm hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-orange-500 disabled:bg-gray-400 disabled:cursor-not-allowed">
                        {isLoading ? 'جاري الإنشاء...' : 'إنشاء المتجر'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateStorePage;
