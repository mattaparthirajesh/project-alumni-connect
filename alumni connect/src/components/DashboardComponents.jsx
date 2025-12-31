import React from 'react';
import { FaBriefcase, FaCalendarAlt, FaMapMarkerAlt, FaClock, FaBuilding, FaVideo, FaGraduationCap, FaEnvelope, FaPhone, FaLinkedin } from 'react-icons/fa';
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
export const JobCard = ({ job, onViewDetails }) => {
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
                <button className="btn-primary btn-sm" onClick={() => onViewDetails && onViewDetails(job)}>
                    View Details
                </button>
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

// User Details Modal Component
export const UserDetailsModal = ({ isOpen, onClose, user }) => {
    if (!user) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={user.full_name}>
            <div className="user-details-modal">
                <div className="modal-profile-header">
                    <div className="user-avatar large">
                        {user.profile_picture ? (
                            <img src={user.profile_picture} alt={user.full_name} />
                        ) : (
                            <div className="avatar-placeholder large">
                                {user.full_name?.charAt(0).toUpperCase()}
                            </div>
                        )}
                    </div>
                    <div className="header-info">
                        <h3>{user.full_name}</h3>
                        <p className="highlight-text">{user.position} at {user.company}</p>
                        {user.location && <p className="meta-info"><FaMapMarkerAlt /> {user.location}</p>}
                    </div>
                </div>

                <div className="modal-section">
                    <h4>About</h4>
                    <p>{user.bio || "No bio available."}</p>
                </div>

                <div className="modal-section-grid">
                    <div className="info-group">
                        <h4><FaGraduationCap /> Education</h4>
                        <p><strong>{user.college}</strong></p>
                        {user.major && <p>Branch: {user.major}</p>}
                        {user.graduation_year && <p>{user.role === 'student' ? 'Class of' : 'Year of Passed:'} {user.graduation_year}</p>}
                        {user.cgpa && <p>CGPA: {user.cgpa}</p>}
                    </div>

                    <div className="info-group">
                        <h4><FaBriefcase /> Work</h4>
                        <p><strong>{user.company || 'Not listed'}</strong></p>
                        <p>{user.position}</p>
                        {user.salary && <p>Salary: {user.salary}</p>}
                        {user.industry && <p>Industry: {user.industry}</p>}
                        {user.years_of_experience && <p>Experience: {user.years_of_experience} years</p>}
                    </div>
                </div>

                <div className="modal-section">
                    <h4>Contact Info</h4>
                    <div className="contact-links">
                        {user.email && (
                            <div className="contact-item">
                                <FaEnvelope /> <span>{user.email}</span>
                            </div>
                        )}
                        {user.phone && (
                            <div className="contact-item">
                                <FaPhone /> <span>{user.phone}</span>
                            </div>
                        )}
                        {/* Only show LinkedIn if valid URL */}
                        {user.linkedin_url && (
                            <a href={user.linkedin_url} target="_blank" rel="noopener noreferrer" className="contact-item link">
                                <FaLinkedin /> <span>LinkedIn Profile</span>
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </Modal>
    );
};

// Job Details Modal Component
export const JobDetailsModal = ({ isOpen, onClose, job, onMessageRecruiter }) => {
    if (!job) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={job.title}>
            <div className="user-details-modal">
                <div className="modal-profile-header">
                    <div className="header-info" style={{ marginLeft: 0 }}>
                        <h3 className="text-xl font-bold">{job.title}</h3>
                        <p className="highlight-text" style={{ fontSize: '1.1rem' }}>
                            <FaBuilding style={{ marginRight: '8px' }} />
                            {job.company}
                        </p>
                        <div className="flex gap-4 mt-2 text-sm text-gray-600">
                            <span className="meta-info"><FaMapMarkerAlt /> {job.location || 'Remote'}</span>
                            <span className="meta-info"><FaBriefcase /> {job.job_type}</span>
                        </div>
                    </div>
                </div>

                <div className="modal-section">
                    <h4>Description</h4>
                    <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{job.description}</p>
                </div>

                {job.requirements && (
                    <div className="modal-section">
                        <h4>Requirements</h4>
                        <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{job.requirements}</p>
                    </div>
                )}

                <div className="modal-section-grid">
                    <div className="info-group">
                        <h4>Details</h4>
                        {job.salary_range && <p><strong>Salary:</strong> {job.salary_range}</p>}
                        <p><strong>Posted:</strong> {new Date(job.created_at).toLocaleDateString()}</p>
                        {job.expires_at && <p><strong>Expires:</strong> {new Date(job.expires_at).toLocaleDateString()}</p>}
                    </div>
                </div>

                <div className="modal-section">
                    <div className="contact-links" style={{ marginTop: '20px', justifyContent: 'flex-start' }}>
                        {/* Only show message button if posted by a user (check job.posted_by user object or ID) */}
                        <button
                            className="btn-primary"
                            onClick={() => onMessageRecruiter(job.posted_by?.id || job.posted_by)}
                            disabled={!job.posted_by}
                            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px' }}
                        >
                            <FaEnvelope /> Message Recruiter
                        </button>
                    </div>
                </div>
            </div>
        </Modal>
    );
};
