import { useState, useCallback } from 'react';

export function useSort(defaultKey = null, defaultDir = 'asc') {
    const [sortKey, setSortKey] = useState(defaultKey);
    const [sortDirection, setSortDirection] = useState(defaultDir);

    const requestSort = useCallback((key) => {
        setSortDirection((prev) => (sortKey === key && prev === 'asc' ? 'desc' : 'asc'));
        setSortKey(key);
    }, [sortKey]);

    const sortData = useCallback((data) => {
        if (!sortKey || !data) return data || [];
        return [...data].sort((a, b) => {
            let aVal = a[sortKey];
            let bVal = b[sortKey];
            if (aVal == null) return 1;
            if (bVal == null) return -1;
            if (typeof aVal === 'string') {
                const cmp = aVal.localeCompare(bVal, 'fr', { sensitivity: 'base' });
                return sortDirection === 'asc' ? cmp : -cmp;
            }
            const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
            return sortDirection === 'asc' ? cmp : -cmp;
        });
    }, [sortKey, sortDirection]);

    return { sortKey, sortDirection, requestSort, sortData };
}
