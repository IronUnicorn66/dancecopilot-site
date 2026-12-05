(function () {
  "use strict";
  const link = document.getElementById("open-app");
  const query = new URLSearchParams(location.search);
  const code = query.get("code");
  if (!link || link.hidden || !/^\/invite\/?$/.test(location.pathname) ||
      query.get("preview") === "1" || !code || !/^[A-Za-z0-9_-]{1,128}$/.test(code) || navigator.webdriver ||
      !["https://dancecopilot.cn", "https://www.dancecopilot.cn"].includes(location.origin)) return;

  const endpoint = "https://license.dancecopilot.cn/v1/invite-web-event";
  function randomToken() {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
  }

  function visitor(day) {
    try {
      const key = "dc.invite.browser";
      const saved = localStorage.getItem(key) || "";
      const prefix = day + ".";
      if (saved.startsWith(prefix) && /^[0-9a-f]{32}$/.test(saved.slice(prefix.length))) {
        return saved.slice(prefix.length);
      }
      const token = randomToken();
      localStorage.setItem(key, prefix + token);
      return token;
    } catch {
      return null;
    }
  }

  function send(kind) {
    try {
      const day = Math.floor((Date.now() / 1000 + 28800) / 86400);
      const body = new URLSearchParams({kind, code, day, event_id: randomToken()});
      const token = visitor(day);
      if (token) body.set("visitor", token);
      fetch(endpoint, {method: "POST", body, keepalive: true, mode: "cors",
        credentials: "omit", referrerPolicy: "no-referrer"}).catch(() => {});
    } catch {
      // Navigation and the reward flow are independent of reporting.
    }
  }

  let viewed = false;
  function visible() {
    if (viewed || document.visibilityState !== "visible" || document.prerendering) return;
    viewed = true;
    send("view");
  }
  document.addEventListener("visibilitychange", visible);
  document.addEventListener("prerenderingchange", visible);
  window.addEventListener("pageshow", event => {
    if (event.persisted) viewed = false;
    visible();
  });
  link.addEventListener("click", event => {
    if (event.isTrusted && document.visibilityState === "visible") send("open_app");
  });
  visible();
})();
