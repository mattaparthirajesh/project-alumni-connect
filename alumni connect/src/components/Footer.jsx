import React from 'react';
import { Link } from 'react-router-dom';
import { FaLeaf, FaTwitter, FaLinkedin, FaInstagram, FaGithub, FaHeart } from 'react-icons/fa';
import './Footer.css';

const Footer = () => {
    return (
        <footer className="footer-container">
            <div className="footer-content">
                {/* Brand Section */}
                <div className="footer-brand">
                    <div className="footer-logo">
                        <FaLeaf className="logo-icon" />
                        <h3>Alumni<span>Connect</span></h3>
                    </div>
                    <p className="footer-tagline">
                        Bridging the gap between past and present. Building a stronger community together.
                    </p>
                    <div className="social-links">
                        <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-icon" aria-label="Twitter"><FaTwitter /></a>
                        <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="social-icon" aria-label="LinkedIn"><FaLinkedin /></a>
                        <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-icon" aria-label="Instagram"><FaInstagram /></a>
                        <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="social-icon" aria-label="Github"><FaGithub /></a>
                    </div>
                </div>

                {/* Links Section */}
                <div className="footer-links-group">
                    <div className="footer-column">
                        <h4>Platform</h4>
                        <ul>
                            <li><Link to="/">Home</Link></li>
                            <li><Link to="/login">Student Portal</Link></li>
                            <li><Link to="/login">Alumni Portal</Link></li>
                            <li><Link to="/messages">Messages</Link></li>
                        </ul>
                    </div>
                    <div className="footer-column">
                        <h4>Resources</h4>
                        <ul>
                            <li><Link to="/stories">Success Stories</Link></li>
                            <li><Link to="/events">Events</Link></li>
                            <li><Link to="/mentorship">Mentorship</Link></li>
                            <li><Link to="/career">Career Guide</Link></li>
                        </ul>
                    </div>
                    <div className="footer-column">
                        <h4>Company</h4>
                        <ul>
                            <li><Link to="/about">About Us</Link></li>
                            <li><Link to="/contact">Contact</Link></li>
                            <li><Link to="/privacy">Privacy Policy</Link></li>
                            <li><Link to="/terms">Terms of Service</Link></li>
                        </ul>
                    </div>
                </div>
            </div>


        </footer>
    );
};

export default Footer;
