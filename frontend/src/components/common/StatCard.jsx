import React from 'react';

const StatCard = ({ icon, title, value, sub, color }) => (
    <div className={`bg-gradient-to-br ${color} border border-white/10 rounded-2xl p-4 backdrop-blur-sm hover:scale-[1.02] transition-transform duration-300 shadow-lg`}>
        <div className="flex items-center gap-4">
            <span className="text-3xl filter drop-shadow-md">{icon}</span>
            <div>
                <p className="text-xs text-blue-100/80 font-medium tracking-wide uppercase">{title}</p>
                <p className="text-2xl font-bold text-white tracking-tight">{value}</p>
                <p className="text-xs text-white/60 font-medium">{sub}</p>
            </div>
        </div>
    </div>
);

export default StatCard;
