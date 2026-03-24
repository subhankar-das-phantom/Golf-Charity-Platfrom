import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Heart, LogOut } from 'lucide-react';

const MainLayout = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 bg-[#0a0f0a]/90 backdrop-blur border-b border-[#111810]">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold flex items-center gap-2 text-[#16a34a]">
            <Heart className="w-6 h-6" /> ImpactGolf
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link to="/charities" className="text-gray-300 hover:text-white transition-colors">Charities</Link>
            {user?.role === 'admin' && (
              <Link to="/admin" className="text-[#16a34a] tracking-wide text-sm border border-[#16a34a]/30 rounded-full px-3 py-1">Admin Panel</Link>
            )}
            {token ? (
              <div className="flex items-center gap-4 border-l border-[#111810] pl-4">
                <Link to="/dashboard" className="text-sm font-medium hover:text-[#16a34a] transition-colors">Dashboard</Link>
                <button onClick={handleLogout} className="text-gray-400 hover:text-red-400 transition-colors">
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link to="/login" className="text-sm font-medium text-gray-300 hover:text-white">Log in</Link>
                <Link to="/register" className="bg-[#16a34a] hover:bg-[#22c55e] text-white px-5 py-2 rounded-full text-sm font-medium transition-all shadow-lg shadow-[#16a34a]/20">
                  Subscribe
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col max-w-7xl mx-auto w-full">
        <Outlet />
      </main>

      <footer className="bg-[#111810] border-t border-[#1a2e1a] py-8 mt-auto">
        <div className="container mx-auto px-4 text-center text-gray-500 text-sm">
          <p>Driving charitable impact through modern play.</p>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;
