import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePermissions } from '../hooks/usePermissions';
import { api } from '../services/api';
import { documentService } from '../services/documentService';
import { useFetch } from '../hooks/useFetch';
import { formatFileSize, formatDate } from '../utils/format';

function StatBar({ label, value, max, color }) {
    const percent = max > 0 ? Math.min((value / max) * 100, 100) : 0;
    return (
        <div className="stat-bar-item">
            <div className="stat-bar-header">
                <span>{label}</span>
                <strong>{value}</strong>
            </div>
            <div className="stat-bar-track">
                <div className="stat-bar-fill" style={{ width: `${percent}%`, background: color }} />
            </div>
        </div>
    );
}

export default function HomePage() {
    const { user } = useAuth();
    const { isAdmin } = usePermissions();

    // Stats for admin, recent docs for all
    const { data: stats } = useFetch(() => isAdmin ? api.get('/admin/stats') : Promise.resolve(null), [isAdmin]);
    const { data: recentDocs } = useFetch(() => documentService.getAll({ page: 1, per_page: 5 }), []);
    const { data: profile } = useFetch(() => api.get('/profile'), []);

    const docs = recentDocs?.data || recentDocs || [];
    const myDocCount = profile?.document_count || 0;

    const getTypeLabel = (mimeType) => {
        if (!mimeType) return '?';
        if (mimeType.includes('pdf')) return 'PDF';
        if (mimeType.includes('image')) return 'IMG';
        if (mimeType.includes('word') || mimeType.includes('document')) return 'DOC';
        if (mimeType.includes('sheet') || mimeType.includes('excel')) return 'XLS';
        if (mimeType.includes('presentation')) return 'PPT';
        return mimeType.split('/').pop().toUpperCase().slice(0, 3);
    };

    return (
        <div>
            {/* Header ENOF */}
            <div className="home-hero">
                <div className="home-hero-content">
                    <div className="home-logo">
                        <img src="/logo-enof.jpeg" alt="ENOF" className="home-logo-img" />
                        <div>
                            <h1 className="home-title">GED ENOF</h1>
                            <p className="home-subtitle">Gestion Electronique de Documents</p>
                        </div>
                    </div>
                    <p className="home-welcome">
                        Bienvenue, <strong>{user?.name}</strong> —
                        <span className={`badge badge-${user?.role_name}`} style={{ marginLeft: '0.5rem' }}>
                            {user?.role_name}
                        </span>
                    </p>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="home-actions">
                <Link to="/upload" className="home-action-card action-upload">
                    <span className="action-icon">+</span>
                    <span>Televerser</span>
                </Link>
                <Link to="/documents" className="home-action-card action-docs">
                    <span className="action-icon">&#128196;</span>
                    <span>Documents</span>
                </Link>
                <Link to="/folders" className="home-action-card action-folders">
                    <span className="action-icon">&#128193;</span>
                    <span>Dossiers</span>
                </Link>
                <Link to="/search" className="home-action-card action-search">
                    <span className="action-icon">&#128269;</span>
                    <span>Recherche</span>
                </Link>
            </div>

            {/* Admin Stats */}
            {isAdmin && stats && (
                <div className="home-section">
                    <h2>Vue d'ensemble</h2>
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-value">{stats.documents}</div>
                            <div className="stat-label">Documents</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-value">{stats.users}</div>
                            <div className="stat-label">Utilisateurs</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-value">{stats.folders}</div>
                            <div className="stat-label">Dossiers</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-value">{formatFileSize(stats.total_size || 0)}</div>
                            <div className="stat-label">Espace utilise</div>
                        </div>
                    </div>

                    {/* Visual stats bars */}
                    <div className="stat-bars">
                        <StatBar label="Documents" value={stats.documents} max={Math.max(stats.documents, stats.users, stats.folders) * 1.2 || 10} color="var(--primary)" />
                        <StatBar label="Utilisateurs" value={stats.users} max={Math.max(stats.documents, stats.users, stats.folders) * 1.2 || 10} color="var(--success)" />
                        <StatBar label="Dossiers" value={stats.folders} max={Math.max(stats.documents, stats.users, stats.folders) * 1.2 || 10} color="var(--warning)" />
                        <StatBar label="Actions enregistrees" value={stats.logs} max={stats.logs * 1.2 || 10} color="var(--danger)" />
                    </div>
                </div>
            )}

            {/* My Stats for non-admin */}
            {!isAdmin && (
                <div className="home-section">
                    <h2>Mes statistiques</h2>
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-value">{myDocCount}</div>
                            <div className="stat-label">Mes documents</div>
                        </div>
                    </div>
                </div>
            )}

            {/* Recent Documents */}
            <div className="home-section">
                <div className="panel-header">
                    <h2>Documents recents</h2>
                    <Link to="/documents" className="btn btn-sm">Tout voir</Link>
                </div>
                {docs.length > 0 ? (
                    <div className="document-grid">
                        {docs.map((doc) => (
                            <Link key={doc.id} to={`/documents/${doc.id}`} className="document-card" style={{ textDecoration: 'none' }}>
                                <div className="document-icon">{getTypeLabel(doc.file_type)}</div>
                                <div className="document-info">
                                    <h3>{doc.title}</h3>
                                    <div className="document-meta">
                                        {doc.uploader_name} — {formatDate(doc.created_at)} — {formatFileSize(doc.file_size)}
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state"><p>Aucun document pour le moment.</p></div>
                )}
            </div>
        </div>
    );
}
