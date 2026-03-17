/**
 * Base API client.
 * Handles HTTP requests to the backend with authentication headers.
 */

const API_BASE = '/api';

async function request(endpoint, options = {}) {
    const token = localStorage.getItem('ged_token');

    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options.headers,
        },
        ...options,
    };

    // Don't set Content-Type for FormData (browser sets boundary automatically)
    if (options.body instanceof FormData) {
        delete config.headers['Content-Type'];
    }

    const response = await fetch(`${API_BASE}${endpoint}`, config);

    if (response.status === 401) {
        localStorage.removeItem('ged_user');
        localStorage.removeItem('ged_token');
        window.location.href = '/login';
        return;
    }

    if (!response.ok) {
        // Try to parse JSON error, fallback to text or generic message
        const text = await response.text();
        let error;
        try {
            error = JSON.parse(text);
        } catch {
            error = { error: `Erreur serveur (${response.status})` };
        }
        throw new Error(error.error || error.message || 'Erreur serveur');
    }

    // Parse JSON response safely
    const text = await response.text();
    if (!text) return {};
    try {
        return JSON.parse(text);
    } catch {
        throw new Error('Réponse invalide du serveur');
    }
}

export const api = {
    get: (endpoint) => request(endpoint),
    post: (endpoint, data) => request(endpoint, {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    put: (endpoint, data) => request(endpoint, {
        method: 'PUT',
        body: JSON.stringify(data),
    }),
    delete: (endpoint) => request(endpoint, { method: 'DELETE' }),
    upload: (endpoint, formData) => request(endpoint, {
        method: 'POST',
        body: formData,
    }),
    uploadWithProgress: (endpoint, formData, onProgress) => {
        return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            const token = localStorage.getItem('ged_token');

            xhr.open('POST', `${API_BASE}${endpoint}`);
            if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);

            xhr.upload.onprogress = (e) => {
                if (e.lengthComputable && onProgress) {
                    onProgress(Math.round((e.loaded / e.total) * 100));
                }
            };

            xhr.onload = () => {
                try {
                    const data = JSON.parse(xhr.responseText);
                    if (xhr.status >= 200 && xhr.status < 300) {
                        resolve(data);
                    } else {
                        reject(new Error(data.error || 'Erreur serveur'));
                    }
                } catch {
                    reject(new Error('Erreur serveur'));
                }
            };

            xhr.onerror = () => reject(new Error('Erreur réseau'));
            xhr.send(formData);
        });
    },
};
