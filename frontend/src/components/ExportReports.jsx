import { useState } from 'react';
import AuthService from '../services/AuthService';
import { useNavigate } from 'react-router-dom';

const API = 'http://localhost:8080/api';

const ExportReports = () => {
    const [user] = useState(AuthService.getCurrentUser());
    const [loading, setLoading] = useState('');
    const navigate = useNavigate();
    const isStaff = user?.roles?.includes('ROLE_STAFF');

    const downloadFile = async (url, filename) => {
        setLoading(filename);
        try {
            const res = await fetch(`${API}${url}`, { headers: { Authorization: `Bearer ${user.token}` } });
            if (!res.ok) throw new Error('Export failed');
            const blob = await res.blob();
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = filename;
            link.click();
            URL.revokeObjectURL(link.href);
        } catch (e) { alert('Export failed: ' + e.message); }
        setLoading('');
    };

    const reports = [
        ...(isStaff ? [
            { title: 'All Students', desc: 'Complete student list with courses', icon: '👥', csv: '/export/students/csv', csvFile: 'students.csv' }
        ] : []),
        { title: 'Marks Report', desc: 'Subject-wise marks breakdown', icon: '📝', csv: `/export/marks/csv/${user?.id}`, csvFile: 'marks.csv' },
        { title: 'Attendance Report', desc: 'Date-wise attendance record', icon: '📅', csv: `/export/attendance/csv/${user?.id}`, csvFile: 'attendance.csv' },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 to-blue-900 text-white p-6">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-bold">📥 Export Reports</h1>
                        <p className="text-blue-300/60 text-sm">Download CSV reports (open in Excel)</p>
                    </div>
                    <button onClick={() => navigate(-1)} className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl text-sm transition-all">← Back</button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {reports.map((r, i) => (
                        <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm hover:bg-white/8 transition-all">
                            <div className="flex items-center gap-3 mb-4">
                                <span className="text-3xl">{r.icon}</span>
                                <div>
                                    <h3 className="font-semibold text-lg">{r.title}</h3>
                                    <p className="text-sm text-blue-300/60">{r.desc}</p>
                                </div>
                            </div>
                            <button onClick={() => downloadFile(r.csv, r.csvFile)}
                                disabled={loading === r.csvFile}
                                className="w-full bg-green-500/20 hover:bg-green-500/30 border border-green-500/30 text-green-300 px-4 py-2.5 rounded-xl text-sm font-medium transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                                {loading === r.csvFile ? <span className="animate-spin">⏳</span> : '📊'} Download CSV
                            </button>
                        </div>
                    ))}
                </div>

                <div className="mt-8 bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-sm">
                    <h3 className="font-semibold mb-3">ℹ️ About Exports</h3>
                    <ul className="space-y-1 text-sm text-blue-300/70">
                        <li>📊 <strong>CSV</strong> — Opens directly in Microsoft Excel, Google Sheets, etc.</li>
                        <li>🔒 Reports are generated with your current data in real-time</li>
                        <li>📁 Files can be used for further analysis and record-keeping</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default ExportReports;
