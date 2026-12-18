// Non-Worker deployments (Vercel, Cloudflare Pages, and static hosts) use
// Vite build-time environment variables. Cloudflare Workers intercept this
// route and return public Firebase and Cloudinary browser configuration.
window.__PORTFOLIO_CONFIG__ = window.__PORTFOLIO_CONFIG__ || {};
