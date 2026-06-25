/**
 * Fetch methodes for user api calls
 * @author Peter Rutschmann
 */

const getApiUrl = () => {
    const protocol = process.env.REACT_APP_API_PROTOCOL;
    const host = process.env.REACT_APP_API_HOST;
    const port = process.env.REACT_APP_API_PORT;
    const path = process.env.REACT_APP_API_PATH;
    const portPart = port ? `:${port}` : '';
    return `${protocol}://${host}${portPart}${path}`;
};

const authHeader = (token) => token ? {'Authorization': `Bearer ${token}`} : {};

export const getUsers = async (token) => {
    const API_URL = getApiUrl();
    const response = await fetch(`${API_URL}/users`, {
        method: 'GET',
        headers: {'Accept': 'application/json', ...authHeader(token)}
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'User konnten nicht geladen werden.');
    }
    return await response.json();
};

export const getUserById = async (userId, token) => {
    const API_URL = getApiUrl();
    const response = await fetch(`${API_URL}/users/${userId}`, {
        method: 'GET',
        headers: {'Accept': 'application/json', ...authHeader(token)}
    });
    if (!response.ok) {
        throw new Error('User nicht gefunden.');
    }
    return await response.json();
};

export const putUser = async (userId, content, token) => {
    const API_URL = getApiUrl();
    const response = await fetch(`${API_URL}/users/${userId}`, {
        method: 'PUT',
        headers: {'Content-Type': 'application/json', ...authHeader(token)},
        body: JSON.stringify({
            firstName: content.firstName,
            lastName: content.lastName,
            email: content.email,
            password: content.password || '',
        })
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'User konnte nicht aktualisiert werden.');
    }
    return await response.json();
};

export const deleteUser = async (userId, token) => {
    const API_URL = getApiUrl();
    const response = await fetch(`${API_URL}/users/${userId}`, {
        method: 'DELETE',
        headers: {'Accept': 'application/json', ...authHeader(token)}
    });
    if (!response.ok) {
        throw new Error('User konnte nicht geloscht werden.');
    }
    return true;
};

export const postUser = async (content) => {
    const API_URL = getApiUrl();
    const response = await fetch(`${API_URL}/users`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
            firstName: content.firstName,
            lastName: content.lastName,
            email: content.email,
            password: content.password,
            passwordConfirmation: content.passwordConfirmation,
            recaptchaToken: content.recaptchaToken
        })
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        // Backend gibt Validierungsfehler als Array zuruck
        if (Array.isArray(errorData.message)) {
            throw new Error(errorData.message.join(', '));
        }
        throw new Error(errorData.message || errorData.answer || 'Registrierung fehlgeschlagen.');
    }
    return await response.json();
};

export const postTwoFactorSetup = async (email, token) => {
    const API_URL = getApiUrl();
    const response = await fetch(`${API_URL}/users/2fa/setup`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json', ...authHeader(token)},
        body: JSON.stringify({email})
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || '2FA Setup fehlgeschlagen.');
    return data;
};

export const postTwoFactorEnable = async (email, code, token) => {
    const API_URL = getApiUrl();
    const response = await fetch(`${API_URL}/users/2fa/enable`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json', ...authHeader(token)},
        body: JSON.stringify({email, code})
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'Ungültiger Code.');
    return data;
};

export const postTwoFactorVerify = async (tempToken, code) => {
    const API_URL = getApiUrl();
    const response = await fetch(`${API_URL}/users/2fa/verify`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({tempToken, code})
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'Ungültiger Code.');
    return data;
};

export const postForgotPassword = async (email) => {
    const API_URL = getApiUrl();
    const response = await fetch(`${API_URL}/users/forgot-password`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email})
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'Fehler beim Senden der E-Mail.');
    return data;
};

export const postResetPassword = async (token, newPassword) => {
    const API_URL = getApiUrl();
    const response = await fetch(`${API_URL}/users/reset-password`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({token, newPassword})
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'Fehler beim Zurücksetzen des Passworts.');
    return data;
};

export const postUserLogin = async (content) => {
    const API_URL = getApiUrl();
    const response = await fetch(`${API_URL}/users/login`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
            email: content.email,
            password: content.password
        })
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Login fehlgeschlagen.');
    }
    return await response.json();
};