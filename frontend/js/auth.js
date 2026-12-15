(() => {
    const AUTH_STORAGE_KEY = "haw_auth";

    function getAuth() {
        try {
            const raw = localStorage.getItem(AUTH_STORAGE_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || !parsed.token || !parsed.expiresAt) return null;
            if (new Date(parsed.expiresAt).getTime() <= Date.now()) {
                localStorage.removeItem(AUTH_STORAGE_KEY);
                return null;
            }
            return parsed;
        } catch {
            localStorage.removeItem(AUTH_STORAGE_KEY);
            return null;
        }
    }

    function setAuth(authData) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
    }

    function clearAuth() {
        localStorage.removeItem(AUTH_STORAGE_KEY);
    }

    function requireAuth() {
        const auth = getAuth();
        if (!auth) {
            window.location.replace("login.html");
            return null;
        }
        return auth;
    }

    function logout() {
        clearAuth();
        window.location.replace("login.html");
    }

    function getApiUrl(path) {
        const base = (window.APP_CONFIG && window.APP_CONFIG.API_BASE_URL) || "";
        return `${base}${path}`;
    }

    async function authFetch(path, options = {}) {
        const auth = getAuth();
        if (!auth) {
            window.location.replace("login.html");
            throw new Error("Authentication required.");
        }

        const headers = new Headers(options.headers || {});
        headers.set("Authorization", `Bearer ${auth.token}`);
        if (options.body && !headers.has("Content-Type")) {
            headers.set("Content-Type", "application/json");
        }

        const response = await fetch(getApiUrl(path), {
            ...options,
            headers
        });

        if (response.status === 401) {
            clearAuth();
            window.location.replace("login.html");
            throw new Error("Session expired. Please sign in again.");
        }

        return response;
    }

    window.AuthService = {
        getAuth,
        setAuth,
        clearAuth,
        requireAuth,
        logout,
        getApiUrl,
        authFetch
    };
})();
