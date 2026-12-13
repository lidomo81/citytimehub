/* =====================================================================
   CityTimeHub — js/home-board.js
   App-mode Home only. The public site and the Prayer tab stay as they are.
   City + star sit on the start side, the weekday stays centered, and the
   two date cards keep opening their calendars. Under them: four cities,
   five prayers. The line under the table is the only way to change a row.
   ===================================================================== */
(() => {
  "use strict";

  var KEY = "cth-home-four";
  var EGYPT = ["cairo", "alexandria", "giza", "aswan"];
  /* Used the moment Home paints. The table must not wait on cities.json
     or on the home city's country string matching the file exactly. */
  var FALLBACK = [
    { slug: "cairo", name: "Cairo", name_ar: "القاهرة", country: "Egypt", country_ar: "مصر", lat: 30.0444, lng: 31.2357, method: 5, school: 0, tz: "Africa/Cairo" },
    { slug: "alexandria", name: "Alexandria", name_ar: "الإسكندرية", country: "Egypt", country_ar: "مصر", lat: 31.2001, lng: 29.9187, method: 5, school: 0, tz: "Africa/Cairo" },
    { slug: "giza", name: "Giza", name_ar: "الجيزة", country: "Egypt", country_ar: "مصر", lat: 30.0131, lng: 31.2089, method: 5, school: 0, tz: "Africa/Cairo" },
    { slug: "aswan", name: "Aswan", name_ar: "أسوان", country: "Egypt", country_ar: "مصر", lat: 24.0889, lng: 32.8998, method: 5, school: 0, tz: "Africa/Cairo" }
  ];
  var settled = false;
  var PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
  var cities = [];
  var boardCities = [];
  var times = {};
  var dayStamp = "";
  var fetchedAt = 0;
  var fetchOk = false;
  var fetchTries = 0;
  var quarterDone = "";
  var loadGen = 0;
  var dialog = null;
  var draft = [];

  function inApp() {
    return document.documentElement.classList.contains("app-mode")
      || /CityTimeHubApp/i.test(navigator.userAgent || "")
      || new URLSearchParams(location.search).get("app") === "1";
  }

  function isHomeDoc() {
    var p = location.pathname.replace(/\/+$/, "") || "/";
    return p === "/" || p === "/ar";
  }

  function isAr() {
    return (document.documentElement.getAttribute("lang") || "").slice(0, 2) === "ar"
      || location.pathname.indexOf("/ar") === 0;
  }

  function onHomeTab() {
    return (document.documentElement.getAttribute("data-app-tab") || "home") === "home";
  }

  function txt(ar, en) { return isAr() ? ar : en; }

  function label(c) {
    if (!c) return "";
    return isAr() ? (c.name_ar || c.name || "") : (c.name || c.name_ar || "");
  }

  function countryOf(c) {
    if (!c) return "";
    return isAr() ? (c.country_ar || c.country || "") : (c.country || c.country_ar || "");
  }

  function pack(c) {
    if (!c || c.lat == null || c.lng == null) return null;
    return {
      slug: c.slug || ("w:" + Number(c.lat).toFixed(4) + "," + Number(c.lng).toFixed(4)),
      name: c.name || "",
      name_ar: c.name_ar || c.name || "",
      country: c.country || "",
      country_ar: c.country_ar || c.country || "",
      lat: Number(c.lat),
      lng: Number(c.lng),
      method: c.method != null ? c.method : 3,
      school: c.school != null ? c.school : 0,
      tz: c.tz || ""
    };
  }

  function readSaved() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!Array.isArray(raw)) return null;
      var out = raw.map(pack).filter(Boolean).slice(0, 4);
      return out.length ? out : null;
    } catch (e) { return null; }
  }

  function writeSaved(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  }

  function currentCity() {
    try {
      var raw = window.cthGetPrayerCity && window.cthGetPrayerCity();
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function placeName(city) {
    return ((city && city.country) || "") + " " + ((city && city.country_ar) || "");
  }

  function isEgypt(city) {
    var s = placeName(city).toLowerCase();
    return s.indexOf("egypt") >= 0 || s.indexOf("مصر") >= 0;
  }

  function sameCountry(c, city) {
    if (!c || !city) return false;
    var a = [city.country, city.country_ar].filter(Boolean);
    var b = [c.country, c.country_ar].filter(Boolean);
    for (var i = 0; i < a.length; i++) {
      for (var j = 0; j < b.length; j++) {
        if (a[i] === b[j]) return true;
        if (a[i].length > 3 && b[j].length > 3 && (a[i].indexOf(b[j]) !== -1 || b[j].indexOf(a[i]) !== -1)) return true;
      }
    }
    return false;
  }

  function fallbackRows() {
    return FALLBACK.map(function (c) { return pack(c); }).filter(Boolean);
  }

  function defaultsFor(city) {
    var pool = cities.filter(function (c) { return sameCountry(c, city); });
    if (!pool.length && city && city.tz) {
      pool = cities.filter(function (c) { return c.tz && c.tz === city.tz; });
    }
    var egypt = isEgypt(city);
    var slugs = egypt ? EGYPT.slice() : [];
    var picked = [];
    slugs.forEach(function (slug) {
      var hit = pool.find(function (c) { return c.slug === slug; })
        || cities.find(function (c) { return c.slug === slug; });
      if (hit) picked.push(pack(hit));
    });
    if (!egypt) {
      pool.filter(function (c) { return c.featured; }).concat(pool).forEach(function (c) {
        if (picked.length >= 4) return;
        if (picked.some(function (p) { return p.slug === c.slug; })) return;
        var row = pack(c);
        if (row) picked.push(row);
      });
    }
    return picked.slice(0, 4);
  }

  function ensureCountry() {
    var h2 = document.getElementById("cp-h");
    if (!h2 || document.getElementById("cthCountry")) return;
    var span = document.createElement("span");
    span.id = "cthCountry";
    span.className = "cth-country";
    h2.appendChild(span);
  }

  function paintCountry() {
    ensureCountry();
    var span = document.getElementById("cthCountry");
    var city = currentCity();
    if (span) span.textContent = countryOf(city);
  }

  function splitDate(text) {
    var t = String(text || "").replace(/[\u0660-\u0669\u06F0-\u06F9]/g, function (ch) {
      return String.fromCharCode((ch.charCodeAt(0) & 15) + 48);
    }).replace(/\s+/g, " ").trim();
    var m = t.match(/^(\d+)\s+(.+?)\s+(\d+)(?:\s+(.+))?$/);
    if (!m) return null;
    return { day: m[1], month: m[2], year: m[3], era: m[4] || "" };
  }

  function dressCard(item, kind) {
    if (!item || item.querySelector(".cth-face")) return;
    var face = document.createElement("span");
    face.className = "cth-face";
    face.setAttribute("aria-hidden", "true");
    face.innerHTML =
      '<span class="cth-band"><i class="cth-hole"></i><span class="cth-band-label"></span><i class="cth-hole"></i></span>' +
      '<span class="cth-body"><span class="cth-num"></span><span class="cth-month"></span></span>' +
      '<span class="cth-foot"></span>';
    item.appendChild(face);
    var src = item.querySelector(".datebar-val");
    var paint = function () {
      var band = face.querySelector(".cth-band-label");
      var num = face.querySelector(".cth-num");
      var month = face.querySelector(".cth-month");
      var foot = face.querySelector(".cth-foot");
      band.textContent = kind === "hijri" ? txt("هجري", "Hijri") : txt("ميلادي", "Gregorian");
      var parts = splitDate(src ? src.textContent : "");
      if (!parts) {
        num.textContent = "—";
        month.textContent = "";
        foot.textContent = "";
        return;
      }
      num.textContent = parts.day;
      month.textContent = parts.month;
      if (kind === "hijri") foot.textContent = parts.year + (parts.era ? " " + parts.era : "");
      else foot.textContent = parts.year + (isAr() ? " م" : "");
    };
    paint();
    if (src) {
      new MutationObserver(paint).observe(src, { childList: true, characterData: true, subtree: true });
    }
  }

  function use12() {
    var mode = window.__cthTimeFmt || "";
    if (mode === "12") return true;
    if (mode === "auto" && window.__cthDevice12) return true;
    return false;
  }

  function fmtTime(hm) {
    var m = String(hm || "").match(/^(\d{1,2}):(\d{2})/);
    if (!m) return "—";
    var h = +m[1], min = m[2];
    if (!use12()) return (h < 10 ? "0" : "") + h + ":" + min;
    var am = h < 12;
    var h12 = h % 12;
    if (!h12) h12 = 12;
    return h12 + ":" + min + (isAr() ? (am ? " ص" : " م") : (am ? " AM" : " PM"));
  }

  function hookClockFormat() {
    var fn = window.__cthApplyClockFmt;
    if (typeof fn !== "function" || fn.__homeBoard) return;
    function wrapped(force) {
      fn(force);
      paintTimes();
    }
    wrapped.__homeBoard = 1;
    window.__cthApplyClockFmt = wrapped;
  }

  function prayerNames() {
    return isAr()
      ? ["الفجر", "الظهر", "العصر", "المغرب", "العشاء"]
      : ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
  }

  function homeIndex() {
    var city = currentCity();
    if (!city) return -1;
    var named = -1;
    var best = -1;
    var bestD = 0.02;
    boardCities.forEach(function (c, i) {
      if (!c) return;
      if (city.slug && c.slug === city.slug) named = i;
      var a = String(city.name || "").toLowerCase();
      if (a && a === String(c.name || "").toLowerCase()) named = i;
      if (city.lat == null || c.lat == null) return;
      var d = Math.max(Math.abs(Number(city.lat) - Number(c.lat)), Math.abs(Number(city.lng) - Number(c.lng)));
      if (d < bestD) { bestD = d; best = i; }
    });
    return named >= 0 ? named : best;
  }

  function paintTimes() {
    var body = document.getElementById("cthBoardBody");
    if (!body) return;
    var names = prayerNames();
    var homeRow = homeIndex();
    body.innerHTML = boardCities.map(function (c, i) {
      var row = times[c.slug] || {};
      var cells = PRAYERS.map(function (p) {
        return '<td><bdi dir="ltr">' + fmtTime(row[p]) + "</bdi></td>";
      }).join("");
      var home = i === homeRow ? " is-home" : "";
      return '<tr class="' + home.trim() + '"><td class="cth-c">' + escapeHtml(label(c)) + "</td>" + cells + "</tr>";
    }).join("");
    var head = document.getElementById("cthBoardHead");
    if (head) {
      head.innerHTML = "<tr><th class=\"cth-c\">" + txt("المدينة", "City") + "</th>" +
        names.map(function (n) { return "<th>" + n + "</th>"; }).join("") + "</tr>";
    }
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function apiDate(city) {
    try {
      var fmt = new Intl.DateTimeFormat("en-GB", {
        timeZone: city.tz || undefined,
        year: "numeric", month: "2-digit", day: "2-digit"
      });
      var parts = fmt.formatToParts(new Date());
      var g = function (t) { return parts.find(function (p) { return p.type === t; }).value; };
      return g("day") + "-" + g("month") + "-" + g("year");
    } catch (e) {
      var n = new Date();
      var p = function (v) { return (v < 10 ? "0" : "") + v; };
      return p(n.getDate()) + "-" + p(n.getMonth() + 1) + "-" + n.getFullYear();
    }
  }

  function deviceDay(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate();
  }

  function pastQuarter(d) {
    d = d || new Date();
    return d.getHours() > 0 || d.getMinutes() >= 15;
  }

  function rosterKey() {
    return boardCities.map(function (c) {
      return (c.slug || "") + "@" + apiDate(c);
    }).join("|");
  }

  function armQuarter(now) {
    if (armQuarter.timer) return;
    now = now || new Date();
    if (pastQuarter(now)) return;
    var at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 15, 5, 0);
    var wait = at.getTime() - now.getTime();
    if (wait < 1000) wait = 1000;
    armQuarter.timer = setTimeout(function () {
      armQuarter.timer = 0;
      refreshIfDue();
    }, wait);
  }

  function markFetch() {
    var now = new Date();
    var key = rosterKey();
    if (key !== dayStamp) fetchTries = 0;
    dayStamp = key;
    fetchedAt = now.getTime();
    fetchOk = false;
    fetchTries += 1;
    if (pastQuarter(now)) {
      quarterDone = deviceDay(now);
      if (armQuarter.timer) {
        clearTimeout(armQuarter.timer);
        armQuarter.timer = 0;
      }
    } else {
      armQuarter(now);
    }
  }

  function fetchedBeforeQuarter() {
    if (!fetchedAt) return false;
    var f = new Date(fetchedAt);
    var n = new Date();
    return f.getFullYear() === n.getFullYear() && f.getMonth() === n.getMonth() && f.getDate() === n.getDate()
      && f.getHours() === 0 && f.getMinutes() < 15;
  }

  /* New day (each city's own date), return from background, and one more
     fetch after 00:15 if the first fetch of the day was still in that
     first quarter-hour. The cells are never a saved timetable. */
  function refreshIfDue(force) {
    if (!boardCities.length) return;
    var dayChanged = rosterKey() !== dayStamp;
    var needQuarter = fetchedBeforeQuarter() && pastQuarter() && quarterDone !== deviceDay();
    if (!dayChanged && !needQuarter && fetchOk) return;
    if (!force && !dayChanged && !needQuarter && fetchTries >= 3) return;
    if (!force && !dayChanged && !needQuarter && fetchedAt && Date.now() - fetchedAt < 15000) return;
    loadTimes();
  }

  function loadTimes() {
    var gen = ++loadGen;
    markFetch();
    paintTimes();
    boardCities.forEach(function (c) {
      var ds = apiDate(c);
      var url = "https://api.aladhan.com/v1/timings/" + ds +
        "?latitude=" + encodeURIComponent(c.lat) +
        "&longitude=" + encodeURIComponent(c.lng) +
        "&method=" + encodeURIComponent(c.method == null ? 3 : c.method) +
        "&school=" + encodeURIComponent(c.school == null ? 0 : c.school);
      fetch(url).then(function (r) { return r.ok ? r.json() : null; }).then(function (data) {
        if (gen !== loadGen) return;
        var t = data && data.data && data.data.timings;
        if (!t) return;
        var clean = function (v) { return String(v || "").split(" ")[0]; };
        times[c.slug] = {
          Fajr: clean(t.Fajr), Dhuhr: clean(t.Dhuhr), Asr: clean(t.Asr),
          Maghrib: clean(t.Maghrib), Isha: clean(t.Isha)
        };
        fetchOk = true;
        paintTimes();
        pushWidget();
      }).catch(function () {});
    });
  }

  function pushWidget() {
    try {
      if (!window.AndroidApp || !AndroidApp.syncCitiesBoard) return;
      if (!boardCities.length) return;
      var home = homeIndex();
      var rows = boardCities.slice(0, 4).map(function (c, i) {
        var t = times[c.slug] || {};
        return {
          slug: c.slug,
          name: c.name || "",
          name_ar: c.name_ar || c.name || "",
          tz: c.tz || "",
          lat: c.lat,
          lng: c.lng,
          method: c.method == null ? 5 : c.method,
          school: c.school == null ? 0 : c.school,
          home: i === home,
          ds: apiDate(c),
          Fajr: t.Fajr || "",
          Dhuhr: t.Dhuhr || "",
          Asr: t.Asr || "",
          Maghrib: t.Maghrib || "",
          Isha: t.Isha || ""
        };
      });
      AndroidApp.syncCitiesBoard(JSON.stringify(rows));
    } catch (e) {}
  }
  window.cthPushHomeWidget = pushWidget;

  function buildBoard() {
    if (document.getElementById("cthHomeBoard")) return;
    var head = document.querySelector(".cp-devotion .cp-dev-head");
    if (!head || !head.parentNode) return;
    var board = document.createElement("section");
    board.id = "cthHomeBoard";
    board.className = "cth-board";
    board.setAttribute("aria-label", txt("مواقيت أربع مدن", "Prayer times for four cities"));
    board.innerHTML =
      '<table><thead id="cthBoardHead"></thead><tbody id="cthBoardBody"></tbody></table>' +
      '<button type="button" id="cthCityHint" class="cth-hint"></button>';
    head.parentNode.insertBefore(board, head.nextSibling);
    var hint = document.getElementById("cthCityHint");
    hint.textContent = txt("يمكنك تغيير المدن من هنا", "You can change the cities here");
    hint.addEventListener("click", openDialog);
  }

  function searchIcon() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"></circle><path d="M16 16 L20.5 20.5"></path></svg>';
  }

  function ensureDialog() {
    if (dialog) return dialog;
    dialog = document.createElement("div");
    dialog.id = "cthCityDialog";
    dialog.className = "cth-dialog-back";
    dialog.hidden = true;
    dialog.innerHTML =
      '<div class="cth-dialog" role="dialog" aria-modal="true" aria-labelledby="cthCityDialogTitle">' +
        '<h2 id="cthCityDialogTitle"></h2>' +
        '<div class="cth-fields"></div>' +
        '<div class="cth-rule"></div>' +
        '<div class="cth-actions">' +
          '<button type="button" class="cth-no"></button>' +
          '<button type="button" class="cth-save"></button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(dialog);
    dialog.querySelector(".cth-no").addEventListener("click", closeDialog);
    dialog.querySelector(".cth-save").addEventListener("click", saveDialog);
    dialog.addEventListener("click", function (e) { if (e.target === dialog) closeDialog(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && dialog && !dialog.hidden) closeDialog();
    });
    return dialog;
  }

  function wireField(box, index) {
    var input = box.querySelector("input");
    var list = box.querySelector(".ac-list");
    input.addEventListener("focus", function () {
      try { input.select(); } catch (e) {}
    });
    var arm = function () {
      if (!window.cthAttachCitySearch) return false;
      window.cthAttachCitySearch(input, list, function (city) {
        var row = pack(city);
        if (!row) return;
        draft[index] = row;
        input.value = label(row);
      });
      return true;
    };
    if (!arm()) {
      var n = 0;
      var t = setInterval(function () {
        if (arm() || ++n > 20) clearInterval(t);
      }, 200);
    }
  }

  function openDialog() {
    var box = ensureDialog();
    draft = boardCities.map(function (c) { return pack(c); });
    box.querySelector("#cthCityDialogTitle").textContent = txt("تغيير المدن", "Change cities");
    box.querySelector(".cth-save").textContent = txt("حفظ", "Save");
    box.querySelector(".cth-no").textContent = txt("لا", "No");
    var host = box.querySelector(".cth-fields");
    host.innerHTML = "";
    for (var i = 0; i < 4; i++) {
      var field = document.createElement("div");
      field.className = "cth-field";
      field.innerHTML =
        searchIcon() +
        '<input type="text" autocomplete="off" role="combobox" aria-expanded="false" aria-autocomplete="list" />' +
        '<ul class="ac-list" role="listbox" hidden></ul>';
      var input = field.querySelector("input");
      input.setAttribute("aria-label", txt("المدينة " + (i + 1), "City " + (i + 1)));
      input.placeholder = txt("ابحث باسم المدينة", "Search by city name");
      input.value = draft[i] ? label(draft[i]) : "";
      host.appendChild(field);
      wireField(field, i);
    }
    box.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeDialog() {
    if (!dialog) return;
    dialog.hidden = true;
    document.body.style.overflow = "";
  }

  function saveDialog() {
    var next = [];
    for (var i = 0; i < 4; i++) {
      if (draft[i]) next.push(draft[i]);
    }
    if (next.length) {
      boardCities = next;
      writeSaved(boardCities);
      times = {};
      pushWidget();
      loadTimes();
    }
    closeDialog();
  }

  function bootCities() {
    try {
      var saved = readSaved();
      var picked = saved;
      var persist = false;
      if (!picked) {
        var city = currentCity();
        picked = (city && cities.length) ? defaultsFor(city) : [];
        persist = picked.length > 0;
        if (!picked.length) {
          picked = fallbackRows();
          if (city) {
            var row = pack(city);
            if (row && !picked.some(function (p) { return p.slug === row.slug; })) {
              picked = [row].concat(picked).slice(0, 4);
            }
          }
        }
      }
      if (!picked || !picked.length) picked = fallbackRows();
      var same = boardCities.length === picked.length && boardCities.every(function (c, i) {
        return c && picked[i] && c.slug === picked[i].slug;
      });
      boardCities = picked;
      if (saved || persist) settled = true;
      if (persist) writeSaved(boardCities);
      buildBoard();
      paintCountry();
      if (!same) {
        times = {};
        loadTimes();
      } else {
        paintTimes();
      }
    } catch (e) {
      boardCities = fallbackRows();
      buildBoard();
      loadTimes();
    }
  }

  function pullCities() {
    if (window.cthListCities) {
      try {
        var shared = window.cthListCities();
        if (shared && shared.length) {
          cities = shared;
          bootCities();
          return;
        }
      } catch (e) {}
    }
    if (pullCities.busy) return;
    pullCities.busy = true;
    fetch("/data/cities.json").then(function (r) {
      if (!r.ok) throw new Error("cities");
      return r.json();
    }).then(function (data) {
      var list = data && data.cities;
      if (list && list.length) cities = list;
      bootCities();
    }).catch(function () {
      bootCities();
    }).then(function () {
      pullCities.busy = false;
    });
  }

  function start() {
    if (!inApp() || !isHomeDoc()) return;
    if (document.body.dataset.cthHomeBoard) return;
    document.body.dataset.cthHomeBoard = "1";
    document.querySelectorAll(".datebar-item--greg").forEach(function (el) { dressCard(el, "greg"); });
    document.querySelectorAll(".datebar-item--hijri").forEach(function (el) { dressCard(el, "hijri"); });
    ensureCountry();
    paintCountry();
    bootCities();
    pullCities();
    window.addEventListener("cth-city", function () {
      paintCountry();
      if (!readSaved()) bootCities();
      else paintTimes();
      pushWidget();
    });
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") refreshIfDue(true);
    });
    window.addEventListener("pageshow", function () { refreshIfDue(true); });
    document.addEventListener("cth-app-tab", function () { refreshIfDue(true); });
    var ticks = 0;
    var arm = setInterval(function () {
      hookClockFormat();
      if (!settled) pullCities();
      else if (document.getElementById("cthBoardBody")) paintTimes();
      if (++ticks > 40) clearInterval(arm);
    }, 500);
    setInterval(function () {
      hookClockFormat();
      refreshIfDue();
    }, 1000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
