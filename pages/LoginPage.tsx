
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyIcon } from '../components/Icons';
import { supabase } from '../lib/supabaseClient';

const LoginPage = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        const formData = new FormData(e.currentTarget);
        const rawWhatsapp = formData.get('whatsapp') as string;
        const password = formData.get('password') as string;

        if (!rawWhatsapp || !password) {
            setError('الرجاء إدخال رقم الواتساب وكلمة المرور.');
            setIsLoading(false);
            return;
        }
        
        // Sanitize the WhatsApp number to only include digits
        const whatsapp = rawWhatsapp.replace(/\D/g, '');
        const email = `${whatsapp}@matager.com`;

        const { error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        setIsLoading(false);

        if (signInError) {
            console.error('Login error:', signInError.message || signInError);
            setError('رقم الواتساب أو كلمة المرور غير صحيحة. يرجى المحاولة مرة أخرى.');
        } else {
            navigate('/dashboard');
        }
    };

    return (
        <div className="max-w-md mx-auto bg-white p-8 rounded-2xl shadow-md">
             <div className="text-center mb-8">
                <div className="inline-block p-4 bg-orange-100 rounded-full mb-4">
                    <KeyIcon className="w-8 h-8 text-brand-orange-500" />
                </div>
                <h1 className="text-2xl font-bold text-gray-800">الدخول إلى لوحة التحكم</h1>
                <p className="text-gray-500 mt-2">استخدم رقم الواتساب وكلمة المرور للدخول إلى لوحة تحكم متجرك.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label htmlFor="whatsapp" className="block text-sm font-medium text-gray-700 mb-1">رقم الواتساب</label>
                    <input 
                        type="tel" 
                        id="whatsapp" 
                        name="whatsapp"
                        placeholder="249123456789"
                        dir="ltr"
                        className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-brand-orange-500 focus:border-brand-orange-500 text-left"
                        required 
                    />
                </div>
                 <div>
                    <label htmlFor="password"className="block text-sm font-medium text-gray-700 mb-1">كلمة المرور</label>
                    <input 
                        type="password" 
                        id="password" 
                        name="password" 
                        placeholder="******" 
                        className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-brand-orange-500 focus:border-brand-orange-500" 
                        required 
                    />
                </div>
                
                {error && <p className="text-red-500 text-sm text-center">{error}</p>}

                <div>
                    <button 
                        type="submit" 
                        disabled={isLoading}
                        className="w-full bg-brand-orange-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-brand-orange-600 transition-colors shadow-sm hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-orange-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'جاري الدخول...' : 'دخول'}
                    </button>
                </div>
            </form>
            <p className="text-center text-sm text-gray-600 mt-6">
                ليس لديك متجر بعد؟ <Link to="/create" className="font-semibold text-brand-orange-600 hover:underline">أنشئ متجراً جديداً</Link>
            </p>
        </div>
    );
};

export default LoginPage;
