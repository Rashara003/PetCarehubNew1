// frontend/src/services/api.js

const API_BASE_URL = 'http://localhost:8000/api';

/**
 * Custom request wrapper that automatically attaches the JWT bearer token.
 */
async function request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    // Setup headers
    const token = localStorage.getItem('pet_care_token');
    const headers = {
        ...options.headers,
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    // For FormData (file uploads), let browser set content-type automatically
    if (!(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
    }

    const config = {
        ...options,
        headers,
    };

    try {
        const response = await fetch(url, config);
        
        // Handle session timeout or unauthorized token
        if (response.status === 419 || response.status === 401) {
            localStorage.removeItem('pet_care_token');
            localStorage.removeItem('pet_care_user');
            // Dispatch custom event to notify App.jsx of logout
            window.dispatchEvent(new Event('auth-logout'));
            throw new Error('Your session has expired. Please log in again.');
        }

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'An error occurred during request.');
        }

        return data;
    } catch (error) {
        console.error('API Request Error:', error);
        throw error;
    }
}

export const api = {
    get: (endpoint, options) => request(endpoint, { method: 'GET', ...options }),
    post: (endpoint, body, options) => request(endpoint, { method: 'POST', body: body instanceof FormData ? body : JSON.stringify(body), ...options }),
    put: (endpoint, body, options) => request(endpoint, { method: 'PUT', body: body instanceof FormData ? body : JSON.stringify(body), ...options }),
    delete: (endpoint, options) => request(endpoint, { method: 'DELETE', ...options }),
    baseUrl: API_BASE_URL
};
