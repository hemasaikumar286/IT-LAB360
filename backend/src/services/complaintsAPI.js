const API_URL = 'http://localhost:5000/api/complaints';

export const complaintsAPI = {
    // Get all complaints
    getAll: async () => {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Failed to fetch complaints');
        return response.json();
    },

    // Register a complaint
    add: async (complaint) => {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(complaint)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to add complaint');
        }

        return response.json();
    },

    // Update a complaint
    update: async (id, complaint) => {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(complaint)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to update complaint');
        }

        return response.json();
    },

    // Delete a complaint
    delete: async (id) => {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to delete complaint');
        }

        return response.json();
    }
};