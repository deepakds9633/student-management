import { useEffect, useState } from 'react';
import axios from 'axios';
import AuthService from '../services/AuthService';
import { useNavigate } from 'react-router-dom';
import NotificationBell from './NotificationBell';

const API = 'http://localhost:8080/api';

const AdminDashboard = () => {
    const [user] = useState(AuthService.getCurrentUser());
    const [users, setUsers] = useState([]);
    const [stats, setStats] = useState({});
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ username: '', password: '', role: 'STUDENT' });
    const [msg, setMsg] = useState('');
    const [editingRole, setEditingRole] = useState(null);
    const [deleteId, setDeleteId] = useState(null);
    const [activeView, setActiveView] = useState('dashboard');
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRole, setFilterRole] = useState('ALL');
    const navigate = useNavigate();
    const headers = { Authorization: `Bearer ${user?.token}` };

    useEffect(() => {
        if (!user) { navigate('/login'); return; }
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [usersRes, statsRes] = await Promise.all([
                axios.get(`${API}/admin/users`, { headers }),
                axios.get(`${API}/admin/stats`, { headers })
            ]);
            setUsers(usersRes.data);
            setStats(statsRes.data);
        } catch (e) { console.error(e); }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setMsg('');
        try {
            await axios.post(`${API}/admin/users`, form, { headers });
            setMsg('✅ User created successfully!');
            setShowForm(false);
            setForm({ username: '', password: '', role: 'STUDENT' });
            fetchData();
            setTimeout(() => setMsg(''), 3000);
        } catch (err) { setMsg('❌ ' + (err.response?.data?.message || err.message)); }
    };

    const handleRoleUpdate = async (id, role) => {
        try {
            await axios.put(`${API}/admin/users/${id}/role`, { role }, { headers });
            setEditingRole(null);
            fetchData();
        } catch (e) { alert('Failed to update role'); }
    };

    const handleDelete = (id) => {
        setDeleteId(id);
    };

    const confirmDelete = async () => {
        if (!deleteId) return;
        try {
            await axios.delete(`${API}/admin/users/${deleteId}`, { headers });
            setMsg('✅ User deleted successfully');
            fetchData();
        } catch (e) { setMsg('❌ Delete failed'); }
        setDeleteId(null);
        setTimeout(() => setMsg(''), 3000);
    };

    const filteredUsers = users.filter(u => {
        const matchSearch = u.username.toLowerCase().includes(searchTerm.toLowerCase());
        const matchRole = filterRole === 'ALL' || u.role === filterRole;
        return matchSearch && matchRole;
    });

    const quickLinks = [
        { title: 'Students', desc: 'Manage student records', icon: '👥', link: '/students', gradient: 'from-blue-600 to-blue-400' },
        { title: 'Attendance', desc: 'Track daily attendance', icon: '📅', link: '/attendance', gradient: 'from-emerald-600 to-emerald-400' },
        { title: 'Marks', desc: 'Grades & examination', icon: '📝', link: '/marks', gradient: 'from-violet-600 to-violet-400' },
        { title: 'Analytics', desc: 'Reports & insights', icon: '📊', link: '/analytics', gradient: 'from-amber-600 to-amber-400' },
        { title: 'Notice Board', desc: 'Announcements & news', icon: '📌', link: '/notices', gradient: 'from-rose-600 to-rose-400' },
        { title: 'Assignments', desc: 'Submissions & grading', icon: '📚', link: '/assignments', gradient: 'from-cyan-600 to-cyan-400' },
        { title: 'Leaves', desc: 'Leave applications', icon: '📋', link: '/leaves', gradient: 'from-orange-600 to-orange-400' },
        { title: 'Export', desc: 'Download CSV reports', icon: '📥', link: '/export', gradient: 'from-teal-600 to-teal-400' },
    ];

    const sideLinks = [
        { id: 'dashboard', icon: '🏠', label: 'Dashboard' },
        { id: 'users', icon: '👥', label: 'Users' },
        { id: 'features', icon: '⚡', label: 'Features' },
    ];

    return (
        <div className="min-h-screen bg-[#0f0f1a] text-white flex">
            {/* Sidebar */}
            <aside className="w-16 sm:w-64 bg-[#161628] border-r border-white/5 flex flex-col min-h-screen fixed left-0 top-0 z-10">
                {/* Logo */}
                <div className="p-3 sm:p-5 border-b border-white/5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-lg font-bold shadow-lg shadow-indigo-500/30 shrink-0">
                            A
                        </div>
                        <div className="hidden sm:block">
                            <h1 className="font-bold text-sm">Admin Panel</h1>
                            <p className="text-[10px] text-gray-500">Student Management</p>
                        </div>
                    </div>
                </div>

                {/* Nav Links */}
                <nav className="flex-1 p-2 sm:p-3 space-y-1">
                    {sideLinks.map(link => (
                        <button key={link.id} onClick={() => setActiveView(link.id)}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${activeView === link.id
                                ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/20'
                                : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                                }`}>
                            <span className="text-base shrink-0">{link.icon}</span>
                            <span className="hidden sm:inline">{link.label}</span>
                        </button>
                    ))}
                </nav>

                {/* User Section */}
                <div className="p-3 sm:p-4 border-t border-white/5">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xs font-bold shrink-0">
                            {user?.username?.[0]?.toUpperCase()}
                        </div>
                        <div className="hidden sm:block flex-1 min-w-0">
                            <p className="text-xs font-medium truncate">{user?.username}</p>
                            <p className="text-[10px] text-gray-500">Administrator</p>
                        </div>
                        <NotificationBell />
                    </div>
                    <button onClick={() => { localStorage.removeItem('user'); navigate('/login'); }}
                        className="mt-3 w-full bg-red-500/10 hover:bg-red-500/20 text-red-400 py-1.5 rounded-lg text-xs border border-red-500/10 transition-all">
                        <span className="sm:hidden">🚪</span>
                        <span className="hidden sm:inline">Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 ml-16 sm:ml-64 p-4 sm:p-6 lg:p-8">
                {/* Page Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-bold">
                            {activeView === 'dashboard' && '📊 Dashboard Overview'}
                            {activeView === 'users' && '👥 User Management'}
                            {activeView === 'features' && '⚡ Quick Access'}
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">
                            {activeView === 'dashboard' && 'System overview and quick statistics'}
                            {activeView === 'users' && 'Create, edit, and manage user accounts'}
                            {activeView === 'features' && 'Navigate to all system features'}
                        </p>
                    </div>
                    <div className="text-xs text-gray-500 bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
                        🟢 System Online
                    </div>
                </div>

                {/* ========== DASHBOARD VIEW ========== */}
                {activeView === 'dashboard' && (
                    <>
                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                            <StatCard label="Total Users" value={stats.totalUsers || 0} icon="👤"
                                gradient="from-indigo-500/20 to-indigo-600/5" accent="text-indigo-400" border="border-indigo-500/10" />
                            <StatCard label="Students" value={stats.students || 0} icon="🎓"
                                gradient="from-emerald-500/20 to-emerald-600/5" accent="text-emerald-400" border="border-emerald-500/10" />
                            <StatCard label="Staff" value={stats.staff || 0} icon="👨‍🏫"
                                gradient="from-blue-500/20 to-blue-600/5" accent="text-blue-400" border="border-blue-500/10" />
                            <StatCard label="Admins" value={stats.admins || 0} icon="🛡️"
                                gradient="from-rose-500/20 to-rose-600/5" accent="text-rose-400" border="border-rose-500/10" />
                        </div>

                        {/* Role Distribution */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                            <div className="bg-[#161628] border border-white/5 rounded-2xl p-6">
                                <h3 className="text-sm font-semibold text-gray-300 mb-5">Role Distribution</h3>
                                <div className="space-y-4">
                                    {[
                                        { role: 'Students', count: stats.students || 0, total: stats.totalUsers || 1, color: 'bg-emerald-500' },
                                        { role: 'Staff', count: stats.staff || 0, total: stats.totalUsers || 1, color: 'bg-blue-500' },
                                        { role: 'Admins', count: stats.admins || 0, total: stats.totalUsers || 1, color: 'bg-rose-500' },
                                    ].map(item => (
                                        <div key={item.role}>
                                            <div className="flex justify-between text-xs mb-1.5">
                                                <span className="text-gray-400">{item.role}</span>
                                                <span className="text-gray-300 font-medium">{item.count} ({((item.count / item.total) * 100).toFixed(0)}%)</span>
                                            </div>
                                            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                                                <div className={`h-full ${item.color} rounded-full transition-all duration-700`}
                                                    style={{ width: `${(item.count / item.total) * 100}%` }} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Recent Users */}
                            <div className="bg-[#161628] border border-white/5 rounded-2xl p-6">
                                <h3 className="text-sm font-semibold text-gray-300 mb-4">Recent Users</h3>
                                <div className="space-y-3">
                                    {users.slice(-5).reverse().map(u => (
                                        <div key={u.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${u.role === 'ADMIN' ? 'bg-rose-500/20 text-rose-400' :
                                                    u.role === 'STAFF' ? 'bg-blue-500/20 text-blue-400' : 'bg-emerald-500/20 text-emerald-400'
                                                    }`}>
                                                    {u.username[0].toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="text-xs font-medium">{u.username}</p>
                                                    <p className="text-[10px] text-gray-500">ID: {u.id}</p>
                                                </div>
                                            </div>
                                            <RoleBadge role={u.role} />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Quick Feature Access */}
                        <h3 className="text-sm font-semibold text-gray-300 mb-4">Quick Access</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {quickLinks.slice(0, 4).map((ql, i) => (
                                <button key={i} onClick={() => navigate(ql.link)}
                                    className="bg-[#161628] border border-white/5 rounded-xl p-4 text-left hover:border-white/10 transition-all group">
                                    <span className="text-2xl block mb-2 group-hover:scale-110 transition-transform">{ql.icon}</span>
                                    <p className="text-xs font-medium">{ql.title}</p>
                                    <p className="text-[10px] text-gray-500 mt-0.5">{ql.desc}</p>
                                </button>
                            ))}
                        </div>
                    </>
                )}

                {/* ========== USERS VIEW ========== */}
                {activeView === 'users' && (
                    <>
                        {/* Toolbar */}
                        <div className="flex flex-col sm:flex-row gap-3 mb-6">
                            <div className="relative flex-1">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">🔍</span>
                                <input type="text" placeholder="Search users..." value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                    className="w-full bg-[#161628] border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-sm outline-none focus:border-indigo-500/50 transition-colors placeholder-gray-600" />
                            </div>
                            <select value={filterRole} onChange={e => setFilterRole(e.target.value)}
                                className="bg-[#161628] border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none">
                                <option value="ALL">All Roles</option>
                                <option value="STUDENT">Students</option>
                                <option value="STAFF">Staff</option>
                                <option value="ADMIN">Admin</option>
                            </select>
                            <button onClick={() => setShowForm(!showForm)}
                                className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${showForm
                                    ? 'bg-gray-700 text-gray-300'
                                    : 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30'
                                    }`}>
                                {showForm ? '✕ Cancel' : '+ New User'}
                            </button>
                        </div>

                        {msg && (
                            <div className={`mb-4 p-3 rounded-xl text-sm flex items-center gap-2 ${msg.startsWith('✅')
                                ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                                : 'bg-red-500/10 border border-red-500/20 text-red-400'}`}>
                                {msg}
                            </div>
                        )}

                        {/* Create User Form */}
                        {showForm && (
                            <form onSubmit={handleCreate} className="bg-[#161628] border border-white/10 rounded-2xl p-5 mb-6">
                                <h3 className="text-sm font-semibold mb-4 text-gray-300">Create New User</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                                    <div>
                                        <label className="block text-[10px] text-gray-500 mb-1 uppercase tracking-wider">Username</label>
                                        <input type="text" placeholder="Enter username" required value={form.username}
                                            onChange={e => setForm({ ...form, username: e.target.value })}
                                            className="w-full bg-[#0f0f1a] border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-indigo-500/50" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] text-gray-500 mb-1 uppercase tracking-wider">Password</label>
                                        <input type="password" placeholder="Enter password" required value={form.password}
                                            onChange={e => setForm({ ...form, password: e.target.value })}
                                            className="w-full bg-[#0f0f1a] border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-indigo-500/50" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] text-gray-500 mb-1 uppercase tracking-wider">Role</label>
                                        <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}
                                            className="w-full bg-[#0f0f1a] border border-white/10 rounded-lg px-3 py-2 text-sm outline-none">
                                            <option value="STUDENT">Student</option>
                                            <option value="STAFF">Staff</option>
                                            <option value="ADMIN">Admin</option>
                                        </select>
                                    </div>
                                </div>
                                <button type="submit" className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 px-6 py-2 rounded-xl text-sm font-medium transition-all shadow-lg shadow-indigo-500/20">
                                    Create User
                                </button>
                            </form>
                        )}

                        {/* Users Table */}
                        <div className="bg-[#161628] border border-white/5 rounded-2xl overflow-hidden">
                            <div className="px-5 py-3 border-b border-white/5 flex justify-between items-center">
                                <span className="text-xs text-gray-500">{filteredUsers.length} users found</span>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="text-[10px] uppercase tracking-wider text-gray-500 border-b border-white/5">
                                            <th className="py-3 px-5 text-left">User</th>
                                            <th className="py-3 px-5 text-left">Role</th>
                                            <th className="py-3 px-5 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredUsers.map(u => (
                                            <tr key={u.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                                                <td className="py-3 px-5">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${u.role === 'ADMIN' ? 'bg-rose-500/15 text-rose-400' :
                                                            u.role === 'STAFF' ? 'bg-blue-500/15 text-blue-400' : 'bg-emerald-500/15 text-emerald-400'
                                                            }`}>
                                                            {u.username[0]?.toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-xs">{u.username}</p>
                                                            <p className="text-[10px] text-gray-600">ID #{u.id}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-3 px-5">
                                                    {editingRole === u.id ? (
                                                        <div className="flex items-center gap-2">
                                                            <select defaultValue={u.role}
                                                                onChange={e => handleRoleUpdate(u.id, e.target.value)}
                                                                className="bg-[#0f0f1a] border border-white/10 rounded-lg px-2 py-1 text-xs outline-none">
                                                                <option value="STUDENT">Student</option>
                                                                <option value="STAFF">Staff</option>
                                                                <option value="ADMIN">Admin</option>
                                                            </select>
                                                            <button onClick={() => setEditingRole(null)} className="text-gray-500 hover:text-gray-300 text-xs">✕</button>
                                                        </div>
                                                    ) : (
                                                        <RoleBadge role={u.role} />
                                                    )}
                                                </td>
                                                <td className="py-3 px-5 text-right">
                                                    <div className="flex gap-1.5 justify-end">
                                                        <button onClick={() => setEditingRole(u.id)}
                                                            className="bg-white/5 hover:bg-indigo-500/15 text-gray-400 hover:text-indigo-400 w-8 h-8 rounded-lg flex items-center justify-center text-xs transition-all"
                                                            title="Change Role">
                                                            ✏️
                                                        </button>
                                                        <button onClick={() => handleDelete(u.id)}
                                                            className="bg-white/5 hover:bg-red-500/15 text-gray-400 hover:text-red-400 w-8 h-8 rounded-lg flex items-center justify-center text-xs transition-all"
                                                            title="Delete User">
                                                            🗑️
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}

                {/* ========== FEATURES VIEW ========== */}
                {activeView === 'features' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {quickLinks.map((ql, i) => (
                            <button key={i} onClick={() => navigate(ql.link)}
                                className="bg-[#161628] border border-white/5 rounded-2xl p-5 text-left hover:border-white/10 hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden">
                                <div className={`absolute inset-0 bg-gradient-to-br ${ql.gradient} opacity-0 group-hover:opacity-5 transition-opacity`} />
                                <span className="text-3xl block mb-3 group-hover:scale-110 transition-transform duration-300">{ql.icon}</span>
                                <p className="text-sm font-semibold">{ql.title}</p>
                                <p className="text-[11px] text-gray-500 mt-1">{ql.desc}</p>
                                <div className="mt-3 flex items-center gap-1 text-[10px] text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                    Open <span>→</span>
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </main>

            {/* Delete Confirmation Modal */}
            {deleteId && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-[#161628] border border-white/10 rounded-2xl p-6 max-w-sm w-full shadow-2xl shadow-rose-500/10">
                        <div className="w-12 h-12 rounded-full bg-rose-500/10 flex items-center justify-center text-2xl mb-4 mx-auto text-rose-500">
                            🗑️
                        </div>
                        <h3 className="text-lg font-bold text-center mb-2">Delete User?</h3>
                        <p className="text-gray-400 text-sm text-center mb-6">
                            Are you sure you want to delete this user? This action cannot be undone.
                        </p>
                        <div className="flex gap-3">
                            <button onClick={() => setDeleteId(null)}
                                className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-white/5 hover:bg-white/10 text-gray-300 transition-colors">
                                Cancel
                            </button>
                            <button onClick={confirmDelete}
                                className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white shadow-lg shadow-rose-500/20 transition-all">
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const StatCard = ({ label, value, icon, gradient, accent, border }) => (
    <div className={`bg-gradient-to-br ${gradient} ${border} border rounded-2xl p-5 relative overflow-hidden`}>
        <div className="absolute top-3 right-3 text-2xl opacity-20">{icon}</div>
        <p className="text-[10px] uppercase tracking-wider text-gray-400 mb-1">{label}</p>
        <p className={`text-3xl font-bold ${accent}`}>{value}</p>
    </div>
);

const RoleBadge = ({ role }) => {
    const styles = {
        ADMIN: 'bg-rose-500/10 text-rose-400 border-rose-500/15',
        STAFF: 'bg-blue-500/10 text-blue-400 border-blue-500/15',
        STUDENT: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/15'
    };
    const icons = { ADMIN: '🛡️', STAFF: '👨‍🏫', STUDENT: '🎓' };
    return (
        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-medium border ${styles[role]}`}>
            {icons[role]} {role}
        </span>
    );
};

export default AdminDashboard;
