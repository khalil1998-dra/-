import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyIcon, ArrowTopRightOnSquareIcon } from '../components/Icons';

const SuccessPage = () => {
    const navigate = useNavigate();

    return (
        <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-md text-center">
            <div className="inline-block p-4 bg-green-100 rounded-full mb-4">
                <KeyIcon className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800">🎉 تم إنشاء حسابك بنجاح!</h1>
            <p className="text-gray-500 mt-3 max-w-lg mx-auto">
                لقد تم إنشاء متجرك وحسابك للدخول للوحة التحكم. يمكنك الآن تسجيل الدخول باستخدام رقم الواتساب وكلمة المرور التي اخترتها.
            </p>

            <div className="mt-8 space-y-4">
                <button 
                    onClick={() => navigate('/login')}
                    className="w-full flex justify-center items-center gap-2 bg-brand-orange-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-brand-orange-600 transition-colors shadow-sm hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-orange-500"
                >
                    <span>اذهب إلى صفحة تسجيل الدخول</span>
                    <ArrowTopRightOnSquareIcon className="w-5 h-5" />
                </button>
                <Link 
                    to="/" 
                    className="block w-full bg-gray-100 text-gray-700 font-bold py-3 px-4 rounded-lg hover:bg-gray-200 transition-colors"
                >
                    العودة إلى الرئيسية
                </Link>
            </div>
        </div>
    );
};

export default SuccessPage;
