import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Header.css';

const Header = ({ title, subtitle }) => {
    const navigate = useNavigate();
    const { logout } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="header">
            <div className="header-content">
                <h1 className="header-title">{title}</h1>
                <p className="header-subtitle">{subtitle}</p>
            </div>
            <div className="header-actions">
                <button onClick={handleLogout} className="btn btn-danger">
                    Logout
                </button>
            </div>
        </div>
    );
};

export default Header;