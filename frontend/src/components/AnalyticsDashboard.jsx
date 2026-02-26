import { useState, useEffect } from 'react';
import axios from 'axios';
import AuthService from '../services/AuthService';

const AnalyticsDashboard = () => {
    const [attendanceTrends, setAttendanceTrends] = useState([]);
    const [marksSummary, setMarksSummary] = useState(null);
    const [dashboardStats, setDashboardStats] = useState(null);
    const [period, setPeriod] = useState('monthly');
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');

    const user = AuthService.getCurrentUser();
    const headers = { Authorization: `Bearer ${user?.token}` };

    useEffect(() => {
        fetchData();
    }, [period]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [trendsRes, marksRes, statsRes] = await Promise.all([
                axios.get(`http://localhost:8080/api/analytics/attendance-trends?period=${period}`, { headers }),
                axios.get('http://localhost:8080/api/analytics/marks-summary', { headers }),
                axios.get('http://localhost:8080/api/analytics/dashboard-stats', { headers })
            ]);
            setAttendanceTrends(trendsRes.data);
            setMarksSummary(marksRes.data);
            setDashboardStats(statsRes.data);
        } catch (err) {
            console.error('Error fetching analytics:', err);
        }
        setLoading(false);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-500"></div>
            </div>
        );
    }

    const tabs = [
        { id: 'overview', label: '📊 Overview', icon: '📊' },
        { id: 'attendance', label: '📅 Attendance Trends', icon: '📅' },
        { id: 'marks', label: '📈 Marks Analysis', icon: '📈' },
        { id: 'performers', label: '🏆 Top / Low Performers', icon: '🏆' }
    ];

    return (
        <div className="min-h-screen bg-gray-900 text-white">
            <div className="max-w-7xl mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                    📊 Analytics Dashboard
                </h1>
                <p className="text-gray-400 mb-6">Real-time insights into student performance and attendance</p>

                {/* Tab Navigation */}
                <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${activeTab === tab.id
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                                : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Overview Tab */}
                {activeTab === 'overview' && dashboardStats && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <StatCard title="Total Students" value={dashboardStats.totalStudents} icon="👩‍🎓" color="blue" />
                        <StatCard title="Present Today" value={dashboardStats.presentToday} icon="✅" color="green" />
                        <StatCard title="Absent Today" value={dashboardStats.absentToday} icon="❌" color="red" />
                        <StatCard title="Class Average" value={`${marksSummary?.classAverage || 0}%`} icon="📈" color="purple" />

                        {marksSummary && (
                            <>
                                <StatCard title="Attendance Rate (30d)" value={`${marksSummary.attendanceRate}%`} icon="📅" color="cyan" />
                                <StatCard title="Total Marks Entries" value={dashboardStats.totalMarksEntries} icon="📝" color="yellow" />
                                <StatCard title="Subjects Tracked" value={marksSummary.subjectWiseStats?.length || 0} icon="📚" color="pink" />
                                <StatCard title="Students Graded" value={marksSummary.topPerformers?.length || 0} icon="🏆" color="orange" />
                            </>
                        )}
                    </div>
                )}

                {/* Attendance Trends Tab */}
                {activeTab === 'attendance' && (
                    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-semibold">Attendance Trends</h2>
                            <div className="flex gap-2">
                                <button onClick={() => setPeriod('weekly')}
                                    className={`px-3 py-1 rounded-md text-sm ${period === 'weekly' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}>
                                    Weekly
                                </button>
                                <button onClick={() => setPeriod('monthly')}
                                    className={`px-3 py-1 rounded-md text-sm ${period === 'monthly' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}>
                                    Monthly
                                </button>
                            </div>
                        </div>
                        {attendanceTrends.length > 0 ? (
                            <div className="space-y-4">
                                {attendanceTrends.map((trend, i) => (
                                    <div key={i} className="bg-gray-900 rounded-lg p-4">
                                        <div className="flex justify-between mb-2">
                                            <span className="font-medium">{trend.period}</span>
                                            <span className="text-green-400">{trend.percentage?.toFixed(1)}% Present</span>
                                        </div>
                                        <div className="w-full bg-gray-700 rounded-full h-4 overflow-hidden">
                                            <div className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-400 transition-all duration-500"
                                                style={{ width: `${trend.percentage || 0}%` }}></div>
                                        </div>
                                        <div className="flex justify-between mt-1 text-sm text-gray-500">
                                            <span>Present: {trend.present}</span>
                                            <span>Absent: {trend.absent}</span>
                                            <span>Total: {trend.total}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-500 text-center py-8">No attendance data available for the selected period.</p>
                        )}
                    </div>
                )}

                {/* Marks Analysis Tab */}
                {activeTab === 'marks' && marksSummary && (
                    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                        <h2 className="text-xl font-semibold mb-6">Subject-wise Performance</h2>
                        {marksSummary.subjectWiseStats?.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {marksSummary.subjectWiseStats.map((stat, i) => (
                                    <div key={i} className="bg-gray-900 rounded-lg p-4 border border-gray-700">
                                        <div className="flex justify-between items-center mb-3">
                                            <h3 className="font-semibold text-lg">{stat.subject}</h3>
                                            <span className={`px-2 py-1 rounded text-sm font-bold ${stat.percentage >= 75 ? 'bg-green-900 text-green-300' :
                                                stat.percentage >= 50 ? 'bg-yellow-900 text-yellow-300' :
                                                    'bg-red-900 text-red-300'
                                                }`}>
                                                {stat.percentage}%
                                            </span>
                                        </div>
                                        <div className="w-full bg-gray-700 rounded-full h-3 mb-2">
                                            <div className={`h-full rounded-full transition-all duration-500 ${stat.percentage >= 75 ? 'bg-gradient-to-r from-green-500 to-emerald-400' :
                                                stat.percentage >= 50 ? 'bg-gradient-to-r from-yellow-500 to-amber-400' :
                                                    'bg-gradient-to-r from-red-500 to-orange-400'
                                                }`} style={{ width: `${stat.percentage}%` }}></div>
                                        </div>
                                        <div className="flex justify-between text-sm text-gray-400">
                                            <span>Avg: {stat.average}/{stat.maxMarks}</span>
                                            <span>{stat.totalStudents} students</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-500 text-center py-8">No marks data available yet.</p>
                        )}

                        <div className="mt-6 bg-gray-900 rounded-lg p-4 text-center">
                            <span className="text-gray-400">Class Average: </span>
                            <span className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                                {marksSummary.classAverage}%
                            </span>
                        </div>
                    </div>
                )}

                {/* Performers Tab */}
                {activeTab === 'performers' && marksSummary && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                            <h2 className="text-xl font-semibold mb-4 text-green-400">🏆 Top Performers</h2>
                            {marksSummary.topPerformers?.length > 0 ? (
                                <div className="space-y-3">
                                    {marksSummary.topPerformers.map((student, i) => (
                                        <div key={i} className="flex items-center gap-3 bg-gray-900 rounded-lg p-3">
                                            <span className="text-2xl w-8 text-center">
                                                {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                                            </span>
                                            <div className="flex-1">
                                                <p className="font-medium">{student.studentName}</p>
                                                <div className="w-full bg-gray-700 rounded-full h-2 mt-1">
                                                    <div className="h-full rounded-full bg-green-500" style={{ width: `${student.percentage}%` }}></div>
                                                </div>
                                            </div>
                                            <span className="text-green-400 font-bold">{student.percentage}%</span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500 text-center py-4">No data available.</p>
                            )}
                        </div>

                        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                            <h2 className="text-xl font-semibold mb-4 text-red-400">⚠️ Need Improvement</h2>
                            {marksSummary.lowPerformers?.length > 0 ? (
                                <div className="space-y-3">
                                    {marksSummary.lowPerformers.map((student, i) => (
                                        <div key={i} className="flex items-center gap-3 bg-gray-900 rounded-lg p-3">
                                            <span className="text-lg w-8 text-center text-gray-500">#{i + 1}</span>
                                            <div className="flex-1">
                                                <p className="font-medium">{student.studentName}</p>
                                                <div className="w-full bg-gray-700 rounded-full h-2 mt-1">
                                                    <div className="h-full rounded-full bg-red-500" style={{ width: `${student.percentage}%` }}></div>
                                                </div>
                                            </div>
                                            <span className="text-red-400 font-bold">{student.percentage}%</span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500 text-center py-4">No data available.</p>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const StatCard = ({ title, value, icon, color }) => {
    const colors = {
        blue: 'from-blue-600 to-blue-800 shadow-blue-500/20',
        green: 'from-green-600 to-green-800 shadow-green-500/20',
        red: 'from-red-600 to-red-800 shadow-red-500/20',
        purple: 'from-purple-600 to-purple-800 shadow-purple-500/20',
        cyan: 'from-cyan-600 to-cyan-800 shadow-cyan-500/20',
        yellow: 'from-yellow-600 to-yellow-800 shadow-yellow-500/20',
        pink: 'from-pink-600 to-pink-800 shadow-pink-500/20',
        orange: 'from-orange-600 to-orange-800 shadow-orange-500/20',
    };

    return (
        <div className={`bg-gradient-to-br ${colors[color]} rounded-xl p-5 shadow-lg`}>
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-gray-200 opacity-80">{title}</p>
                    <p className="text-2xl font-bold mt-1">{value}</p>
                </div>
                <span className="text-3xl">{icon}</span>
            </div>
        </div>
    );
};

export default AnalyticsDashboard;
