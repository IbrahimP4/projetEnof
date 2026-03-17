import React, { useState } from 'react';
import { api } from '../services/api';
import { useFetch } from '../hooks/useFetch';
import { formatDate } from '../utils/format';
import { useSort } from '../hooks/useSort';
import Pagination from '../components/common/Pagination';
import SortableHeader from '../components/common/SortableHeader';

export default function AdminLogsPage() {
    const [page, setPage] = useState(1);
    const { data: response, loading } = useFetch(
        () => api.get(`/admin/logs?page=${page}&per_page=30`), [page]
    );
    const [filter, setFilter] = useState('');
    const { sortKey, sortDirection, requestSort, sortData } = useSort('created_at', 'desc');

    if (loading) return <p>Chargement...</p>;

    const logs = response?.data || response || [];
    const pagination = response?.pagination;

    const filteredLogs = logs.filter((log) => {
        if (!filter) return true;
        const search = filter.toLowerCase();
        return (
            log.user_name.toLowerCase().includes(search) ||
            log.action.toLowerCase().includes(search) ||
            log.target_type.toLowerCase().includes(search)
        );
    });

    const sortedLogs = sortData(filteredLogs);

    const actionLabels = {
        login: 'Connexion',
        logout: 'Déconnexion',
        register: 'Inscription',
        upload: 'Upload',
        download: 'Téléchargement',
        view: 'Consultation',
        edit: 'Modification',
        delete: 'Suppression',
        create: 'Création',
        rename: 'Renommage',
        new_version: 'Nouvelle version',
        create_user: 'Création utilisateur',
        edit_user: 'Modification utilisateur',
        delete_user: 'Suppression utilisateur',
    };

    return (
        <div>
            <div className="page-header">
                <h1>Journal d'activité</h1>
                <span className="badge badge-viewer">{filteredLogs.length} entrées</span>
            </div>

            <div className="search-bar" style={{ marginBottom: '1rem' }}>
                <input
                    type="text"
                    placeholder="Filtrer par utilisateur, action, type..."
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                />
            </div>

            <table className="data-table">
                <thead>
                    <tr>
                        <SortableHeader label="Date" sortKey="created_at" currentSortKey={sortKey} sortDirection={sortDirection} onSort={requestSort} />
                        <SortableHeader label="Utilisateur" sortKey="user_name" currentSortKey={sortKey} sortDirection={sortDirection} onSort={requestSort} />
                        <SortableHeader label="Action" sortKey="action" currentSortKey={sortKey} sortDirection={sortDirection} onSort={requestSort} />
                        <th>Cible</th>
                    </tr>
                </thead>
                <tbody>
                    {sortedLogs.map((log) => (
                        <tr key={log.id}>
                            <td>{formatDate(log.created_at)}</td>
                            <td><strong>{log.user_name}</strong></td>
                            <td>
                                <span className={`log-badge log-${log.action}`}>
                                    {actionLabels[log.action] || log.action}
                                </span>
                            </td>
                            <td>{log.target_type} #{log.target_id}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {pagination && (
                <Pagination page={pagination.page} totalPages={pagination.total_pages} onPageChange={setPage} />
            )}
        </div>
    );
}
