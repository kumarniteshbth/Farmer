import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/authSlice';

const Navbar = () => {
    const { isAuthenticated, user } = useSelector((state) => state.auth);
    const { items: alerts } = useSelector((state) => state.alerts);
    const dispatch = useDispatch();
    const location = useLocation();

    const handleLogout = () => {
        dispatch(logout());
    };

    const unreadAlerts = alerts.filter(a => !a.read).length;

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="navbar">
            <div className="navbar-brand">
                <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    🌾 <span>CropGuard</span>
                </Link>
            </div>

            {isAuthenticated ? (
                <>
                    <div className="navbar-center-links">
                        <Link to="/dashboard" className={isActive('/dashboard') ? 'active-link' : ''}>
                            📊 Dashboard
                        </Link>
                        <Link to="/report" className={isActive('/report') ? 'active-link' : ''}>
                            🚨 Report
                        </Link>
                        <Link to="/alerts" className={`notification-badge ${isActive('/alerts') ? 'active-link' : ''}`}>
                            🔔 Alerts
                            {unreadAlerts > 0 && <span className="badge">{unreadAlerts}</span>}
                        </Link>
                        <Link to="/library" className={isActive('/library') ? 'active-link' : ''}>
                            📚 Solutions
                        </Link>

                    </div>

                    <div className="navbar-user-actions">
                        <span className="user-greeting">
                            👤 {user?.name?.split(' ')[0] || 'Farmer'}
                        </span>
                        <button onClick={handleLogout} className="btn-logout">Logout</button>
                    </div>
                </>
            ) : (
                <div className="navbar-auth-links">
                    <Link to="/login">Login</Link>
                    <Link to="/register">Register</Link>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
