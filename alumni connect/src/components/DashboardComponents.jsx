import React from 'react';
import { FaBriefcase, FaCalendarAlt, FaMapMarkerAlt, FaClock, FaBuilding, FaVideo } from 'react-icons/fa';
import './Modal.css';

// Stats Card Component
export const StatsCard = ({ icon, value, label, colorClass = 'text-primary' }) => {
    return (
        <div className="stat-card glass-card">
            <div className={`stat-icon ${colorClass}`}>
                {icon}
            </div>
            <div>
                <h3>{value}</h3>
                <p>{label}</p>
            </div>
        </div>
    );
};

// Job Card Component
export const JobCard = ({ job }) => {
    const isRemote = job.location?.toLowerCase().includes('remote');

    return (
        <div className="content-card glass-card">
            <div className="card-header">
                <div>
                    <h4>{job.title}</h4>
                    <p className="company-name">
                        <FaBuilding className="icon-tiny" /> {job.company}
                    </p>
                </div>
                <span className="job-type-badge">{job.job_type || 'Full-time'}</span>
            </div>

            <div className="card-body">
                <p className="description-preview">{job.description?.substring(0, 100)}...</p>

                <div className="card-meta">
                    <span className="meta-item">
                        <FaMapMarkerAlt /> {job.location || 'Remote'}
                    </span>
                    {job.salary_range && (
                        <span className="meta-item">
                            <FaBriefcase /> {job.salary_range}
                        </span>
                    )}
                </div>
            </div>

            <div className="card-footer">
                <button className="btn-primary btn-sm">View Details</button>
            </div>
        </div>
    );
};

// Event Card Component
export const EventCard = ({ event }) => {
    const eventDate = new Date(event.event_date);
    const isVirtual = event.event_type?.toLowerCase() === 'virtual';

    return (
        <div className="content-card glass-card">
            <div className="event-date-box">
                <span className="month">{eventDate.toLocaleDateString('default', { month: 'short' })}</span>
                <span className="day">{eventDate.getDate()}</span>
            </div>

            <div className="event-details">
                <h4>{event.title}</h4>

                <div className="card-meta">
                    <span className="meta-item">
                        {isVirtual ? <FaVideo /> : <FaMapMarkerAlt />}
                        {isVirtual ? 'Virtual Event' : event.location}
                    </span>
                    <span className="meta-item">
                        <FaClock /> {eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                </div>

                <p className="event-description">{event.description?.substring(0, 80)}...</p>

                <button className="btn-secondary btn-sm">
                    {isVirtual ? 'Join Link' : 'Register'}
                </button>
            </div>
        </div>
    );
};

// Sidebar Navigation Component
export const DashboardSidebar = ({ activeTab, setActiveTab, menuItems, mobileOpen, setMobileOpen }) => {
    return (
        <aside className={`dashboard-sidebar ${mobileOpen ? 'open' : ''}`}>
            <div className="sidebar-menu">
                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        className={`menu-item ${activeTab === item.id ? 'active' : ''}`}
                        onClick={() => {
                            setActiveTab(item.id);
                            if (setMobileOpen) setMobileOpen(false);
                        }}
                    >
                        <span className="menu-icon">{item.icon}</span>
                        <span className="menu-label">{item.label}</span>
                    </button>
                ))}
            </div>
        </aside>
    );
};

// Modal Component
export const Modal = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content glass-card" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>{title}</h3>
                    <button className="close-btn" onClick={onClose}>&times;</button>
                </div>
                <div className="modal-body">
                    {children}
                </div>
            </div>
        </div>
    );
};
