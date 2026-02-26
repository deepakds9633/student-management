import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthService from "../services/AuthService";

const LoginComponent = () => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [role, setRole] = useState("STUDENT");

    const navigate = useNavigate();

    const handleLogin = (e) => {
        e.preventDefault();
        setMessage("");
        setLoading(true);

        AuthService.login(username, password).then(
            (data) => {
                const userRoles = data.roles;
                if (userRoles.includes("ROLE_" + role)) {
                    if (role === "ADMIN") {
                        navigate("/admin-dashboard");
                    } else if (role === "STAFF") {
                        navigate("/staff-dashboard");
                    } else {
                        navigate("/student-dashboard");
                    }
                    window.location.reload();
                } else {
                    setLoading(false);
                    setMessage("Role mismatch! Please select correct role.");
                    AuthService.logout();
                }
            },
            (error) => {
                const resMessage =
                    (error.response &&
                        error.response.data &&
                        error.response.data.message) ||
                    error.message ||
                    error.toString();
                setLoading(false);
                setMessage(resMessage);
            }
        );
    };

    const roles = [
        { key: 'STUDENT', label: '🎓 Student', color: 'bg-blue-600' },
        { key: 'STAFF', label: '👨‍🏫 Staff', color: 'bg-green-600' },
        { key: 'ADMIN', label: '🛡️ Admin', color: 'bg-purple-600' }
    ];

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-blue-900 p-4">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 sm:p-8 rounded-2xl shadow-2xl max-w-md w-full">
                <div className="text-center mb-6">
                    <div className="h-16 w-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-lg shadow-blue-500/30">
                        <span className="text-white text-2xl font-bold">SM</span>
                    </div>
                    <h2 className="text-2xl font-bold text-white">Welcome Back</h2>
                    <p className="text-blue-300/60 text-sm">Sign in to continue</p>
                </div>

                {/* Role Selector */}
                <div className="flex justify-center mb-6">
                    <div className="bg-white/5 rounded-xl p-1 flex gap-1 border border-white/10">
                        {roles.map(r => (
                            <button key={r.key}
                                className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${role === r.key
                                    ? `${r.color} text-white shadow-md`
                                    : 'text-blue-200/60 hover:text-white hover:bg-white/10'
                                    }`}
                                onClick={() => setRole(r.key)}
                                type="button">
                                {r.label}
                            </button>
                        ))}
                    </div>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-blue-200 mb-1">Username / Email</label>
                        <input
                            type="text"
                            className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-blue-300/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                            placeholder="Enter your username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-blue-200 mb-1">Password</label>
                        <input
                            type="password"
                            className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-blue-300/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-2.5 rounded-xl font-semibold hover:from-blue-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/20"
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>

                    {message && (
                        <div className="bg-red-500/20 border border-red-500/30 text-red-300 px-4 py-3 rounded-xl text-sm text-center">
                            {message}
                        </div>
                    )}
                </form>

                <div className="mt-6 text-center text-sm">
                    <a href="#" className="text-blue-400 hover:text-blue-300 transition-colors">Forgot password?</a>
                </div>
            </div>
        </div>
    );
};

export default LoginComponent;
