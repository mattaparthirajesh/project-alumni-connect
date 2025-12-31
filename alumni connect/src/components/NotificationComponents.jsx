import React from 'react';
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle, FaExclamationTriangle, FaTimes, FaUserPlus, FaEnvelope } from 'react-icons/fa';
import { Link } from 'react-router-dom';

// Icons for toast types
const toastIcons = {
    success: <FaCheckCircle />,
    error: <FaExclamationCircle />,
    info: <FaInfoCircle />,
    warning: <FaExclamationTriangle />
};

export const Toast = ({ id, message, type, onClose }) => {
    return (
        <div className={`toast toast-${type}`}>
            <div className="toast-icon">{toastIcons[type]}</div>
            <div className="toast-message">{message}</div>
            <button className="toast-close" onClick={() => onClose(id)}>
                <FaTimes />
            </button>
        </div>
    );
};

export const ToastContainer = ({ toasts, removeToast }) => {
    return (
        <div className="toast-container">
            {toasts.map(toast => (
                <Toast key={toast.id} {...toast} onClose={removeToast} />
            ))}
        </div>
    );
};

export const NotificationDropdown = ({ isOpen, notifications, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="notification-dropdown glass-card">
            <div className="dropdown-header">
                <h3>Notifications</h3>
                <span className="badge">{notifications.length} New</span>
            </div>
            <div className="dropdown-body">
                {notifications.length === 0 ? (
                    <div className="empty-notifications">
                        <p>No new notifications</p>
                    </div>
                ) : (
                    notifications.map((notif, index) => (
                        <div key={index} className="notification-item">
                            <div className={`notif-icon ${notif.type}`}>
                                {notif.type === 'connection' ? <FaUserPlus /> : <FaEnvelope />}
                            </div>
                            <div className="notif-content">
                                <p>{notif.message}</p>
                                <span className="notif-time">{notif.time}</span>
                            </div>
                        </div>
                    ))
                )}
            </div>
            <div className="dropdown-footer">
                <Link to="/messages" onClick={onClose}>View All Messages</Link>
            </div>
        </div>
    );
};
