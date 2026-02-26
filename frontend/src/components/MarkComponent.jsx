import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AuthService from '../services/AuthService';
import { listStudents } from '../services/StudentService';

const MarkComponent = () => {
    const [students, setStudents] = useState([]);
    const [selectedStudent, setSelectedStudent] = useState('');
    const [subject, setSubject] = useState('');
    const [examType, setExamType] = useState('Internal');
    const [marksObtained, setMarksObtained] = useState('');
    const [maxMarks, setMaxMarks] = useState('50');
    const [message, setMessage] = useState('');

    useEffect(() => {
        listStudents().then((response) => {
            setStudents(response.data);
        }).catch(error => console.error(error));
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        const user = AuthService.getCurrentUser();
        axios.post('http://localhost:8080/api/marks', {
            student: { id: selectedStudent },
            subject,
            examType,
            marksObtained,
            maxMarks
        }, {
            headers: { Authorization: `Bearer ${user.token}` }
        })
            .then(response => {
                setMessage('Marks added successfully!');
                setSubject('');
                setMarksObtained('');
            })
            .catch(error => {
                console.error(error);
                setMessage('Error adding marks');
            });
    };

    return (
        <div className="container mx-auto px-4 sm:px-8 py-8">
            <h2 className="text-2xl font-semibold leading-tight mb-6">Enter Internal Marks</h2>

            <form onSubmit={handleSubmit} className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-4 max-w-lg mx-auto">
                <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-bold mb-2">Student</label>
                    <select
                        className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        value={selectedStudent}
                        onChange={(e) => setSelectedStudent(e.target.value)}
                        required
                    >
                        <option value="">Select Student</option>
                        {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.course})</option>)}
                    </select>
                </div>

                <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-bold mb-2">Subject</label>
                    <input
                        type="text"
                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        required
                    />
                </div>

                <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-bold mb-2">Exam Type</label>
                    <select
                        className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        value={examType}
                        onChange={(e) => setExamType(e.target.value)}
                    >
                        <option value="Internal">Internal</option>
                        <option value="Assignment">Assignment</option>
                        <option value="Final">Final</option>
                    </select>
                </div>

                <div className="flex mb-4 gap-4">
                    <div className="w-1/2">
                        <label className="block text-gray-700 text-sm font-bold mb-2">Marks Obtained</label>
                        <input
                            type="number"
                            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                            value={marksObtained}
                            onChange={(e) => setMarksObtained(e.target.value)}
                            required
                        />
                    </div>
                    <div className="w-1/2">
                        <label className="block text-gray-700 text-sm font-bold mb-2">Max Marks</label>
                        <input
                            type="number"
                            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                            value={maxMarks}
                            onChange={(e) => setMaxMarks(e.target.value)}
                            required
                        />
                    </div>
                </div>

                <div className="flex items-center justify-between">
                    <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline" type="submit">
                        Save Marks
                    </button>
                </div>
                {message && <p className="text-green-500 text-xs italic mt-4">{message}</p>}
            </form>
        </div>
    );
};

export default MarkComponent;
