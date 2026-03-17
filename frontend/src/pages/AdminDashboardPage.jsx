import React from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useFetch } from '../hooks/useFetch';
import { formatFileSize, formatDate } from '../utils/format';
import {
    Chart as ChartJS,
    ArcElement,
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';
import { Doughnut, Bar, Line } from 'react-chartjs-2';

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Tooltip, Legend, Filler);

const CHART_COLORS = ['#1a56db', '#dc2626', '#16a34a', '#d97706', '#9333ea', '#0891b2'];

function exportFile(endpoint, filename) {
    const token = localStorage.getItem('ged_token');
    fetch(`/api${endpoint}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
        .then((res) => {
            if (!res.ok) throw new Error('Erreur export');
            return res.blob();
        })
        .then((blob) => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        })
        .catch(() => alert('Erreur lors de l\'export'));
}

export default function AdminDashboardPage() {
    const { data: stats, loading } = useFetch(() => api.get('/admin/stats'), []);
    const { data: logs } = useFetch(() => api.get('/admin/logs'), []);
    const { data: users } = useFetch(() => api.get('/admin/users'), []);

    if (loading) return <p>Chargement...</p>;

    const recentLogs = (logs?.data || logs || []).slice(0, 10);
    const usersList = (users?.data || users || []).slice(0, 5);

    const actionLabels = {
        login: 'Connexion',
        logout: 'Deconnexion',
        register: 'Inscription',
        upload: 'Televersement',
        download: 'Telechargement',
        edit: 'Modification',
        delete: 'Suppression',
        view: 'Consultation',
        new_version: 'Nouvelle version',
        restore: 'Restauration',
        create_user: 'Creation utilisateur',
        edit_user: 'Modification utilisateur',
        delete_user: 'Suppression utilisateur',
        create_category: 'Creation categorie',
        edit_category: 'Modification categorie',
        delete_category: 'Suppression categorie',
        change_password: 'Changement MDP',
    };

    // Chart data
    const docsByType = stats?.docs_by_type || [];
    const activityByDay = stats?.activity_by_day || [];
    const uploadsByMonth = stats?.uploads_by_month || [];

    const doughnutData = {
        labels: docsByType.map((d) => d.type_label),
        datasets: [{
            data: docsByType.map((d) => d.count),
            backgroundColor: CHART_COLORS.slice(0, docsByType.length),
            borderWidth: 2,
            borderColor: 'white',
            hoverOffset: 6,
        }],
    };

    const doughnutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: 'bottom', labels: { padding: 16, usePointStyle: true, font: { size: 12 } } },
        },
        cutout: '65%',
    };

    const monthLabels = {
        '01': 'Jan', '02': 'Fev', '03': 'Mar', '04': 'Avr', '05': 'Mai', '06': 'Juin',
        '07': 'Juil', '08': 'Aout', '09': 'Sep', '10': 'Oct', '11': 'Nov', '12': 'Dec',
    };

    const lineData = {
        labels: uploadsByMonth.map((d) => {
            const [, m] = d.month.split('-');
            return monthLabels[m] || m;
        }),
        datasets: [{
            label: 'Documents uploades',
            data: uploadsByMonth.map((d) => d.count),
            borderColor: '#1a56db',
            backgroundColor: 'rgba(26, 86, 219, 0.1)',
            fill: true,
            tension: 0.4,
            pointRadius: 4,
            pointHoverRadius: 6,
        }],
    };

    const lineOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
        },
        scales: {
            y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: 'rgba(0,0,0,0.04)' } },
            x: { grid: { display: false } },
        },
    };

    const dayLabels = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
    const barData = {
        labels: activityByDay.map((d) => {
            const date = new Date(d.day);
            return dayLabels[date.getDay()] + ' ' + date.getDate();
        }),
        datasets: [{
            label: 'Actions',
            data: activityByDay.map((d) => d.count),
            backgroundColor: 'rgba(26, 86, 219, 0.7)',
            borderRadius: 6,
            borderSkipped: false,
        }],
    };

    const barOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
        },
        scales: {
            y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: 'rgba(0,0,0,0.04)' } },
            x: { grid: { display: false } },
        },
    };

    return (
        <div>
            <div className="page-header">
                <h1>Tableau de bord administrateur</h1>
                <div className="page-actions">
                    <button className="btn btn-sm"
                            onClick={() => exportFile('/admin/export/documents?format=csv', `documents_${new Date().toISOString().split('T')[0]}.csv`)}>
                        Exporter Documents CSV
                    </button>
                    <button className="btn btn-sm"
                            onClick={() => exportFile('/admin/export/logs', `logs_${new Date().toISOString().split('T')[0]}.csv`)}>
                        Exporter Logs CSV
                    </button>
                </div>
            </div>

            {stats && (
                <>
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
                        <div className="stat-card">
                            <div className="stat-value">{stats.logs}</div>
                            <div className="stat-label">Actions enregistrees</div>
                        </div>
                    </div>

                    <div className="charts-grid">
                        <div className="detail-section">
                            <h2>Types de documents</h2>
                            <div className="chart-container">
                                {docsByType.length > 0 ? (
                                    <Doughnut data={doughnutData} options={doughnutOptions} />
                                ) : (
                                    <p style={{ textAlign: 'center', color: 'var(--gray-400)', paddingTop: '3rem' }}>Aucun document</p>
                                )}
                            </div>
                        </div>

                        <div className="detail-section">
                            <h2>Uploads par mois</h2>
                            <div className="chart-container">
                                {uploadsByMonth.length > 0 ? (
                                    <Line data={lineData} options={lineOptions} />
                                ) : (
                                    <p style={{ textAlign: 'center', color: 'var(--gray-400)', paddingTop: '3rem' }}>Aucune donnee</p>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="detail-section" style={{ marginBottom: '1.5rem' }}>
                        <h2>Activite des 7 derniers jours</h2>
                        <div className="chart-container">
                            {activityByDay.length > 0 ? (
                                <Bar data={barData} options={barOptions} />
                            ) : (
                                <p style={{ textAlign: 'center', color: 'var(--gray-400)', paddingTop: '3rem' }}>Aucune activite</p>
                            )}
                        </div>
                    </div>
                </>
            )}

            <div className="admin-panels">
                <div className="panel">
                    <div className="panel-header">
                        <h2>Utilisateurs</h2>
                        <Link to="/admin/users" className="btn btn-sm">Gerer</Link>
                    </div>
                    <table className="data-table">
                        <thead>
                            <tr><th>Nom</th><th>Role</th><th>Inscrit le</th></tr>
                        </thead>
                        <tbody>
                            {usersList.map((user) => (
                                <tr key={user.id}>
                                    <td>{user.name}</td>
                                    <td><span className={`badge badge-${user.role_name}`}>{user.role_name}</span></td>
                                    <td>{formatDate(user.created_at)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="panel">
                    <div className="panel-header">
                        <h2>Activite recente</h2>
                        <Link to="/admin/logs" className="btn btn-sm">Tout voir</Link>
                    </div>
                    <table className="data-table">
                        <thead>
                            <tr><th>Utilisateur</th><th>Action</th><th>Date</th></tr>
                        </thead>
                        <tbody>
                            {recentLogs.map((log) => (
                                <tr key={log.id}>
                                    <td>{log.user_name}</td>
                                    <td>
                                        <span className={`log-badge log-${log.action}`}>
                                            {actionLabels[log.action] || log.action}
                                        </span>
                                    </td>
                                    <td>{formatDate(log.created_at)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
