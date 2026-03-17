import React from 'react';
import { Link } from 'react-router-dom';
import { formatFileSize } from '../../utils/format';

function getDocTypeClass(mimeType, ext) {
    if (!mimeType && !ext) return 'doc-default';
    const m = (mimeType || '').toLowerCase();
    const e = (ext || '').toLowerCase();
    if (m.includes('pdf') || e === 'pdf') return 'doc-pdf';
    if (m.includes('image') || ['jpg','jpeg','png','gif','svg','webp'].includes(e)) return 'doc-img';
    if (m.includes('word') || m.includes('document') || ['doc','docx'].includes(e)) return 'doc-doc';
    if (m.includes('sheet') || m.includes('excel') || ['xls','xlsx','csv'].includes(e)) return 'doc-xls';
    if (m.includes('presentation') || m.includes('powerpoint') || ['ppt','pptx'].includes(e)) return 'doc-ppt';
    return 'doc-default';
}

export default function DocumentCard({ document }) {
    const extension = document.file_path?.split('.').pop()?.toUpperCase() || '?';
    const typeClass = getDocTypeClass(document.file_type, extension.toLowerCase());

    return (
        <div className="document-card">
            <div className={`document-icon ${typeClass}`}>{extension}</div>
            <div className="document-info">
                <h3><Link to={`/documents/${document.id}`}>{document.title}</Link></h3>
                <p className="document-meta">
                    {document.uploader_name} — {new Date(document.created_at).toLocaleDateString('fr-FR')} — {formatFileSize(document.file_size)}
                </p>
                {document.description && (
                    <p className="document-desc">{document.description.substring(0, 100)}</p>
                )}
            </div>
        </div>
    );
}
