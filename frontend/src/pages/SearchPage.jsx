import React, { useState, useEffect } from 'react';
import { documentService } from '../services/documentService';
import { categoryService } from '../services/categoryService';
import DocumentCard from '../components/documents/DocumentCard';
import Pagination from '../components/common/Pagination';

export default function SearchPage() {
    const [query, setQuery] = useState('');
    const [fileType, setFileType] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [results, setResults] = useState(null);
    const [pagination, setPagination] = useState(null);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        categoryService.getAll().then(setCategories).catch(() => {});
    }, []);

    const doSearch = async (searchPage = 1) => {
        setLoading(true);
        try {
            const params = { page: searchPage, per_page: 20 };
            if (query.trim()) params.q = query;
            if (fileType) params.type = fileType;
            if (categoryId) params.category = categoryId;
            if (dateFrom) params.date_from = dateFrom;
            if (dateTo) params.date_to = dateTo;

            const data = await documentService.search(params);
            setResults(data.data || data);
            setPagination(data.pagination || null);
            setPage(searchPage);
        } catch {
            setResults([]);
            setPagination(null);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        doSearch(1);
    };

    const handleReset = () => {
        setQuery('');
        setFileType('');
        setCategoryId('');
        setDateFrom('');
        setDateTo('');
        setResults(null);
        setPagination(null);
    };

    const activeFilterCount = [fileType, categoryId, dateFrom, dateTo].filter(Boolean).length;

    return (
        <div>
            <div className="page-header">
                <h1>Recherche</h1>
            </div>

            <form className="search-form" onSubmit={handleSearch}>
                <div className="search-bar">
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Rechercher un document..."
                        autoFocus
                    />
                    <button type="button" className={`btn ${showFilters ? 'btn-primary' : ''}`}
                            onClick={() => setShowFilters(!showFilters)}>
                        Filtres {activeFilterCount > 0 && `(${activeFilterCount})`}
                    </button>
                    <button type="submit" className="btn btn-primary">Rechercher</button>
                </div>

                {showFilters && (
                    <div className="search-filters">
                        <select value={fileType} onChange={(e) => setFileType(e.target.value)}>
                            <option value="">-- Type de fichier --</option>
                            <option value="pdf">PDF</option>
                            <option value="image">Images</option>
                            <option value="word">Word (DOC/DOCX)</option>
                            <option value="excel">Excel (XLS/XLSX)</option>
                            <option value="powerpoint">PowerPoint (PPT/PPTX)</option>
                            <option value="text">Texte (TXT)</option>
                        </select>
                        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                            <option value="">-- Catégorie --</option>
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                        <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} title="Date début" />
                        <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} title="Date fin" />
                        {activeFilterCount > 0 && (
                            <button type="button" className="btn btn-sm" onClick={handleReset}>Réinitialiser</button>
                        )}
                    </div>
                )}
            </form>

            {loading && <p>Recherche en cours...</p>}

            {results !== null && !loading && (
                results.length === 0 ? (
                    <div className="empty-state"><p>Aucun résultat.</p></div>
                ) : (
                    <>
                        <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginBottom: '1rem' }}>
                            {pagination ? `${pagination.total} résultat(s) trouvé(s)` : `${results.length} résultat(s)`}
                        </p>
                        <div className="document-grid">
                            {results.map((doc) => (
                                <DocumentCard key={doc.id} document={doc} />
                            ))}
                        </div>
                        {pagination && (
                            <Pagination page={pagination.page} totalPages={pagination.total_pages} onPageChange={(p) => doSearch(p)} />
                        )}
                    </>
                )
            )}
        </div>
    );
}
