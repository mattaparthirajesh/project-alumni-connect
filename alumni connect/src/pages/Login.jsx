import React, { useState } from 'react';
import { FaUserGraduate, FaUserTie, FaEnvelope, FaLock, FaUser, FaArrowLeft } from 'react-icons/fa';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
    const [isLogin, setIsLogin] = useState(true);
    const navigate = useNavigate();

    // Login State
    const [loginData, setLoginData] = useState({
        email: '',
        password: ''
    });

    // Register State
    const [registerData, setRegisterData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'student' // default role
    });

    const handleLoginChange = (e) => {
        setLoginData({ ...loginData, [e.target.name]: e.target.value });
    };

    const handleRegisterChange = (e) => {
        setRegisterData({ ...registerData, [e.target.name]: e.target.value });
    };

    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(loginData),
            });

            const data = await response.json();

            if (response.ok) {
                // Store the JWT token
                localStorage.setItem('access_token', data.access_token);
                localStorage.setItem('user', JSON.stringify(data.user));

                console.log('Login successful:', data);

                // Redirect based on user role - using window.location.href to force App component re-render and auth check
                if (data.user.role === 'student') {
                    window.location.href = '/student';
                } else if (data.user.role === 'alumni') {
                    window.location.href = '/alumni';
                } else {
                    window.location.href = '/';
                }
            } else {
                alert(data.message || 'Login failed');
            }
        } catch (error) {
            console.error('Login error:', error);
            alert('Network error. Please ensure backend is running on port 5000.');
        }
    };

    const handleRegisterSubmit = async (e) => {
        e.preventDefault();

        // Validate passwords match
        if (registerData.password !== registerData.confirmPassword) {
            alert('Passwords do not match!');
            return;
        }

        try {
            const response = await fetch('http://localhost:5000/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: registerData.email,
                    password: registerData.password,
                    full_name: registerData.name, // Backend expects 'full_name'
                    role: registerData.role,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                alert('Registration successful! Please login.');
                setIsLogin(true); // Switch to login form
                // Clear the register form
                setRegisterData({
                    name: '',
                    email: '',
                    password: '',
                    confirmPassword: '',
                    role: 'student'
                });
            } else {
                alert(data.message || 'Registration failed');
            }
        } catch (error) {
            console.error('Registration error:', error);
            alert('Network error. Please ensure backend is running on port 5000.');
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <Link to="/" className="back-link">
                    <FaArrowLeft /> Back to Home
                </Link>

                <div className="auth-header">
                    <h2>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
                    <p>{isLogin ? 'Enter your credentials to access your account' : 'Join a thriving community of alumni and students'}</p>
                </div>

                <div className="auth-toggle">
                    <button
                        className={`toggle-btn ${isLogin ? 'active' : ''}`}
                        onClick={() => setIsLogin(true)}
                    >
                        Sign In
                    </button>
                    <button
                        className={`toggle-btn ${!isLogin ? 'active' : ''}`}
                        onClick={() => setIsLogin(false)}
                    >
                        Sign Up
                    </button>
                </div>

                {isLogin ? (
                    <form onSubmit={handleLoginSubmit} className="auth-form">
                        <div className="input-group">
                            <FaEnvelope className="input-icon" />
                            <input
                                type="email"
                                name="email"
                                placeholder="Email Address"
                                value={loginData.email}
                                onChange={handleLoginChange}
                                required
                            />
                        </div>
                        <div className="input-group">
                            <FaLock className="input-icon" />
                            <input
                                type="password"
                                name="password"
                                placeholder="Password"
                                value={loginData.password}
                                onChange={handleLoginChange}
                                required
                            />
                        </div>
                        <button type="submit" className="submit-btn">
                            Sign In
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleRegisterSubmit} className="auth-form">
                        <div className="input-group">
                            <FaUser className="input-icon" />
                            <input
                                type="text"
                                name="name"
                                placeholder="Full Name"
                                value={registerData.name}
                                onChange={handleRegisterChange}
                                required
                            />
                        </div>
                        <div className="input-group">
                            <FaEnvelope className="input-icon" />
                            <input
                                type="email"
                                name="email"
                                placeholder="Email Address"
                                value={registerData.email}
                                onChange={handleRegisterChange}
                                required
                            />
                        </div>

                        <div className="role-selection">
                            <label className={`role-option ${registerData.role === 'student' ? 'selected' : ''}`}>
                                <input
                                    type="radio"
                                    name="role"
                                    value="student"
                                    checked={registerData.role === 'student'}
                                    onChange={handleRegisterChange}
                                />
                                <FaUserGraduate className="role-icon" />
                                <span>Student</span>
                            </label>
                            <label className={`role-option ${registerData.role === 'alumni' ? 'selected' : ''}`}>
                                <input
                                    type="radio"
                                    name="role"
                                    value="alumni"
                                    checked={registerData.role === 'alumni'}
                                    onChange={handleRegisterChange}
                                />
                                <FaUserTie className="role-icon" />
                                <span>Alumni</span>
                            </label>
                        </div>

                        <div className="input-group">
                            <FaLock className="input-icon" />
                            <input
                                type="password"
                                name="password"
                                placeholder="Password"
                                value={registerData.password}
                                onChange={handleRegisterChange}
                                required
                            />
                        </div>
                        <div className="input-group">
                            <FaLock className="input-icon" />
                            <input
                                type="password"
                                name="confirmPassword"
                                placeholder="Confirm Password"
                                value={registerData.confirmPassword}
                                onChange={handleRegisterChange}
                                required
                            />
                        </div>
                        <button type="submit" className="submit-btn">
                            Create Account
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default Login;
