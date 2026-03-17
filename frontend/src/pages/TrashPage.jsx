import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { documentService } from '../services/documentService';
import { useToast } from '../context/ToastContext';
import { formatFileSize, formatDate } from '../utils/format';
import ConfirmModal from '../components/common/ConfirmModal';

export default function TrashPage() {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [confirmAction, setConfirmAction] = useState(null);
    const { addToast } = useToast();

    const fetchTrash = async () => {
        try {
            const data = await documentService.getTrash();
            setDocuments(Array.isArray(data) ? data : []);
        } catch {
            addToast('error', 'Erreur lors du chargement de la corbeille.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchTrash(); }, []);

    const handleRestore = async (doc) => {
        try {
            await documentService.restore(doc.id);
            setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
            addToast('success', `"${doc.title}" restaure avec succes.`);
        } catch {
            addToast('error', 'Erreur lors de la restauration.');
        }
    };

    const handlePermanentDelete = async (doc) => {
        try {
            await documentService.permanentDelete(doc.id);
            setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
            addToast('success', `"${doc.title}" supprime definitivement.`);
        } catch {
            addToast('error', 'Erreur lors de la suppression.');
        }
        setConfirmAction(null);
    };

    if (loading) return <p>Chargement...</p>;

    return (
        <div>
            <div className="page-header">
                <h1>Corbeille</h1>
            </div>

            {documents.length === 0 ? (
                <div className="empty-state">
                    <p>La corbeille est vide.</p>
                </div>
            ) : (
                <div className="document-grid">
                    {documents.map((doc) => (
                        <div key={doc.id} className="document-card trash-card">
                            <div className="document-icon doc-default">
                                {doc.file_path?.split('.').pop()?.toUpperCase()?.slice(0, 4) || 'DOC'}
                            </div>
                            <div className="document-info">
                                <h3>{doc.title}</h3>
                                <div className="document-meta">
                                    {formatFileSize(doc.file_size)} &bull; Supprime le {formatDate(doc.deleted_at)}
                                </div>
                            </div>
                            <div className="trash-actions">
                                <button className="btn btn-sm btn-success" onClick={() => handleRestore(doc)}>
                                    Restaurer
                                </button>
                                <button className="btn btn-sm btn-danger" onClick={() => setConfirmAction(doc)}>
                                    Supprimer
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <ConfirmModal
                open={!!confirmAction}
                title="Suppression definitive"
                message={`Le document "${confirmAction?.title}" sera supprime definitivement. Cette action est irreversible.`}
                confirmLabel="Supprimer definitivement"
                danger={true}
                onConfirm={() => handlePermanentDelete(confirmAction)}
                onCancel={() => setConfirmAction(null)}
            />
        </div>
    );
}
