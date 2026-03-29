// API Helper for Frontend
const API_BASE_URL = 'http://localhost:5000/api';

class API {
    // Get user from localStorage
    static getUser() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    }

    // Save user to localStorage
    static saveUser(user) {
        localStorage.setItem('user', JSON.stringify(user));
    }

    // Remove user from localStorage
    static clearUser() {
        localStorage.removeItem('user');
    }

    // Check if user is authenticated
    static isAuthenticated() {
        return !!this.getUser();
    }

    // Make authenticated request (uses session cookies)
    static async request(endpoint, options = {}) {
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers,
        };

        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers,
            credentials: 'include' // Important: send cookies with request
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Request failed');
        }

        return data;
    }

    // Auth endpoints
    static async register(name, email, password, role) {
        const data = await this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password, role }),
        });

        if (data.success) {
            this.saveUser(data.user);
        }

        return data;
    }

    static async login(email, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });

        if (data.success) {
            this.saveUser(data.user);
        }

        return data;
    }

    static async logout() {
        try {
            await this.request('/auth/logout', {
                method: 'POST',
            });
        } catch (err) {
            console.error('Logout error:', err);
        } finally {
            this.clearUser();
            window.location.href = '/login.html';
        }
    }

    static async getCurrentUser() {
        return await this.request('/auth/me');
    }

    // Material endpoints
    static async uploadMaterial(formData) {
        const response = await fetch(`${API_BASE_URL}/materials/upload`, {
            method: 'POST',
            credentials: 'include',
            body: formData, // Don't set Content-Type for FormData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Upload failed');
        }

        return data;
    }

    static async updateExplanations(materialId, explanations) {
        return await this.request(`/materials/${materialId}/explanations`, {
            method: 'PUT',
            body: JSON.stringify(explanations),
        });
    }

    static async updateQuiz(materialId, quiz) {
        return await this.request(`/materials/${materialId}/quiz`, {
            method: 'PUT',
            body: JSON.stringify({ quiz }),
        });
    }

    static async getMaterials() {
        return await this.request('/materials');
    }

    static async getMaterial(materialId) {
        return await this.request(`/materials/${materialId}`);
    }

    static async deleteMaterial(materialId) {
        return await this.request(`/materials/${materialId}`, {
            method: 'DELETE',
        });
    }

    // Student endpoints
    static async getStudents() {
        return await this.request('/students');
    }

    static async updateStudentMode(mode) {
        return await this.request('/students/mode', {
            method: 'PUT',
            body: JSON.stringify({ mode }),
        });
    }

    static async updateProgress(materialId, score, mode) {
        return await this.request('/students/progress', {
            method: 'POST',
            body: JSON.stringify({ materialId, score, mode }),
        });
    }

    static async getProgress() {
        return await this.request('/students/progress');
    }

    static async getAnalytics() {
        return await this.request('/students/analytics');
    }
}

// Check authentication on protected pages
function requireAuth() {
    if (!API.isAuthenticated()) {
        window.location.href = '/login.html';
        return false;
    }
    return true;
}

// Check if user has correct role
function requireRole(role) {
    if (!API.isAuthenticated()) {
        window.location.href = '/login.html';
        return false;
    }

    const user = API.getUser();
    if (user.role !== role) {
        alert('Access denied. You do not have permission to view this page.');
        window.location.href = '/login.html';
        return false;
    }

    return true;
}
