import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { documentService } from '../services/documentService';
import { useFetch } from '../hooks/useFetch';
import { usePermissions } from '../hooks/usePermissions';
import DocumentCard from '../components/documents/DocumentCard';
import Pagination from '../components/common/Pagination';

export default function DocumentsPage() {
    const [page, setPage] = useState(1);
    const { can } = usePermissions();
    const { data: response, loading, error } = useFetch(
        () => documentService.getAll({ page, per_page: 20 }), [page]
    );

    const documents = response?.data || response || [];
    const pagination = response?.pagination;

    return (
        <div>
            <div className="page-header">
                <h1>Documents</h1>
                <div className="page-actions">
                    {can('upload') && (
                        <Link to="/upload" className="btn btn-primary">Televerser</Link>
                    )}
                </div>
            </div>

            {loading && <p>Chargement...</p>}
            {error && <p className="alert alert-error">{error}</p>}

            {!loading && documents.length === 0 && (
                <div className="empty-state"><p>Aucun document.</p></div>
            )}

            <div className="document-grid">
                {documents.map((doc) => (
                    <DocumentCard key={doc.id} document={doc} />
                ))}
            </div>

            {pagination && (
                <Pagination page={pagination.page} totalPages={pagination.total_pages} onPageChange={setPage} />
            )}
        </div>
    );
}
