import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import Navbar from './components/common/Navbar';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import DocumentsPage from './pages/DocumentsPage';
import DocumentDetailPage from './pages/DocumentDetailPage';
import UploadPage from './pages/UploadPage';
import FoldersPage from './pages/FoldersPage';
import SearchPage from './pages/SearchPage';
import ProfilePage from './pages/ProfilePage';
import FavoritesPage from './pages/FavoritesPage';
import TrashPage from './pages/TrashPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminUsersPage from './pages/AdminUsersPage';
import AdminLogsPage from './pages/AdminLogsPage';
import AdminCategoriesPage from './pages/AdminCategoriesPage';
import NotFoundPage from './pages/NotFoundPage';

function PrivateRoute({ children }) {
    const { user } = useAuth();
    return user ? children : <Navigate to="/login" />;
}

export default function App() {
    const { user } = useAuth();
    const location = useLocation();
    const isAuthPage = ['/login', '/register'].includes(location.pathname);

    // Global keyboard shortcuts (Ctrl+K → search, Ctrl+U → upload)
    useKeyboardShortcuts();

    // Auth pages get full-screen layout (no navbar, no container padding)
    if (isAuthPage) {
        return (
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
            </Routes>
        );
    }

    return (
        <div className="app">
            {user && <Navbar />}
            <main className="container">
                <Routes>
                    <Route path="/" element={<PrivateRoute><HomePage /></PrivateRoute>} />
                    <Route path="/documents" element={<PrivateRoute><DocumentsPage /></PrivateRoute>} />
                    <Route path="/documents/:id" element={<PrivateRoute><DocumentDetailPage /></PrivateRoute>} />
                    <Route path="/upload" element={<PrivateRoute><UploadPage /></PrivateRoute>} />
                    <Route path="/folders" element={<PrivateRoute><FoldersPage /></PrivateRoute>} />
                    <Route path="/folders/:id" element={<PrivateRoute><FoldersPage /></PrivateRoute>} />
                    <Route path="/search" element={<PrivateRoute><SearchPage /></PrivateRoute>} />
                    <Route path="/favorites" element={<PrivateRoute><FavoritesPage /></PrivateRoute>} />
                    <Route path="/trash" element={<PrivateRoute><TrashPage /></PrivateRoute>} />
                    <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
                    <Route path="/admin" element={<PrivateRoute><AdminDashboardPage /></PrivateRoute>} />
                    <Route path="/admin/users" element={<PrivateRoute><AdminUsersPage /></PrivateRoute>} />
                    <Route path="/admin/logs" element={<PrivateRoute><AdminLogsPage /></PrivateRoute>} />
                    <Route path="/admin/categories" element={<PrivateRoute><AdminCategoriesPage /></PrivateRoute>} />
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </main>
        </div>
    );
}
