const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').trim();
const AUTH_TOKEN_STORAGE_KEY = 'pure-agent-portal.authToken';

let authToken = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);

const buildUrl = (path) => {
    if (!API_BASE_URL) {
        return path;
    }
    return `${API_BASE_URL}${path}`;
};

async function request(path, init) {
    const headers = new Headers(init?.headers ?? {});
    headers.set('Content-Type', 'application/json');

    if (authToken) {
        headers.set('Authorization', `Bearer ${authToken}`);
    }

    const response = await fetch(buildUrl(path), {
        headers,
        ...init,
    });

    if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error ?? `Request failed: ${response.status}`);
    }

    if (response.status === 204) {
        return null;
    }

    return await response.json();
}

export const authStore = {
    getToken: () => authToken,
    setToken: (token) => {
        authToken = token;
        localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
    },
    clearToken: () => {
        authToken = null;
        localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    },
};

export const apiClient = {
    login: (payload) =>
        request('/auth/login', {
            method: 'POST',
            body: JSON.stringify(payload),
        }),
    me: () => request('/auth/me'),
    getAgents: () => request('/api/agents'),
    getAgentDetails: (agentId) => request(`/api/agents/${agentId}`),
    createProperty: (payload) =>
        request('/api/properties', {
            method: 'POST',
            body: JSON.stringify(payload),
        }),
    assignFamily: (propertyId, payload) =>
        request(`/api/properties/${propertyId}/family`, {
            method: 'POST',
            body: JSON.stringify(payload),
        }),
    addTenant: (familyId, payload) =>
        request(`/api/families/${familyId}/tenants`, {
            method: 'POST',
            body: JSON.stringify(payload),
        }),
    moveoutTenant: (familyId, tenantId) =>
        request(`/api/families/${familyId}/tenants/${tenantId}`, {
            method: 'PATCH',
        }),
    removeFamilyInProperty: (propertyId, familyId) =>
        request(`/api/properties/${propertyId}/family/${familyId}`, {
            method: 'DELETE',
        }),
    addNote: (propertyId, payload) =>
        request(`/api/properties/${propertyId}/notes`, {
            method: 'POST',
            body: JSON.stringify(payload),
        }),
    addReminder: (propertyId, payload) =>
        request(`/api/properties/${propertyId}/reminders`, {
            method: 'POST',
            body: JSON.stringify(payload),
        }),
    updateReminderStatus: (reminderId, status) =>
        request(`/api/reminders/${reminderId}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status }),
        }),
    updateNoteStatus: (noteId, status) =>
        request(`/api/notes/${noteId}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status }),
        }),
    updateNote: (noteId, payload) =>
        request(`/api/notes/${noteId}`, {
            method: 'PATCH',
            body: JSON.stringify(payload),
        }),
    updateReminder: (reminderId, payload) =>
        request(`/api/reminders/${reminderId}`, {
            method: 'PATCH',
            body: JSON.stringify(payload),
        }),
};
