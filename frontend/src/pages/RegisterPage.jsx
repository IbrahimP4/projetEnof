import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/common/Alert';

export default function RegisterPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (password.length < 8) {
            setError('Le mot de passe doit contenir au moins 8 caracteres.');
            return;
        }
        if (password !== passwordConfirm) {
            setError('Les mots de passe ne correspondent pas.');
            return;
        }

        setLoading(true);
        try {
            await register(name, email, password);
            navigate('/');
        } catch (err) {
            setError(err.message || 'Erreur lors de l\'inscription.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-logo">
                    <img src="/logo-enof.jpeg" alt="ENOF" />
                    <h1>GED ENOF</h1>
                    <p>Creer votre compte</p>
                </div>
                {error && <Alert type="error" message={error} />}
                <form className="form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="name">Nom complet</label>
                        <input type="text" id="name" value={name} placeholder="Votre nom"
                               onChange={(e) => setName(e.target.value)} required autoFocus />
                    </div>
                    <div className="form-group">
                        <label htmlFor="email">Adresse email</label>
                        <input type="email" id="email" value={email} placeholder="votre@email.dz"
                               onChange={(e) => setEmail(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label htmlFor="password">Mot de passe (min. 8 caracteres)</label>
                        <input type="password" id="password" value={password}
                               onChange={(e) => setPassword(e.target.value)} required minLength={8} />
                    </div>
                    <div className="form-group">
                        <label htmlFor="password_confirm">Confirmer le mot de passe</label>
                        <input type="password" id="password_confirm" value={passwordConfirm}
                               onChange={(e) => setPasswordConfirm(e.target.value)} required minLength={8} />
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Inscription...' : 'S\'inscrire'}
                    </button>
                </form>
                <p className="auth-link">Deja un compte ? <Link to="/login">Se connecter</Link></p>
            </div>
        </div>
    );
}
