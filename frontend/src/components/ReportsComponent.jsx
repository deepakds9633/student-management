import React from 'react';

const ReportsComponent = () => {
    // Mock data for analytics
    const attendanceData = [
        { month: 'Jan', percentage: 80 },
        { month: 'Feb', percentage: 85 },
        { month: 'Mar', percentage: 82 },
        { month: 'Apr', percentage: 88 },
        { month: 'May', percentage: 90 },
    ];

    const marksData = [
        { subject: 'Math', avg: 75 },
        { subject: 'Science', avg: 82 },
        { subject: 'English', avg: 88 },
        { subject: 'History', avg: 70 },
        { subject: 'CS', avg: 92 },
    ];

    return (
        <div className="container mx-auto px-4 sm:px-8 py-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-8">Reports & Analytics</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Attendance Trend */}
                <div className="bg-white p-6 rounded-lg shadow-lg">
                    <h3 className="text-xl font-semibold mb-4 text-gray-700">Attendance Trends</h3>
                    <div className="flex items-end space-x-4 h-64 border-b pb-4">
                        {attendanceData.map((data, index) => (
                            <div key={index} className="flex flex-col items-center flex-1">
                                <div
                                    className="w-full bg-blue-500 rounded-t-lg transition hover:bg-blue-600"
                                    style={{ height: `${data.percentage}%` }}
                                ></div>
                                <span className="text-xs text-gray-600 mt-2">{data.month}</span>
                                <span className="text-xs font-bold text-gray-800">{data.percentage}%</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Marks Chart */}
                <div className="bg-white p-6 rounded-lg shadow-lg">
                    <h3 className="text-xl font-semibold mb-4 text-gray-700">Average Marks by Subject</h3>
                    <div className="space-y-4">
                        {marksData.map((data, index) => (
                            <div key={index}>
                                <div className="flex justify-between mb-1">
                                    <span className="text-sm font-medium text-gray-700">{data.subject}</span>
                                    <span className="text-sm font-medium text-gray-700">{data.avg}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2.5">
                                    <div
                                        className="bg-purple-600 h-2.5 rounded-full"
                                        style={{ width: `${data.avg}%` }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="mt-8 bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold mb-4 text-gray-700">Top Performing Students</h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full text-left text-sm whitespace-nowrap">
                        <thead className="uppercase tracking-wider border-b-2 border-gray-200 bg-gray-100">
                            <tr>
                                <th scope="col" className="px-6 py-4">Rank</th>
                                <th scope="col" className="px-6 py-4">Name</th>
                                <th scope="col" className="px-6 py-4">Course</th>
                                <th scope="col" className="px-6 py-4">Avg Marks</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="border-b hover:bg-gray-50">
                                <td className="px-6 py-4">1</td>
                                <td className="px-6 py-4 font-medium">Alice Johnson</td>
                                <td className="px-6 py-4">CS</td>
                                <td className="px-6 py-4 text-green-600 font-bold">95%</td>
                            </tr>
                            <tr className="border-b hover:bg-gray-50">
                                <td className="px-6 py-4">2</td>
                                <td className="px-6 py-4 font-medium">Bob Smith</td>
                                <td className="px-6 py-4">IT</td>
                                <td className="px-6 py-4 text-green-600 font-bold">92%</td>
                            </tr>
                            <tr className="border-b hover:bg-gray-50">
                                <td className="px-6 py-4">3</td>
                                <td className="px-6 py-4 font-medium">Charlie Brown</td>
                                <td className="px-6 py-4">ECE</td>
                                <td className="px-6 py-4 text-green-600 font-bold">89%</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="mt-6 text-right">
                <button className="bg-gray-800 hover:bg-gray-900 text-white font-bold py-2 px-4 rounded inline-flex items-center">
                    <span>Download Report (PDF)</span>
                </button>
            </div>
        </div>
    );
};

export default ReportsComponent;
