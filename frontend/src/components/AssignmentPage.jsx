import { useEffect, useState } from 'react';
import AuthService from '../services/AuthService';
import AssignmentService from '../services/AssignmentService';
import { useNavigate } from 'react-router-dom';

const AssignmentPage = () => {
    const [user] = useState(AuthService.getCurrentUser());
    const [tasks, setTasks] = useState([]);
    const [submissions, setSubmissions] = useState([]);
    const [analytics, setAnalytics] = useState([]);
    const [activeTab, setActiveTab] = useState('tasks'); // 'tasks', 'submissions', 'reports'
    const [showTaskForm, setShowTaskForm] = useState(false);
    const [showSubmitForm, setShowSubmitForm] = useState(null);
    const [taskForm, setTaskForm] = useState({ subject: '', title: '', description: '', deadline: '' });
    const [file, setFile] = useState(null);
    const [msg, setMsg] = useState('');
    const [grading, setGrading] = useState(null);
    const [gradeForm, setGradeForm] = useState({ grade: '', feedback: '' });

    const navigate = useNavigate();
    const isStaff = user?.roles?.includes('ROLE_STAFF');

    useEffect(() => {
        if (!user) { navigate('/login'); return; }
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        try {
            if (activeTab === 'tasks') {
                const res = await AssignmentService.getAllTasks();
                setTasks(res.data);
                if (!isStaff) {
                    const subRes = await AssignmentService.getStudentSubmissions(user.id);
                    setSubmissions(subRes.data);
                }
            } else if (activeTab === 'submissions' && isStaff) {
                const res = await AssignmentService.getAllSubmissions();
                setSubmissions(res.data);
            } else if (activeTab === 'reports' && isStaff) {
                const res = await AssignmentService.getAnalytics();
                setAnalytics(res.data);
            }
        } catch (e) { console.error(e); }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        try {
            await AssignmentService.createTask(taskForm);
            setMsg('✅ Assignment task created and published!');
            setShowTaskForm(false);
            setTaskForm({ subject: '', title: '', description: '', deadline: '' });
            fetchData();
        } catch (err) { setMsg('❌ Failed to create task'); }
    };

    const handleSubmitSubmission = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            formData.append('studentId', user.id);
            formData.append('taskId', showSubmitForm);
            if (file) formData.append('file', file);

            await AssignmentService.submitAssignment(formData);
            setMsg('✅ Assignment submitted!');
            setShowSubmitForm(null);
            setFile(null);
            fetchData();
        } catch (err) { setMsg('❌ Submission failed'); }
    };

    const handleGrade = async (id) => {
        try {
            await AssignmentService.gradeAssignment(id, gradeForm);
            setGrading(null);
            setGradeForm({ grade: '', feedback: '' });
            fetchData();
        } catch (e) { console.error(e); }
    };

    const getStatusForTask = (taskId) => {
        const sub = submissions.find(s => s.task?.id === taskId);
        return sub ? sub.status : 'PENDING';
    };

    const getGradeForTask = (taskId) => {
        const sub = submissions.find(s => s.task?.id === taskId);
        return sub ? sub.grade : null;
    };

    const getFeedbackForTask = (taskId) => {
        const sub = submissions.find(s => s.task?.id === taskId);
        return sub ? sub.feedback : null;
    };

    const statusStyles = {
        SUBMITTED: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
        GRADED: 'bg-green-500/20 text-green-300 border-green-500/30',
        PENDING: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30'
    };

    return (
        <div className="min-h-screen bg-[#0f172a] text-white p-6">
            <div className="max-w-6xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                            LMS - Assignment Module
                        </h1>
                        <p className="text-slate-400">{isStaff ? 'Staff Dashboard' : 'Student Dashboard'}</p>
                    </div>
                    <button onClick={() => navigate(-1)} className="bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-xl transition-all">← Back</button>
                </div>

                <div className="flex gap-4 mb-8 border-b border-slate-800 pb-px">
                    <button onClick={() => setActiveTab('tasks')}
                        className={`pb-4 px-2 font-medium transition-all relative ${activeTab === 'tasks' ? 'text-blue-400' : 'text-slate-500 hover:text-slate-300'}`}>
                        {isStaff ? 'Manage Tasks' : 'My Assignments'}
                        {activeTab === 'tasks' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-400" />}
                    </button>
                    {isStaff && (
                        <>
                            <button onClick={() => setActiveTab('submissions')}
                                className={`pb-4 px-2 font-medium transition-all relative ${activeTab === 'submissions' ? 'text-blue-400' : 'text-slate-500 hover:text-slate-300'}`}>
                                Review Submissions
                                {activeTab === 'submissions' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-400" />}
                            </button>
                            <button onClick={() => setActiveTab('reports')}
                                className={`pb-4 px-2 font-medium transition-all relative ${activeTab === 'reports' ? 'text-blue-400' : 'text-slate-500 hover:text-slate-300'}`}>
                                Reports & Analytics
                                {activeTab === 'reports' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-400" />}
                            </button>
                        </>
                    )}
                </div>

                {msg && <div className={`mb-6 p-4 rounded-2xl ${msg.startsWith('✅') ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border border-rose-500/20 text-rose-400'}`}>{msg}</div>}

                {activeTab === 'tasks' && (
                    <div>
                        {isStaff && (
                            <div className="mb-8">
                                <button onClick={() => setShowTaskForm(!showTaskForm)}
                                    className="bg-blue-600 hover:bg-blue-500 px-6 py-2.5 rounded-2xl font-semibold shadow-lg shadow-blue-600/20 transition-all">
                                    {showTaskForm ? '✕ Cancel' : '+ Create New Assignment'}
                                </button>

                                {showTaskForm && (
                                    <form onSubmit={handleCreateTask} className="mt-6 bg-slate-800/50 border border-slate-700 p-8 rounded-3xl backdrop-blur-xl">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                            <div>
                                                <label className="block text-sm text-slate-400 mb-2">Subject</label>
                                                <input required className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
                                                    value={taskForm.subject} onChange={e => setTaskForm({ ...taskForm, subject: e.target.value })} placeholder="e.g. IT" />
                                            </div>
                                            <div>
                                                <label className="block text-sm text-slate-400 mb-2">Title</label>
                                                <input required className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
                                                    value={taskForm.title} onChange={e => setTaskForm({ ...taskForm, title: e.target.value })} placeholder="Assignment Title" />
                                            </div>
                                        </div>
                                        <div className="mb-6">
                                            <label className="block text-sm text-slate-400 mb-2">Description</label>
                                            <textarea className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-blue-500 h-32"
                                                value={taskForm.description} onChange={e => setTaskForm({ ...taskForm, description: e.target.value })} placeholder="Detailed instructions..." />
                                        </div>
                                        <div className="mb-8">
                                            <label className="block text-sm text-slate-400 mb-2">Deadline</label>
                                            <input type="datetime-local" className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
                                                value={taskForm.deadline} onChange={e => setTaskForm({ ...taskForm, deadline: e.target.value })} />
                                        </div>
                                        <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 py-4 rounded-2xl font-bold shadow-xl shadow-emerald-600/20 transition-all">
                                            Publish Assignment
                                        </button>
                                    </form>
                                )}
                            </div>
                        )}

                        <div className="grid gap-6">
                            {tasks.map(t => {
                                const status = getStatusForTask(t.id);
                                const grade = getGradeForTask(t.id);
                                const feedback = getFeedbackForTask(t.id);
                                return (
                                    <div key={t.id} className="bg-slate-800/30 border border-slate-800 hover:border-slate-700 p-6 rounded-3xl transition-all group">
                                        <div className="flex flex-col md:flex-row justify-between gap-6">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <span className="px-3 py-1 bg-blue-500/10 text-blue-400 text-xs font-bold rounded-lg uppercase tracking-wider">{t.subject}</span>
                                                    <span className={`px-3 py-1 text-xs font-bold rounded-lg border ${statusStyles[status]}`}>
                                                        {status}
                                                    </span>
                                                </div>
                                                <h3 className="text-xl font-bold mb-2 group-hover:text-blue-400 transition-colors">{t.title}</h3>
                                                <p className="text-slate-400 text-sm mb-4 line-clamp-2">{t.description}</p>
                                                <div className="flex gap-4 text-xs text-slate-500">
                                                    <span>📅 Created: {new Date(t.createdAt).toLocaleDateString()}</span>
                                                    <span className="text-rose-400 font-medium">⏰ Deadline: {new Date(t.deadline).toLocaleString()}</span>
                                                </div>
                                                {feedback && (
                                                    <div className="mt-4 p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-xs text-indigo-300 italic">
                                                        " {feedback} "
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex flex-col items-end gap-3 justify-center min-w-[140px]">
                                                {grade && (
                                                    <div className="text-center bg-slate-900/50 px-6 py-2 rounded-2xl border border-slate-700">
                                                        <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Grade</div>
                                                        <div className="text-2xl font-black text-emerald-400">{grade}</div>
                                                    </div>
                                                )}
                                                {!isStaff && status === 'PENDING' && (
                                                    <button onClick={() => setShowSubmitForm(t.id)}
                                                        className="bg-indigo-600 hover:bg-indigo-500 px-6 py-2 rounded-xl text-sm font-bold shadow-lg shadow-indigo-600/20">
                                                        Submit Work
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        {showSubmitForm === t.id && (
                                            <form onSubmit={handleSubmitSubmission} className="mt-6 pt-6 border-t border-slate-800">
                                                <label className="block text-sm text-slate-400 mb-2">Upload File</label>
                                                <div className="flex gap-4">
                                                    <input type="file" required onChange={e => setFile(e.target.files[0])}
                                                        className="flex-1 bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-2 text-sm" />
                                                    <button type="submit" className="bg-emerald-600 hover:bg-emerald-500 px-6 py-2 rounded-xl text-sm font-bold">
                                                        Upload
                                                    </button>
                                                    <button onClick={() => setShowSubmitForm(null)} className="text-slate-500 hover:text-white px-2">✕</button>
                                                </div>
                                            </form>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {activeTab === 'submissions' && (
                    <div className="grid gap-4">
                        {submissions.length === 0 && <div className="text-center py-20 text-slate-500">No submissions to review.</div>}
                        {submissions.map(s => (
                            <div key={s.id} className="bg-slate-800/30 border border-slate-800 p-6 rounded-3xl">
                                <div className="flex flex-col md:flex-row justify-between gap-4">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="font-bold text-lg">{s.student?.name}</span>
                                            <span className="text-slate-500 text-sm">• {s.student?.department} IT</span>
                                        </div>
                                        <div className="text-blue-400 font-medium mb-4">{s.title} ({s.subject})</div>
                                        <div className="flex gap-6 text-xs text-slate-500">
                                            <span>📎 {s.fileName || 'No file'}</span>
                                            <span>🕒 Submitted: {new Date(s.submittedAt).toLocaleString()}</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        {s.status === 'SUBMITTED' ? (
                                            grading === s.id ? (
                                                <div className="flex gap-2">
                                                    <select value={gradeForm.grade} onChange={e => setGradeForm({ ...gradeForm, grade: e.target.value })}
                                                        className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 outline-none">
                                                        <option value="">Grade</option>
                                                        <option>A</option><option>B</option><option>C</option><option>D</option><option>F</option>
                                                    </select>
                                                    <input placeholder="Feedback" value={gradeForm.feedback} onChange={e => setGradeForm({ ...gradeForm, feedback: e.target.value })}
                                                        className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1 outline-none w-32" />
                                                    <button onClick={() => handleGrade(s.id)} className="bg-emerald-600 px-4 py-1 rounded-lg font-bold">Save</button>
                                                    <button onClick={() => setGrading(null)} className="text-slate-500">✕</button>
                                                </div>
                                            ) : (
                                                <button onClick={() => setGrading(s.id)} className="bg-indigo-600 hover:bg-indigo-500 px-6 py-2 rounded-xl text-sm font-bold">
                                                    Review & Grade
                                                </button>
                                            )
                                        ) : (
                                            <div className="flex items-center gap-4 bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 rounded-2xl">
                                                <div className="text-emerald-400 font-black text-xl">{s.grade}</div>
                                                <div className="h-6 w-px bg-emerald-500/20" />
                                                <div className="text-xs text-slate-400 max-w-[150px] truncate" title={s.feedback}>{s.feedback}</div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'reports' && (
                    <div className="grid gap-8">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {analytics.map(stat => (
                                <div key={stat.subject} className="bg-slate-800/30 border border-slate-800 p-8 rounded-3xl text-center">
                                    <div className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-2">{stat.subject} Average</div>
                                    <div className="text-5xl font-black text-blue-400 mb-4">{stat.averageGrade.toFixed(2)}</div>
                                    <div className="text-slate-500 text-sm">{stat.submissionCount} Submissions</div>
                                </div>
                            ))}
                        </div>

                        <div className="bg-slate-800/30 border border-slate-800 rounded-3xl p-8">
                            <h3 className="text-xl font-bold mb-6">Course Performance Overview</h3>
                            <div className="space-y-6">
                                {analytics.map(stat => (
                                    <div key={stat.subject + '_bar'}>
                                        <div className="flex justify-between mb-2 text-sm">
                                            <span className="font-medium">{stat.subject}</span>
                                            <span className="text-slate-400">{stat.averageGrade.toFixed(1)} / 4.0</span>
                                        </div>
                                        <div className="w-full bg-slate-900 h-3 rounded-full overflow-hidden">
                                            <div className="bg-blue-500 h-full rounded-full transition-all duration-1000"
                                                style={{ width: `${(stat.averageGrade / 4.0) * 100}%` }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <button className="flex-1 bg-emerald-600 hover:bg-emerald-500 py-4 rounded-2xl font-bold shadow-xl shadow-emerald-600/20 transition-all flex items-center justify-center gap-2">
                                📥 Download Excel Report
                            </button>
                            <button className="flex-1 bg-rose-600 hover:bg-rose-500 py-4 rounded-2xl font-bold shadow-xl shadow-rose-600/20 transition-all flex items-center justify-center gap-2">
                                📄 Download PDF Summary
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AssignmentPage;
