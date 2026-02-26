import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import AuthService from '../services/AuthService';
import NotificationBell from './NotificationBell';

const HeaderComponent = () => {
    const [user, setUser] = useState(null);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const u = AuthService.getCurrentUser();
        setUser(u);
    }, [location]);

    // Don't show header on pages that have their own nav
    const hideOn = ['/staff-dashboard', '/student-dashboard', '/admin-dashboard', '/notices', '/assignments', '/export', '/analytics'];
    if (hideOn.some(p => location.pathname.startsWith(p))) return null;

    // Don't show on login
    if (location.pathname === '/login' || location.pathname === '/') return null;

    const isAdmin = user?.roles?.includes('ROLE_ADMIN');
    const isStaff = user?.roles?.includes('ROLE_STAFF');

    const getDashboardLink = () => {
        if (isAdmin) return '/admin-dashboard';
        if (isStaff) return '/staff-dashboard';
        return '/student-dashboard';
    };

    return (
        <nav className="bg-gradient-to-r from-slate-900 to-blue-900 border-b border-white/10">
            <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <span className="text-xl">🏫</span>
                    <h1 className="text-base sm:text-lg font-bold text-white">Student Management</h1>
                </div>
                {user && (
                    <div className="flex items-center gap-2 sm:gap-4">
                        <button onClick={() => navigate(getDashboardLink())}
                            className="text-blue-300 hover:text-white text-xs sm:text-sm transition-colors">
                            🏠 Dashboard
                        </button>
                        <NotificationBell />
                        <span className="text-blue-200/60 text-xs sm:text-sm hidden sm:inline">
                            {isAdmin ? '🛡️' : isStaff ? '👨‍🏫' : '🎓'} {user.username}
                        </span>
                        <button onClick={() => { localStorage.removeItem('user'); navigate('/login'); }}
                            className="bg-red-500/20 hover:bg-red-500/40 text-red-300 px-3 py-1 rounded-lg text-xs sm:text-sm border border-red-500/30">
                            Logout
                        </button>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default HeaderComponent;

