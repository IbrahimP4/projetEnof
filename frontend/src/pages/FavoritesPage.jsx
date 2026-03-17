import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { documentService } from '../services/documentService';
import { useToast } from '../context/ToastContext';
import { formatFileSize, formatDate } from '../utils/format';

function getDocClass(fileType) {
    if (!fileType) return 'doc-default';
    if (fileType.includes('pdf')) return 'doc-pdf';
    if (fileType.startsWith('image/')) return 'doc-img';
    if (fileType.includes('word') || fileType.includes('document')) return 'doc-doc';
    if (fileType.includes('sheet') || fileType.includes('excel')) return 'doc-xls';
    if (fileType.includes('presentation') || fileType.includes('powerpoint')) return 'doc-ppt';
    return 'doc-default';
}

export default function FavoritesPage() {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const { addToast } = useToast();

    const fetchFavorites = async () => {
        try {
            const data = await documentService.getFavorites();
            setDocuments(Array.isArray(data) ? data : []);
        } catch {
            addToast('error', 'Erreur lors du chargement des favoris.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchFavorites(); }, []);

    const handleRemoveFavorite = async (doc) => {
        try {
            await documentService.toggleFavorite(doc.id);
            setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
            addToast('info', `"${doc.title}" retire des favoris.`);
        } catch {
            addToast('error', 'Erreur.');
        }
    };

    if (loading) return <p>Chargement...</p>;

    return (
        <div>
            <div className="page-header">
                <h1>Mes favoris</h1>
            </div>

            {documents.length === 0 ? (
                <div className="empty-state">
                    <p>Vous n'avez pas encore de favoris.</p>
                    <Link to="/documents" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                        Parcourir les documents
                    </Link>
                </div>
            ) : (
                <div className="document-grid">
                    {documents.map((doc) => (
                        <div key={doc.id} className="document-card">
                            <div className={`document-icon ${getDocClass(doc.file_type)}`}>
                                {doc.file_path?.split('.').pop()?.toUpperCase()?.slice(0, 4) || 'DOC'}
                            </div>
                            <div className="document-info">
                                <Link to={`/documents/${doc.id}`}>
                                    <h3>{doc.title}</h3>
                                </Link>
                                <div className="document-meta">
                                    {formatFileSize(doc.file_size)} &bull; {doc.uploader_name} &bull; {formatDate(doc.created_at)}
                                </div>
                            </div>
                            <button
                                className="btn-icon btn-icon-danger"
                                onClick={() => handleRemoveFavorite(doc)}
                                title="Retirer des favoris"
                            >
                                &#9733;
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
