import React, { useRef, useState } from 'react';

export default function DropZone({ file, onFileSelect }) {
    const [dragActive, setDragActive] = useState(false);
    const inputRef = useRef(null);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDragIn = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(true);
    };

    const handleDragOut = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            onFileSelect(e.dataTransfer.files[0]);
        }
    };

    const handleClick = () => inputRef.current?.click();

    const handleChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            onFileSelect(e.target.files[0]);
        }
    };

    return (
        <div
            className={`dropzone ${dragActive ? 'dropzone-active' : ''}`}
            onDragEnter={handleDragIn}
            onDragLeave={handleDragOut}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={handleClick}
        >
            <input
                ref={inputRef}
                type="file"
                onChange={handleChange}
                style={{ display: 'none' }}
            />
            {file ? (
                <div className="dropzone-selected">
                    <div className="dropzone-icon">&#10003;</div>
                    <p>{file.name}</p>
                </div>
            ) : (
                <>
                    <div className="dropzone-icon">&#128462;</div>
                    <p className="dropzone-text">
                        Glissez un fichier ici ou <strong>cliquez pour parcourir</strong>
                    </p>
                </>
            )}
        </div>
    );
}
