import React from 'react';
import { Link } from 'react-router-dom';

export default function FolderCard({ folder }) {
    return (
        <div className="folder-card">
            <Link to={`/folders/${folder.id}`}>
                <div className="folder-icon">&#128193;</div>
                <span>{folder.name}</span>
            </Link>
        </div>
    );
}
