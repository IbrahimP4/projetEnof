import React, { useEffect, useState } from 'react';

export default function Alert({ type = 'error', message, onClose }) {
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setVisible(false);
            onClose?.();
        }, 5000);
        return () => clearTimeout(timer);
    }, [onClose]);

    if (!visible || !message) return null;

    return (
        <div className={`alert alert-${type}`}>
            {message}
        </div>
    );
}
