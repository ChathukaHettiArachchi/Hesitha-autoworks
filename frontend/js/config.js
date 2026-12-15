// Centralized frontend configuration.
// When served by the ASP.NET Core host, API_BASE_URL is empty (same-origin).
// When served separately (e.g., Live Server on port 5500), it targets the local API port.
window.APP_CONFIG = {
    API_BASE_URL:
        window.location.port === "5500" || window.location.protocol === "file:"
            ? "http://localhost:5000"
            : ""
};
