/* =====================================================================
   CityTimeHub — js/app-tabs.js
   Bottom tab navigation + per-tab layouts for app-mode (PWA / WebView).
   Tabs: Home · Prayer · Adhkar · Tools
   ===================================================================== */
(() => {
  "use strict";

  var TAB_IDS = ["home", "prayer", "azkar", "tools"];
  var STORAGE_KEY = "cth-app-tab";

  function inAppMode() {
    return document.documentElement.classList.contains("app-mode")
      || /CityTimeHubApp/i.test(navigator.userAgent || "")
      || (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches)
      || navigator.standalone === true
      || new URLSearchParams(location.search).get("app") === "1";
  }

  function isAr() {
    return (document.documentElement.getAttribute("lang") || "").slice(0, 2) === "ar"
      || location.pathname.indexOf("/ar/") === 0
      || location.pathname === "/ar";
  }

  function isAppHome() {
    var p = location.pathname.replace(/\/+$/, "") || "/";
    return p === "" || p === "/" || p === "/ar";
  }

  function homeBase() {
    return isAr() ? "/ar/" : "/";
  }

  function withAppParam(href) {
    try {
      var u = new URL(href, location.origin);
      u.searchParams.set("app", "1");
      return u.pathname + u.search + u.hash;
    } catch (e) { return href; }
  }

  function labels() {
    return isAr()
      ? { home: "الرئيسية", prayer: "الصلاة", azkar: "الأذكار", tools: "أدوات",
          brand: "CityTimeHub", azkarHub: "اختر مجموعة الأذكار",
          azWaking: "أذكار الاستيقاظ", azMorning: "أذكار الصباح", azEvening: "أذكار المساء", azSleep: "أذكار النوم",
          azRuqyah: "الرقية الشرعية", azTasbeeh: "التسبيح",
          azWakingSub: "أول ما تصحى من النوم", azMorningSub: "ابدأ يومك بالذكر", azEveningSub: "ختم المساء بالحفظ",
          azSleepSub: "قبل النوم بسكينة", azRuqyahSub: "من القرآن والسنة للتحصّن",
          azTasbeehSub: "تسابيح واستغفار بعدّاد" }
      : { home: "Home", prayer: "Prayer", azkar: "Adhkar", tools: "Tools",
          brand: "CityTimeHub", azkarHub: "Choose your adhkar",
          azWaking: "Waking", azMorning: "Morning", azEvening: "Evening", azSleep: "Bedtime",
          azRuqyah: "Ruqyah", azTasbeeh: "Tasbeeh",
          azWakingSub: "The moment you wake", azMorningSub: "Start the day with dhikr", azEveningSub: "Close the evening in remembrance",
          azSleepSub: "Peace before sleep", azRuqyahSub: "Quran & Sunnah for healing",
          azTasbeehSub: "Sunnah phrases and istighfar with a counter" };
  }

  function tabFromHash() {
    var h = (location.hash || "").replace(/^#/, "").toLowerCase();
    return TAB_IDS.indexOf(h) >= 0 ? h : "";
  }

  function readTab() {
    return tabFromHash() || localStorage.getItem(STORAGE_KEY) || "home";
  }

  function tabTitle(tab) {
    var L = labels();
    return tab === "home" ? L.brand : L[tab] || L.brand;
  }

  function iconSvg(name) {
    var icons = {
      home: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"/></svg>',
      prayer: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M3.55 21.8V11.5C3.55 6.35 7.2 2.35 12 2.35s8.45 4 8.45 9.15v10.3h-3.85V12.15c0-3.2-2.05-5.75-4.6-5.75s-4.6 2.55-4.6 5.75v9.65H3.55z"/><path d="M11.4 8.05h1.2v2.15h-1.2z"/><path d="M12 10.85a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 1 1 0-3.4z"/></svg>',
      azkar: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><circle cx="5.33" cy="12.32" r="1.28"/><circle cx="4.91" cy="10.58" r="1.28"/><circle cx="5.08" cy="8.81" r="1.28"/><circle cx="5.82" cy="7.15" r="1.28"/><circle cx="7.07" cy="5.74" r="1.28"/><circle cx="8.72" cy="4.70" r="1.28"/><circle cx="10.65" cy="4.11" r="1.28"/><circle cx="12.68" cy="4.03" r="1.28"/><circle cx="14.66" cy="4.45" r="1.28"/><circle cx="16.42" cy="5.35" r="1.28"/><circle cx="17.82" cy="6.64" r="1.28"/><circle cx="18.73" cy="8.23" r="1.28"/><circle cx="19.10" cy="9.98" r="1.28"/><circle cx="18.87" cy="11.75" r="1.28"/><circle cx="18.09" cy="13.39" r="1.28"/><circle cx="9.17" cy="15.89" r="1.28"/><circle cx="16.15" cy="16.15" r="1.55"/><circle cx="16.15" cy="18.85" r="1.05"/><path d="M14.55 19.95h3.2L16.15 23z"/></svg>',
      tools: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M8.1 3.85a1.15 1.15 0 0 1 2.3 0V5h3.2V3.85a1.15 1.15 0 0 1 2.3 0V5H17.7A2.3 2.3 0 0 1 20 7.3v12.4A2.3 2.3 0 0 1 17.7 22H6.3A2.3 2.3 0 0 1 4 19.7V7.3A2.3 2.3 0 0 1 6.3 5h1.8V3.85zM5.2 8.35h13.6v1.4H5.2v-1.4zm1.7 3.15h3.05v3.05H6.9v-3.05zm4.55 0h3.05v3.05h-3.05v-3.05zm4.55 0H19.1v3.05h-3.05v-3.05zM6.9 15.7h3.05v3.05H6.9V15.7zm4.55 0h3.05v3.05h-3.05V15.7zm4.55 0H19.1v3.05h-3.05V15.7z"/></svg>'
    };
    return icons[name] || icons.home;
  }

  function setActiveTab(tab, opts) {
    opts = opts || {};
    if (TAB_IDS.indexOf(tab) < 0) tab = "home";
    if (!isAppHome()) {
      try { localStorage.setItem(STORAGE_KEY, tab); } catch (e) {}
      location.href = withAppParam(homeBase() + (tab === "home" ? "" : "#" + tab));
      return;
    }
    var prev = document.documentElement.getAttribute("data-app-tab") || "home";
    document.documentElement.setAttribute("data-app-tab", tab);
    try { localStorage.setItem(STORAGE_KEY, tab); } catch (e) {}

    if (prev !== tab) {
      document.documentElement.classList.remove("cp-search-open");
      document.documentElement.classList.add("app-tab-switching");
      clearTimeout(setActiveTab._fadeT);
      setActiveTab._fadeT = setTimeout(function () {
        document.documentElement.classList.remove("app-tab-switching");
      }, 240);
    }

    document.querySelectorAll(".app-bottom-nav .app-tab").forEach(function (btn) {
      var on = btn.dataset.tab === tab;
      btn.classList.toggle("is-active", on);
      if (on) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });

    var barTitle = document.querySelector(".app-bar--home .app-bar-title");
    if (barTitle) barTitle.textContent = tabTitle(tab);

    if (opts.pushHash !== false && isAppHome()) {
      var want = tab === "home" ? "" : "#" + tab;
      if (location.hash !== want) {
        history.replaceState(null, "", location.pathname + location.search + want);
      }
    }

    var panel = document.getElementById("appTabAzkar");
    if (panel) panel.hidden = tab !== "azkar";

    document.dispatchEvent(new CustomEvent("cth-app-tab", { detail: { tab: tab } }));

    syncRefreshButton();
    window.scrollTo({ top: 0, behavior: opts.smooth ? "smooth" : "auto" });
  }

  /* Manual refresh for the native app only, on Home and Prayer.
     The public site and the installed PWA do not get this button. */
  function nativeApp() {
    return /CityTimeHubApp/i.test(navigator.userAgent || "") || !!window.AndroidApp;
  }

  function refreshIcon() {
    return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'
      + '<path d="M4.33 8.58L4.56 8.1L4.83 7.63L5.12 7.17L5.45 6.74L5.8 6.33L6.18 5.94L6.58 5.58L7 5.25L7.45 4.94L7.91 4.66L8.39 4.41L8.89 4.2L9.4 4.01L9.91 3.86L10.44 3.75L10.98 3.66L11.51 3.61L12.05 3.6L12.6 3.62L13.13 3.68L13.67 3.77L14.19 3.89L14.71 4.05L15.21 4.24L15.71 4.46L16.18 4.72L16.64 5L17.08 5.31L17.5 5.65L17.9 6.02L18.27 6.41L18.62 6.83L16.06 8.83L15.85 8.57L15.62 8.33L15.37 8.11L15.12 7.9L14.85 7.71L14.57 7.53L14.27 7.38L13.97 7.24L13.66 7.13L13.34 7.03L13.02 6.95L12.69 6.9L12.36 6.86L12.03 6.85L11.7 6.86L11.37 6.89L11.04 6.94L10.72 7.01L10.4 7.1L10.09 7.22L9.79 7.35L9.49 7.5L9.21 7.67L8.94 7.86L8.68 8.07L8.43 8.29L8.2 8.52L7.98 8.78L7.78 9.04L7.6 9.32L7.44 9.61L7.3 9.91Z"/>'
      + '<path d="M20.17 11.45L19.62 5.79L14.81 9.55Z"/>'
      + '<path d="M19.67 15.42L19.44 15.9L19.17 16.37L18.88 16.83L18.55 17.26L18.2 17.67L17.82 18.06L17.42 18.42L17 18.75L16.55 19.06L16.09 19.34L15.61 19.59L15.11 19.8L14.6 19.99L14.09 20.14L13.56 20.25L13.02 20.34L12.49 20.39L11.95 20.4L11.4 20.38L10.87 20.32L10.33 20.23L9.81 20.11L9.29 19.95L8.79 19.76L8.29 19.54L7.82 19.28L7.36 19L6.92 18.69L6.5 18.35L6.1 17.98L5.73 17.59L5.38 17.17L7.94 15.17L8.15 15.43L8.38 15.67L8.63 15.89L8.88 16.1L9.15 16.29L9.43 16.47L9.73 16.62L10.03 16.76L10.34 16.87L10.66 16.97L10.98 17.05L11.31 17.1L11.64 17.14L11.97 17.15L12.3 17.14L12.63 17.11L12.96 17.06L13.28 16.99L13.6 16.9L13.91 16.78L14.21 16.65L14.51 16.5L14.79 16.33L15.06 16.14L15.32 15.93L15.57 15.71L15.8 15.48L16.02 15.22L16.22 14.96L16.4 14.68L16.56 14.39L16.7 14.09Z"/>'
      + '<path d="M3.83 12.55L4.38 18.21L9.19 14.45Z"/>'
      + '</svg>';
  }

  function syncRefreshButton() {
    var btn = document.getElementById("cthRefreshBtn");
    var tab = document.documentElement.getAttribute("data-app-tab") || "home";
    var show = nativeApp() && isAppHome() && (tab === "home" || tab === "prayer");
    if (!show) {
      if (btn) btn.hidden = true;
      return;
    }
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "cthRefreshBtn";
      btn.type = "button";
      btn.className = "app-bar-side icon-btn cth-refresh-btn";
      btn.setAttribute("aria-label", isAr() ? "تحديث" : "Refresh");
      btn.innerHTML = refreshIcon();
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        var reload = function () { location.reload(); };
        try {
          if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
            navigator.serviceWorker.getRegistrations().then(function (rs) {
              return Promise.all(rs.map(function (r) { return r.unregister(); }));
            }).finally(reload);
            return;
          }
        } catch (err) {}
        reload();
      });
      var theme = document.getElementById("themeToggleApp");
      if (theme && theme.parentNode) theme.parentNode.insertBefore(btn, theme.nextSibling);
      else {
        var bar = document.querySelector(".app-bar--home");
        if (!bar) return;
        bar.appendChild(btn);
      }
    }
    btn.hidden = false;
  }

  function buildAzkarHub() {
    if (document.getElementById("appTabAzkar")) return;
    var main = document.getElementById("top");
    if (!main) return;
    var L = labels();
    var p = isAr() ? "/ar" : "";
    var hub = document.createElement("section");
    hub.id = "appTabAzkar";
    hub.className = "app-tab-azkar section";
    hub.hidden = true;
    hub.setAttribute("aria-label", L.azkar);
    hub.innerHTML =
      '<div class="container app-azkar-hub">' +
        '<p class="app-azkar-lead">' + L.azkarHub + '</p>' +
        '<div class="app-azkar-grid">' +
          '<a class="app-azkar-card app-azkar-card--waking" href="' + withAppParam(p + "/azkar/waking/") + '">' +
            '<span class="app-azkar-glow" aria-hidden="true"></span>' +
            '<span class="app-azkar-ico" aria-hidden="true">⏰</span>' +
            '<span class="app-azkar-body"><strong>' + L.azWaking + '</strong><span>' + L.azWakingSub + '</span></span>' +
            '<span class="app-azkar-arrow" aria-hidden="true">→</span>' +
          '</a>' +
          '<a class="app-azkar-card app-azkar-card--morning" href="' + withAppParam(p + "/azkar/morning/") + '">' +
            '<span class="app-azkar-glow" aria-hidden="true"></span>' +
            '<span class="app-azkar-ico" aria-hidden="true">🌅</span>' +
            '<span class="app-azkar-body"><strong>' + L.azMorning + '</strong><span>' + L.azMorningSub + '</span></span>' +
            '<span class="app-azkar-arrow" aria-hidden="true">→</span>' +
          '</a>' +
          '<a class="app-azkar-card app-azkar-card--evening" href="' + withAppParam(p + "/azkar/evening/") + '">' +
            '<span class="app-azkar-glow" aria-hidden="true"></span>' +
            '<span class="app-azkar-ico" aria-hidden="true">🌙</span>' +
            '<span class="app-azkar-body"><strong>' + L.azEvening + '</strong><span>' + L.azEveningSub + '</span></span>' +
            '<span class="app-azkar-arrow" aria-hidden="true">→</span>' +
          '</a>' +
          '<a class="app-azkar-card app-azkar-card--sleep" href="' + withAppParam(p + "/azkar/sleep/") + '">' +
            '<span class="app-azkar-glow" aria-hidden="true"></span>' +
            '<span class="app-azkar-ico" aria-hidden="true">🛌</span>' +
            '<span class="app-azkar-body"><strong>' + L.azSleep + '</strong><span>' + L.azSleepSub + '</span></span>' +
            '<span class="app-azkar-arrow" aria-hidden="true">→</span>' +
          '</a>' +
          '<a class="app-azkar-card app-azkar-card--ruqyah" href="' + withAppParam(p + "/azkar/ruqyah/") + '">' +
            '<span class="app-azkar-glow" aria-hidden="true"></span>' +
            '<span class="app-azkar-ico" aria-hidden="true">💚</span>' +
            '<span class="app-azkar-body"><strong>' + L.azRuqyah + '</strong><span>' + L.azRuqyahSub + '</span></span>' +
            '<span class="app-azkar-arrow" aria-hidden="true">→</span>' +
          '</a>' +
          '<a class="app-azkar-card app-azkar-card--tasbeeh" href="' + withAppParam(p + "/azkar/tasbeeh/") + '">' +
            '<span class="app-azkar-glow" aria-hidden="true"></span>' +
            '<span class="app-azkar-ico" aria-hidden="true">📿</span>' +
            '<span class="app-azkar-body"><strong>' + L.azTasbeeh + '</strong><span>' + L.azTasbeehSub + '</span></span>' +
            '<span class="app-azkar-arrow" aria-hidden="true">→</span>' +
          '</a>' +
        '</div>' +
        '<div id="cthAzkarRemindSlot" class="app-remind-slot" hidden></div>' +
      '</div>';
    var tools = document.querySelector("nav.app-tools");
    if (tools) main.insertBefore(hub, tools);
    else main.appendChild(hub);
  }

  function markAzkarToolsGroup() {
    document.querySelectorAll(".app-tools-group").forEach(function (g) {
      var cat = g.querySelector(".app-tools-cat");
      if (!cat) return;
      if (/Adhkar|الأذكار|📿/.test(cat.textContent)) g.classList.add("app-tools-group--azkar");
    });
  }

  function installBottomNav(activeTab) {
    if (document.querySelector(".app-bottom-nav")) return;
    var L = labels();
    var base = homeBase();
    var nav = document.createElement("nav");
    nav.className = "app-bottom-nav";
    nav.setAttribute("role", "navigation");
    nav.setAttribute("aria-label", isAr() ? "التبويبات الرئيسية" : "Main tabs");

    TAB_IDS.forEach(function (id) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "app-tab" + (id === activeTab ? " is-active" : "");
      btn.dataset.tab = id;
      if (id === activeTab) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
      btn.innerHTML = '<span class="app-tab-ico" aria-hidden="true">' + iconSvg(id) + '</span><span class="app-tab-label">' + L[id] + '</span>';
      nav.appendChild(btn);
    });

    document.body.appendChild(nav);

    nav.addEventListener("click", function (e) {
      var btn = e.target.closest(".app-tab");
      if (!btn) return;
      var tab = btn.dataset.tab;
      if (!tab) return;
      if (isAppHome()) {
        e.preventDefault();
        setActiveTab(tab, { smooth: true });
        return;
      }
      location.href = withAppParam(base + (tab === "home" ? "" : "#" + tab));
    });
  }

  function detectToolTabActive() {
    var path = location.pathname.replace(/\/+$/, "");
    if (/^(\/ar)?\/azkar\//.test(path)) return "azkar";
    if (/^(\/ar)?\/(prayer-clock|qibla|monthly|time-difference|best-time-to-call|meeting-planner|close-ones|cities|guides)/.test(path)) return "tools";
    return "";
  }

  function initHomeTabs() {
    buildAzkarHub();
    markAzkarToolsGroup();
    var tab = readTab();
    if (TAB_IDS.indexOf(tab) < 0) tab = "home";
    setActiveTab(tab, { pushHash: false });
  }

  /* Home + Prayer: the city name opens search. The favorite star stays on the
     city row on Home so it is never trapped inside the hidden toolbar. */
  function placeHomeFavorite() {
    var h2 = document.getElementById("cp-h");
    var save = document.getElementById("cpSave");
    if (!h2 || !save || save.closest(".cp-city-row")) return;
    var row = document.createElement("div");
    row.className = "cp-city-row";
    h2.parentNode.insertBefore(row, h2);
    row.appendChild(h2);
    row.appendChild(save);
  }

  function wireCitySearch() {
    var root = document.documentElement;
    var city = document.getElementById("lt-h");
    var bar = document.querySelector(".cp-toolbar");
    if (!city || !bar || city.dataset.citySearchWired) return;
    city.dataset.citySearchWired = "1";
    city.setAttribute("role", "button");
    city.setAttribute("tabindex", "0");

    function close() { root.classList.remove("cp-search-open"); }
    function open() {
      root.classList.add("cp-search-open");
      var input = bar.querySelector("input");
      if (input) setTimeout(function () { input.focus(); }, 60);
    }
    function canToggle() {
      var tab = root.getAttribute("data-app-tab");
      return tab === "prayer" || tab === "home";
    }
    function toggle() {
      if (!canToggle()) return;
      root.classList.contains("cp-search-open") ? close() : open();
    }

    city.addEventListener("click", toggle);
    city.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    window.addEventListener("cth-city", close);
    document.addEventListener("click", function (e) {
      if (!root.classList.contains("cp-search-open")) return;
      if (bar.contains(e.target) || city.contains(e.target)) return;
      if (e.target.closest && e.target.closest(".cp-save")) return;
      close();
    });
  }

  /* Prayer tab: the nearest occasion is enough on screen; tapping the row opens
     the rest. And the two notices that said the same thing become one, once,
     at the foot of the tab. */
  function wirePrayerRows() {
    var ar = (document.documentElement.getAttribute("lang") || "en").slice(0, 2) === "ar";

    var occ = document.getElementById("occasions");
    if (occ && !occ.dataset.rowWired && occ.tagName !== "A" && !occ.classList.contains("occasions-link")) {
      occ.dataset.rowWired = "1";
      occ.setAttribute("role", "button");
      occ.setAttribute("tabindex", "0");
      var toggle = function () {
        if (document.documentElement.getAttribute("data-app-tab") !== "prayer") return;
        occ.classList.toggle("is-open");
      };
      occ.addEventListener("click", toggle);
      occ.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
      });
    }

    var host = document.querySelector(".cp-devotion");
    if (host && !document.getElementById("cpTabNote")) {
      var note = document.createElement("p");
      note.id = "cpTabNote";
      note.className = "cp-tab-note";
      note.textContent = ar
        ? "الأوقات تقديرية للاسترشاد، والمواعيد تخضع لرؤية الهلال."
        : "Times are approximate, for guidance, and dates depend on the sighting of the moon.";
      host.appendChild(note);
    }
  }

  /* The soft keyboard shortens the viewport, and a tab bar pinned to the bottom
     then sits on top of the keyboard and takes the room the field being typed
     into needs — on the tool pages the field is pushed up behind the app bar and
     has to be scrolled back to. So the tabs step aside while typing, and the
     field is carried into the space that is left. */
  function wireKeyboard() {
    var root = document.documentElement;
    var timers = [];

    function isField(el) {
      if (!el) return false;
      if (el.isContentEditable) return true;
      var tag = (el.tagName || "").toLowerCase();
      if (tag === "textarea") return true;
      if (tag !== "input") return false;
      return !/^(button|submit|reset|checkbox|radio|range|color|file|image|hidden)$/i
        .test(el.getAttribute("type") || "text");
    }

    function reveal() {
      var el = document.activeElement;
      if (!isField(el)) return;
      var vv = window.visualViewport;
      var vh = (vv && vv.height) || window.innerHeight;
      var bar = document.querySelector(".app-bar");
      var ceiling = bar ? bar.getBoundingClientRect().bottom : 0;
      var box = el.getBoundingClientRect();
      if (box.top > ceiling + 8 && box.bottom < vh - 8) return;
      try { el.scrollIntoView({ block: "center", behavior: "auto" }); }
      catch (e) { el.scrollIntoView(false); }
    }

    function clear() {
      timers.forEach(function (t) { clearTimeout(t); });
      timers = [];
    }

    function open() {
      if (!window.matchMedia("(max-width: 900px)").matches) return;
      clear();
      root.classList.add("kb-open");
      // The keyboard slides in, and the viewport settles a moment after it.
      [80, 260, 480].forEach(function (ms) { timers.push(setTimeout(reveal, ms)); });
    }

    function close() {
      clear();
      timers.push(setTimeout(function () {
        if (isField(document.activeElement)) return;
        root.classList.remove("kb-open");
      }, 120));
    }

    document.addEventListener("focusin", function (e) { if (isField(e.target)) open(); });
    document.addEventListener("focusout", function (e) {
      if (!isField(e.target)) return;
      if (isField(e.relatedTarget)) return;
      close();
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", function () {
        if (root.classList.contains("kb-open")) reveal();
      });
    }
  }

  function init() {
    if (!inAppMode()) return;
    document.documentElement.classList.add("app-mode");

    var active = isAppHome() ? readTab() : (detectToolTabActive() || "");
    installBottomNav(active || "home");
    if (isAppHome()) initHomeTabs();
    placeHomeFavorite();
    wireCitySearch();
    wireKeyboard();
    // The occasions card and the insights card are injected after load.
    wirePrayerRows();
    setTimeout(wirePrayerRows, 1200);
    setTimeout(wirePrayerRows, 3000);
    syncRefreshButton();
    document.addEventListener("cth-app-tab", syncRefreshButton);

    window.addEventListener("hashchange", function () {
      if (!isAppHome()) return;
      var t = tabFromHash();
      if (t) setActiveTab(t, { pushHash: false });
    });
  }

  if (document.readyState !== "loading") init();
  else document.addEventListener("DOMContentLoaded", init);

  window.CTH_AppTabs = { setActiveTab: setActiveTab, inAppMode: inAppMode };
})();
