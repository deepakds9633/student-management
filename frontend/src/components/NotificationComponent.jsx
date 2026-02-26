import React, { useEffect, useState } from 'react';
import axios from 'axios';
import AuthService from '../services/AuthService';

const NotificationComponent = () => {
    const [notifications, setNotifications] = useState([]);
    const [user, setUser] = useState(null);

    useEffect(() => {
        const currentUser = AuthService.getCurrentUser();
        setUser(currentUser);

        if (currentUser) {
            // Check roles safely
            const isStudent = currentUser.roles && currentUser.roles.includes('ROLE_STUDENT');
            fetchNotifications(isStudent ? 'STUDENT' : 'STAFF');
        }
    }, []);

    const fetchNotifications = (role) => {
        const user = AuthService.getCurrentUser();
        if (user && user.token) {
            axios.get(`http://localhost:8080/api/notifications/role/${role}`, {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            }).then(response => {
                setNotifications(response.data);
            }).catch(error => {
                console.error("Error fetching notifications", error);
            });
        }
    }

    return (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg mt-4">
            <div className="px-4 py-5 sm:px-6 bg-blue-50">
                <h3 className="text-lg leading-6 font-medium text-blue-900">
                    Announcements
                </h3>
            </div>
            <ul className="divide-y divide-gray-200">
                {notifications.length === 0 ? (
                    <li className="px-4 py-4 sm:px-6 text-gray-500 text-sm">No new announcements.</li>
                ) : (
                    notifications.map(notification => (
                        <li key={notification.id} className="px-4 py-4 sm:px-6 hover:bg-gray-50 transition duration-150 ease-in-out">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-indigo-600 truncate">{notification.message}</p>
                                <div className="ml-2 flex-shrink-0 flex">
                                    <p className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                        {new Date(notification.timestamp).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                        </li>
                    ))
                )}
            </ul>
        </div>
    );
};

export default NotificationComponent;
