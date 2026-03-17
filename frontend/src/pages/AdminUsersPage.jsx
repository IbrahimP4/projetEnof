import React, { useState } from 'react';
import { api } from '../services/api';
import { useFetch } from '../hooks/useFetch';
import { formatDate } from '../utils/format';
import { useToast } from '../context/ToastContext';
import { useSort } from '../hooks/useSort';
import Pagination from '../components/common/Pagination';
import SortableHeader from '../components/common/SortableHeader';
import ConfirmModal from '../components/common/ConfirmModal';

export default function AdminUsersPage() {
    const [page, setPage] = useState(1);
    const { data: response, loading, setData: setResponse } = useFetch(
        () => api.get(`/admin/users?page=${page}&per_page=20`), [page]
    );
    const [showForm, setShowForm] = useState(false);
    const { addToast } = useToast();
    const { sortKey, sortDirection, requestSort, sortData } = useSort('id', 'desc');
    const [deleteTarget, setDeleteTarget] = useState(null);

    const users = response?.data || response || [];
    const pagination = response?.pagination;

    const [form, setForm] = useState({ name: '', email: '', password: '', role_id: 3 });

    const resetForm = () => {
        setForm({ name: '', email: '', password: '', role_id: 3 });
        setShowForm(false);
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            const newUser = await api.post('/admin/users', form);
            setResponse((prev) => ({
                ...prev,
                data: [newUser, ...(prev?.data || [])],
            }));
            addToast('success', 'Utilisateur cree avec succes.');
            resetForm();
        } catch (err) {
            addToast('error', err.message);
        }
    };

    const handleRoleChange = async (userId, roleId) => {
        try {
            const updated = await api.put(`/admin/users/${userId}`, { role_id: parseInt(roleId) });
            setResponse((prev) => ({
                ...prev,
                data: (prev?.data || []).map((u) => (u.id === userId ? updated : u)),
            }));
            addToast('success', 'Role modifie.');
        } catch (err) {
            addToast('error', err.message);
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            await api.delete(`/admin/users/${deleteTarget.id}`);
            setResponse((prev) => ({
                ...prev,
                data: (prev?.data || []).filter((u) => u.id !== deleteTarget.id),
            }));
            addToast('success', 'Utilisateur supprime.');
        } catch (err) {
            addToast('error', err.message);
        }
        setDeleteTarget(null);
    };

    if (loading) return <p>Chargement...</p>;

    const sortedUsers = sortData(users);

    return (
        <div>
            <div className="page-header">
                <h1>Gestion des utilisateurs</h1>
                <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                    {showForm ? 'Annuler' : 'Nouvel utilisateur'}
                </button>
            </div>

            <ConfirmModal
                open={!!deleteTarget}
                title="Supprimer cet utilisateur ?"
                message={`L'utilisateur "${deleteTarget?.name}" sera supprime. Ses documents seront reassignes a l'administrateur.`}
                confirmLabel="Supprimer"
                danger={true}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTarget(null)}
            />

            {showForm && (
                <div className="panel" style={{ marginBottom: '1.5rem' }}>
                    <h2>Creer un utilisateur</h2>
                    <form className="form" onSubmit={handleCreate}>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Nom</label>
                                <input type="text" required value={form.name}
                                       onChange={(e) => setForm({ ...form, name: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input type="email" required value={form.email}
                                       onChange={(e) => setForm({ ...form, email: e.target.value })} />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Mot de passe</label>
                                <input type="password" required minLength={8} value={form.password}
                                       onChange={(e) => setForm({ ...form, password: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Role</label>
                                <select value={form.role_id}
                                        onChange={(e) => setForm({ ...form, role_id: parseInt(e.target.value) })}>
                                    <option value={3}>Viewer</option>
                                    <option value={2}>Editor</option>
                                    <option value={1}>Admin</option>
                                </select>
                            </div>
                        </div>
                        <button type="submit" className="btn btn-primary">Creer</button>
                    </form>
                </div>
            )}

            <table className="data-table">
                <thead>
                    <tr>
                        <SortableHeader label="ID" sortKey="id" currentSortKey={sortKey} sortDirection={sortDirection} onSort={requestSort} />
                        <SortableHeader label="Nom" sortKey="name" currentSortKey={sortKey} sortDirection={sortDirection} onSort={requestSort} />
                        <SortableHeader label="Email" sortKey="email" currentSortKey={sortKey} sortDirection={sortDirection} onSort={requestSort} />
                        <SortableHeader label="Role" sortKey="role_name" currentSortKey={sortKey} sortDirection={sortDirection} onSort={requestSort} />
                        <SortableHeader label="Inscrit le" sortKey="created_at" currentSortKey={sortKey} sortDirection={sortDirection} onSort={requestSort} />
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {sortedUsers.map((user) => (
                        <tr key={user.id}>
                            <td>{user.id}</td>
                            <td>{user.name}</td>
                            <td>{user.email}</td>
                            <td>
                                <select value={user.role_id}
                                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                                        className="role-select">
                                    <option value={1}>Admin</option>
                                    <option value={2}>Editor</option>
                                    <option value={3}>Viewer</option>
                                </select>
                            </td>
                            <td>{formatDate(user.created_at)}</td>
                            <td>
                                <button className="btn btn-sm btn-danger"
                                        onClick={() => setDeleteTarget({ id: user.id, name: user.name })}>
                                    Supprimer
                                </button>
                            </td>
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
