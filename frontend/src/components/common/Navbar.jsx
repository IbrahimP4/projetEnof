import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { usePermissions } from '../../hooks/usePermissions';
import { useTheme } from '../../context/ThemeContext';
import NotificationBell from './NotificationBell';

export default function Navbar() {
    const { user, logout } = useAuth();
    const { can, isAdmin } = usePermissions();
    const { dark, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path ? 'nav-active' : '';

    const closeMenu = () => setMenuOpen(false);

    return (
        <nav className="navbar">
            <div className="navbar-brand">
                <Link to="/">
                    <img src="/logo-enof.jpeg" alt="ENOF" />
                    GED ENOF
                </Link>
            </div>
            <button className="navbar-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
                <span className={`hamburger ${menuOpen ? 'open' : ''}`}>
                    <span></span><span></span><span></span>
                </span>
            </button>
            <ul className={`navbar-menu ${menuOpen ? 'navbar-menu-open' : ''}`}>
                <li><Link to="/documents" className={isActive('/documents')} onClick={closeMenu}>Documents</Link></li>
                <li><Link to="/folders" className={isActive('/folders')} onClick={closeMenu}>Dossiers</Link></li>
                <li><Link to="/search" className={isActive('/search')} onClick={closeMenu}>Recherche</Link></li>
                <li><Link to="/favorites" className={isActive('/favorites')} onClick={closeMenu}>Favoris</Link></li>
                {can('upload') && (
                    <li><Link to="/upload" className={isActive('/upload')} onClick={closeMenu}>Televerser</Link></li>
                )}
                {can('delete') && (
                    <li><Link to="/trash" className={isActive('/trash')} onClick={closeMenu}>Corbeille</Link></li>
                )}
                {isAdmin && (
                    <>
                        <li className="nav-separator"></li>
                        <li><Link to="/admin" className={isActive('/admin')} onClick={closeMenu}>Dashboard</Link></li>
                        <li><Link to="/admin/users" className={isActive('/admin/users')} onClick={closeMenu}>Utilisateurs</Link></li>
                        <li><Link to="/admin/categories" className={isActive('/admin/categories')} onClick={closeMenu}>Categories</Link></li>
                        <li><Link to="/admin/logs" className={isActive('/admin/logs')} onClick={closeMenu}>Logs</Link></li>
                    </>
                )}
            </ul>
            <div className="navbar-user">
                <NotificationBell />
                <button
                    className="theme-toggle-btn"
                    onClick={toggleTheme}
                    title={dark ? 'Mode clair' : 'Mode sombre'}
                >
                    {dark ? (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                        </svg>
                    ) : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                        </svg>
                    )}
                </button>
                <Link to="/profile" className="navbar-profile-link" onClick={closeMenu}>{user?.name}</Link>
                <button className="btn btn-sm" onClick={handleLogout}>Deconnexion</button>
            </div>
        </nav>
    );
}
