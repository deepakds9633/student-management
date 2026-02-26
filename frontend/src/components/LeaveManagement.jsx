import { useState, useEffect } from 'react';
import axios from 'axios';
import AuthService from '../services/AuthService';

const LeaveManagement = () => {
    const [leaves, setLeaves] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState('ALL');
    const [formData, setFormData] = useState({
        startDate: '', endDate: '', reason: ''
    });

    const user = AuthService.getCurrentUser();
    const headers = { Authorization: `Bearer ${user?.token}` };
    const isStaff = user?.roles?.includes('ROLE_STAFF');

    useEffect(() => { fetchLeaves(); }, []);

    const fetchLeaves = async () => {
        setLoading(true);
        try {
            const url = isStaff
                ? 'http://localhost:8080/api/leaves'
                : `http://localhost:8080/api/leaves/student/${user?.id}`;
            const res = await axios.get(url, { headers });
            setLeaves(res.data);
        } catch (err) { console.error(err); }
        setLoading(false);
    };

    const handleApply = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:8080/api/leaves', {
                student: { id: user?.id },
                ...formData
            }, { headers });
            setShowForm(false);
            setFormData({ startDate: '', endDate: '', reason: '' });
            fetchLeaves();
        } catch (err) {
            alert('Error applying leave: ' + (err.response?.data?.message || err.message));
        }
    };

    const handleAction = async (id, action) => {
        const remarks = prompt(`Enter remarks for ${action}:`) || '';
        try {
            await axios.put(`http://localhost:8080/api/leaves/${id}/${action}`, { remarks }, { headers });
            fetchLeaves();
        } catch (err) { alert('Error: ' + err.message); }
    };

    const filtered = activeFilter === 'ALL' ? leaves : leaves.filter(l => l.status === activeFilter);

    const statusColors = {
        PENDING: 'bg-yellow-900/50 text-yellow-300 border-yellow-600',
        APPROVED: 'bg-green-900/50 text-green-300 border-green-600',
        REJECTED: 'bg-red-900/50 text-red-300 border-red-600'
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white">
            <div className="max-w-6xl mx-auto px-4 py-8">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                            📅 Leave Management
                        </h1>
                        <p className="text-gray-400 mt-1">
                            {isStaff ? 'Review and manage student leave requests' : 'Apply and track your leave requests'}
                        </p>
                    </div>
                    {!isStaff && (
                        <button onClick={() => setShowForm(!showForm)}
                            className="bg-blue-600 hover:bg-blue-700 px-5 py-2 rounded-lg font-medium transition-all shadow-lg shadow-blue-500/30">
                            {showForm ? '✕ Cancel' : '+ Apply Leave'}
                        </button>
                    )}
                </div>

                {/* Leave Application Form */}
                {showForm && !isStaff && (
                    <form onSubmit={handleApply} className="bg-gray-800 rounded-xl p-6 mb-6 border border-gray-700">
                        <h2 className="text-lg font-semibold mb-4">New Leave Application</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Start Date</label>
                                <input type="date" required value={formData.startDate}
                                    onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                                    className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 focus:border-blue-500 focus:outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">End Date</label>
                                <input type="date" required value={formData.endDate}
                                    onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                                    className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 focus:border-blue-500 focus:outline-none" />
                            </div>
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm text-gray-400 mb-1">Reason</label>
                            <textarea required rows="3" value={formData.reason}
                                onChange={e => setFormData({ ...formData, reason: e.target.value })}
                                placeholder="Enter your reason for leave..."
                                className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 focus:border-blue-500 focus:outline-none resize-none" />
                        </div>
                        <button type="submit"
                            className="bg-green-600 hover:bg-green-700 px-6 py-2 rounded-lg font-medium transition-all">
                            Submit Application
                        </button>
                    </form>
                )}

                {/* Filter Tabs */}
                <div className="flex gap-2 mb-6">
                    {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map(f => (
                        <button key={f} onClick={() => setActiveFilter(f)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeFilter === f ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                                }`}>
                            {f} ({f === 'ALL' ? leaves.length : leaves.filter(l => l.status === f).length})
                        </button>
                    ))}
                </div>

                {/* Leave List */}
                <div className="space-y-4">
                    {filtered.length === 0 ? (
                        <div className="bg-gray-800 rounded-xl p-8 text-center text-gray-500">
                            No leave requests found.
                        </div>
                    ) : (
                        filtered.map(leave => (
                            <div key={leave.id} className={`bg-gray-800 rounded-xl p-5 border border-gray-700 hover:border-gray-600 transition-all`}>
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div className="flex-1">
                                        {isStaff && (
                                            <p className="text-blue-400 font-semibold mb-1">
                                                👤 {leave.student?.name || `Student #${leave.student?.id}`}
                                            </p>
                                        )}
                                        <p className="text-gray-300"><span className="text-gray-500">📅 </span>
                                            {leave.startDate} → {leave.endDate}
                                        </p>
                                        <p className="text-gray-400 mt-1"><span className="text-gray-500">💬 </span>{leave.reason}</p>
                                        {leave.remarks && (
                                            <p className="text-gray-500 mt-1 text-sm italic">Staff: {leave.remarks}</p>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className={`px-3 py-1 rounded-full text-sm font-medium border ${statusColors[leave.status]}`}>
                                            {leave.status === 'PENDING' ? '⏳' : leave.status === 'APPROVED' ? '✅' : '❌'} {leave.status}
                                        </span>
                                        {isStaff && leave.status === 'PENDING' && (
                                            <div className="flex gap-2">
                                                <button onClick={() => handleAction(leave.id, 'approve')}
                                                    className="bg-green-600 hover:bg-green-700 px-3 py-1 rounded-lg text-sm transition-all">
                                                    ✅ Approve
                                                </button>
                                                <button onClick={() => handleAction(leave.id, 'reject')}
                                                    className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded-lg text-sm transition-all">
                                                    ❌ Reject
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default LeaveManagement;
