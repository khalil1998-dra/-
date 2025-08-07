
import React from 'react';
import { HashRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import CreateStorePage from './pages/CreateStorePage';
import SuccessPage from './pages/SuccessPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import StorePage from './pages/StorePage';
import CompleteProfilePage from './pages/CompleteProfilePage';
import { UserIcon, ArrowLeftOnRectangleIcon, ShoppingBagIcon } from './components/Icons';

const AppHeader = () => {

  return (
    <header className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-sm shadow-sm z-40">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <div className="flex items-center gap-3">
           <Link to="/login" className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-700 border border-gray-300 rounded-full hover:bg-gray-100 transition-colors">
            <ArrowLeftOnRectangleIcon className="w-4 h-4" />
            <span>متجري</span>
          </Link>
          <Link to="/create" className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-brand-orange-500 rounded-full hover:bg-brand-orange-600 transition-colors">
            <UserIcon className="w-4 h-4" />
            <span>انشاء متجر</span>
          </Link>
        </div>
        <Link to="/" className="flex items-center gap-2 text-gray-800">
           <ShoppingBagIcon className="w-7 h-7 text-brand-orange-600" />
           <span className="font-bold text-xl">متاجر</span>
        </Link>
      </div>
    </header>
  );
};


const MainLayout = ({ children }: { children: React.ReactNode }) => (
  <div className="min-h-screen bg-gradient-to-b from-brand-teal-400/20 to-brand-orange-500/20 font-sans">
    <AppHeader />
    <main className="pt-24">
      <div className="container mx-auto px-4 pb-24">
        {children}
      </div>
    </main>
    <footer className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-sm p-3 border-t border-gray-200">
       <div className="flex justify-center items-center">
          <Link to="/" className="flex items-center gap-2 text-gray-800 cursor-pointer">
             <ShoppingBagIcon className="w-6 h-6 text-brand-orange-600" />
             <span className="font-bold text-lg">متاجر</span>
          </Link>
       </div>
    </footer>
  </div>
);

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<MainLayout><HomePage /></MainLayout>} />
        <Route path="/create" element={<MainLayout><CreateStorePage /></MainLayout>} />
        <Route path="/login" element={<MainLayout><LoginPage /></MainLayout>} />
        <Route path="/success" element={<MainLayout><SuccessPage /></MainLayout>} />
        <Route path="/store/:storeId" element={<MainLayout><StorePage /></MainLayout>} />
        <Route path="/complete-profile" element={<MainLayout><CompleteProfilePage /></MainLayout>} />
        <Route path="/dashboard/*" element={<DashboardPage />} />
      </Routes>
    </HashRouter>
  );
}

export default App;