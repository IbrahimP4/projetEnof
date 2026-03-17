import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { documentService } from '../services/documentService';
import { useFetch } from '../hooks/useFetch';
import { usePermissions } from '../hooks/usePermissions';
import { formatFileSize, formatDate } from '../utils/format';
import { useToast } from '../context/ToastContext';
import ConfirmModal from '../components/common/ConfirmModal';

/**
 * Fetch a file via the API (with Bearer token) and return a blob URL.
 */
function useAuthBlob(documentId) {
    const [blobUrl, setBlobUrl] = useState(null);
    const [blobLoading, setBlobLoading] = useState(true);

    useEffect(() => {
        if (!documentId) return;
        let revoked = false;

        const token = localStorage.getItem('ged_token');
        fetch(`/api/documents/${documentId}/download`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
        })
            .then((res) => {
                if (!res.ok) throw new Error('Erreur de chargement');
                return res.blob();
            })
            .then((blob) => {
                if (!revoked) {
                    setBlobUrl(URL.createObjectURL(blob));
                }
            })
            .catch(() => {
                if (!revoked) setBlobUrl(null);
            })
            .finally(() => {
                if (!revoked) setBlobLoading(false);
            });

        return () => {
            revoked = true;
            setBlobUrl((prev) => {
                if (prev) URL.revokeObjectURL(prev);
                return null;
            });
        };
    }, [documentId]);

    return { blobUrl, blobLoading };
}

function DocumentPreview({ document }) {
    const { blobUrl, blobLoading } = useAuthBlob(document.id);

    const isImage = document.file_type?.startsWith('image/');
    const isPdf = document.file_type === 'application/pdf';

    if (!isImage && !isPdf) {
        return (
            <div className="preview-placeholder">
                <div className="preview-icon">
                    {document.file_path?.split('.').pop()?.toUpperCase()}
                </div>
                <p>Apercu non disponible pour ce type de fichier</p>
            </div>
        );
    }

    if (blobLoading) {
        return <div className="preview-placeholder"><p>Chargement de l'apercu...</p></div>;
    }

    if (!blobUrl) {
        return <div className="preview-placeholder"><p>Impossible de charger l'apercu.</p></div>;
    }

    if (isImage) {
        return (
            <div className="preview-container">
                <img src={blobUrl} alt={document.title} className="preview-image"
                     onError={(e) => { e.target.style.display = 'none'; }} />
            </div>
        );
    }

    if (isPdf) {
        return (
            <div className="preview-container">
                <iframe src={blobUrl} title={document.title} className="preview-pdf" />
            </div>
        );
    }

    return null;
}

export default function DocumentDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { can } = usePermissions();
    const { data: document, loading, setData: setDocument } = useFetch(() => documentService.getById(id), [id]);
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({});
    const [versionFile, setVersionFile] = useState(null);
    const [versionComment, setVersionComment] = useState('');
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const { addToast } = useToast();

    const handleToggleFavorite = async () => {
        try {
            const result = await documentService.toggleFavorite(id);
            setDocument((prev) => ({ ...prev, is_favorite: result.is_favorite }));
            addToast('success', result.is_favorite ? 'Ajoute aux favoris.' : 'Retire des favoris.');
        } catch (err) {
            addToast('error', err.message);
        }
    };

    const handleDownload = async () => {
        try {
            const token = localStorage.getItem('ged_token');
            const res = await fetch(`/api/documents/${id}/download`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            });
            if (!res.ok) throw new Error('Erreur de telechargement');
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const ext = document.file_path?.split('.').pop() || '';
            const a = window.document.createElement('a');
            a.href = url;
            a.download = `${document.title}${ext ? '.' + ext : ''}`;
            window.document.body.appendChild(a);
            a.click();
            window.document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (err) {
            addToast('error', err.message);
        }
    };

    const handleDelete = async () => {
        try {
            await documentService.delete(id);
            addToast('success', 'Document supprime.');
            navigate('/documents');
        } catch (err) {
            addToast('error', err.message);
        }
        setShowDeleteConfirm(false);
    };

    const handleEdit = async (e) => {
        e.preventDefault();
        try {
            const updated = await documentService.update(id, editForm);
            setDocument({ ...document, ...updated });
            setIsEditing(false);
            addToast('success', 'Document modifie.');
        } catch (err) {
            addToast('error', err.message);
        }
    };

    const handleAddVersion = async (e) => {
        e.preventDefault();
        if (!versionFile) return;

        const formData = new FormData();
        formData.append('file', versionFile);
        formData.append('comment', versionComment);

        try {
            await documentService.addVersion(id, formData);
            const refreshed = await documentService.getById(id);
            setDocument(refreshed);
            setVersionFile(null);
            setVersionComment('');
            addToast('success', 'Nouvelle version ajoutee.');
        } catch (err) {
            addToast('error', err.message);
        }
    };

    if (loading) return <p>Chargement...</p>;
    if (!document) return <p>Document non trouve.</p>;

    const versions = document.versions || [];
    const categories = document.categories || [];

    return (
        <div>
            <div className="page-header">
                <h1>{document.title}</h1>
                <div className="page-actions">
                    <button
                        className={`btn-icon favorite-btn ${document.is_favorite ? 'favorite-active' : ''}`}
                        onClick={handleToggleFavorite}
                        title={document.is_favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                    >
                        {document.is_favorite ? '\u2605' : '\u2606'}
                    </button>
                    {can('download') && (
                        <button className="btn btn-primary" onClick={handleDownload}>Telecharger</button>
                    )}
                    {can('edit') && (
                        <button className="btn" onClick={() => {
                            setEditForm({ title: document.title, description: document.description || '' });
                            setIsEditing(!isEditing);
                        }}>
                            {isEditing ? 'Annuler' : 'Modifier'}
                        </button>
                    )}
                    {can('delete') && (
                        <button className="btn btn-danger" onClick={() => setShowDeleteConfirm(true)}>Supprimer</button>
                    )}
                </div>
            </div>

            <ConfirmModal
                open={showDeleteConfirm}
                title="Supprimer ce document ?"
                message={`Le document "${document.title}" sera supprime definitivement avec toutes ses versions.`}
                confirmLabel="Supprimer"
                danger={true}
                onConfirm={handleDelete}
                onCancel={() => setShowDeleteConfirm(false)}
            />

            {isEditing && (
                <div className="panel" style={{ marginBottom: '1.5rem' }}>
                    <h2>Modifier le document</h2>
                    <form className="form" onSubmit={handleEdit}>
                        <div className="form-group">
                            <label>Titre</label>
                            <input type="text" value={editForm.title || ''}
                                   onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} required />
                        </div>
                        <div className="form-group">
                            <label>Description</label>
                            <textarea rows={3} value={editForm.description || ''}
                                      onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} />
                        </div>
                        <button type="submit" className="btn btn-primary">Enregistrer</button>
                    </form>
                </div>
            )}

            <div className="document-detail">
                <div className="detail-section">
                    <h2>Apercu</h2>
                    <DocumentPreview document={document} />
                </div>

                <div className="detail-section">
                    <h2>Informations</h2>
                    <table className="detail-table">
                        <tbody>
                            <tr><th>Type</th><td>{document.file_type}</td></tr>
                            <tr><th>Taille</th><td>{formatFileSize(document.file_size)}</td></tr>
                            <tr><th>Uploade par</th><td>{document.uploader_name}</td></tr>
                            <tr><th>Cree le</th><td>{formatDate(document.created_at)}</td></tr>
                            <tr><th>Modifie le</th><td>{formatDate(document.updated_at)}</td></tr>
                            {document.description && (
                                <tr><th>Description</th><td>{document.description}</td></tr>
                            )}
                            {document.folder_id && (
                                <tr><th>Dossier</th><td><Link to={`/folders/${document.folder_id}`}>Voir le dossier</Link></td></tr>
                            )}
                        </tbody>
                    </table>

                    {categories.length > 0 && (
                        <div className="tags" style={{ marginTop: '1rem' }}>
                            {categories.map((cat) => (
                                <span key={cat.id} className="tag">{cat.name}</span>
                            ))}
                        </div>
                    )}
                </div>

                <div className="detail-section">
                    <h2>Historique des versions ({versions.length})</h2>

                    {can('edit') && (
                        <form className="version-form" onSubmit={handleAddVersion}>
                            <div className="form-row" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                <input type="file" onChange={(e) => setVersionFile(e.target.files[0])} />
                                <input type="text" placeholder="Commentaire" value={versionComment}
                                       onChange={(e) => setVersionComment(e.target.value)}
                                       style={{ flex: 1, padding: '0.4rem', border: '1px solid #d1d5db', borderRadius: '6px' }} />
                                <button type="submit" className="btn btn-primary" disabled={!versionFile}>
                                    Ajouter
                                </button>
                            </div>
                        </form>
                    )}

                    <table className="data-table">
                        <thead>
                            <tr><th>Version</th><th>Par</th><th>Commentaire</th><th>Date</th></tr>
                        </thead>
                        <tbody>
                            {versions.map((v) => (
                                <tr key={v.id}>
                                    <td><strong>v{v.version_number}</strong></td>
                                    <td>{v.uploader_name}</td>
                                    <td>{v.comment}</td>
                                    <td>{formatDate(v.created_at)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
