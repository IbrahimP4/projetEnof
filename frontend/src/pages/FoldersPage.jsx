import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { folderService } from '../services/folderService';
import { useFetch } from '../hooks/useFetch';
import { usePermissions } from '../hooks/usePermissions';
import FolderCard from '../components/folders/FolderCard';
import DocumentCard from '../components/documents/DocumentCard';
import Breadcrumb from '../components/common/Breadcrumb';
import ConfirmModal from '../components/common/ConfirmModal';
import { useToast } from '../context/ToastContext';

export default function FoldersPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { can, isAdmin } = usePermissions();
    const { addToast } = useToast();

    const { data, loading, setData } = useFetch(
        () => id ? folderService.getById(id) : folderService.getAll(),
        [id]
    );

    // Create folder state
    const [showCreate, setShowCreate] = useState(false);
    const [newFolderName, setNewFolderName] = useState('');
    const [creating, setCreating] = useState(false);

    // Rename folder state
    const [renamingId, setRenamingId] = useState(null);
    const [renameValue, setRenameValue] = useState('');

    // Delete confirmation state
    const [deleteTarget, setDeleteTarget] = useState(null); // { id, name, isCurrent }

    const folders = id ? (data?.folders || []) : (Array.isArray(data) ? data : (data?.folders || []));
    const documents = id ? (data?.documents || []) : (Array.isArray(data) ? [] : (data?.documents || []));
    const breadcrumb = data?.breadcrumb || [];
    const folder = data?.folder;

    const canManage = isAdmin || can('manage_folders');

    const handleCreateFolder = async (e) => {
        e.preventDefault();
        if (!newFolderName.trim()) return;

        setCreating(true);
        try {
            const created = await folderService.create({
                name: newFolderName.trim(),
                parent_id: id || null,
            });
            if (id) {
                setData({ ...data, folders: [...folders, created] });
            } else {
                setData(Array.isArray(data) ? [...data, created] : { ...data, folders: [...folders, created] });
            }
            setNewFolderName('');
            setShowCreate(false);
            addToast('success', `Dossier "${created.name}" cree.`);
        } catch (err) {
            addToast('error', err.message);
        } finally {
            setCreating(false);
        }
    };

    const handleRename = async (folderId) => {
        if (!renameValue.trim()) return;
        try {
            const updated = await folderService.rename(folderId, renameValue.trim());
            const updatedFolders = folders.map((f) =>
                f.id === folderId ? { ...f, name: updated.name || renameValue.trim() } : f
            );
            if (id) {
                setData({ ...data, folders: updatedFolders });
            } else {
                setData(Array.isArray(data) ? updatedFolders : { ...data, folders: updatedFolders });
            }
            setRenamingId(null);
            setRenameValue('');
            addToast('success', 'Dossier renomme.');
        } catch (err) {
            addToast('error', err.message);
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            await folderService.delete(deleteTarget.id);
            if (deleteTarget.isCurrent) {
                addToast('success', `Dossier "${deleteTarget.name}" supprime.`);
                navigate(folder?.parent_id ? `/folders/${folder.parent_id}` : '/folders');
            } else {
                const updatedFolders = folders.filter((f) => f.id !== deleteTarget.id);
                if (id) {
                    setData({ ...data, folders: updatedFolders });
                } else {
                    setData(Array.isArray(data) ? updatedFolders : { ...data, folders: updatedFolders });
                }
                addToast('success', `Dossier "${deleteTarget.name}" supprime.`);
            }
        } catch (err) {
            addToast('error', err.message);
        }
        setDeleteTarget(null);
    };

    return (
        <div>
            <div className="page-header">
                <h1>{folder?.name || (id ? 'Dossier' : 'Dossiers')}</h1>
                <div className="page-actions">
                    {canManage && (
                        <button
                            className="btn btn-primary"
                            onClick={() => setShowCreate(!showCreate)}
                        >
                            {showCreate ? 'Annuler' : '+ Nouveau dossier'}
                        </button>
                    )}
                    {canManage && id && folder && (
                        <button className="btn btn-danger"
                                onClick={() => setDeleteTarget({ id: parseInt(id), name: folder.name, isCurrent: true })}>
                            Supprimer ce dossier
                        </button>
                    )}
                </div>
            </div>

            <ConfirmModal
                open={!!deleteTarget}
                title={`Supprimer "${deleteTarget?.name}" ?`}
                message={deleteTarget?.isCurrent
                    ? 'Ce dossier et tout son contenu seront supprimes definitivement.'
                    : `Le dossier "${deleteTarget?.name}" sera supprime.`}
                confirmLabel="Supprimer"
                danger={true}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTarget(null)}
            />

            {id && <Breadcrumb items={breadcrumb} />}

            {showCreate && (
                <form className="inline-create-form" onSubmit={handleCreateFolder}>
                    <span className="inline-create-icon">&#128193;</span>
                    <input
                        type="text"
                        placeholder="Nom du nouveau dossier..."
                        value={newFolderName}
                        onChange={(e) => setNewFolderName(e.target.value)}
                        autoFocus
                        required
                        className="inline-create-input"
                    />
                    <button type="submit" className="btn btn-primary" disabled={creating}>
                        {creating ? 'Creation...' : 'Creer'}
                    </button>
                </form>
            )}

            {loading && <p>Chargement...</p>}

            {folders.length > 0 && (
                <div className="folder-grid">
                    {folders.map((f) => (
                        <div key={f.id} className="folder-card-wrapper">
                            {renamingId === f.id ? (
                                <div className="folder-card folder-card-renaming">
                                    <form onSubmit={(e) => { e.preventDefault(); handleRename(f.id); }}
                                          className="folder-rename-form">
                                        <input
                                            type="text"
                                            value={renameValue}
                                            onChange={(e) => setRenameValue(e.target.value)}
                                            autoFocus
                                            className="folder-rename-input"
                                        />
                                        <button type="submit" className="btn btn-small btn-primary">OK</button>
                                        <button type="button" className="btn btn-small"
                                                onClick={() => setRenamingId(null)}>&#10005;</button>
                                    </form>
                                </div>
                            ) : (
                                <>
                                    <FolderCard folder={f} />
                                    {canManage && (
                                        <div className="folder-actions">
                                            <button
                                                className="btn-icon"
                                                title="Renommer"
                                                onClick={() => {
                                                    setRenamingId(f.id);
                                                    setRenameValue(f.name);
                                                }}
                                            >&#9998;</button>
                                            <button
                                                className="btn-icon btn-icon-danger"
                                                title="Supprimer"
                                                onClick={() => setDeleteTarget({ id: f.id, name: f.name, isCurrent: false })}
                                            >&#128465;</button>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {documents.length > 0 && (
                <>
                    <h2 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Documents ({documents.length})</h2>
                    <div className="document-grid">
                        {documents.map((doc) => (
                            <DocumentCard key={doc.id} document={doc} />
                        ))}
                    </div>
                </>
            )}

            {!loading && folders.length === 0 && documents.length === 0 && (
                <div className="empty-state">
                    <p>{id ? 'Ce dossier est vide.' : 'Aucun dossier. Creez-en un !'}</p>
                </div>
            )}
        </div>
    );
}
