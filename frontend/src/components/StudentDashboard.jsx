import { useEffect, useState } from 'react'
import AuthService from '../services/AuthService'
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import NotificationBell from './NotificationBell';
import AnnouncementService from '../services/AnnouncementService';
import StudentOverview from './student/StudentOverview';
import StudentAttendance from './student/StudentAttendance';
import StudentMarks from './student/StudentMarks';
import StudentLeaves from './student/StudentLeaves';

const API = 'http://localhost:8080/api';

const StudentDashboard = () => {
    const [user, setUser] = useState(null);
    const [studentInfo, setStudentInfo] = useState(null);
    const [attendance, setAttendance] = useState([]);
    const [marks, setMarks] = useState([]);
    const [leaves, setLeaves] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const navigator = useNavigate();

    useEffect(() => {
        const currentUser = AuthService.getCurrentUser();
        if (!currentUser) { navigator("/login"); return; }
        setUser(currentUser);
        fetchAllData(currentUser);
    }, []);

    const fetchAllData = async (u) => {
        const headers = { Authorization: `Bearer ${u.token}` };
        setLoading(true);
        try {
            // First get student profile by user ID
            let sid = u.id;
            try {
                const studentRes = await axios.get(`${API}/students/user/${u.id}`, { headers });
                setStudentInfo(studentRes.data);
                sid = studentRes.data.id;
            } catch (e) { console.log('Student profile lookup by userId failed, using id directly'); }

            // Fetch all data in parallel
            const [attRes, marksRes, leavesRes, annRes] = await Promise.allSettled([
                axios.get(`${API}/attendance/student/${sid}`, { headers }),
                axios.get(`${API}/marks/student/${sid}`, { headers }),
                axios.get(`${API}/leaves/student/${sid}`, { headers }),
                AnnouncementService.getAll('STUDENT', 'MANUAL')
            ]);

            if (attRes.status === 'fulfilled') setAttendance(attRes.value.data);
            if (marksRes.status === 'fulfilled') setMarks(marksRes.value.data);
            if (leavesRes.status === 'fulfilled') setLeaves(leavesRes.value.data);
            if (annRes.status === 'fulfilled') setNotifications(annRes.value.data);
        } catch (err) { console.error('Error:', err); }
        setLoading(false);
    };

    const handleCreateLeave = async (leaveData) => {
        try {
            const headers = { Authorization: `Bearer ${user.token}`, 'Content-Type': 'application/json' };
            await axios.post(`${API}/leaves`, {
                student: { id: studentInfo?.id || user.id }, // Use correct student ID
                ...leaveData
            }, { headers });

            // Refresh data
            fetchAllData(user);
            alert('Leave application submitted successfully!');
        } catch (err) {
            alert('Failed to submit leave application: ' + (err.response?.data?.message || err.message));
        }
    };

    const tabs = [
        { id: 'overview', label: 'Dashboard', icon: '📊' },
        { id: 'attendance', label: 'Attendance', icon: '📅' },
        { id: 'marks', label: 'Marks', icon: '📝' },
        { id: 'assignments', label: 'Assignments', icon: '📚' },
        { id: 'leaves', label: 'Leaves', icon: '📋' },
    ];

    if (loading) {
        return ( // Loading Screen
            <div className="min-h-screen bg-slate-900 flex items-center justify-center">
                <div className="relative">
                    <div className="h-24 w-24 rounded-full border-t-4 border-b-4 border-blue-500 animate-spin"></div>
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-blue-500 font-bold">
                        Loading...
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-900 text-slate-200 font-sans selection:bg-blue-500/30">
            {/* Top Navigation Bar */}
            <nav className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-xl border-b border-white/5 shadow-lg shadow-black/20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo & Brand */}
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                                <span className="text-xl">🎓</span>
                            </div>
                            <div className="hidden md:block">
                                <h1 className="text-lg font-bold text-white tracking-tight">Student Portal</h1>
                                <p className="text-xs text-slate-400 font-medium tracking-wide">ACADEMIC DASHBOARD</p>
                            </div>
                        </div>

                        {/* User Profile & Actions */}
                        <div className="flex items-center gap-3 sm:gap-6">
                            <div className="hidden sm:flex flex-col items-end">
                                <span className="text-sm font-bold text-white">{studentInfo?.name || user?.username}</span>
                                <span className="text-xs text-slate-400">{studentInfo?.rollNo || studentInfo?.email || 'Student'}</span>
                            </div>

                            <div className="h-8 w-[1px] bg-white/10 hidden sm:block"></div>

                            <div className="flex items-center gap-3">
                                <NotificationBell />
                                <button
                                    onClick={() => { localStorage.removeItem("user"); navigator("/login"); }}
                                    className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                                    title="Logout"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Greeting Section */}
                <div className="mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
                        Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">{studentInfo?.name?.split(' ')[0] || user?.username}</span> 👋
                    </h1>
                    <p className="text-slate-400">Here's what's happening mainly with your academic progress.</p>
                </div>

                {/* Tab Navigation */}
                <div className="flex flex-nowrap overflow-x-auto gap-2 mb-8 pb-2 scrollbar-hide">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-300 ${activeTab === tab.id
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25 ring-2 ring-blue-500/20'
                                : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-white border border-slate-700/50'
                                }`}
                        >
                            <span className="text-base">{tab.icon}</span>
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="min-h-[500px]">
                    {activeTab === 'overview' && (
                        <StudentOverview
                            attendance={attendance}
                            marks={marks}
                            leaves={leaves}
                            notifications={notifications}
                        />
                    )}

                    {activeTab === 'attendance' && (
                        <StudentAttendance attendance={attendance} />
                    )}

                    {activeTab === 'marks' && (
                        <StudentMarks marks={marks} />
                    )}

                    {activeTab === 'assignments' && (
                        <div className="animate-in fade-in slide-in-from-right-4">
                            <button onClick={() => navigator('/assignments')}
                                className="w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-2xl font-bold mb-6 transition-all shadow-lg shadow-blue-600/20">
                                Open Full Assignment Portal →
                            </button>
                        </div>
                    )}

                    {activeTab === 'leaves' && (
                        <StudentLeaves
                            leaves={leaves}
                            onCreateLeave={handleCreateLeave}
                        />
                    )}
                </div>
            </main>
        </div>
    );
};

export default StudentDashboard;
