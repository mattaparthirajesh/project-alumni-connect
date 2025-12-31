import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaUserTie, FaSearch, FaUserPlus, FaGraduationCap,
  FaBook, FaEnvelope, FaCheck, FaTimes, FaClock,
  FaHome, FaNetworkWired, FaBriefcase, FaCalendarAlt, FaPlus, FaUser, FaBuilding, FaInfoCircle
} from 'react-icons/fa';
import { userAPI, connectionAPI, jobAPI, eventAPI } from '../utils/api';
import './Portal.css';
import { StatsCard, JobCard, EventCard, DashboardSidebar, Modal, UserDetailsModal, JobDetailsModal } from '../components/DashboardComponents';
import ProfileSection from '../components/ProfileSection';
import { useToast } from '../utils/ToastContext';
import { useSearch } from '../utils/SearchContext';

const Alumni = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { searchQuery } = useSearch();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Data States
  const [students, setStudents] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [events, setEvents] = useState([]);
  const [connections, setConnections] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [acceptedConnections, setAcceptedConnections] = useState(new Set());

  // Filter States
  const [localSearch, setLocalSearch] = useState('');
  const [filter, setFilter] = useState('all');

  // Modal States
  const [selectedJob, setSelectedJob] = useState(null);
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    full_name: '', email: '', phone: '', location: '', bio: '', college: '',
    company: '', position: '', industry: '', years_of_experience: '',
    linkedin_url: '', profile_picture: ''
  });

  // User Details Modal State
  const [selectedUser, setSelectedUser] = useState(null);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);

  // Form States
  const [jobForm, setJobForm] = useState({
    title: '', company: '', location: '', job_type: 'Full-time', salary_range: '', description: '', requirements: ''
  });
  const [eventForm, setEventForm] = useState({
    title: '', event_date: '', location: '', event_type: 'In-person', description: ''
  });

  const [currentUser, setCurrentUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'));

  useEffect(() => {
    if (!localStorage.getItem('access_token')) {
      navigate('/login');
      return;
    }

    const initializeDashboard = async () => {
      try {
        const userRes = await userAPI.getMe();
        const user = userRes.data;
        setCurrentUser(user);
        localStorage.setItem('user', JSON.stringify(user));

        // Initialize profile form
        setProfileForm({
          full_name: user.full_name || '',
          email: user.email || '',
          phone: user.phone || '',
          location: user.location || '',
          bio: user.bio || '',
          college: user.college || '',
          company: user.company || '',
          position: user.position || '',
          industry: user.industry || '',
          years_of_experience: user.years_of_experience || '',
          linkedin_url: user.linkedin_url || '',
          profile_picture: user.profile_picture || ''
        });

        fetchData(user);
      } catch (error) {
        console.error("Failed to fetch user data", error);
        if (error.response?.status === 401) navigate('/login');
      }
    };
    initializeDashboard();
  }, []);

  const [sentRequests, setSentRequests] = useState(new Set()); // Track sent requests

  // ... (existing helper functions)

  const sendConnectionRequest = async (studentId) => {
    try {
      await connectionAPI.sendConnectionRequest(
        studentId,
        `Hi! I'm ${currentUser.full_name}, I'm interested in your profile.`
      );
      setSentRequests(new Set([...sentRequests, studentId]));
      showToast('Connection request sent!', 'success');
    } catch (error) {
      console.error('Error sending request:', error);
      showToast('Failed to send connection request', 'error');
    }
  };

  const fetchData = async (user = currentUser) => {
    try {
      setLoading(true);

      const [studentsRes, connectionsRes, jobsRes, eventsRes, pendingRes] = await Promise.all([
        userAPI.getUsersByRole('student'),
        connectionAPI.getAllConnections(),
        jobAPI.getAllJobs(),
        eventAPI.getAllEvents(),
        connectionAPI.getPendingConnections()
      ]);

      setStudents(studentsRes.data);
      setConnections(connectionsRes.data);
      setJobs(jobsRes.data);
      setEvents(eventsRes.data);
      setPendingRequests(pendingRes.data);

      const accepted = new Set();
      const sent = new Set();

      const currentUserId = Number(user.id);

      connectionsRes.data.forEach(conn => {
        if (conn.status === 'accepted') {
          const partnerId = Number(conn.sender_id) === currentUserId ? Number(conn.receiver_id) : Number(conn.sender_id);
          accepted.add(partnerId);
        } else if (conn.status === 'pending' && Number(conn.sender_id) === currentUserId) {
          sent.add(Number(conn.receiver_id));
        }
      });

      setAcceptedConnections(accepted);
      setSentRequests(sent);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      showToast('Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ... (other handlers)

  const handleProfileUpdate = async (updatedData) => {
    try {
      const res = await userAPI.updateProfile(updatedData);
      localStorage.setItem('user', JSON.stringify(res.data));
      setProfileForm(updatedData);
      showToast('Profile updated successfully!', 'success');
    } catch (error) {
      console.error('Error updating profile:', error);
      showToast('Failed to update profile', 'error');
    }
  };

  const handleConnectionAction = async (e, connectionId, action) => {
    if (e && e.preventDefault) e.preventDefault();
    try {
      if (action === 'accept') {
        await connectionAPI.acceptConnection(connectionId);
        showToast('Connection request accepted', 'success');
      } else {
        await connectionAPI.rejectConnection(connectionId);
        showToast('Connection request declined', 'info');
      }
      fetchData();
    } catch (error) {
      console.error('Error updating connection:', error);
      showToast('Failed to update connection request', 'error');
    }
  };

  // Job View Handlers
  const handleViewJob = (job) => {
    setSelectedJob(job);
    setIsJobModalOpen(true);
  };

  const handleMessageRecruiter = (recruiterId) => {
    if (!recruiterId) return;
    setIsJobModalOpen(false);
    navigate('/messages', { state: { selectedUserId: recruiterId } });
  };

  const handleJobSubmit = async (e) => {
    e.preventDefault();
    try {
      await jobAPI.createJob(jobForm);
      setIsJobModalOpen(false);
      setJobForm({ title: '', company: '', location: '', job_type: 'Full-time', salary_range: '', description: '', requirements: '' });
      showToast('Job posted successfully!', 'success');
      fetchData();
    } catch (error) {
      console.error('Error posting job:', error);
      showToast('Failed to post job', 'error');
    }
  };

  const handleEventSubmit = async (e) => {
    e.preventDefault();
    try {
      // Ensure date format is compatible with backend (YYYY-MM-DD HH:MM:SS)
      const formattedData = {
        ...eventForm,
        event_date: eventForm.event_date.replace('T', ' ') + ':00'
      };
      await eventAPI.createEvent(formattedData);
      setIsEventModalOpen(false);
      setEventForm({ title: '', event_date: '', location: '', event_type: 'In-person', description: '' });
      showToast('Event created successfully!', 'success');
      fetchData();
    } catch (error) {
      console.error('Error creating event:', error);
      showToast('Failed to create event', 'error');
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <FaHome /> },
    { id: 'network', label: 'Network', icon: <FaNetworkWired /> },
    { id: 'jobs', label: 'Jobs', icon: <FaBriefcase /> },
    { id: 'events', label: 'Events', icon: <FaCalendarAlt /> },
    { id: 'profile', label: 'My Profile', icon: <FaUser /> },
  ];

  /* --- Render Functions --- */

  const renderDashboard = () => (
    <div className="dashboard-tab">
      <h2>Welcome Back, {currentUser.full_name}!</h2>
      <div className="stats-grid">
        <StatsCard icon={<FaNetworkWired />} value={acceptedConnections.size} label="Connections" colorClass="text-success" />
        <StatsCard icon={<FaClock />} value={pendingRequests.length} label="Pending Requests" colorClass="text-warning" />
        <StatsCard icon={<FaGraduationCap />} value={students.length} label="Students Active" colorClass="text-info" />
      </div>

      {pendingRequests.length > 0 && (
        <div className="recent-section">
          <h3>Pending Connection Requests</h3>
          <div className="requests-grid">
            {pendingRequests.map(conn => (
              <div key={conn.id} className="request-card glass-card" style={{ padding: '20px', marginBottom: '15px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px' }}>
                  <div className="user-avatar small" style={{ width: '50px', height: '50px' }}>
                    {conn.sender?.profile_picture ? (
                      <img src={conn.sender.profile_picture} alt={conn.sender?.full_name} />
                    ) : (
                      <div className="avatar-placeholder" style={{ fontSize: '1.5rem' }}>
                        {conn.sender?.full_name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 style={{ margin: 0 }}>{conn.sender?.full_name}</h4>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: '#666' }}>{conn.sender?.major}</p>
                  </div>
                </div>
                <div className="request-actions" style={{ display: 'flex', gap: '10px' }}>
                  <button type="button" className="btn-success btn-sm" onClick={(e) => handleConnectionAction(e, conn.id, 'accept')}><FaCheck /> Accept</button>
                  <button type="button" className="btn-danger btn-sm" onClick={(e) => handleConnectionAction(e, conn.id, 'reject')}><FaTimes /> Decline</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderNetwork = () => {
    const effectiveSearch = searchQuery || localSearch;

    const filteredStudents = students.filter(person => {
      const lowerSearch = effectiveSearch.toLowerCase();
      const matchesSearch =
        person.full_name.toLowerCase().includes(lowerSearch) ||
        person.major?.toLowerCase().includes(lowerSearch) ||
        person.college?.toLowerCase().includes(lowerSearch);

      if (filter === 'connected') return matchesSearch && acceptedConnections.has(person.id);
      return matchesSearch;
    });

    return (
      <div className="network-tab">
        <div className="section-header">
          <h2>Student Directory</h2>
          <div className="header-actions">
            <div className="filter-buttons">
              <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All</button>
              <button className={filter === 'connected' ? 'active' : ''} onClick={() => setFilter('connected')}>Combined</button>
            </div>
            {!searchQuery && (
              <div className="search-box">
                <FaSearch />
                <input type="text" placeholder="Search students..." value={localSearch} onChange={e => setLocalSearch(e.target.value)} />
              </div>
            )}
            {searchQuery && (
              <div style={{ padding: '10px' }}>
                <span className="badge">Filtering by: {searchQuery}</span>
              </div>
            )}
          </div>
        </div>

        <div className="users-grid">
          {filteredStudents.map(person => {
            const isConnected = acceptedConnections.has(person.id);
            const isPending = sentRequests.has(person.id);

            return (
              <div key={person.id} className="user-card glass-card">
                <div className="user-avatar">
                  {person.profile_picture ? (
                    <img src={person.profile_picture} alt={person.full_name} />
                  ) : (
                    <div className="avatar-placeholder">{person.full_name?.charAt(0).toUpperCase()}</div>
                  )}
                </div>
                <div className="user-info">
                  <h3>{person.full_name}</h3>
                  <p className="user-job"><FaBook /> {person.major}</p>
                  {person.college && <p className="user-detail"><FaBuilding /> {person.college}</p>}
                  <p className="user-detail"><FaGraduationCap /> Class of {person.graduation_year}</p>
                </div>
                <div className="user-actions">
                  {isConnected ? (
                    <button className="btn-primary" onClick={() => navigate('/messages', { state: { selectedUserId: person.id } })}>
                      <FaEnvelope /> Message
                    </button>
                  ) : isPending ? (
                    <span className="connection-badge pending"><FaClock /> Pending</span>
                  ) : (
                    <button className="btn-primary" onClick={() => sendConnectionRequest(person.id)}>
                      <FaUserPlus /> Connect
                    </button>
                  )}
                  <button className="btn-secondary" onClick={() => { setSelectedUser(person); setIsUserModalOpen(true); }}>
                    <FaInfoCircle /> View Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderJobs = () => (
    <div className="jobs-tab">
      <div className="section-header">
        <h2>Career Opportunities</h2>
        <button className="btn-primary" onClick={() => setIsJobModalOpen(true)}><FaPlus /> Post a Job</button>
      </div>
      <div className="jobs-grid">
        {jobs.length === 0 ? <p className="empty-text">No jobs posted yet.</p> :
          jobs.map(job => <JobCard key={job.id} job={job} onViewDetails={handleViewJob} />)
        }
      </div>
    </div>
  );

  const renderEvents = () => (
    <div className="events-tab">
      <div className="section-header">
        <h2>Upcoming Events</h2>
        <button className="btn-primary" onClick={() => setIsEventModalOpen(true)}><FaPlus /> Create Event</button>
      </div>
      <div className="events-grid">
        {events.length === 0 ? <p className="empty-text">No upcoming events.</p> :
          events.map(event => <EventCard key={event.id} event={event} />)
        }
      </div>
    </div>
  );

  const renderProfile = () => (
    <ProfileSection
      userData={profileForm}
      onUpdate={handleProfileUpdate}
      role="alumni"
      loading={false}
    />
  );

  if (loading) return <div className="loading-container"><FaUserTie className="loading-icon" /><p>Loading Dashboard...</p></div>;

  return (
    <div className="portal-layout">
      <DashboardSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        menuItems={menuItems}
        mobileOpen={mobileMenuOpen}
        setMobileOpen={setMobileMenuOpen}
      />

      <main className="portal-main-content">
        <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          <FaHome /> Menu
        </button>

        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'network' && renderNetwork()}
        {activeTab === 'jobs' && renderJobs()}
        {activeTab === 'events' && renderEvents()}
        {activeTab === 'profile' && renderProfile()}
      </main>

      {/* Job Modal */}
      <Modal isOpen={isJobModalOpen} onClose={() => setIsJobModalOpen(false)} title="Post a New Job">
        <form onSubmit={handleJobSubmit}>
          <div className="form-group">
            <label>Job Title</label>
            <input type="text" required value={jobForm.title} onChange={e => setJobForm({ ...jobForm, title: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Company</label>
            <input type="text" required value={jobForm.company} onChange={e => setJobForm({ ...jobForm, company: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Location</label>
            <input type="text" value={jobForm.location} onChange={e => setJobForm({ ...jobForm, location: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Job Type</label>
            <select value={jobForm.job_type} onChange={e => setJobForm({ ...jobForm, job_type: e.target.value })}>
              <option>Full-time</option>
              <option>Part-time</option>
              <option>Internship</option>
              <option>Remote</option>
            </select>
          </div>
          <div className="form-group">
            <label>Salary Range</label>
            <input type="text" value={jobForm.salary_range} onChange={e => setJobForm({ ...jobForm, salary_range: e.target.value })} placeholder="e.g. $50k - $80k" />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea rows="4" required value={jobForm.description} onChange={e => setJobForm({ ...jobForm, description: e.target.value })}></textarea>
          </div>
          <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Post Job</button>
        </form>
      </Modal>

      {/* Event Modal */}
      <Modal isOpen={isEventModalOpen} onClose={() => setIsEventModalOpen(false)} title="Create New Event">
        <form onSubmit={handleEventSubmit}>
          <div className="form-group">
            <label>Event Title</label>
            <input type="text" required value={eventForm.title} onChange={e => setEventForm({ ...eventForm, title: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Date & Time</label>
            <input type="datetime-local" required value={eventForm.event_date} onChange={e => setEventForm({ ...eventForm, event_date: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Event Type</label>
            <select value={eventForm.event_type} onChange={e => setEventForm({ ...eventForm, event_type: e.target.value })}>
              <option>In-person</option>
              <option>Virtual</option>
              <option>Hybrid</option>
            </select>
          </div>
          <div className="form-group">
            <label>Location / Link</label>
            <input type="text" value={eventForm.location} onChange={e => setEventForm({ ...eventForm, location: e.target.value })} placeholder="Address or Zoom Link" />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea rows="4" value={eventForm.description} onChange={e => setEventForm({ ...eventForm, description: e.target.value })}></textarea>
          </div>
          <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Create Event</button>
        </form>
      </Modal>
      {/* User Details Modal */}
      <UserDetailsModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        user={selectedUser}
      />

      {/* Job Details Modal */}
      <JobDetailsModal
        isOpen={isJobModalOpen}
        onClose={() => setIsJobModalOpen(false)}
        job={selectedJob}
        onMessageRecruiter={handleMessageRecruiter}
      />
    </div>
  );
};

export default Alumni;
