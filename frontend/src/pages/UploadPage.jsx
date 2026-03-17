import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { documentService } from '../services/documentService';
import { folderService } from '../services/folderService';
import { categoryService } from '../services/categoryService';
import { useFetch } from '../hooks/useFetch';
import { useToast } from '../context/ToastContext';
import DropZone from '../components/upload/DropZone';
import FilePreview from '../components/upload/FilePreview';

export default function UploadPage() {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [folderId, setFolderId] = useState('');
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const navigate = useNavigate();
    const { addToast } = useToast();

    // Load all folders for the select dropdown
    const { data: foldersData } = useFetch(() => folderService.getAllFlat(), []);
    const folders = Array.isArray(foldersData) ? foldersData : [];

    // Load categories
    const { data: categoriesData } = useFetch(() => categoryService.getAll(), []);
    const categories = Array.isArray(categoriesData) ? categoriesData : [];

    const toggleCategory = (catId) => {
        setSelectedCategories(prev =>
            prev.includes(catId) ? prev.filter(id => id !== catId) : [...prev, catId]
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) {
            addToast('error', 'Veuillez selectionner un fichier.');
            return;
        }

        setUploading(true);
        setProgress(0);
        const formData = new FormData();
        formData.append('file', file);
        formData.append('title', title || file.name);
        formData.append('description', description);
        if (folderId) {
            formData.append('folder_id', folderId);
        }
        if (selectedCategories.length > 0) {
            formData.append('categories', JSON.stringify(selectedCategories));
        }

        try {
            const result = await documentService.uploadWithProgress(formData, setProgress);
            addToast('success', 'Document televerse avec succes.');
            navigate(`/documents/${result.id}`);
        } catch (err) {
            addToast('error', err.message || 'Erreur lors du televersement.');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div>
            <div className="page-header">
                <h1>Téléverser un document</h1>
            </div>

            <form className="form" onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="title">Titre du document</label>
                    <input type="text" id="title" value={title}
                           onChange={(e) => setTitle(e.target.value)}
                           placeholder="Laissez vide pour utiliser le nom du fichier" />
                </div>
                <div className="form-group">
                    <label htmlFor="description">Description</label>
                    <textarea id="description" rows={3} value={description}
                              onChange={(e) => setDescription(e.target.value)}
                              placeholder="Description optionnelle..." />
                </div>
                <div className="form-group">
                    <label htmlFor="folder">Dossier (optionnel)</label>
                    <select id="folder" value={folderId} onChange={(e) => setFolderId(e.target.value)}>
                        <option value="">-- Racine (aucun dossier) --</option>
                        {folders.map((f) => (
                            <option key={f.id} value={f.id}>{f.name}</option>
                        ))}
                    </select>
                </div>
                {categories.length > 0 && (
                    <div className="form-group">
                        <label>Categories (optionnel)</label>
                        <div className="checkbox-group">
                            {categories.map((cat) => (
                                <button
                                    type="button"
                                    key={cat.id}
                                    className={`cat-chip ${selectedCategories.includes(cat.id) ? 'cat-chip-active' : ''}`}
                                    onClick={() => toggleCategory(cat.id)}
                                >
                                    {selectedCategories.includes(cat.id) && <span>&#10003;</span>}
                                    {cat.name}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
                <div className="form-group">
                    <label>Fichier</label>
                    <DropZone file={file} onFileSelect={setFile} />
                    {file && <FilePreview file={file} onRemove={() => setFile(null)} />}
                    <small>Types autorisés : PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT, JPG, PNG, GIF, ZIP — Max 10 Mo</small>
                </div>

                {uploading && (
                    <div className="progress-bar">
                        <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
                    </div>
                )}

                <button type="submit" className="btn btn-primary" disabled={uploading}>
                    {uploading ? `Téléversement... ${progress}%` : 'Téléverser'}
                </button>
            </form>
        </div>
    );
}
