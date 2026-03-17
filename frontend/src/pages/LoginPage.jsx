import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/common/Alert';

const FEATURES = [
    {
        icon: '🔒',
        title: 'Securite avancee',
        desc: 'Authentification par tokens, permissions granulaires et journal d\'audit complet.',
    },
    {
        icon: '📁',
        title: 'Organisation intelligente',
        desc: 'Dossiers hierarchiques, categories, et recherche avancee multi-criteres.',
    },
    {
        icon: '📄',
        title: 'Gestion documentaire',
        desc: 'Versioning automatique, preview PDF/images, et export CSV en un clic.',
    },
    {
        icon: '👥',
        title: 'Multi-utilisateurs',
        desc: 'Roles admin, editeur et lecteur avec controle d\'acces fin.',
    },
];

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [activeFeature, setActiveFeature] = useState(0);
    const { login } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const interval = setInterval(() => {
            setActiveFeature((prev) => (prev + 1) % FEATURES.length);
        }, 4000);
        return () => clearInterval(interval);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
            navigate('/');
        } catch (err) {
            setError(err.message || 'Email ou mot de passe incorrect.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-split">
            {/* Left side - Feature showcase */}
            <div className="auth-showcase">
                <div className="auth-showcase-content">
                    <div className="auth-showcase-logo">
                        <img src="/logo-enof.jpeg" alt="ENOF" />
                        <div>
                            <h1>GED ENOF</h1>
                            <p>Gestion Electronique de Documents</p>
                        </div>
                    </div>
                    <div className="auth-features">
                        {FEATURES.map((f, i) => (
                            <div key={i}
                                 className={`auth-feature ${i === activeFeature ? 'auth-feature-active' : ''}`}
                                 onClick={() => setActiveFeature(i)}>
                                <span className="auth-feature-icon">{f.icon}</span>
                                <div>
                                    <strong>{f.title}</strong>
                                    <p>{f.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="auth-showcase-dots">
                        {FEATURES.map((_, i) => (
                            <span key={i}
                                  className={`auth-dot ${i === activeFeature ? 'auth-dot-active' : ''}`}
                                  onClick={() => setActiveFeature(i)} />
                        ))}
                    </div>
                </div>
            </div>

            {/* Right side - Login form */}
            <div className="auth-form-side">
                <div className="auth-container">
                    <div className="auth-logo">
                        <img src="/logo-enof.jpeg" alt="ENOF" />
                        <h1>Connexion</h1>
                        <p>Accedez a votre espace documentaire</p>
                    </div>
                    {error && <Alert type="error" message={error} />}
                    <form className="form" onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="email">Adresse email</label>
                            <input type="email" id="email" value={email} placeholder="admin@enof.dz"
                                   onChange={(e) => setEmail(e.target.value)} required autoFocus />
                        </div>
                        <div className="form-group">
                            <label htmlFor="password">Mot de passe</label>
                            <input type="password" id="password" value={password} placeholder="Votre mot de passe"
                                   onChange={(e) => setPassword(e.target.value)} required />
                        </div>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Connexion...' : 'Se connecter'}
                        </button>
                    </form>
                    <p className="auth-link">Pas de compte ? <Link to="/register">S'inscrire</Link></p>
                </div>
            </div>
        </div>
    );
}
