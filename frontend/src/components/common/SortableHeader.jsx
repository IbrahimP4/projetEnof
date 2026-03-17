import React from 'react';

export default function SortableHeader({ label, sortKey, currentSortKey, sortDirection, onSort }) {
    const active = sortKey === currentSortKey;
    const arrow = active ? (sortDirection === 'asc' ? ' \u25B2' : ' \u25BC') : '';

    return (
        <th className="sortable-header" onClick={() => onSort(sortKey)}>
            {label}
            <span className="sort-indicator">{arrow}</span>
        </th>
    );
}
