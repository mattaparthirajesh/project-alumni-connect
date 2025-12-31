import React, { useEffect } from 'react';
import { FaNetworkWired, FaBriefcase, FaUsers, FaLightbulb, FaGraduationCap, FaUserTie, FaRocket, FaHandshake } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => {

  useEffect(() => {
    // Scroll to top on load
    window.scrollTo(0, 0);
  }, []);

  const features = [
    {
      icon: <FaNetworkWired />,
      title: 'Global Alumni Network',
      description: 'Break geographical boundaries. Connect with successful alumni working in top-tier companies worldwide. Filter by industry, company, or location.'
    },
    {
      icon: <FaBriefcase />,
      title: 'Career Acceleration',
      description: 'Get exclusive access to job openings posted directly by alumni. Receive referrals and guidance to land your dream role.'
    },
    {
      icon: <FaUsers />,
      title: 'Mentorship Programs',
      description: 'Find a mentor who walked the path you want to take. Schedule sessions, ask for advice on resume building, interview prep, and career pathing.'
    },
    {
      icon: <FaLightbulb />,
      title: 'Events & Workshops',
      description: 'Stay updated with reunions, webinars, and skill-building workshops throughout the year. Never miss an opportunity to learn.'
    },
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1>Empowering the Future, <br />Connecting the <span className="highlight">Generations</span></h1>
          <p className="hero-subtitle">
            The official bridge between University students and the accomplished Alumni network.
            Unlock opportunities, share wisdom, and build a legacy together.
          </p>

          <div className="hero-actions">
            <Link to="/login" className="primary-btn">Join the Community</Link>
            <button className="secondary-btn" onClick={() => document.getElementById('how-it-works').scrollIntoView({ behavior: 'smooth' })}>
              How it Works
            </button>
          </div>

          <div className="hero-stats">
            <div className="stat-card">
              <h3>5000+</h3>
              <p>Active Members</p>
            </div>
            <div className="stat-card">
              <h3>120+</h3>
              <p>Top Companies</p>
            </div>
            <div className="stat-card">
              <h3>850+</h3>
              <p>Events Hosted</p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="mission-section">
        <div className="mission-content">
          <h2 className="section-title">Our Mission</h2>
          <p className="mission-text">
            To create a thriving ecosystem where every student has access to guidance and every alum has a platform to give back.
            We believe that the collective success of our university's community is built on strong, professional relationships
            that transcend graduation day.
          </p>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="how-it-works-section">
        <h2 className="section-title" style={{ textAlign: 'center' }}>How It Works</h2>

        <div className="steps-container">
          {/* Student Flow */}
          <div className="steps-column">
            <h3><FaGraduationCap /> For Students</h3>
            <div className="step-card">
              <div className="step-number">1</div>
              <div className="step-content">
                <h4>Create Profile</h4>
                <p>Sign up with your student credentials and showcase your education and interests.</p>
              </div>
            </div>
            <div className="step-card">
              <div className="step-number">2</div>
              <div className="step-content">
                <h4>Find Alumni</h4>
                <p>Search alumni by company or role. Send personalized connection requests.</p>
              </div>
            </div>
            <div className="step-card">
              <div className="step-number">3</div>
              <div className="step-content">
                <h4>Grow Career</h4>
                <p>Apply for exclusive jobs, join events, and get mentorship to kickstart your career.</p>
              </div>
            </div>
          </div>

          {/* Alumni Flow */}
          <div className="steps-column">
            <h3><FaUserTie /> For Alumni</h3>
            <div className="step-card">
              <div className="step-number">1</div>
              <div className="step-content">
                <h4>Reconnect</h4>
                <p>Register to update your professional journey and find old batchmates.</p>
              </div>
            </div>
            <div className="step-card">
              <div className="step-number">2</div>
              <div className="step-content">
                <h4>Give Back</h4>
                <p>Accept connection requests, mentor students, and share industry insights.</p>
              </div>
            </div>
            <div className="step-card">
              <div className="step-number">3</div>
              <div className="step-content">
                <h4>Hire Talent</h4>
                <p>Post jobs and internships to recruit top talent directly from your alma mater.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <h2 className="section-title">Why Choose Alumni Connect?</h2>
        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className="feature-card">
              <div className="feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Call to Action */}
      <section className="cta-section">
        <div className="cta-content">
          <h2>Ready to Shape the Future?</h2>
          <p>Join thousands of students and alumni building the next generation of leaders.</p>
          <Link to="/login" className="primary-btn">Get Started Now</Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
