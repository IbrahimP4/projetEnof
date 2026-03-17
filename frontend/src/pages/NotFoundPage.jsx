import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
    return (
        <div className="not-found-page">
            <div className="not-found-icon">404</div>
            <h1>Page introuvable</h1>
            <p>La page que vous cherchez n'existe pas ou a été déplacée.</p>
            <Link to="/" className="btn btn-primary">Retour à l'accueil</Link>
        </div>
    );
}
