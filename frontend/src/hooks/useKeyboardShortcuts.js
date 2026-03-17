import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Global keyboard shortcuts:
 * - Ctrl+K / Cmd+K → Search page
 * - Ctrl+U / Cmd+U → Upload page
 */
export function useKeyboardShortcuts() {
    const navigate = useNavigate();

    useEffect(() => {
        const handler = (e) => {
            const isCtrl = e.ctrlKey || e.metaKey;
            if (!isCtrl) return;

            if (e.key === 'k' || e.key === 'K') {
                e.preventDefault();
                navigate('/search');
            }

            if (e.key === 'u' || e.key === 'U') {
                e.preventDefault();
                navigate('/upload');
            }
        };

        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [navigate]);
}
