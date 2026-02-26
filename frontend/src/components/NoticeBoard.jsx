import { useEffect, useState } from 'react';
import AnnouncementService from '../services/AnnouncementService';
import AuthService from '../services/AuthService';
import { useNavigate } from 'react-router-dom';

const NoticeBoard = () => {
    const [user] = useState(AuthService.getCurrentUser());
    const [notices, setNotices] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ title: '', message: '', category: 'ANNOUNCEMENT', priority: 'NORMAL', recipientRole: 'ALL' });
    const [file, setFile] = useState(null);
    const [msg, setMsg] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState('ALL');
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const isStaff = user?.roles?.includes('ROLE_STAFF');
    const isAdmin = user?.roles?.includes('ROLE_ADMIN');
    const canPost = isStaff || isAdmin;

    useEffect(() => {
        if (!user) { navigate('/login'); return; }
        fetchNotices();
        // Mark as seen
        localStorage.setItem('lastSeenAnnouncement', new Date().toISOString().split('.')[0]);
    }, []);

    const fetchNotices = async () => {
        setLoading(true);
        try {
            const role = isAdmin ? 'ADMIN' : (isStaff ? 'STAFF' : 'STUDENT');
            const res = await AnnouncementService.getAll(role, 'MANUAL');
            setNotices(res.data);
        } catch (e) {
            console.error(e);
        }
        setLoading(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMsg('');
        try {
            const formData = new FormData();
            formData.append('title', form.title);
            formData.append('message', form.message);
            formData.append('category', form.category);
            formData.append('priority', form.priority);
            formData.append('recipientRole', form.recipientRole);
            formData.append('postedBy', user.username);
            if (file) formData.append('file', file);

            await AnnouncementService.create(formData);
            setMsg('✅ Announcement published successfully!');
            setShowForm(false);
            setForm({ title: '', message: '', category: 'ANNOUNCEMENT', priority: 'NORMAL', recipientRole: 'ALL' });
            setFile(null);
            fetchNotices();
            setTimeout(() => setMsg(''), 4000);
        } catch (err) {
            setMsg('❌ ' + (err.response?.data || err.message));
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this announcement?')) return;
        try {
            await AnnouncementService.remove(id);
            setMsg('✅ Announcement deleted');
            fetchNotices();
            setTimeout(() => setMsg(''), 3000);
        } catch (e) { console.error(e); }
    };

    const categories = [
        { key: 'ALL', label: 'All', icon: '📋' },
        { key: 'ANNOUNCEMENT', label: 'Announcements', icon: '📢' },
        { key: 'NOTICE', label: 'Notices', icon: '📌' },
        { key: 'EXAM', label: 'Exams', icon: '📝' },
        { key: 'EVENT', label: 'Events', icon: '🎉' },
        { key: 'URGENT', label: 'Urgent', icon: '⚠️' },
    ];

    const categoryColors = {
        NOTICE: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30',
        ANNOUNCEMENT: 'from-purple-500/20 to-pink-500/20 border-purple-500/30',
        EXAM: 'from-red-500/20 to-orange-500/20 border-red-500/30',
        EVENT: 'from-green-500/20 to-emerald-500/20 border-green-500/30',
        URGENT: 'from-rose-500/20 to-red-500/20 border-rose-500/30',
    };

    const categoryIcons = { NOTICE: '📌', ANNOUNCEMENT: '📢', EXAM: '📝', EVENT: '🎉', URGENT: '⚠️' };

    const priorityBadge = {
        URGENT: { class: 'bg-red-500/20 text-red-400 border-red-500/30', icon: '🔴' },
        HIGH: { class: 'bg-amber-500/20 text-amber-400 border-amber-500/30', icon: '🟡' },
        NORMAL: { class: 'bg-gray-500/20 text-gray-400 border-gray-500/30', icon: '' },
    };

    const filteredNotices = notices.filter(n => {
        const matchCategory = activeCategory === 'ALL' || n.category === activeCategory;
        const matchSearch = !searchTerm ||
            n.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            n.message?.toLowerCase().includes(searchTerm.toLowerCase());
        return matchCategory && matchSearch;
    });

    return (
        <div className="min-h-screen bg-[#0f0f1a] text-white">
            {/* Header */}
            <div className="bg-[#161628] border-b border-white/5">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-5">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div>
                            <h1 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
                                📢 Announcements
                            </h1>
                            <p className="text-gray-500 text-sm mt-0.5">Stay updated with the latest notices & announcements</p>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => navigate(-1)}
                                className="bg-white/5 hover:bg-white/10 px-4 py-2 rounded-xl text-sm transition-all border border-white/5">
                                ← Back
                            </button>
                            {canPost && (
                                <button onClick={() => setShowForm(!showForm)}
                                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${showForm
                                        ? 'bg-gray-700 text-gray-300'
                                        : 'bg-gradient-to-r from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30'
                                        }`}>
                                    {showForm ? '✕ Cancel' : '+ Post Announcement'}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
                {/* Success/Error Message */}
                {msg && (
                    <div className={`mb-5 p-3 rounded-xl text-sm flex items-center gap-2 animate-in ${msg.startsWith('✅')
                        ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                        : 'bg-red-500/10 border border-red-500/20 text-red-400'}`}>
                        {msg}
                    </div>
                )}

                {/* Post Form */}
                {showForm && canPost && (
                    <form onSubmit={handleSubmit} className="bg-[#161628] border border-white/10 rounded-2xl p-5 sm:p-6 mb-6 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 pointer-events-none" />
                        <h3 className="font-semibold text-lg mb-5 flex items-center gap-2 relative">
                            <span className="w-8 h-8 bg-indigo-500/20 rounded-lg flex items-center justify-center text-sm">✏️</span>
                            Create Announcement
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 relative">
                            <div>
                                <label className="block text-[10px] text-gray-500 mb-1.5 uppercase tracking-wider">Title *</label>
                                <input type="text" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                                    placeholder="Enter announcement title..."
                                    className="w-full bg-[#0f0f1a] border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500/50 transition-colors placeholder-gray-600" />
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-500 mb-1.5 uppercase tracking-wider">Category</label>
                                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                                    className="w-full bg-[#0f0f1a] border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none">
                                    <option value="ANNOUNCEMENT">📢 Announcement</option>
                                    <option value="NOTICE">📌 Notice</option>
                                    <option value="EXAM">📝 Exam</option>
                                    <option value="EVENT">🎉 Event</option>
                                    <option value="URGENT">⚠️ Urgent</option>
                                </select>
                            </div>
                        </div>
                        <div className="mb-4 relative">
                            <label className="block text-[10px] text-gray-500 mb-1.5 uppercase tracking-wider">Message *</label>
                            <textarea required rows="4" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })}
                                placeholder="Write your announcement here..."
                                className="w-full bg-[#0f0f1a] border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none resize-none focus:border-indigo-500/50 transition-colors placeholder-gray-600" />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5 relative">
                            <div>
                                <label className="block text-[10px] text-gray-500 mb-1.5 uppercase tracking-wider">Priority</label>
                                <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}
                                    className="w-full bg-[#0f0f1a] border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none">
                                    <option value="NORMAL">Normal</option>
                                    <option value="HIGH">🟡 High</option>
                                    <option value="URGENT">🔴 Urgent</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-500 mb-1.5 uppercase tracking-wider">Audience</label>
                                <select value={form.recipientRole} onChange={e => setForm({ ...form, recipientRole: e.target.value })}
                                    className="w-full bg-[#0f0f1a] border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none">
                                    <option value="ALL">👥 Everyone</option>
                                    <option value="STUDENT">🎓 Students Only</option>
                                    <option value="STAFF">👨‍🏫 Staff Only</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-500 mb-1.5 uppercase tracking-wider">Attachment</label>
                                <input type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.webp" onChange={e => setFile(e.target.files[0])}
                                    className="w-full bg-[#0f0f1a] border border-white/10 rounded-xl px-3 py-2 text-xs file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-indigo-500/20 file:text-indigo-400 file:text-xs" />
                            </div>
                        </div>
                        <div className="flex gap-3 relative">
                            <button type="submit"
                                className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 px-6 py-2.5 rounded-xl text-sm font-medium transition-all shadow-lg shadow-indigo-500/20">
                                📤 Publish
                            </button>
                            <button type="button" onClick={() => setShowForm(false)}
                                className="bg-white/5 hover:bg-white/10 px-6 py-2.5 rounded-xl text-sm transition-all border border-white/5">
                                Cancel
                            </button>
                        </div>
                    </form>
                )}

                {/* Search + Category Filters */}
                <div className="flex flex-col sm:flex-row gap-3 mb-6">
                    <div className="relative flex-1">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 text-sm">🔍</span>
                        <input type="text" placeholder="Search announcements..." value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full bg-[#161628] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none focus:border-indigo-500/50 transition-colors placeholder-gray-600" />
                    </div>
                </div>

                {/* Category Tabs */}
                <div className="flex gap-2 mb-6 overflow-x-auto pb-1 scrollbar-hide">
                    {categories.map(cat => (
                        <button key={cat.key} onClick={() => setActiveCategory(cat.key)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${activeCategory === cat.key
                                ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                                : 'bg-white/5 text-gray-400 border border-white/5 hover:bg-white/10'
                                }`}>
                            <span>{cat.icon}</span> {cat.label}
                        </button>
                    ))}
                </div>

                {/* Notice Cards */}
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
                    </div>
                ) : filteredNotices.length > 0 ? (
                    <div className="space-y-3">
                        {filteredNotices.map((notice, index) => (
                            <div key={notice.id}
                                onClick={(e) => {
                                    if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A') return;
                                    navigate(`/notices/${notice.id}`);
                                }}
                                className={`bg-gradient-to-r ${categoryColors[notice.category] || categoryColors.NOTICE} border rounded-2xl p-5 backdrop-blur-sm hover:scale-[1.005] transition-all cursor-pointer relative group overflow-hidden`}
                                style={{ animationDelay: `${index * 50}ms` }}>
                                {/* Priority stripe */}
                                {notice.priority === 'URGENT' && <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500" />}
                                {notice.priority === 'HIGH' && <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-500" />}

                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                                            <span className="text-xl">{categoryIcons[notice.category] || '📌'}</span>
                                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 border border-white/10 uppercase tracking-wider font-medium">
                                                {notice.category || 'NOTICE'}
                                            </span>
                                            {notice.priority && notice.priority !== 'NORMAL' && (
                                                <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${priorityBadge[notice.priority]?.class}`}>
                                                    {priorityBadge[notice.priority]?.icon} {notice.priority}
                                                </span>
                                            )}
                                            {notice.recipientRole && notice.recipientRole !== 'ALL' && (
                                                <span className="text-[10px] text-blue-300/50">👥 {notice.recipientRole}</span>
                                            )}
                                            {notice.fileUrl && (
                                                <span className="text-[10px] text-cyan-400 flex items-center gap-1">📎 Attachment</span>
                                            )}
                                        </div>
                                        <h3 className="font-semibold text-base sm:text-lg leading-snug">{notice.title || 'Notice'}</h3>
                                        <p className="text-sm text-blue-100/60 mt-1.5 line-clamp-2">{notice.message}</p>
                                        <div className="flex items-center gap-4 mt-3 text-[11px] text-gray-500">
                                            {notice.timestamp && <span>🕐 {new Date(notice.timestamp).toLocaleString()}</span>}
                                            {notice.postedBy && (
                                                <span className="flex items-center gap-1">
                                                    {notice.postedByRole === 'ADMIN' ? '🛡️' : '👨‍🏫'} {notice.postedBy}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    {canPost && (
                                        <button onClick={(e) => { e.stopPropagation(); handleDelete(notice.id); }}
                                            className="text-red-400/50 hover:text-red-400 text-sm p-2 hover:bg-white/10 rounded-lg transition-all opacity-0 group-hover:opacity-100 shrink-0">
                                            🗑
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-[#161628] border border-white/5 rounded-2xl p-16 text-center">
                        <span className="text-4xl block mb-3">📭</span>
                        <p className="text-gray-400 text-sm">No announcements found</p>
                        <p className="text-gray-600 text-xs mt-1">
                            {searchTerm || activeCategory !== 'ALL' ? 'Try adjusting your filters' : 'Check back later for updates'}
                        </p>
                    </div>
                )}
            </div>

            <style>{`
                @keyframes animate-in {
                    from { opacity: 0; transform: translateY(-4px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-in { animation: animate-in 0.3s ease-out; }
            `}</style>
        </div>
    );
};

export default NoticeBoard;
