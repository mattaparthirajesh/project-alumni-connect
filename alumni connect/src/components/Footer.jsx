import React from 'react';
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
                        <a href="#" className="social-icon" aria-label="Twitter"><FaTwitter /></a>
                        <a href="#" className="social-icon" aria-label="LinkedIn"><FaLinkedin /></a>
                        <a href="#" className="social-icon" aria-label="Instagram"><FaInstagram /></a>
                        <a href="#" className="social-icon" aria-label="Github"><FaGithub /></a>
                    </div>
                </div>

                {/* Links Section */}
                <div className="footer-links-group">
                    <div className="footer-column">
                        <h4>Platform</h4>
                        <ul>
                            <li><a href="/">Home</a></li>
                            <li><a href="/login">Student Portal</a></li>
                            <li><a href="/login">Alumni Portal</a></li>
                            <li><a href="/messages">Messages</a></li>
                        </ul>
                    </div>
                    <div className="footer-column">
                        <h4>Resources</h4>
                        <ul>
                            <li><a href="#">Success Stories</a></li>
                            <li><a href="#">Events</a></li>
                            <li><a href="#">Mentorship</a></li>
                            <li><a href="#">Career Guide</a></li>
                        </ul>
                    </div>
                    <div className="footer-column">
                        <h4>Company</h4>
                        <ul>
                            <li><a href="#">About Us</a></li>
                            <li><a href="#">Contact</a></li>
                            <li><a href="#">Privacy Policy</a></li>
                            <li><a href="#">Terms of Service</a></li>
                        </ul>
                    </div>
                </div>
            </div>

            <div className="footer-bottom">
                <p>&copy; {new Date().getFullYear()} Alumni Connect. All rights reserved.</p>
                <p className="made-with">
                    Made with <FaHeart className="heart-icon" /> for the Community
                </p>
            </div>
        </footer>
    );
};

export default Footer;
