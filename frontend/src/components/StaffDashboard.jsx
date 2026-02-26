import { useEffect, useState } from 'react'
import AuthService from '../services/AuthService'
import { useNavigate } from 'react-router-dom';
import NotificationBell from './NotificationBell';

const StaffDashboard = () => {
    const [user, setUser] = useState(null);
    const navigator = useNavigate();

    useEffect(() => {
        const currentUser = AuthService.getCurrentUser();
        if (!currentUser) { navigator("/login"); }
        setUser(currentUser);
    }, [])

    const cards = [
        { title: 'Students', desc: 'Manage student records', icon: '👥', color: 'from-blue-500 to-blue-600', link: '/students', action: 'Manage students' },
        { title: 'Attendance', desc: 'Mark & view attendance', icon: '📅', color: 'from-green-500 to-green-600', link: '/attendance', action: 'Take attendance' },
        { title: 'Marks', desc: 'Enter & manage marks', icon: '📝', color: 'from-purple-500 to-purple-600', link: '/marks', action: 'Enter marks' },
        { title: 'Analytics', desc: 'Performance insights', icon: '📊', color: 'from-cyan-500 to-cyan-600', link: '/analytics', action: 'View analytics' },
        { title: 'Leave Requests', desc: 'Approve/reject leaves', icon: '📋', color: 'from-orange-500 to-orange-600', link: '/leaves', action: 'Manage leaves' },
        { title: 'Notice Board', desc: 'Post announcements', icon: '📌', color: 'from-pink-500 to-pink-600', link: '/notices', action: 'Post notices' },
        { title: 'Assignments', desc: 'Review & grade work', icon: '📚', color: 'from-indigo-500 to-indigo-600', link: '/assignments', action: 'Review assignments' },
        { title: 'Export Reports', desc: 'PDF & Excel downloads', icon: '📥', color: 'from-teal-500 to-teal-600', link: '/export', action: 'Export data' },
        { title: 'Reports', desc: 'View detailed reports', icon: '📈', color: 'from-amber-500 to-amber-600', link: '/reports', action: 'View reports' },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 to-blue-900">
            <nav className="bg-black/20 backdrop-blur-md border-b border-white/10">
                <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl">🏫</span>
                        <h1 className="text-xl font-bold text-white">Staff Dashboard</h1>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-blue-200">👋 {user?.username}</span>
                        <NotificationBell />
                        <button onClick={() => { localStorage.removeItem("user"); navigator("/login"); }}
                            className="bg-red-500/20 hover:bg-red-500/40 text-red-300 px-4 py-1.5 rounded-lg text-sm border border-red-500/30">
                            Logout
                        </button>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto py-8 px-4">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-white">Welcome back, {user?.username}! 👋</h2>
                    <p className="text-blue-300/60 mt-1">Manage your institution from here</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {cards.map((card, i) => (
                        <div key={i} onClick={() => navigator(card.link)}
                            className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm cursor-pointer hover:bg-white/10 hover:scale-[1.02] transition-all group">
                            <div className={`w-12 h-12 bg-gradient-to-br ${card.color} rounded-xl flex items-center justify-center text-2xl mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                                {card.icon}
                            </div>
                            <h3 className="text-lg font-semibold text-white mb-1">{card.title}</h3>
                            <p className="text-sm text-blue-300/60 mb-4">{card.desc}</p>
                            <span className="text-sm text-blue-400 font-medium group-hover:text-blue-300 transition-colors">
                                {card.action} →
                            </span>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    )
}

export default StaffDashboard
