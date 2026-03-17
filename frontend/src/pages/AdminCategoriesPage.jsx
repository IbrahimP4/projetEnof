import React, { useState } from 'react';
import { categoryService } from '../services/categoryService';
import { useFetch } from '../hooks/useFetch';
import { useToast } from '../context/ToastContext';
import ConfirmModal from '../components/common/ConfirmModal';

export default function AdminCategoriesPage() {
    const { data, loading, error, setData } = useFetch(() => categoryService.getAll(), []);
    const categories = Array.isArray(data) ? data : [];
    const [newName, setNewName] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const { addToast } = useToast();

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!newName.trim()) return;
        setSubmitting(true);
        try {
            const cat = await categoryService.create(newName.trim());
            setData([...categories, cat]);
            setNewName('');
            addToast('success', 'Categorie creee.');
        } catch (err) {
            addToast('error', err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpdate = async (id) => {
        if (!editName.trim()) return;
        try {
            const updated = await categoryService.update(id, editName.trim());
            setData(categories.map(c => c.id === id ? updated : c));
            setEditingId(null);
            addToast('success', 'Categorie modifiee.');
        } catch (err) {
            addToast('error', err.message);
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            await categoryService.delete(deleteTarget.id);
            setData(categories.filter(c => c.id !== deleteTarget.id));
            addToast('success', 'Categorie supprimee.');
        } catch (err) {
            addToast('error', err.message);
        }
        setDeleteTarget(null);
    };

    if (loading) return <p>Chargement...</p>;
    if (error) return <div className="alert alert-error">{error}</div>;

    return (
        <div>
            <div className="page-header">
                <h1>Gestion des categories</h1>
            </div>

            <ConfirmModal
                open={!!deleteTarget}
                title="Supprimer cette categorie ?"
                message={`La categorie "${deleteTarget?.name}" sera supprimee. Les documents associes ne seront pas supprimes.`}
                confirmLabel="Supprimer"
                danger={true}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTarget(null)}
            />

            <form className="inline-create-form" onSubmit={handleCreate}>
                <span className="inline-create-icon">&#127991;</span>
                <input
                    type="text"
                    className="inline-create-input"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Nom de la nouvelle categorie..."
                />
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? 'Creation...' : 'Creer'}
                </button>
            </form>

            {categories.length === 0 ? (
                <div className="empty-state"><p>Aucune categorie.</p></div>
            ) : (
                <div className="detail-section">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nom</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {categories.map((cat) => (
                                <tr key={cat.id}>
                                    <td>{cat.id}</td>
                                    <td>
                                        {editingId === cat.id ? (
                                            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                                <input
                                                    type="text"
                                                    value={editName}
                                                    onChange={(e) => setEditName(e.target.value)}
                                                    className="folder-rename-input"
                                                    autoFocus
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') handleUpdate(cat.id);
                                                        if (e.key === 'Escape') setEditingId(null);
                                                    }}
                                                />
                                                <button className="btn btn-sm btn-primary" onClick={() => handleUpdate(cat.id)}>&#10003;</button>
                                                <button className="btn btn-sm" onClick={() => setEditingId(null)}>&#10005;</button>
                                            </div>
                                        ) : (
                                            <span className="tag">{cat.name}</span>
                                        )}
                                    </td>
                                    <td>
                                        <div className="actions">
                                            <button
                                                className="btn btn-sm"
                                                onClick={() => { setEditingId(cat.id); setEditName(cat.name); }}
                                            >
                                                Modifier
                                            </button>
                                            <button
                                                className="btn btn-sm btn-danger"
                                                onClick={() => setDeleteTarget({ id: cat.id, name: cat.name })}
                                            >
                                                Supprimer
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
