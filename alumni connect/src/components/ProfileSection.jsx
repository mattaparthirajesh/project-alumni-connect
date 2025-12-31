import React, { useState } from 'react';
import {
    FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaLinkedin,
    FaEdit, FaSave, FaTimes, FaCamera, FaGraduationCap, FaBriefcase,
    FaBuilding, FaIdCard, FaClock, FaGlobe
} from 'react-icons/fa';
import { userAPI, uploadAPI } from '../utils/api';
import './Profile.css';

const ProfileSection = ({ userData, onUpdate, role, loading }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState(userData);

    // Update form data when props change
    React.useEffect(() => {
        setFormData(userData);
    }, [userData]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        await onUpdate(formData);
        setIsEditing(false);
    };

    const handleCancel = () => {
        setFormData(userData);
        setIsEditing(false);
    };

    if (loading) return <div className="profile-loading">Loading Profile...</div>;

    return (
        <div className="profile-container">
            {/* Header Banner Section */}
            <div className="profile-banner">
                <div className="banner-pattern"></div>
            </div>

            <div className="profile-header-content">
                <div className="profile-avatar-wrapper">
                    <div className="profile-avatar-large">
                        {formData.profile_picture ? (
                            <img src={formData.profile_picture} alt="Profile" />
                        ) : (
                            <div className="avatar-placeholder-large" style={{
                                width: '100%', height: '100%', display: 'flex',
                                alignItems: 'center', justifyContent: 'center',
                                fontSize: '4rem', background: '#f0f2f5', color: '#cbd5e0'
                            }}>
                                {formData.full_name?.charAt(0).toUpperCase()}
                            </div>
                        )}
                        {isEditing && (
                            <label className="avatar-edit-overlay">
                                <FaCamera />
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={async (e) => {
                                        const file = e.target.files[0];
                                        if (file) {
                                            try {
                                                const res = await uploadAPI.uploadFile(file);
                                                setFormData({ ...formData, profile_picture: res.data.url });
                                            } catch (error) {
                                                console.error("Upload failed", error);
                                                alert("Failed to upload image");
                                            }
                                        }
                                    }}
                                    style={{ display: 'none' }}
                                />
                            </label>
                        )}
                    </div>
                </div>

                <div className="profile-name-section">
                    <h2>{formData.full_name}</h2>
                    <span className="profile-role-badge">{role}</span>
                    {formData.headline && <p className="profile-headline">{formData.headline}</p>}
                </div>

                <div className="profile-actions">
                    {!isEditing ? (
                        <button className="btn-primary" onClick={() => setIsEditing(true)}>
                            <FaEdit /> Edit Profile
                        </button>
                    ) : (
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button className="btn-secondary" onClick={handleCancel} type="button">
                                <FaTimes /> Cancel
                            </button>
                            <button className="btn-success" onClick={handleSubmit} type="button">
                                <FaSave /> Save Changes
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <div className="profile-content-grid">
                {/* Left Column: Main Info */}
                <div className="main-info-column">
                    <form onSubmit={handleSubmit}>
                        {/* About Section */}
                        <div className="profile-card">
                            <div className="card-title">
                                <FaUser className="text-primary" /> About
                            </div>

                            {isEditing ? (
                                <div className="form-field full-width">
                                    <label>Bio</label>
                                    <textarea
                                        name="bio"
                                        rows="5"
                                        value={formData.bio}
                                        onChange={handleChange}
                                        placeholder="Tell us a bit about yourself..."
                                    />
                                </div>
                            ) : (
                                <p style={{ lineHeight: '1.6', color: 'var(--text-main)' }}>
                                    {formData.bio || "No bio added yet."}
                                </p>
                            )}
                        </div>

                        {/* Professional/Academic Section */}
                        <div className="profile-card">
                            <div className="card-title">
                                {role === 'student' ? <FaGraduationCap className="text-info" /> : <FaBriefcase className="text-info" />}
                                {role === 'student' ? 'Academic Information' : 'Professional Experience'}
                            </div>

                            {isEditing ? (
                                <div className="edit-form-grid">
                                    {role === 'student' ? (
                                        <>
                                            <div className="form-field">
                                                <label>College / University</label>
                                                <input name="college" value={formData.college} onChange={handleChange} />
                                            </div>
                                            <div className="form-field">
                                                <label>Branch</label>
                                                <input name="major" value={formData.major} onChange={handleChange} />
                                            </div>
                                            <div className="form-field">
                                                <label>Student ID</label>
                                                <input name="student_id" value={formData.student_id} onChange={handleChange} />
                                            </div>
                                            <div className="form-field">
                                                <label>Current Year</label>
                                                <input name="current_year" value={formData.current_year} onChange={handleChange} />
                                            </div>
                                            <div className="form-field">
                                                <label>Graduation Year</label>
                                                <input name="graduation_year" type="number" value={formData.graduation_year} onChange={handleChange} />
                                            </div>
                                            <div className="form-field">
                                                <label>CGPA</label>
                                                <input name="cgpa" type="number" step="0.01" value={formData.cgpa} onChange={handleChange} />
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="form-field">
                                                <label>Working Company</label>
                                                <input name="company" value={formData.company} onChange={handleChange} />
                                            </div>
                                            <div className="form-field">
                                                <label>Job Role</label>
                                                <input name="position" value={formData.position} onChange={handleChange} />
                                            </div>
                                            <div className="form-field">
                                                <label>Industry</label>
                                                <input name="industry" value={formData.industry} onChange={handleChange} />
                                            </div>
                                            <div className="form-field">
                                                <label>Location</label>
                                                <input name="location" value={formData.location} onChange={handleChange} />
                                            </div>
                                            <div className="form-field">
                                                <label>Salary</label>
                                                <input name="salary" value={formData.salary} onChange={handleChange} />
                                            </div>
                                            <div className="form-field">
                                                <label>Years of Exp.</label>
                                                <input name="years_of_experience" value={formData.years_of_experience} onChange={handleChange} />
                                            </div>
                                            <div className="form-field full-width">
                                                <label>College (Alma Mater)</label>
                                                <input name="college" value={formData.college} onChange={handleChange} />
                                            </div>
                                            <div className="form-field">
                                                <label>Branch</label>
                                                <input name="major" value={formData.major} onChange={handleChange} />
                                            </div>
                                            <div className="form-field">
                                                <label>Year of Passed</label>
                                                <input name="graduation_year" type="number" value={formData.graduation_year} onChange={handleChange} />
                                            </div>
                                        </>
                                    )}
                                </div>
                            ) : (
                                <div className="info-display-grid">
                                    {role === 'student' ? (
                                        <>
                                            <div className="info-item">
                                                <span className="info-label">College</span>
                                                <span className="info-value"><FaBuilding className="text-light" style={{ marginRight: 8 }} /> {formData.college || '-'}</span>
                                            </div>
                                            <div className="info-item">
                                                <span className="info-label">Branch</span>
                                                <span className="info-value"><FaBook className="text-light" style={{ marginRight: 8 }} /> {formData.major || '-'}</span>
                                            </div>
                                            <div className="edit-form-grid" style={{ marginTop: 10 }}>
                                                <div className="info-item">
                                                    <span className="info-label">Student ID</span>
                                                    <span className="info-value"><FaIdCard className="text-light" style={{ marginRight: 8 }} /> {formData.student_id || '-'}</span>
                                                </div>
                                                <div className="info-item">
                                                    <span className="info-label">CGPA</span>
                                                    <span className="info-value"><FaGraduationCap className="text-light" style={{ marginRight: 8 }} /> {formData.cgpa || '-'}</span>
                                                </div>
                                                <div className="info-item">
                                                    <span className="info-label">Class Of</span>
                                                    <span className="info-value"><FaClock className="text-light" style={{ marginRight: 8 }} /> {formData.graduation_year || '-'}</span>
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="info-item">
                                                <span className="info-label">Current Role</span>
                                                <span className="info-value"><FaBriefcase className="text-success" style={{ marginRight: 8 }} /> {formData.position} at {formData.company}</span>
                                            </div>
                                            <div className="info-item">
                                                <span className="info-label">Industry</span>
                                                <span className="info-value"><FaGlobe className="text-info" style={{ marginRight: 8 }} /> {formData.industry || '-'}</span>
                                            </div>
                                            <div className="info-item">
                                                <span className="info-label">Salary</span>
                                                <span className="info-value"><FaBriefcase className="text-warning" style={{ marginRight: 8 }} /> {formData.salary || '-'}</span>
                                            </div>
                                            <div className="info-item">
                                                <span className="info-label">Alma Mater</span>
                                                <span className="info-value"><FaGraduationCap className="text-warning" style={{ marginRight: 8 }} /> {formData.college || '-'}</span>
                                            </div>
                                            <div className="info-item">
                                                <span className="info-label">Branch</span>
                                                <span className="info-value"><FaBook className="text-light" style={{ marginRight: 8 }} /> {formData.major || '-'}</span>
                                            </div>
                                            <div className="info-item">
                                                <span className="info-label">Year of Passed</span>
                                                <span className="info-value"><FaClock className="text-light" style={{ marginRight: 8 }} /> {formData.graduation_year || '-'}</span>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    </form>
                </div>

                {/* Right Column: Contact & Social */}
                <div className="sidebar-column">
                    <div className="profile-card">
                        <div className="card-title">
                            <FaAddressBook className="text-success" /> Contact Info
                        </div>

                        {isEditing ? (
                            <div className="form-field" style={{ gap: '15px' }}>
                                <div>
                                    <label>Full Name</label>
                                    <input name="full_name" value={formData.full_name} onChange={handleChange} />
                                </div>
                                <div>
                                    <label>Email</label>
                                    <input name="email" value={formData.email} disabled title="Email cannot be changed" />
                                </div>
                                <div>
                                    <label>Phone</label>
                                    <input name="phone" value={formData.phone} onChange={handleChange} />
                                </div>
                                <div>
                                    <label>Location</label>
                                    <input name="location" value={formData.location} onChange={handleChange} />
                                </div>
                                <div>
                                    <label>LinkedIn URL</label>
                                    <input name="linkedin_url" value={formData.linkedin_url} onChange={handleChange} />
                                </div>
                                <div>
                                    <label>Profile Image URL</label>
                                    <input name="profile_picture" value={formData.profile_picture} onChange={handleChange} placeholder="https://..." />
                                </div>
                            </div>
                        ) : (
                            <div className="contact-info-list">
                                <div className="contact-item">
                                    <div className="contact-icon"><FaEnvelope /></div>
                                    <div style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        <span className="info-label">Email</span>
                                        <div className="info-value" style={{ fontSize: '0.9rem' }}>{formData.email}</div>
                                    </div>
                                </div>
                                <div className="contact-item">
                                    <div className="contact-icon"><FaPhone /></div>
                                    <div>
                                        <span className="info-label">Phone</span>
                                        <div className="info-value">{formData.phone || '-'}</div>
                                    </div>
                                </div>
                                <div className="contact-item">
                                    <div className="contact-icon"><FaMapMarkerAlt /></div>
                                    <div>
                                        <span className="info-label">Location</span>
                                        <div className="info-value">{formData.location || '-'}</div>
                                    </div>
                                </div>
                                {formData.linkedin_url && (
                                    <a href={formData.linkedin_url} target="_blank" rel="noopener noreferrer" className="contact-item" style={{ textDecoration: 'none', color: 'inherit' }}>
                                        <div className="contact-icon text-primary"><FaLinkedin /></div>
                                        <div>
                                            <span className="info-label">LinkedIn</span>
                                            <div className="info-value" style={{ color: 'var(--primary-600)' }}>View Profile</div>
                                        </div>
                                    </a>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

// Helper components for missing icons to prevent errors if not imported
const FaAddressBook = (props) => <FaIdCard {...props} />;
const FaBook = (props) => <FaGraduationCap {...props} />;

export default ProfileSection;
