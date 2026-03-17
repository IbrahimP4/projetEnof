import React from 'react';

export default function Pagination({ page, totalPages, onPageChange }) {
    if (!totalPages || totalPages <= 1) return null;

    const getPages = () => {
        const pages = [];
        const delta = 1;
        const left = Math.max(2, page - delta);
        const right = Math.min(totalPages - 1, page + delta);

        pages.push(1);
        if (left > 2) pages.push('...');
        for (let i = left; i <= right; i++) pages.push(i);
        if (right < totalPages - 1) pages.push('...');
        if (totalPages > 1) pages.push(totalPages);

        return pages;
    };

    return (
        <nav className="pagination">
            <button
                className="btn btn-sm"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
            >
                &laquo; Précédent
            </button>
            {getPages().map((p, i) =>
                p === '...' ? (
                    <span key={`dots-${i}`} className="pagination-dots">...</span>
                ) : (
                    <button
                        key={p}
                        className={`btn btn-sm ${p === page ? 'btn-primary' : ''}`}
                        onClick={() => onPageChange(p)}
                    >
                        {p}
                    </button>
                )
            )}
            <button
                className="btn btn-sm"
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
            >
                Suivant &raquo;
            </button>
        </nav>
    );
}
