import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { profileService } from '../services/profileService';
import { useFetch } from '../hooks/useFetch';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ProfilePage() {
    const { data: profile, loading, error, setData } = useFetch(() => profileService.get(), []);
    const { user, login: updateAuthUser } = useAuth();
    const { addToast } = useToast();

    // Edit profile state
    const [editing, setEditing] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');

    // Change password state
    const [showPassword, setShowPassword] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const startEditing = () => {
        setName(profile.name);
        setEmail(profile.email);
        setEditing(true);
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            const updated = await profileService.update({ name, email });
            setData({ ...profile, ...updated });
            // Update localStorage user data
            const storedUser = JSON.parse(localStorage.getItem('ged_user') || '{}');
            const newUser = { ...storedUser, name: updated.name, email: updated.email };
            localStorage.setItem('ged_user', JSON.stringify(newUser));
            setEditing(false);
            addToast('success', 'Profil mis à jour.');
        } catch (err) {
            addToast('error', err.message);
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            addToast('error', 'Les mots de passe ne correspondent pas.');
            return;
        }
        if (newPassword.length < 8) {
            addToast('error', 'Le mot de passe doit contenir au moins 8 caractères.');
            return;
        }
        try {
            await profileService.changePassword(currentPassword, newPassword);
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setShowPassword(false);
            addToast('success', 'Mot de passe modifié avec succès.');
        } catch (err) {
            addToast('error', err.message);
        }
    };

    const formatSize = (bytes) => {
        if (!bytes) return '0 o';
        const k = 1024;
        const sizes = ['o', 'Ko', 'Mo', 'Go'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    };

    const getTypeLabel = (mimeType) => {
        if (!mimeType) return 'Fichier';
        if (mimeType.includes('pdf')) return 'PDF';
        if (mimeType.includes('image')) return 'Image';
        if (mimeType.includes('word') || mimeType.includes('document')) return 'DOC';
        if (mimeType.includes('sheet') || mimeType.includes('excel')) return 'XLS';
        if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'PPT';
        return mimeType.split('/').pop().toUpperCase().slice(0, 4);
    };

    if (loading) return <p>Chargement...</p>;
    if (error) return <div className="alert alert-error">{error}</div>;
    if (!profile) return null;

    const roleBadge = {
        admin: 'badge-admin',
        editor: 'badge-editor',
        viewer: 'badge-viewer',
    };

    return (
        <div>
            <div className="page-header">
                <h1>Mon profil</h1>
            </div>

            {/* Profile Info */}
            <div className="detail-section" style={{ marginBottom: '1.5rem' }}>
                <div className="panel-header">
                    <h2>Informations personnelles</h2>
                    {!editing && (
                        <button className="btn btn-sm" onClick={startEditing}>✏️ Modifier</button>
                    )}
                </div>

                {editing ? (
                    <form onSubmit={handleUpdateProfile} className="form">
                        <div className="form-group">
                            <label>Nom</label>
                            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label>Email</label>
                            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                        </div>
                        <div className="actions">
                            <button type="submit" className="btn btn-primary">Enregistrer</button>
                            <button type="button" className="btn" onClick={() => setEditing(false)}>Annuler</button>
                        </div>
                    </form>
                ) : (
                    <table className="detail-table">
                        <tbody>
                            <tr><th>Nom</th><td>{profile.name}</td></tr>
                            <tr><th>Email</th><td>{profile.email}</td></tr>
                            <tr>
                                <th>Rôle</th>
                                <td><span className={`badge ${roleBadge[profile.role_name] || ''}`}>{profile.role_name}</span></td>
                            </tr>
                            <tr><th>Inscrit le</th><td>{new Date(profile.created_at).toLocaleDateString('fr-FR')}</td></tr>
                            <tr><th>Documents</th><td>{profile.document_count} document(s)</td></tr>
                        </tbody>
                    </table>
                )}
            </div>

            {/* Change Password */}
            <div className="detail-section" style={{ marginBottom: '1.5rem' }}>
                <div className="panel-header">
                    <h2>Mot de passe</h2>
                    {!showPassword && (
                        <button className="btn btn-sm" onClick={() => setShowPassword(true)}>🔒 Changer</button>
                    )}
                </div>

                {showPassword && (
                    <form onSubmit={handleChangePassword} className="form">
                        <div className="form-group">
                            <label>Mot de passe actuel</label>
                            <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label>Nouveau mot de passe</label>
                            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
                            <small>Minimum 8 caractères</small>
                        </div>
                        <div className="form-group">
                            <label>Confirmer le nouveau mot de passe</label>
                            <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                        </div>
                        <div className="actions">
                            <button type="submit" className="btn btn-primary">Changer le mot de passe</button>
                            <button type="button" className="btn" onClick={() => setShowPassword(false)}>Annuler</button>
                        </div>
                    </form>
                )}
            </div>

            {/* User's Documents */}
            <div className="detail-section">
                <h2>Mes documents ({profile.document_count})</h2>
                {profile.documents && profile.documents.length > 0 ? (
                    <div className="document-grid">
                        {profile.documents.map((doc) => (
                            <Link key={doc.id} to={`/documents/${doc.id}`} className="document-card">
                                <div className="document-icon">{getTypeLabel(doc.file_type)}</div>
                                <div className="document-info">
                                    <h3>{doc.title}</h3>
                                    <div className="document-meta">
                                        {formatSize(doc.file_size)} — {new Date(doc.created_at).toLocaleDateString('fr-FR')}
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state"><p>Aucun document téléversé.</p></div>
                )}
            </div>
        </div>
    );
}
