(() => {
  "use strict";
  const cfg = window.APP_CONFIG || {};
  const joinButton = document.getElementById("joinButton");
  const status = document.getElementById("status");
  document.getElementById("year").textContent = new Date().getFullYear();

  const validHttpUrl = (value) => {
    try {
      const u = new URL(value);
      return u.protocol === "https:" || u.protocol === "http:";
    } catch { return false; }
  };

  if (!validHttpUrl(cfg.channelUrl || "")) {
    joinButton.removeAttribute("href");
    joinButton.setAttribute("aria-disabled", "true");
    status.textContent = "Setup needed: add your Telegram channel link in config.js.";
    joinButton.style.opacity = ".55";
    return;
  }
  joinButton.href = cfg.channelUrl;

  // Create a random first-party browser identifier. This is not device fingerprinting.
  let visitorId = localStorage.getItem("st_visitor_id");
  if (!visitorId) {
    visitorId = (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);
    localStorage.setItem("st_visitor_id", visitorId);
  }

  const params = new URLSearchParams(location.search);
  const campaign = {
    source: params.get("utm_source") || "",
    medium: params.get("utm_medium") || "",
    name: params.get("utm_campaign") || "",
    content: params.get("utm_content") || ""
  };

  const workerReady = validHttpUrl(cfg.workerUrl || "") && !cfg.workerUrl.includes("YOUR-WORKER");
  const sendEvent = (eventName, extra = {}) => {
    if (!workerReady) return;
    const payload = {
      event: eventName,
      visitorId,
      page: location.pathname,
      referrer: document.referrer || "",
      campaign,
      ...extra
    };
    // keepalive helps the click event finish while the browser opens Telegram.
    fetch(cfg.workerUrl.replace(/\/$/, "") + "/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true
    }).catch(() => {});
  };

  // Meta Pixel base + PageView, if configured.
  if (cfg.metaPixelId && cfg.metaPixelId !== "YOUR_META_PIXEL_ID") {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}
    (window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', cfg.metaPixelId);
    fbq('track', 'PageView');
  }

  sendEvent("page_view");

  joinButton.addEventListener("click", () => {
    // This records a button click, NOT a verified Telegram channel membership.
    sendEvent("subscribe_click", { destination: "telegram_channel" });
    if (typeof window.fbq === "function") {
      window.fbq("track", "Subscribe");
    }
    status.textContent = "Opening Telegram…";
  });
})();
