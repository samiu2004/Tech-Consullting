(() => {
  "use strict";
  // Do not collect preview, local development or alternate-host traffic.
  if (location.protocol !== "https:" || location.hostname !== "techconsulting.online") return;
  const id = "G-NX829RCQ3F";
  const key = "tc_analytics_consent_v1";
  let state = "";
  let loaded = false;
  try { state = localStorage.getItem(key) || ""; } catch { /* blocked storage: consent applies to this page only */ }

  function cleanUrl(value, campaign = false) {
    if (!value) return "";
    try {
      const url = new URL(value);
      if (!["https:", "http:"].includes(url.protocol)) return "";
      const entries = campaign ? [...url.searchParams] : [];
      url.search = "";
      url.hash = "";
      for (const [name, val] of entries) {
        if (/^utm_(source|medium|campaign|content|term|id)$/i.test(name) && /^[A-Za-z0-9._-]{1,100}$/.test(val)) {
          url.searchParams.set(name, val);
        }
      }
      return url.href;
    } catch { return ""; }
  }

  function startAnalytics() {
    if (loaded || state !== "allow") return;
    loaded = true;
    window["ga-disable-" + id] = false;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag("consent", "default", {
      analytics_storage: "granted", ad_storage: "denied",
      ad_user_data: "denied", ad_personalization: "denied"
    });
    gtag("js", new Date());
    gtag("config", id, {
      page_location: cleanUrl(location.href, true),
      page_referrer: cleanUrl(document.referrer),
      send_page_view: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    const tag = document.createElement("script");
    tag.async = true;
    tag.referrerPolicy = "origin";
    tag.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    document.head.append(tag);
  }

  function removeAnalyticsCookies() {
    for (const cookie of document.cookie.split(";")) {
      const name = cookie.split("=")[0].trim();
      if (!/^_ga(?:_|$)/.test(name)) continue;
      for (const domain of ["", "; domain=techconsulting.online", "; domain=.techconsulting.online"]) {
        document.cookie = name + "=; Max-Age=0; path=/" + domain + "; Secure; SameSite=Lax";
      }
    }
  }

  function choose(value) {
    state = value;
    try { localStorage.setItem(key, value); } catch { /* no persistent browser storage */ }
    document.getElementById("tc-analytics-consent")?.remove();
    if (value === "allow") startAnalytics();
    else {
      window["ga-disable-" + id] = true;
      removeAnalyticsCookies();
      // A previously loaded tag is removed by a fresh document load.
      if (loaded) location.reload();
    }
  }

  function showChoice() {
    if (document.getElementById("tc-analytics-consent")) return;
    const box = document.createElement("section");
    box.id = "tc-analytics-consent";
    box.setAttribute("aria-label", "Optional website analytics");
    box.innerHTML = '<p><strong>Help us improve TechConsulting.</strong> Optional analytics help us understand which pages are useful. <a href="/policies">Privacy &amp; terms</a>.</p><div><button type="button" data-tc-analytics="deny">Decline</button><button type="button" data-tc-analytics="allow">Allow analytics</button></div>';
    for (const button of box.querySelectorAll("button")) {
      button.addEventListener("click", () => choose(button.dataset.tcAnalytics));
    }
    document.body.append(box);
  }

  const manage = document.getElementById("tc-analytics-settings");
  if (manage) {
    manage.hidden = false;
    manage.addEventListener("click", showChoice);
  }
  if (state === "allow") startAnalytics();
  else if (state !== "deny") showChoice();
})();
