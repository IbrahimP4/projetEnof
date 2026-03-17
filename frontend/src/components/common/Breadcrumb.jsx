import React from 'react';
import { Link } from 'react-router-dom';

export default function Breadcrumb({ items = [] }) {
    if (items.length === 0) return null;

    return (
        <nav className="breadcrumb">
            <Link to="/folders">Dossiers</Link>
            {items.map((item, i) => (
                <React.Fragment key={item.id}>
                    <span className="breadcrumb-separator">/</span>
                    {i < items.length - 1 ? (
                        <Link to={`/folders/${item.id}`}>{item.name}</Link>
                    ) : (
                        <span className="breadcrumb-current">{item.name}</span>
                    )}
                </React.Fragment>
            ))}
        </nav>
    );
}
