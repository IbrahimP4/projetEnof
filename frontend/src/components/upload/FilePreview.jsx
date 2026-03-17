import React, { useMemo } from 'react';
import { formatFileSize } from '../../utils/format';

export default function FilePreview({ file, onRemove }) {
    if (!file) return null;

    const isImage = file.type.startsWith('image/');
    const thumbUrl = useMemo(() => isImage ? URL.createObjectURL(file) : null, [file, isImage]);

    const ext = file.name.split('.').pop()?.toUpperCase() || '?';

    return (
        <div className="file-preview">
            {isImage && thumbUrl ? (
                <img src={thumbUrl} alt={file.name} className="file-preview-thumb" />
            ) : (
                <div className="file-preview-icon">{ext}</div>
            )}
            <div className="file-preview-info">
                <strong>{file.name}</strong>
                <span>{formatFileSize(file.size)}</span>
            </div>
            <button className="btn btn-sm btn-danger" onClick={onRemove}>Retirer</button>
        </div>
    );
}
