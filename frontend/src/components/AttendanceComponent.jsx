import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AuthService from '../services/AuthService';
import { listStudents } from '../services/StudentService';

const AttendanceComponent = () => {
    const [students, setStudents] = useState([]);
    const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().slice(0, 10));
    const [message, setMessage] = useState('');

    useEffect(() => {
        listStudents().then((response) => {
            setStudents(response.data);
        }).catch(error => console.error(error));
    }, []);

    const markAttendance = (studentId, status) => {
        const user = AuthService.getCurrentUser();
        axios.post('http://localhost:8080/api/attendance', {
            student: { id: studentId },
            date: attendanceDate,
            status: status
        }, {
            headers: { Authorization: `Bearer ${user.token}` }
        })
            .then(response => {
                setMessage(`Marked ${status} for student ID: ${studentId}`);
                setTimeout(() => setMessage(''), 3000);
            })
            .catch(error => {
                console.error(error);
                setMessage('Error marking attendance');
            });
    };

    return (
        <div className="container mx-auto px-4 sm:px-8 py-8">
            <h2 className="text-2xl font-semibold leading-tight mb-6">Mark Attendance</h2>

            <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">Date</label>
                <input
                    type="date"
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    value={attendanceDate}
                    onChange={(e) => setAttendanceDate(e.target.value)}
                />
            </div>

            {message && <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4">{message}</div>}

            <div className="bg-white shadow rounded-lg overflow-hidden">
                <table className="min-w-full leading-normal">
                    <thead>
                        <tr>
                            <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Name</th>
                            <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Course</th>
                            <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {students.map(student => (
                            <tr key={student.id}>
                                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">{student.name}</td>
                                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">{student.course}</td>
                                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                    <button onClick={() => markAttendance(student.id, 'Present')} className="bg-green-500 hover:bg-green-700 text-white font-bold py-1 px-2 rounded mr-2 text-xs">Present</button>
                                    <button onClick={() => markAttendance(student.id, 'Absent')} className="bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-2 rounded text-xs">Absent</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AttendanceComponent;
