const BACKEND_HEALTH_URL = "https://kanso-cloud-backend.onrender.com/api/health";

export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },

  async scheduled(_controller, _env, ctx) {
    ctx.waitUntil(
      fetch(BACKEND_HEALTH_URL, {
        headers: { "User-Agent": "kanso-keepalive-worker" },
      }).catch(() => {})
    );
  },
};
