import React, { useState, useEffect } from 'react'
import { createStudent, getStudent, updateStudent } from '../services/StudentService'
import { useNavigate, useParams } from 'react-router-dom'

const StudentComponent = () => {

    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [course, setCourse] = useState('')

    const { id } = useParams();
    const [errors, setErrors] = useState({
        name: '',
        email: '',
        course: ''
    })

    const navigator = useNavigate();

    useEffect(() => {
        if (id) {
            getStudent(id).then((response) => {
                setName(response.data.name);
                setEmail(response.data.email);
                setCourse(response.data.course);
            }).catch(error => {
                console.error(error);
            })
        }
    }, [id])

    function saveOrUpdateStudent(e) {
        e.preventDefault();

        if (validateForm()) {
            const student = { name, email, course }
            console.log(student)

            if (id) {
                updateStudent(id, student).then((response) => {
                    console.log(response.data);
                    navigator('/students');
                }).catch(error => {
                    console.error(error);
                })
            } else {
                createStudent(student).then((response) => {
                    console.log(response.data);
                    navigator('/students')
                }).catch(error => {
                    console.error(error);
                })
            }
        }
    }

    function validateForm() {
        let valid = true;
        const errorsCopy = { ...errors }

        if (name.trim()) {
            errorsCopy.name = '';
        } else {
            errorsCopy.name = 'Name is required';
            valid = false;
        }

        if (email.trim()) {
            errorsCopy.email = '';
        } else {
            errorsCopy.email = 'Email is required';
            valid = false;
        }

        if (course.trim()) {
            errorsCopy.course = '';
        } else {
            errorsCopy.course = 'Course is required';
            valid = false;
        }

        setErrors(errorsCopy);
        return valid;
    }

    function pageTitle() {
        if (id) {
            return <h2 className='text-2xl font-bold text-center mb-6 text-gray-800'>Update Student</h2>
        } else {
            return <h2 className='text-2xl font-bold text-center mb-6 text-gray-800'>Add Student</h2>
        }
    }

    return (
        <div className='min-h-screen bg-gray-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8'>
            <div className='max-w-md w-full space-y-8 bg-white p-10 rounded-xl shadow-lg'>
                {pageTitle()}
                <form className='mt-8 space-y-6'>
                    <div className='rounded-md shadow-sm -space-y-px'>
                        <div className='mb-4'>
                            <label className='block text-gray-700 text-sm font-bold mb-2'>Name:</label>
                            <input
                                type='text'
                                placeholder='Enter Student Name'
                                name='name'
                                value={name}
                                className={`appearance-none rounded-none relative block w-full px-3 py-2 border ${errors.name ? 'border-red-500' : 'border-gray-300'} placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm`}
                                onChange={(e) => setName(e.target.value)}
                            />
                            {errors.name && <p className='text-red-500 text-xs italic'>{errors.name}</p>}
                        </div>

                        <div className='mb-4'>
                            <label className='block text-gray-700 text-sm font-bold mb-2'>Email:</label>
                            <input
                                type='text'
                                placeholder='Enter Student Email'
                                name='email'
                                value={email}
                                className={`appearance-none rounded-none relative block w-full px-3 py-2 border ${errors.email ? 'border-red-500' : 'border-gray-300'} placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm`}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                            {errors.email && <p className='text-red-500 text-xs italic'>{errors.email}</p>}
                        </div>

                        <div className='mb-4'>
                            <label className='block text-gray-700 text-sm font-bold mb-2'>Course:</label>
                            <input
                                type='text'
                                placeholder='Enter Student Course'
                                name='course'
                                value={course}
                                className={`appearance-none rounded-none relative block w-full px-3 py-2 border ${errors.course ? 'border-red-500' : 'border-gray-300'} placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm`}
                                onChange={(e) => setCourse(e.target.value)}
                            />
                            {errors.course && <p className='text-red-500 text-xs italic'>{errors.course}</p>}
                        </div>
                    </div>

                    <div>
                        <button className='group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500' onClick={saveOrUpdateStudent}>Submit</button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default StudentComponent
