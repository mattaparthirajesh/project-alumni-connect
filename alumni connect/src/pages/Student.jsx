import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaUserGraduate, FaSearch, FaUserPlus, FaBriefcase,
  FaBuilding, FaLinkedin, FaEnvelope, FaCheck, FaClock,
  FaHome, FaNetworkWired, FaCalendarAlt, FaUser, FaTimes, FaInfoCircle
} from 'react-icons/fa';
import { userAPI, connectionAPI, jobAPI, eventAPI } from '../utils/api';
import './Portal.css';
import { StatsCard, JobCard, EventCard, DashboardSidebar, UserDetailsModal, JobDetailsModal } from '../components/DashboardComponents';
import ProfileSection from '../components/ProfileSection';
import { useToast } from '../utils/ToastContext';
import { useSearch } from '../utils/SearchContext';

const Student = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { searchQuery } = useSearch();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Data States
  const [alumni, setAlumni] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [events, setEvents] = useState([]);
  const [connections, setConnections] = useState([]);
  const [sentRequests, setSentRequests] = useState(new Set()); // Renamed from pendingRequests for clarity
  const [receivedRequests, setReceivedRequests] = useState([]); // List of connection objects
  const [acceptedConnections, setAcceptedConnections] = useState(new Set());

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    full_name: '', email: '', phone: '', location: '', bio: '', college: '',
    student_id: '', major: '', graduation_year: '', current_year: '',
    linkedin_url: '', profile_picture: ''
  });

  // Modal State
  const [selectedUser, setSelectedUser] = useState(null);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);

  // Job Modal State
  const [selectedJob, setSelectedJob] = useState(null);
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);

  const handleViewJob = (job) => {
    setSelectedJob(job);
    setIsJobModalOpen(true);
  };

  const handleMessageRecruiter = (recruiterId) => {
    if (!recruiterId) return;
    setIsJobModalOpen(false);
    navigate('/messages', { state: { selectedUserId: recruiterId } });
  };

  // Filter States
  const [localSearch, setLocalSearch] = useState('');
  const [filter, setFilter] = useState('all');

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
        localStorage.setItem('user', JSON.stringify(user)); // Keep localStorage in sync

        // Initialize profile form
        setProfileForm({
          full_name: user.full_name || '',
          email: user.email || '',
          phone: user.phone || '',
          location: user.location || '',
          bio: user.bio || '',
          college: user.college || '',
          student_id: user.student_id || '',
          major: user.major || '',
          graduation_year: user.graduation_year || '',
          current_year: user.current_year || '',
          linkedin_url: user.linkedin_url || '',
          profile_picture: user.profile_picture || ''
        });

        fetchData(user); // Pass the fresh user object to fetchData
      } catch (error) {
        console.error("Failed to fetch user data", error);
        if (error.response?.status === 401) navigate('/login');
      }
    };

    initializeDashboard();
  }, []);

  const fetchData = async (user = currentUser) => {
    try {
      setLoading(true);

      const [alumniRes, connectionsRes, jobsRes, eventsRes, pendingRes] = await Promise.all([
        userAPI.getUsersByRole('alumni'),
        connectionAPI.getAllConnections(),
        jobAPI.getAllJobs(),
        eventAPI.getAllEvents(),
        connectionAPI.getPendingConnections()
      ]);

      setAlumni(alumniRes.data);
      setConnections(connectionsRes.data);
      setJobs(jobsRes.data);
      setEvents(eventsRes.data);
      setReceivedRequests(pendingRes.data);

      const sent = new Set();
      const accepted = new Set();

      const currentUserId = Number(user.id);

      connectionsRes.data.forEach(conn => {
        if (conn.status === 'accepted') {
          // If accepted, add the PARTNER'S ID (not just receiver)
          const partnerId = Number(conn.sender_id) === currentUserId ? Number(conn.receiver_id) : Number(conn.sender_id);
          accepted.add(partnerId);
        } else if (conn.status === 'pending' && Number(conn.sender_id) === currentUserId) {
          sent.add(Number(conn.receiver_id));
        }
      });

      setSentRequests(sent);
      setAcceptedConnections(accepted);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      showToast('Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (updatedData) => {
    // ... (unchanged)
  };

  const sendConnectionRequest = async (alumniId) => {
    try {
      await connectionAPI.sendConnectionRequest(
        alumniId,
        `Hi! I'm ${currentUser.full_name}, a student interested in connecting with you.`
      );
      setSentRequests(new Set([...sentRequests, alumniId]));
      showToast('Connection request sent!', 'success');
    } catch (error) {
      console.error('Error sending request:', error);
      showToast('Failed to send connection request', 'error');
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

  const handleJoinEvent = async (eventId) => {
    try {
      await eventAPI.joinEvent(eventId);
      showToast('Successfully joined the event!', 'success');
    } catch (error) {
      console.error('Error joining event:', error);
      if (error.response?.status === 400) {
        showToast('You have already joined this event', 'info');
      } else {
        showToast('Failed to join event', 'error');
      }
    }
  };

  // ... (menuItems unchanged)

  /* --- Render Functions --- */

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <FaHome /> },
    { id: 'network', label: 'Network', icon: <FaNetworkWired /> },
    { id: 'jobs', label: 'Jobs', icon: <FaBriefcase /> },
    { id: 'events', label: 'Events', icon: <FaCalendarAlt /> },
    { id: 'profile', label: 'My Profile', icon: <FaUser /> },
  ];

  const renderDashboard = () => (
    <div className="dashboard-tab">
      <h2>Welcome Back, {currentUser.full_name}!</h2>
      <div className="stats-grid">
        <StatsCard icon={<FaNetworkWired />} value={acceptedConnections.size} label="Connections" colorClass="text-success" />
        <StatsCard icon={<FaBriefcase />} value={jobs.length} label="New Jobs" colorClass="text-primary" />
        <StatsCard icon={<FaClock />} value={receivedRequests.length} label="Pending Requests" colorClass="text-warning" />
      </div>

      {receivedRequests.length > 0 && (
        <div className="recent-section">
          <h3>Pending Connection Requests</h3>
          <div className="requests-grid">
            {receivedRequests.map(conn => (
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
                    <p style={{ margin: 0, fontSize: '0.9rem', color: '#666' }}>{conn.sender?.position} at {conn.sender?.company}</p>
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

      <div className="recent-section">
        <h3>Recommended Alumni</h3>
        <div className="users-grid mini">
          {alumni.slice(0, 3).map(person => (
            <div key={person.id} className="user-card glass-card">
              <div className="user-avatar small">
                {person.profile_picture ? (
                  <img src={person.profile_picture} alt={person.full_name} />
                ) : (
                  <div className="avatar-placeholder">
                    {person.full_name?.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="user-info">
                <h4>{person.full_name}</h4>
                <p className="user-job">{person.position} at {person.company}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderNetwork = () => {
    // ... (search logic)
    const effectiveSearch = searchQuery || localSearch;

    const filteredAlumni = alumni.filter(person => {
      const lowerSearch = effectiveSearch.toLowerCase();
      const matchesSearch =
        person.full_name.toLowerCase().includes(lowerSearch) ||
        person.company?.toLowerCase().includes(lowerSearch) ||
        person.college?.toLowerCase().includes(lowerSearch);

      if (filter === 'connected') return matchesSearch && acceptedConnections.has(person.id);
      return matchesSearch;
    });

    return (
      <div className="network-tab">
        {/* ... (header actions) */}
        <div className="section-header">
          <h2>Alumni Directory</h2>
          <div className="header-actions">
            <div className="filter-buttons">
              <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All</button>
              <button className={filter === 'connected' ? 'active' : ''} onClick={() => setFilter('connected')}>Connected</button>
            </div>
            {!searchQuery && (
              <div className="search-box">
                <FaSearch />
                <input type="text" placeholder="Search..." value={localSearch} onChange={e => setLocalSearch(e.target.value)} />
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
          {filteredAlumni.map(person => {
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
                  <p className="user-job"><FaBriefcase /> {person.position} at {person.company}</p>
                  {person.college && <p className="user-detail"><FaBuilding /> {person.college}</p>}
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
      </div>
      <div className="events-grid">
        {events.length === 0 ? <p className="empty-text">No upcoming events.</p> :
          events.map(event => (
            <div key={event.id} style={{ position: 'relative' }}>
              <EventCard event={event} />
              <div style={{ position: 'absolute', bottom: '20px', right: '20px' }}>
                <button className="btn-secondary btn-sm" onClick={() => handleJoinEvent(event.id)}>Join Event</button>
              </div>
            </div>
          ))
        }
      </div>
    </div>
  );

  const renderProfile = () => (
    <ProfileSection
      userData={profileForm}
      onUpdate={handleProfileUpdate}
      role="student"
      loading={false}
    />
  );

  if (loading) return <div className="loading-container"><FaUserGraduate className="loading-icon" /><p>Loading Dashboard...</p></div>;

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

export default Student;
