import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, Users, Trophy, Heart, Gift, LogOut, ArrowLeft } from 'lucide-react';

const AdminLayout = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Users', path: '/admin/users', icon: Users },
    { name: 'Draws', path: '/admin/draws', icon: Trophy },
    { name: 'Charities', path: '/admin/charities', icon: Heart },
    { name: 'Winners', path: '/admin/winners', icon: Gift }
  ];

  return (
    <div className="min-h-screen flex bg-[#0a0f0a]">
      <aside className="w-64 bg-[#111810] border-r border-[#1a2e1a] flex flex-col fixed h-full z-10 hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b border-[#1a2e1a] tracking-wider font-bold text-gray-100">
          Admin Portal
        </div>
        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map(item => {
            const Icon = item.icon;
            // Match exact path or sub-paths for active state
            const active = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
             return (
              <Link key={item.path} to={item.path} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${active ? 'bg-[#16a34a]/10 text-[#16a34a]' : 'text-gray-400 hover:bg-[#1a2e1a] hover:text-gray-200'}`}>
                <Icon className="w-5 h-5" /> {item.name}
              </Link>
            )
          })}
        </nav>
        <div className="p-4 border-t border-[#1a2e1a] space-y-2">
           <Link to="/" className="flex items-center gap-3 px-3 py-2 text-sm text-gray-400 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" /> Back to Site
          </Link>
          <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2 text-sm text-red-400 hover:bg-red-400/10 rounded-lg w-full transition-colors">
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 md:ml-64 p-6 overflow-y-auto w-full">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
