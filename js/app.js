/* =====================================================================
   CityTimeHub — app.js  (Globe edition)
   Live clocks via Intl.DateTimeFormat (no clock API), the live day/night
   globe in the hero, city grid + search, reference clocks,
   prayer times, Hijri date and sunrise/sunset (AlAdhan).
   ===================================================================== */
(() => {
  "use strict";

  /* ---------- Language (reads <html lang>) ---------- */
  const LANG = (document.documentElement.lang || "en").slice(0, 2) === "ar" ? "ar" : "en";
  const I18N = {
    en: {
      addFav: "Add to My Cities", remFav: "Remove from My Cities",      next: "Next",
      pinMax: n => `You can pin up to ${n} cities.`,
      prayerErr: "Couldn't load prayer times. Check your connection and try again.",
      cityErr: "Couldn't load city data.",
      prayers: ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"],
      ah: "AH", na: "n/a",
      dayLen: (h, m) => `${h}h ${m}m`,
      localEyebrow: "Your local time", homeEyebrow: "Your city", save: "My favorite city", saved: "Favorite ✓",
      inHM: (h, m) => h ? `in ${h}h ${m}m` : `in ${m}m`, tomorrow: "tomorrow",
      heroRemain: name => `Time remaining until ${name}`,
      iftar: "Iftar", imsak: "Imsak", ramadanDay: d => `Ramadan ${d}`, am: "AM", pm: "PM",
      arcNext: (name, h, m, whenLabel) => {
        const when = whenLabel ? `<span class="sun-arc-when">${whenLabel}</span>` : "";
        const eta = h
          ? `<span class="sun-arc-in">in ${h}h ${m}m</span>`
          : `<span class="sun-arc-in">in ${String(m).padStart(2, "0")} min</span>`;
        return `<strong>${name}</strong>${when}${eta}`;
      },
      savedToast: "Saved to My Cities.", removedToast: "Removed from My Cities.", favFull: n => `You can save up to ${n} cities.`,
      myFav: "My favorite cities", favShort: "Cities",
      favEmpty: "Save a city with the star above — it will appear here.",
      favEmptyApp: "Tap the star above to save a city — it will show up here for quick access.",
      greetDawn: "A peaceful start — Fajr’s light is near 🌅",
      greetMorning: "Good morning — may your day begin with remembrance 🤍",
      greetDusk: "As the day softens — Maghrib is near 🌇",
      defaultCity: "Opens by default", setDefaultToast: "Set as your default city on open.",
      streakDays: n => `${n} day${n === 1 ? "" : "s"} keeping faith with Him — may Allah keep you steadfast`, streakStart: "Begin your journey today 🌱",
      todayWord: "Today", dayDone: "Today's prayers, complete 🤍", streakNew: "🌙 May your prayers be a comfort to your heart — accepted, in shā’ Allah 🤍",
      dua: "اللَّهُمَّ أَعِنَّا عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ",
      duaTr: "O Allah, help us to remember You, thank You, and worship You well.",
      recover: name => `Pray ${name} now — a moment before Allah brings the heart peace 🤍`,
      recoverPending: list => `${list} await you — return to Allah, one step at a time 🤍`,
      recoverSeveral: n => n === 5
        ? "Today's prayers await you — start with what you can, one step at a time 🤍"
        : `${n} prayers await you — start with what you can, one step at a time 🤍`,
      weekTitle: "Last 7 days", commitmentTitle: "Prayer commitment", commitmentStart: "Start with the next prayer", commitmentStreak: n => `${n} day${n === 1 ? "" : "s"} in a row`, statsTitle: "Your adherence", currentStreak: "Current streak", bestStreak: "Best streak",
      legendFull: "Complete", legendPart: "Partial", legendNone: "Missed", statsClose: "Back", statsHint: "Tap for details",
      streakNote: "This counter is only to encourage you to keep your prayers — not to collect any data. Everything stays on your device. Be honest with Allah and with yourself 🤍",
      openPrayer: "Open prayer",
      appAzkarHint: "Tap a prayer for its after-prayer adhkar and to log your adherence",
      checkinAsk: name => `Did you pray ${name}?`,
      checkinYes: "Yes, I prayed",
      checkinAlso: "Also pending",
      checkinMarked: name => `${name} logged — may Allah accept it 🤍`,
      tipFav: "Your favorite city",
      tipFavPrimary: "Your primary favorite city",
      tipLocalCity: "Back to your local city",
      tipInstall: "Install this city as an app",
      tipLocate: "Detect my location",
      locateBusy: "Detecting your city…",
      locateOk: name => `Showing prayer times for ${name}.`,
      locateDenied: "Location permission was denied. You can still search by city name.",
      locateUnavailable: "Couldn't detect your location. Check GPS or try again.",
      locateTimeout: "Location took too long. Enable location services and try again.",
      locateInsecure: "Location needs a secure connection (HTTPS).",
      locateUnsupported: "This browser doesn't support location detection.",
      locateNear: "Near you",
    },
    ar: {
      addFav: "أضِف إلى مدني", remFav: "أزِل من مدني",
      next: "التالية",
      pinMax: n => `يمكنك تثبيت حتى ${n} مدن.`,
      prayerErr: "تعذّر تحميل مواقيت الصلاة. تحقّق من اتصالك وحاول مرة أخرى.",
      cityErr: "تعذّر تحميل بيانات المدن.",
      prayers: ["الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"],
      ah: "هـ", na: "غير متاح",
      dayLen: (h, m) => `${h}h ${m}m`,
      localEyebrow: "وقتك المحلي", homeEyebrow: "مدينتك", save: "مدينتي المفضلة", saved: "مفضلة ✓",
      inHM: (h, m) => h ? `بعد ${h} س ${m} د` : `بعد ${m} د`, tomorrow: "غدًا",
      heroRemain: name => `المتبقي إلى ${name}`,
      iftar: "الإفطار", imsak: "الإمساك", ramadanDay: d => `${d} رمضان`, am: "ص", pm: "م",
      arcNext: (name, h, m, whenLabel) => {
        const when = whenLabel ? `<span class="sun-arc-when">${whenLabel}</span>` : "";
        const eta = h
          ? `<span class="sun-arc-in">بعد ${h} س و ${m} د</span>`
          : `<span class="sun-arc-in">بعد ${String(m).padStart(2, "0")} دقيقة</span>`;
        return `<strong>${name}</strong>${when}${eta}`;
      },
      savedToast: "تم الحفظ في مدني.", removedToast: "تمت الإزالة من مدني.", favFull: n => `تقدر تحفظ حتى ${n} مدن.`,
      myFav: "مدني المفضلة", favShort: "مدني",
      favEmpty: "احفظ مدينة بالنجمة في الأعلى — ستظهر هنا.",
      favEmptyApp: "اضغط النجمة بالأعلى لحفظ مدينة — هتظهر هنا للوصول السريع.",
      greetDawn: "بداية هادئة — نور الفجر قريب 🌅",
      greetMorning: "صباح الخير — ابدأ يومك بذكر الله 🤍",
      greetDusk: "مع هدوء النهار — المغرب قريب 🌇",
      defaultCity: "تظهر عند الفتح", setDefaultToast: "تم تعيينها لتظهر عند فتح الموقع.",
      streakDays: n => `منذ ${n === 1 ? "يومٍ" : n === 2 ? "يومين" : n + " " + ((n >= 3 && n <= 10) ? "أيام" : "يومًا")} وأنت على العهد.. ثبّتك الله`,
      streakStart: "ابدأ رحلتك اليوم 🌱",
      todayWord: "اليوم", dayDone: "تمّت صلوات اليوم 🤍", streakNew: "🌙 قرّت عينُك بالصلاة.. تقبّل الله منك وأحسن إليك 🤍",
      dua: "اللَّهُمَّ أَعِنَّا عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ",
      duaTr: "",
      recover: name => `أدِّ ${name} الآن.. فلحظةٌ بين يدي الله تُطمئن القلب 🤍`,
      recoverPending: list => `${list} بانتظارك — عُد إلى الله خطوةً خطوة 🤍`,
      recoverSeveral: n => n === 5
        ? "صلوات اليوم بانتظارك — ابدأ بما تستطيع، خطوةً خطوة 🤍"
        : `${n} صلوات بانتظارك — ابدأ بما تستطيع، خطوةً خطوة 🤍`,
      weekTitle: "آخر ٧ أيام", commitmentTitle: "التزامك بالصلاة", commitmentStart: "ابدأ بالصلاة القادمة", commitmentStreak: n => n === 1 ? "يوم واحد متتالٍ" : n === 2 ? "يومان متتاليان" : `${n} أيام متتالية`, statsTitle: "التزامك", currentStreak: "سلسلتك الحالية", bestStreak: "أطول سلسلة",
      legendFull: "مكتمل", legendPart: "جزئي", legendNone: "فائت", statsClose: "رجوع", statsHint: "اضغط للتفاصيل",
      streakNote: "هذا العدّاد وسيلة لتحفيزك على المحافظة على صلاتك، وليس لجمع أي معلومات — بياناتك محفوظة على جهازك وحده. فاجعلها صدقًا مع الله ومع نفسك 🤍",
      openPrayer: "افتح الصلاة",
      appAzkarHint: "اضغط على الصلاة لفتح أذكار ما بعدها وتسجيل التزامك",
      checkinAsk: name => `هل صلّيت ${name}؟`,
      checkinYes: "نعم، صلّيت",
      checkinAlso: "متبقّي أيضًا",
      checkinMarked: name => `تم تسجيل ${name} — تقبّل الله 🤍`,
      tipFav: "مدينتك المفضلة",
      tipFavPrimary: "مدينتك المفضلة الأساسية",
      tipLocalCity: "العودة إلى مدينتك المحلية",
      tipInstall: "ثبّت هذه المدينة كتطبيق",
      tipLocate: "تحديد موقعي",
      locateBusy: "جارٍ تحديد مدينتك…",
      locateOk: name => `مواقيت الصلاة لـ ${name}.`,
      locateDenied: "تم رفض إذن الموقع. يمكنك البحث باسم المدينة.",
      locateUnavailable: "تعذّر تحديد موقعك. تحقّق من GPS أو حاول مرة أخرى.",
      locateTimeout: "استغرق تحديد الموقع وقتاً طويلاً. فعّل خدمات الموقع وحاول مرة أخرى.",
      locateInsecure: "تحديد الموقع يتطلب اتصالاً آمناً (HTTPS).",
      locateUnsupported: "هذا المتصفح لا يدعم تحديد الموقع.",
      locateNear: "قرب موقعك",
    },
  };
  const T = I18N[LANG];
  const cName = c => (LANG === "ar" && c && c.name_ar) ? c.name_ar : (c ? c.name : "");
  const cCountry = c => (LANG === "ar" && c && c.country_ar) ? c.country_ar : (c ? c.country : "");
  const CITY_BASE = LANG === "ar" ? "/ar/cities/" : "/cities/";

  /* ---------- State ---------- */
  let CITIES = [];
  const fmtCache = new Map();
  let currentCity = null, homeCity = null, detectedHome = null, prayerState = null;
  let currentMine = false;
  let lastCityDayKey = "";


  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /** Native hover tip only — no extra DOM that could shift icon layout. */
  function setHoverTip(el, text) {
    if (!el || !text) return;
    el.setAttribute("title", text);
  }

  /* ---------- Search normalize (Arabic + English friendly) ---------- */
  // lowercases, unifies common Arabic letter variants and strips diacritics,
  // so "القاهرة" / "القاهره" / "قاهرة" all match the same way.
  function norm(s) {
    return (s ?? "").toString().toLowerCase()
      .replace(/[إأآا]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/[ًٌٍَُِّْـ]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  /* ---------- Worldwide city search (OpenStreetMap / Nominatim) ----------
     Used as a fallback in the homepage search so cities outside the curated
     500 still get a live clock + prayer times. The timezone is not returned
     here; it is resolved later from the AlAdhan response (data.meta.timezone).
     A per-country default calculation method mirrors the app's picker. */
  const WORLD_METHOD = { eg: 5, sa: 4, ae: 8, kw: 9, qa: 10, bh: 4, om: 8, jo: 3, ly: 5, sd: 5, pk: 1, in: 1, bd: 1, us: 2, ca: 2, tr: 13, id: 20, my: 3, sg: 3, gb: 3, fr: 12 };
  // AlAdhan school: 0 = Shafi (standard), 1 = Hanafi Asr — matches cities.json for Hanafi regions.
  const WORLD_SCHOOL = { pk: 1, in: 1, bd: 1, af: 1, tr: 1, kz: 1, uz: 1, kg: 1, tj: 1, tm: 1 };
  /* City-level label for GPS locate — skips suburb/neighbourhood so the UI shows
     "Alexandria" not "Smouha", while prayer times use the user's actual coords. */
  function cityLevelNameFromAddress(a) {
    if (!a) return "";
    return a.city || a.town || a.municipality || a.village || a.state_district || a.county || a.state || "";
  }
  function locatedCityFromGeocode(x, gpsLat, gpsLng) {
    if (!x) return null;
    const a = x.address || {};
    const name = cityLevelNameFromAddress(a) ||
      String(x.display_name || "").split(",")[0].trim();
    if (!name || isNaN(gpsLat) || isNaN(gpsLng)) return null;
    let country = [a.state, a.country].filter(Boolean).join(", ");
    if (!country) country = String(x.display_name || "").split(",").slice(-1)[0].trim();
    const cc = String(a.country_code || "").toLowerCase();
    return {
      name,
      name_ar: name,
      country,
      country_ar: country,
      lat: gpsLat,
      lng: gpsLng,
      method: WORLD_METHOD[cc] || 3,
      school: WORLD_SCHOOL[cc] || 0,
      world: true,
      slug: "w:" + gpsLat.toFixed(4) + "," + gpsLng.toFixed(4)
    };
  }
  function worldCityFrom(x) {
    const a = x.address || {};
    const name = a.city || a.town || a.village || a.municipality || a.suburb || a.county || a.state || String(x.display_name || "").split(",")[0].trim();
    let country = [a.state, a.country].filter(Boolean).join(", ");
    if (!country) country = String(x.display_name || "").split(",").slice(-1)[0].trim();
    const cc = String(a.country_code || "").toLowerCase();
    const lat = parseFloat(x.lat), lng = parseFloat(x.lon);
    return {
      name, country, lat, lng,
      method: WORLD_METHOD[cc] || 3,
      school: WORLD_SCHOOL[cc] || 0,
      world: true,
      slug: "w:" + lat.toFixed(4) + "," + lng.toFixed(4)
    };
  }
  function worldSearch(q) {
    const lang = LANG === "ar" ? "ar" : "en";
    return fetch("https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=8&accept-language=" + lang + "&q=" + encodeURIComponent(q))
      .then(r => r.ok ? r.json() : [])
      .then(d => {
        const seen = {}, out = [];
        (d || []).forEach(x => {
          const c = worldCityFrom(x);
          if (!c.name || isNaN(c.lat) || isNaN(c.lng)) return;
          const k = norm(c.name + "|" + c.country);
          if (seen[k]) return; seen[k] = 1; out.push(c);
        });
        return out;
      });
  }

  /* Haversine distance in km — used to snap GPS to the nearest curated city. */
  function distKm(lat1, lng1, lat2, lng2) {
    const R = 6371, toRad = d => d * Math.PI / 180;
    const dLat = toRad(lat2 - lat1), dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
  }
  function nearestCuratedCity(lat, lng, maxKm) {
    let best = null, bestD = Infinity;
    for (const c of CITIES) {
      if (c.lat == null || c.lng == null) continue;
      const d = distKm(lat, lng, c.lat, c.lng);
      if (d < bestD) { bestD = d; best = c; }
    }
    if (!best || bestD > (maxKm == null ? 45 : maxKm)) return null;
    return best;
  }
  function reverseGeocode(lat, lng) {
    const lang = LANG === "ar" ? "ar" : "en";
    return fetch(
      "https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&zoom=12&accept-language=" +
      lang + "&lat=" + encodeURIComponent(lat) + "&lon=" + encodeURIComponent(lng) +
      "&email=contact@citytimehub.com"
    )
      .then(r => r.ok ? r.json() : null)
      .then(x => locatedCityFromGeocode(x, lat, lng))
      .catch(() => null);
  }
  function enrichLocatedCity(c, lat, lng) {
    if (!c || c.tz) return c;
    const near = nearestCuratedCity(lat, lng, 80);
    if (!near) return c;
    if (near.tz) c.tz = near.tz;
    if (near.method != null) c.method = near.method;
    if (near.school != null) c.school = near.school;
    return c;
  }
  function cityFromCoords(lat, lng) {
    return reverseGeocode(lat, lng).then(c => {
      if (c) return enrichLocatedCity(c, lat, lng);
      const near = nearestCuratedCity(lat, lng, 45);
      if (near) return Object.assign({}, near, { lat, lng });
      return enrichLocatedCity({
        name: T.locateNear,
        name_ar: T.locateNear,
        country: "",
        country_ar: "",
        lat, lng,
        method: 3,
        school: 0,
        world: true,
        slug: "w:" + lat.toFixed(4) + "," + lng.toFixed(4)
      }, lat, lng);
    });
  }
  function geoErrorMessage(err) {
    if (!err || typeof err.code !== "number") return T.locateUnavailable;
    if (err.code === 1) return T.locateDenied;
    if (err.code === 3) return T.locateTimeout;
    return T.locateUnavailable;
  }
  function requestGeoPosition() {
    return new Promise((resolve, reject) => {
      if (!window.isSecureContext) {
        reject({ code: "insecure" });
        return;
      }
      if (!("geolocation" in navigator)) {
        reject({ code: "unsupported" });
        return;
      }
      // Browsers on desktop rarely have GPS — network/WiFi location works better
      // with enableHighAccuracy:false. Reserve high accuracy for phones/tablets.
      const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");
      const attempts = mobile
        ? [
            { enableHighAccuracy: false, timeout: 12000, maximumAge: 120000 },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
          ]
        : [
            { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 }
          ];
      let settled = false;
      const done = (fn, val) => { if (!settled) { settled = true; fn(val); } };
      const run = i => {
        navigator.geolocation.getCurrentPosition(
          pos => done(resolve, pos),
          err => {
            if (i + 1 < attempts.length) run(i + 1);
            else done(reject, err);
          },
          attempts[i]
        );
      };
      run(0);
    });
  }
  function finishLocateButton(btn) {
    btn.classList.remove("is-busy");
    btn.removeAttribute("aria-busy");
  }
  function wireLocateButton() {
    const btn = $("#cpLocate");
    if (!btn || btn.dataset.wired) return;
    btn.dataset.wired = "1";
    if (T.tipLocate) {
      btn.setAttribute("title", T.tipLocate);
      btn.setAttribute("aria-label", T.tipLocate);
    }
    btn.addEventListener("click", () => {
      if (btn.classList.contains("is-busy")) return;
      btn.classList.add("is-busy");
      btn.setAttribute("aria-busy", "true");
      const runLocate = () => {
        toast(T.locateBusy);
        requestGeoPosition()
          .then(pos => {
            const lat = pos.coords.latitude, lng = pos.coords.longitude;
            return cityFromCoords(lat, lng);
          })
          .then(city => {
            finishLocateButton(btn);
            if (!city) { toast(T.locateUnavailable); return; }
            // GPS becomes the "local city" so the home chip returns here.
            detectedHome = city;
            setCity(city, { syncApp: true });
            toast(T.locateOk(cName(city)));
          })
          .catch(err => {
            finishLocateButton(btn);
            if (err && err.code === "insecure") toast(T.locateInsecure);
            else if (err && err.code === "unsupported") toast(T.locateUnsupported);
            else toast(geoErrorMessage(err));
          });
      };
      if (navigator.permissions && navigator.permissions.query) {
        navigator.permissions.query({ name: "geolocation" })
          .then(st => {
            if (st && st.state === "denied") {
              finishLocateButton(btn);
              toast(T.locateDenied);
              return;
            }
            runLocate();
          })
          .catch(() => runLocate());
        return;
      }
      runLocate();
    });
  }

  /* ---------- Time-of-day colour ramp (24 anchors, interpolated) ---------- */
  const RAMP = [
    "#0a0f24","#0a0f24","#0c1230","#101a3e","#1c2a5a","#46376f","#8a4f7a","#cf6b43",
    "#e69152","#6fa8d6","#4f9fe0","#3f9bf0","#38bdf8","#3f9bf0","#4f9fe0","#6fa8d6",
    "#b89a78","#e0a35a","#e0824a","#b85a5e","#5e3f74","#23204a","#121634","#0c1130"
  ];
  const hex2rgb = h => [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)];
  // The sky colour for a (fractional) hour, interpolated between the ramp's anchors.
  const rampAt = h => {
    h = ((h % 24) + 24) % 24;
    const i0 = Math.floor(h) % 24, i1 = (i0 + 1) % 24, t = h - Math.floor(h);
    const a = hex2rgb(RAMP[i0]), b = hex2rgb(RAMP[i1]);
    return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * t)).join(",")})`;
  };
  // Tint the top of the hero sky by the visitor's own local hour, so the page
  // quietly carries the mood of their time of day (dawn → noon → dusk → night).
  function applyMood() {
    const sp = document.getElementById("skyPanel");
    if (!sp) return;
    const now = new Date();
    sp.style.setProperty("--mood", rampAt(now.getHours() + now.getMinutes() / 60));
  }

  // Count the stats-band figures up from zero the first time they scroll into view.
  function initStatsCount() {
    const nums = $$(".stat-num").filter(el => /\d/.test(el.textContent));
    if (!nums.length) return;
    let reduce = false;
    try { reduce = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    if (reduce || typeof IntersectionObserver === "undefined") return; // leave final values
    nums.forEach(el => {
      el.dataset.target = el.textContent.replace(/\D/g, "");
      el.dataset.suffix = el.textContent.replace(/[\d,]/g, "");
      el.textContent = "0" + el.dataset.suffix;
    });
    const run = el => {
      const target = +el.dataset.target, suffix = el.dataset.suffix, dur = 1100;
      let start = null;
      const step = ts => {
        if (!start) start = ts;
        const p = Math.min((ts - start) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(eased * target) + suffix;
        if (p < 1) requestAnimationFrame(step); else el.textContent = target + suffix;
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(e => { if (e.isIntersecting) { run(e.target); obs.unobserve(e.target); } });
    }, { threshold: 0.6 });
    nums.forEach(el => io.observe(el));
  }

  /* ---------- Formatters (one per timezone, reused) ---------- */
  function formatters(tz) {
    if (!tz) tz = "UTC";
    if (fmtCache.has(tz)) return fmtCache.get(tz);
    const pair = {
      time: new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }),
      hm:   new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false }),
      date: new Intl.DateTimeFormat(LANG === "ar" ? "ar-EG-u-nu-latn" : "en-US", { timeZone: tz, weekday: "short", day: "numeric", month: "short" }),
      weekday: new Intl.DateTimeFormat(LANG === "ar" ? "ar-EG-u-nu-latn" : "en-US", { timeZone: tz, weekday: "long" })
    };
    fmtCache.set(tz, pair);
    return pair;
  }

  /* ---------- UTC offset (float hours) + pretty label ---------- */
  // Wall-clock minus UTC. Used only when timeZoneName "shortOffset" is missing
  // (Chromium 83 / WebView on Android 11 throws RangeError at construction).
  function wallOffsetHours(tz, when) {
    const dtf = new Intl.DateTimeFormat("en-US", {
      timeZone: tz, hour12: false,
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit"
    });
    const map = {};
    dtf.formatToParts(when).forEach(p => { if (p.type !== "literal") map[p.type] = p.value; });
    let hour = parseInt(map.hour, 10);
    if (hour === 24) hour = 0;
    const asUTC = Date.UTC(+map.year, +map.month - 1, +map.day, hour, +map.minute || 0, +map.second || 0);
    let mins = Math.round((asUTC - when.getTime()) / 60000);
    if (mins > 14 * 60) mins -= 24 * 60;
    if (mins < -12 * 60) mins += 24 * 60;
    return mins / 60;
  }
  function gmtOffsetLabel(hours) {
    const mins = Math.round(hours * 60);
    if (!mins) return "GMT";
    const sign = mins < 0 ? "-" : "+";
    const a = Math.abs(mins), h = Math.floor(a / 60), m = a % 60;
    return m ? "GMT" + sign + h + ":" + (m < 10 ? "0" : "") + m : "GMT" + sign + h;
  }
  // Older homepage scripts still pass shortOffset. Teach the constructor to
  // answer, and only when that option is rejected — modern engines are untouched.
  (function installShortOffsetShim() {
    if (!window.Intl || typeof Intl.DateTimeFormat !== "function") return;
    try {
      new Intl.DateTimeFormat("en-US", { timeZone: "UTC", timeZoneName: "shortOffset", hour: "2-digit" });
      return;
    } catch (e) {
      const msg = String((e && e.message) || e);
      if (!/timeZoneName|shortOffset|longOffset/i.test(msg)) return;
    }
    const Orig = Intl.DateTimeFormat;
    function Shim(locales, options) {
      const want = options && (options.timeZoneName === "shortOffset" || options.timeZoneName === "longOffset");
      if (!want) return new Orig(locales, options);
      const opts = {};
      for (const k in options) {
        if (Object.prototype.hasOwnProperty.call(options, k) && k !== "timeZoneName") opts[k] = options[k];
      }
      const dtf = new Orig(locales, opts);
      const tz = options.timeZone || dtf.resolvedOptions().timeZone;
      const origParts = dtf.formatToParts;
      dtf.formatToParts = function (date) {
        const parts = origParts.call(dtf, date);
        const label = gmtOffsetLabel(wallOffsetHours(tz, date || new Date()));
        let found = false;
        for (let i = 0; i < parts.length; i++) {
          if (parts[i].type === "timeZoneName") {
            parts[i] = { type: "timeZoneName", value: label };
            found = true;
          }
        }
        if (!found) parts.push({ type: "timeZoneName", value: label });
        return parts;
      };
      return dtf;
    }
    Shim.prototype = Orig.prototype;
    if (Orig.supportedLocalesOf) Shim.supportedLocalesOf = Orig.supportedLocalesOf.bind(Orig);
    Intl.DateTimeFormat = Shim;
  })();
  let shortOffsetOk;
  function offsetHours(tz, when = new Date()) {
    if (!tz) return 0;
    if (shortOffsetOk !== false) {
      try {
        const dtf = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "shortOffset", hour: "2-digit" });
        shortOffsetOk = true;
        const p = dtf.formatToParts(when).find(x => x.type === "timeZoneName");
        if (!p) return 0;
        const m = p.value.match(/([+-])(\d{1,2})(?::(\d{2}))?/);
        if (!m) return 0;                                  // "GMT" with no number = 0
        const sign = m[1] === "-" ? -1 : 1;
        return sign * (parseInt(m[2], 10) + (m[3] ? parseInt(m[3], 10) / 60 : 0));
      } catch (e) {
        const msg = String((e && e.message) || e);
        if (!/timeZoneName|shortOffset|longOffset/i.test(msg)) throw e;
        shortOffsetOk = false;
      }
    }
    return wallOffsetHours(tz, when);
  }
  function offsetLabel(off) {
    const sign = off < 0 ? "−" : "+";
    const a = Math.abs(off), h = Math.floor(a), mm = Math.round((a - h) * 60);
    return `UTC${sign}${h}${mm ? ":" + String(mm).padStart(2, "0") : ""}`;
  }
  // local hour (float) at a given offset, right now
  function localHourAt(off, now) {
    const utcH = now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600;
    return ((utcH + off) % 24 + 24) % 24;
  }
  const isDay = h => h >= 6 && h < 18;

  /* ---------- Theme ---------- */
  function initTheme() {
    const stored = localStorage.getItem("cth-theme");
    const theme = stored || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.setAttribute("data-theme", theme);
    const syncTheme = (t) => {
      document.querySelectorAll(".theme-toggle-btn").forEach(btn => {
        btn.setAttribute("aria-pressed", String(t === "dark"));
      });
    };
    syncTheme(theme);
    document.querySelectorAll(".theme-toggle-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem("cth-theme", next);
        syncTheme(next);
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute("content", next === "dark" ? "#16356b" : "#5b8fc7");
        // Re-apply sky phase so light theme gets living colors again after a toggle.
        try {
          document.body.removeAttribute("data-sky-phase");
          syncDayboardSky();
        } catch (e) {}
      });
    });
  }

  /* ---------- Data ---------- */
  async function loadCities() {
    const res = await fetch("/data/cities.json");
    if (!res.ok) throw new Error("cities.json " + res.status);
    CITIES = (await res.json()).cities || [];
  }

  /* ---------- City grid ---------- */
  /* ---------- Favorite cities ("My Cities", localStorage) ---------- */
  const FAV_KEY = "cth-fav-cities";
  const HOME_KEY = "cth-home-city";
  const MAX_FAV = 8;
  function getHomeSlug() { try { return localStorage.getItem(HOME_KEY) || null; } catch (e) { return null; } }
  function setHomeSlug(slug) { try { localStorage.setItem(HOME_KEY, slug); } catch (e) {} }
  function clearHomeSlug() { try { localStorage.removeItem(HOME_KEY); } catch (e) {} }
  // Favorites are stored as entries: curated cities as { slug } (kept fresh from
  // cities.json), worldwide cities as a full object so they survive reloads.
  // Legacy data (a plain array of slug strings) is migrated transparently on read.
  function getFavEntries() {
    let raw = [];
    try { raw = JSON.parse(localStorage.getItem(FAV_KEY) || "[]"); } catch (e) { raw = []; }
    if (!Array.isArray(raw)) return [];
    return raw.map(e => (typeof e === "string" ? { slug: e } : e)).filter(e => e && e.slug);
  }
  function getFavSlugs() { return getFavEntries().map(e => e.slug); }
  function setFavEntries(a) { try { localStorage.setItem(FAV_KEY, JSON.stringify(a.slice(0, MAX_FAV))); } catch (e) {} }
  function isFav(slug) { return getFavSlugs().includes(slug); }
  function favEntryFor(cityOrSlug) {
    if (typeof cityOrSlug === "string") return { slug: cityOrSlug };
    const c = cityOrSlug || {};
    if (c.world) return { slug: c.slug, name: c.name, country: c.country, lat: c.lat, lng: c.lng, method: c.method, school: c.school || 0, tz: c.tz || null, world: true };
    return { slug: c.slug };
  }
  function toggleFav(cityOrSlug) {
    const slug = typeof cityOrSlug === "string" ? cityOrSlug : (cityOrSlug && cityOrSlug.slug);
    if (!slug) return { full: false };
    const entries = getFavEntries();
    const i = entries.findIndex(e => e.slug === slug);
    if (i >= 0) { entries.splice(i, 1); setFavEntries(entries); return { ok: true }; }
    if (entries.length >= MAX_FAV) return { full: true };
    entries.push(favEntryFor(cityOrSlug)); setFavEntries(entries); return { ok: true };
  }
  // Resolve a stored favorite entry to a usable city object.
  function favToCity(entry) {
    if (!entry) return null;
    if (entry.world) return { slug: entry.slug, name: entry.name, country: entry.country, lat: entry.lat, lng: entry.lng, method: entry.method, school: entry.school || 0, tz: entry.tz || null, world: true };
    return CITIES.find(c => c.slug === entry.slug) || null;
  }
  function favCities() { return getFavEntries().map(favToCity).filter(Boolean); }
  function favCityBySlug(slug) {
    const e = getFavEntries().find(x => x.slug === slug);
    return e ? favToCity(e) : (CITIES.find(c => c.slug === slug) || null);
  }
  // Resolve the pinned home city (curated via cities.json, or a saved world city).
  function getHomeCity() {
    const slug = getHomeSlug();
    if (!slug) return null;
    return CITIES.find(c => c.slug === slug) || favCityBySlug(slug);
  }
  function starBtn(slug) {
    const on = isFav(slug);
    return `<span class="fav-star${on ? " is-fav" : ""}" role="button" tabindex="0" data-fav="${slug}" aria-pressed="${on}" aria-label="${on ? T.remFav : T.addFav}" title="${on ? T.remFav : T.addFav}"><svg viewBox="0 0 24 24" width="18" height="18" fill="${on ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 3.6l2.6 5.27 5.82.85-4.21 4.1.99 5.8L12 16.9l-5.2 2.73.99-5.8-4.21-4.1 5.82-.85z"/></svg></span>`;
  }
  function cardHtml(c) {
    const off = offsetHours(c.tz);
    const lat = `${Math.abs(c.lat).toFixed(2)}°${c.lat >= 0 ? "N" : "S"}`;
    const lng = `${Math.abs(c.lng).toFixed(2)}°${c.lng >= 0 ? "E" : "W"}`;
    const tag  = "a";
    const href = ` href="${CITY_BASE}${c.slug}.html"`;
    const cls  = "city-card";
    return `
      <${tag} class="${cls}"${href} data-tz="${c.tz}" data-slug="${c.slug}"
         data-search="${norm(`${c.name} ${c.name_ar || ""} ${c.country} ${c.country_ar || ""}`)}">
        ${starBtn(c.slug)}
        <div class="city-top">
          <span><span class="city-name">${cName(c)}</span><br><span class="city-country">${cCountry(c)}</span></span>
          <span class="city-daynight" data-daynight>·</span>
        </div>
        <div class="city-time" data-time>--:--:--</div>
        <div class="city-date" data-date>—</div>
        <div class="city-foot">
          <span class="city-coords">${lat} ${lng}</span>
          <span class="city-offset">${offsetLabel(off)}</span>
        </div>
      </${tag}>`;
  }
  function renderCities(list = CITIES) {
    const grid = $("#cityGrid"); if (!grid) return;
    grid.innerHTML = list.map(cardHtml).join("");
    const cc = $("#cityCount"); if (cc) cc.textContent = CITIES.length;
  }
  function favChipHtml(c) {
    const nm = cName(c), co = cCountry(c);
    const dnAttr = c.tz ? ` data-tz="${c.tz}"` : "";
    const isHome = c.slug === getHomeSlug();
    const pin = isHome
      ? `<span class="fav-chip-pin" aria-hidden="true" title="${T.defaultCity}"><svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg></span>`
      : "";
    return `<span class="fav-chip${isHome ? " is-home" : ""}" role="button" tabindex="0" data-slug="${c.slug}"${dnAttr} aria-label="${nm}${co ? ", " + co : ""}${isHome ? " — " + T.defaultCity : ""}">`
      + pin
      + `<span class="fav-chip-dn" data-daynight aria-hidden="true">·</span>`
      + `<span class="fav-chip-name">${nm}</span>`
      + `<span class="fav-chip-x" role="button" tabindex="0" data-favx="${c.slug}" aria-label="${T.remFav}" title="${T.remFav}">×</span>`
      + `</span>`;
  }
  let favCitiesOpen = false;
  function renderMyCities() {
    const sec = $("#myCities"), grid = $("#myCitiesGrid");
    if (!sec || !grid) return;
    const list = favCities();
    const app = document.documentElement.classList.contains("app-mode");
    sec.hidden = false;
    sec.classList.toggle("is-empty", !list.length);
    if (!list.length) {
      favCitiesOpen = false;
      sec.classList.remove("is-fav-collapsible", "is-fav-open");
      if (app) {
        sec.hidden = false;
        grid.innerHTML =
          `<div class="fav-empty-card" role="status">` +
          `<span class="fav-empty-ico" aria-hidden="true">⭐</span>` +
          `<p class="fav-empty">${T.favEmptyApp || T.favEmpty}</p>` +
          `</div>`;
        return;
      }
      grid.innerHTML = `<p class="fav-empty">${T.favEmpty}</p>`;
      return;
    }
    const chips = `<div class="fav-chips">${list.map(favChipHtml).join("")}</div>`;
    // Home app only: collapse when 3+ cities so the quiet board stays calm.
    const collapse = app && list.length >= 3;
    if (!collapse) {
      favCitiesOpen = false;
      sec.classList.remove("is-fav-collapsible", "is-fav-open");
      grid.innerHTML = `<div class="fav-app-label">${T.myFav}</div>` + chips;
      return;
    }
    sec.classList.add("is-fav-collapsible");
    sec.classList.toggle("is-fav-open", favCitiesOpen);
    const peek = list.slice(0, 2).map(c =>
      `<span class="fav-peek-name">${cName(c)}</span>`
    ).join("");
    grid.innerHTML =
      `<button type="button" class="fav-summary" aria-expanded="${favCitiesOpen ? "true" : "false"}" aria-controls="favCitiesBody">` +
        `<span class="fav-summary-left">` +
          `<span class="fav-summary-ico" aria-hidden="true">⭐</span>` +
          `<span class="fav-summary-title">${T.favShort || T.myFav}<span class="fav-summary-count"> · ${list.length}</span></span>` +
        `</span>` +
        `<span class="fav-summary-peek" aria-hidden="true">${peek}</span>` +
        `<span class="fav-summary-chev" aria-hidden="true">›</span>` +
      `</button>` +
      `<div class="fav-body" id="favCitiesBody"${favCitiesOpen ? "" : " hidden"}>${chips}</div>`;
  }
  function refreshStars() {
    const favs = getFavSlugs();
    $$(".fav-star").forEach(s => {
      const on = favs.includes(s.dataset.fav);
      const primary = on && getHomeSlug() === s.dataset.fav;
      s.classList.toggle("is-fav", on);
      s.setAttribute("aria-pressed", on);
      const tip = primary ? T.tipFavPrimary : (on ? T.tipFav : T.addFav);
      s.setAttribute("aria-label", tip);
      setHoverTip(s, tip);
      const svg = s.querySelector("svg"); if (svg) svg.setAttribute("fill", on ? "currentColor" : "none");
    });
  }
  function toast(msg) {
    let t = document.getElementById("cthToast");
    if (!t) { t = document.createElement("div"); t.id = "cthToast"; t.className = "cth-toast"; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("is-shown");
    clearTimeout(t._timer); t._timer = setTimeout(() => t.classList.remove("is-shown"), 2200);
  }
  function initFavorites() {
    document.addEventListener("click", e => {
      const star = e.target.closest && e.target.closest(".fav-star");
      if (!star) return;
      e.preventDefault(); e.stopPropagation();
      const r = toggleFav(star.dataset.fav);
      if (r.full) { toast(T.pinMax(MAX_FAV)); return; }
      refreshStars(); renderMyCities();
    });
    document.addEventListener("keydown", e => {
      const star = e.target.closest && e.target.closest(".fav-star");
      if (star && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); star.click(); }
    });

    // "My favorite cities" chips: tap the name → open it in the panel above and
    // scroll to it; tap the × → remove it from favorites.
    const grid = $("#myCitiesGrid");
    if (grid) {
      const openChip = chip => {
        const slug = chip.dataset.slug;
        const c = favCityBySlug(slug);
        if (!c) return;
        // Tapping a saved city opens it AND makes it the default shown on next open.
        const changed = getHomeSlug() !== slug;
        setHomeSlug(slug);
        renderMyCities();               // move the 📍 pin to this city
        setCity(c, { syncApp: true });
        if (changed) toast(T.setDefaultToast);
        const panel = $("#cityPanel");
        if (panel) panel.scrollIntoView({ behavior: "smooth", block: "start" });
      };
      grid.addEventListener("click", e => {
        const summary = e.target.closest(".fav-summary");
        if (summary) {
          e.preventDefault();
          favCitiesOpen = !favCitiesOpen;
          renderMyCities();
          return;
        }
        const x = e.target.closest(".fav-chip-x");
        if (x) {
          e.preventDefault(); e.stopPropagation();
          toggleFav(x.dataset.favx);
          if (getHomeSlug() === x.dataset.favx) clearHomeSlug(); // removing the default reverts to your local city
          refreshStars(); renderMyCities(); updateSaveStar();
          toast(T.removedToast);
          return;
        }
        const chip = e.target.closest(".fav-chip");
        if (chip) { e.preventDefault(); openChip(chip); }
      });
      grid.addEventListener("keydown", e => {
        if (e.key !== "Enter" && e.key !== " ") return;
        const x = e.target.closest(".fav-chip-x");
        if (x) { e.preventDefault(); toggleFav(x.dataset.favx); if (getHomeSlug() === x.dataset.favx) clearHomeSlug(); refreshStars(); renderMyCities(); updateSaveStar(); toast(T.removedToast); return; }
        const chip = e.target.closest(".fav-chip");
        if (chip) { e.preventDefault(); openChip(chip); }
      });
    }
  }

  function injectSearchStyles() {
    if ($("#cth-search-style")) return;
    const css = `
      .search-wrap { position: relative; }
      .search-suggest {
        position: absolute; left: 0; right: 0; top: calc(100% + 8px);
        margin: 0; padding: 6px; list-style: none; z-index: 50;
        background: #0e1530; border: 1px solid rgba(255,255,255,.14);
        border-radius: 14px; box-shadow: 0 18px 44px rgba(0,0,0,.5);
        max-height: 340px; overflow-y: auto; text-align: left;
      }
      .search-suggest[hidden] { display: none; }
      .suggest-item {
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        padding: 10px 12px; border-radius: 10px; cursor: pointer; color: #fff;
      }
      .suggest-item:hover, .suggest-item.is-active { background: rgba(255,255,255,.10); }
      .suggest-name { font-weight: 700; }
      .suggest-meta { display: flex; align-items: center; gap: 4px; }
      .suggest-country { opacity: .6; font-size: .85em; white-space: nowrap; }
      .suggest-item .fav-star { position: static; width: 30px; height: 30px; color: rgba(255,255,255,.5); flex: none; }
      .suggest-item .fav-star.is-fav { color: #f5a623; }
      .suggest-item .fav-star:hover { background: rgba(255,255,255,.12); color: #f5a623; }
      .city-card.is-flash { outline: 2px solid #38bdf8; outline-offset: 3px; }
    `;
    const tag = document.createElement("style");
    tag.id = "cth-search-style";
    tag.textContent = css;
    document.head.appendChild(tag);
  }

  function initSearch() {
    injectSearchStyles();
    const input = $("#citySearch");
    const noResults = $("#noResults");
    if (!input) return;
    const wrap = input.closest(".search-wrap") || input.parentElement;

    const panel = document.createElement("ul");
    panel.className = "search-suggest";
    panel.hidden = true;
    wrap.appendChild(panel);

    // hide/show the grid cards below to match the query
    function filterGrid(q) {
      const list = q
        ? CITIES.filter(c => norm(`${c.name} ${c.name_ar || ""} ${c.country} ${c.country_ar || ""}`).includes(q))
        : CITIES.filter(c => c.featured);
      renderCities(list);
      refreshStars();
      if (noResults) noResults.hidden = !q || list.length !== 0;
    }

    // live suggestions right under the input
    function buildSuggest(q) {
      if (!q) { panel.hidden = true; panel.innerHTML = ""; return; }
      const matches = CITIES
        .filter(c => norm(`${c.name} ${c.name_ar || ""} ${c.country} ${c.country_ar || ""}`).includes(q))
        .slice(0, 8);
      if (!matches.length) { panel.hidden = true; panel.innerHTML = ""; return; }
      panel.innerHTML = matches.map(c => `
        <li class="suggest-item" data-slug="${c.slug}" data-page="${c.page ? 1 : 0}">
          <span class="suggest-name">${cName(c)}</span>
          <span class="suggest-meta">
            <span class="suggest-country">${cCountry(c)}</span>
            ${starBtn(c.slug)}
          </span>
        </li>`).join("");
      panel.hidden = false;
    }

    function go(slug) {
      const c = CITIES.find(x => x.slug === slug);
      if (!c) return;
      location.href = `${CITY_BASE}${c.slug}.html`;
    }

    input.addEventListener("input", () => {
      const q = norm(input.value);
      filterGrid(q);
      buildSuggest(q);
    });

    // mouse pick
    panel.addEventListener("mousedown", e => {
      if (e.target.closest(".fav-star")) { e.preventDefault(); return; } // star toggles via click; keep input focus
      const li = e.target.closest(".suggest-item");
      if (li) { e.preventDefault(); go(li.dataset.slug); }
    });

    // keyboard nav (↑ ↓ Enter Esc)
    input.addEventListener("keydown", e => {
      const items = $$(".suggest-item", panel);
      if (e.key === "Escape") { panel.hidden = true; return; }
      if (!items.length) return;
      let idx = items.findIndex(el => el.classList.contains("is-active"));
      if (e.key === "ArrowDown") { e.preventDefault(); idx = (idx + 1) % items.length; }
      else if (e.key === "ArrowUp") { e.preventDefault(); idx = (idx - 1 + items.length) % items.length; }
      else if (e.key === "Enter") { e.preventDefault(); go((items[idx] || items[0]).dataset.slug); return; }
      else return;
      items.forEach(el => el.classList.remove("is-active"));
      if (items[idx]) { items[idx].classList.add("is-active"); items[idx].scrollIntoView({ block: "nearest" }); }
    });

    // close on outside click
    document.addEventListener("click", e => { if (!wrap.contains(e.target)) panel.hidden = true; });
  }

  /* ---------- Per-second tick ---------- */
  function tick() {
    const now = new Date();
    $$("[data-tz]").forEach(el => {
      const tz = el.dataset.tz;
      if (!tz) return;
      const f = formatters(tz);
      const t = el.querySelector("[data-time]");
      const d = el.querySelector("[data-date]");
      const dn = el.querySelector("[data-daynight]");
      if (t) t.textContent = el.classList.contains("pin") ? f.hm.format(now) : f.time.format(now);
      if (d) d.textContent = f.date.format(now);
      if (dn) {
        const lh = localHourAt(offsetHours(el.dataset.tz, now), now);
        dn.textContent = isDay(lh) ? "☀" : "☾";
        el.style.setProperty("--tint", isDay(lh) ? "#f59e0b" : "#6366f1");
      }
    });

    const utc = formatters("UTC");
    $("#utcClock").textContent = utc.time.format(now);
    $("#utcDate").textContent  = utc.date.format(now);
    $("#gmtClock").textContent = utc.time.format(now);
    $("#gmtDate").textContent  = utc.date.format(now);
    $("#headerUtc").textContent = utc.time.format(now);

    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const loc = formatters(tz);
    $("#localClock").textContent = loc.time.format(now);
    $("#localZone").textContent  = `${tz.replace(/_/g," ")} · ${offsetLabel(offsetHours(tz, now))}`;
    const ltT = $("#ltTime");
    if (ltT) {
      if (currentCity && currentCity.world && !currentCity.tz) {
        // Worldwide city: still resolving its timezone — show a placeholder
        // rather than the wrong (browser) time for a split second.
        ltT.textContent = "—:—:—";
        const ltD = $("#ltDate"); if (ltD) ltD.textContent = "…";
        const ltW = $("#ltWeekday"); if (ltW) ltW.textContent = "…";
        const ltZ = $("#ltZone"); if (ltZ) ltZ.textContent = "…";
      } else {
        const ctz = (currentCity && currentCity.tz) || tz;
        const cloc = formatters(ctz);
        // In the app this clock is a supporting line, not the subject, and a
        // seconds digit ticking beside the city name pulls the eye for nothing.
        // On the website the same board is the hero, so it keeps live seconds.
        const inApp = document.documentElement.classList.contains("app-mode");
        ltT.textContent = inApp ? cloc.hm.format(now) : cloc.time.format(now);
        const ltD = $("#ltDate"); if (ltD) ltD.textContent = cloc.date.format(now);
        const ltW = $("#ltWeekday"); if (ltW) ltW.textContent = cloc.weekday.format(now);
        const ltZ = $("#ltZone"); if (ltZ) ltZ.textContent = `${ctz.replace(/_/g," ")} · ${offsetLabel(offsetHours(ctz, now))}`;
        ltOffsetMs = offsetHours(ctz, now) * 3600000;
      }
    }
    updateSunPosition();
    if (now.getSeconds() === 0) updateSunArcNext();
    // Soft day-part wash for the app Home tab (once a minute is enough).
    if (now.getSeconds() === 0) updateDayAtmosphere();
    checkCityDayRollover();
  }

  /* App Home atmosphere: tint the clock by local prayer-day segment. */
  function updateDayAtmosphere() {
    const root = document.documentElement;
    if (!root.classList.contains("app-mode")) {
      root.removeAttribute("data-daypart");
      return;
    }
    let part = "day";
    try {
      const toMin = s => { const a = (s || "0:0").split(":"); return (+a[0]) * 60 + (+a[1]); };
      if (prayerState && prayerState.city && prayerState.city.tz && prayerState.timings) {
        const d = new Date(Date.now() + offsetHours(prayerState.city.tz) * 3600000);
        const nowMin = d.getUTCHours() * 60 + d.getUTCMinutes();
        const t = prayerState.timings;
        const fajr = toMin(t.Fajr), sunrise = toMin(t.Sunrise), dhuhr = toMin(t.Dhuhr);
        const asr = toMin(t.Asr), maghrib = toMin(t.Maghrib), isha = toMin(t.Isha);
        if (nowMin >= isha || nowMin < fajr) part = "night";
        else if (nowMin < sunrise) part = "dawn";
        else if (nowMin < dhuhr) part = "morning";
        else if (nowMin < asr) part = "noon";
        else if (nowMin < maghrib) part = "afternoon";
        else part = "dusk";
      } else {
        const d = new Date(Date.now() + ltOffsetMs);
        const h = d.getUTCHours();
        if (h < 5 || h >= 20) part = "night";
        else if (h < 7) part = "dawn";
        else if (h < 11) part = "morning";
        else if (h < 15) part = "noon";
        else if (h < 17) part = "afternoon";
        else part = "dusk";
      }
    } catch (e) {}
    if (root.getAttribute("data-daypart") !== part) root.setAttribute("data-daypart", part);
    updateHomeGreeting();
  }

  /* Gentle once-a-day line under the Home clock (dawn / morning / dusk). */
  function greetKey() {
    const d = new Date();
    return `cth-home-greet:${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }
  function ensureHomeGreetEl() {
    let el = document.getElementById("cthHomeGreet");
    if (el) return el;
    const mid = document.querySelector(".cp-clock-mid");
    if (!mid) return null;
    el = document.createElement("p");
    el.id = "cthHomeGreet";
    el.className = "cth-home-greet";
    el.hidden = true;
    el.setAttribute("role", "status");
    const after = mid.querySelector("#ltAnalog") || mid.querySelector(".cp-clock-info");
    if (after && after.nextSibling) mid.insertBefore(el, after.nextSibling);
    else mid.appendChild(el);
    return el;
  }
  function dismissHomeGreeting() {
    const el = document.getElementById("cthHomeGreet");
    if (el) el.hidden = true;
    try { localStorage.setItem(greetKey(), "1"); } catch (e) {}
  }
  function updateHomeGreeting() {
    const root = document.documentElement;
    const el = ensureHomeGreetEl();
    if (!el) return;
    if (!root.classList.contains("app-mode") || (root.getAttribute("data-app-tab") || "home") !== "home") {
      el.hidden = true;
      return;
    }
    let seen = false;
    try { seen = localStorage.getItem(greetKey()) === "1"; } catch (e) {}
    if (seen) { el.hidden = true; return; }
    const part = root.getAttribute("data-daypart") || "";
    let msg = "";
    if (part === "dawn") msg = T.greetDawn;
    else if (part === "morning") msg = T.greetMorning;
    else if (part === "dusk") msg = T.greetDusk;
    if (!msg) { el.hidden = true; return; }
    el.textContent = msg;
    el.hidden = false;
    if (!el.dataset.wired) {
      el.dataset.wired = "1";
      const onScroll = () => { if (!el.hidden) dismissHomeGreeting(); };
      window.addEventListener("scroll", onScroll, { passive: true });
      setTimeout(() => { if (!el.hidden) dismissHomeGreeting(); }, 14000);
    }
  }

  function startClock() {
    const safeTick = () => { try { tick(); } catch (e) {} };
    safeTick();
    updateDayAtmosphere();
    const delay = 1000 - (Date.now() % 1000);
    setTimeout(() => { safeTick(); setInterval(safeTick, 1000); }, delay);
    setInterval(updateStatusBox, 30000);
    window.addEventListener("cth-worship", updateStatusBox);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") checkCityDayRollover();
    });
    window.addEventListener("pageshow", () => checkCityDayRollover());
    document.addEventListener("cth-app-tab", () => {
      updateStatusBox();
      updateDayAtmosphere();
      ensureAppRemindCards();
      checkCityDayRollover();
    });
  }

  /* ---------- Prayer times + Hijri (AlAdhan) ---------- */
  const PRAYERS = ["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"];
  function cityDateParts(city) {
    const tz = (city && city.tz) || ltTz || Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    const opts = { year: "numeric", month: "2-digit", day: "2-digit" };
    if (tz && String(tz).includes("/")) opts.timeZone = tz;
    const parts = new Intl.DateTimeFormat("en-US", opts).formatToParts(new Date());
    const g = t => (parts.find(p => p.type === t) || {}).value || "";
    return { y: g("year"), m: g("month"), d: g("day") };
  }
  function cityDayKey(city) {
    const p = cityDateParts(city || currentCity);
    return p.y && p.m && p.d ? `${p.y}-${p.m}-${p.d}` : "";
  }
  function prayerApiDate(city) {
    const p = cityDateParts(city);
    return `${p.d}-${p.m}-${p.y}`;
  }
  function checkCityDayRollover() {
    const key = cityDayKey(currentCity);
    if (!key) return;
    if (!lastCityDayKey) { lastCityDayKey = key; return; }
    if (key === lastCityDayKey) return;
    lastCityDayKey = key;
    if (currentCity) {
      loadPrayer(currentCity);
      loadSun(currentCity);
    }
  }
  /* Soft sky tones — dawn gold → noon blue → dusk rose → night indigo */
  const ARC_COLORS = {
    Fajr: "#c9a46a", Sunrise: "#e0ae58", Dhuhr: "#8eb4c8",
    Asr: "#7aa3b8", Maghrib: "#c98a72", Isha: "#8a8eb0",
  };
  const ARC_CX = 180, ARC_CY = 186, ARC_R = 132;

  function parseHM(s) {
    const [hh, mm] = (s || "0:0").split(":");
    return (+hh) * 60 + (+mm);
  }
  function arcPoint(angle, r = ARC_R) {
    return { x: ARC_CX + r * Math.cos(angle), y: ARC_CY - r * Math.sin(angle) };
  }
  function minToArcAngle(min, start, end) {
    let span = end - start;
    if (span <= 0) span += 1440;
    let t = min - start;
    if (t < 0) t += 1440;
    const u = Math.max(0, Math.min(1, t / span));
    return Math.PI * (1 - u);
  }
  function renderSunArc() {
    const svg = $("#sunArcSvg");
    if (!svg || !prayerState || !prayerState.timings) return;
    const t = prayerState.timings;
    const start = parseHM(t.Fajr), end = parseHM(t.Isha);
    if (!Number.isFinite(start) || !Number.isFinite(end)) return;
    const left = arcPoint(Math.PI), right = arcPoint(0);
    const arcD = `M ${left.x.toFixed(1)} ${left.y.toFixed(1)} A ${ARC_R} ${ARC_R} 0 0 1 ${right.x.toFixed(1)} ${right.y.toFixed(1)}`;
    let marks = "";
    PRAYERS.forEach((key, i) => {
      const mins = parseHM(t[key]);
      if (!Number.isFinite(mins)) return;
      const a = minToArcAngle(mins, start, end);
      const p = arcPoint(a), lp = arcPoint(a, ARC_R + 14);
      const color = ARC_COLORS[key] || "#94a3b8";
      let lx = lp.x, anchor = "middle";
      if (a > Math.PI * .82) { lx = lp.x + 2; anchor = "start"; }
      else if (a < Math.PI * .18) { lx = lp.x - 2; anchor = "end"; }
      marks += `<g class="sun-arc-mark" data-key="${key}">
        <circle class="sun-arc-dot" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="2.6" fill="${color}" opacity=".85"/>
        <text class="sun-arc-marker-label" x="${lx.toFixed(1)}" y="${(lp.y - 1).toFixed(1)}" text-anchor="${anchor}">${T.prayers[i]}</text>
      </g>`;
    });
    svg.innerHTML = `
      <defs>
        <linearGradient id="sunArcGrad" x1="0%" y1="40%" x2="100%" y2="40%">
          <stop offset="0%" stop-color="#e0ae58"/><stop offset="22%" stop-color="#b9cfe0"/>
          <stop offset="48%" stop-color="#8eb4c8"/><stop offset="72%" stop-color="#d4a07a"/>
          <stop offset="100%" stop-color="#9a92b8"/>
        </linearGradient>
        <radialGradient id="sunHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#f3d39a" stop-opacity=".28"/>
          <stop offset="55%" stop-color="#e0ae58" stop-opacity=".08"/>
          <stop offset="100%" stop-color="#e0ae58" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="sunDisc" cx="40%" cy="36%" r="60%">
          <stop offset="0%" stop-color="#f7e4b8"/><stop offset="60%" stop-color="#e4b86a"/>
          <stop offset="100%" stop-color="#c99645" stop-opacity=".9"/>
        </radialGradient>
        <filter id="sunArcSoft" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.6"/>
        </filter>
      </defs>
      <path class="sun-arc-glow" d="${arcD}" fill="none" stroke="url(#sunArcGrad)" stroke-width="9"
            stroke-linecap="round" opacity=".1" filter="url(#sunArcSoft)"/>
      <path class="sun-arc-path" d="${arcD}" fill="none" stroke="url(#sunArcGrad)" stroke-width="1.55"
            stroke-linecap="round" opacity=".55"/>
      <line class="sun-arc-horizon" x1="${left.x.toFixed(1)}" y1="${left.y.toFixed(1)}" x2="${right.x.toFixed(1)}" y2="${right.y.toFixed(1)}"
            stroke="rgba(148,163,184,.18)" stroke-width="1" stroke-dasharray="3 5"/>
      ${marks}
      <g id="sunArcSun" class="sun-arc-sun" transform="translate(${ARC_CX}, ${ARC_CY - ARC_R})">
        <circle class="sun-arc-halo" r="14" fill="url(#sunHalo)"/>
        <circle class="sun-arc-disc" r="6" fill="url(#sunDisc)"/>
      </g>`;
    updateSunPosition();
    updateSunArcNext();
  }
  function updateSunPosition() {
    const sun = $("#sunArcSun");
    if (!sun || !prayerState || !prayerState.city || !prayerState.timings) return;
    const t = prayerState.timings;
    const start = parseHM(t.Fajr), end = parseHM(t.Isha);
    if (!Number.isFinite(start) || !Number.isFinite(end)) return;
    const off = offsetHours(prayerState.city.tz) * 3600000;
    const d = new Date(Date.now() + off);
    const nowMin = d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60;
    const p = arcPoint(minToArcAngle(nowMin, start, end));
    sun.setAttribute("transform", `translate(${p.x.toFixed(2)}, ${p.y.toFixed(2)})`);
  }
  function updateSunArcNext() {
    const el = $("#sunArcNext"); if (!el) return;
    const n = nextPrayerCountdown();
    if (!n) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = T.arcNext(T.prayers[n.idx], n.dh, n.dm, n.tomorrow ? T.tomorrow : "");
    syncDayboardSky();
  }

  /** Living sky phase for City Dayboard (web homepage only). */
  function syncDayboardSky() {
    if (document.documentElement.classList.contains("app-mode")) return;
    if (!document.body.classList.contains("home-dayboard")) return;
    if (!prayerState || !prayerState.timings || !prayerState.city || !prayerState.city.tz) return;
    const t = prayerState.timings;
    const off = offsetHours(prayerState.city.tz) * 3600000;
    const d = new Date(Date.now() + off);
    const now = d.getUTCHours() * 60 + d.getUTCMinutes();
    const fajr = parseHM(t.Fajr), sunrise = parseHM(t.Sunrise);
    const asr = parseHM(t.Asr), maghrib = parseHM(t.Maghrib), isha = parseHM(t.Isha);
    let phase = "night";
    if (now >= fajr && now < sunrise) phase = "dawn";
    else if (now >= sunrise && now < asr) phase = "day";
    else if (now >= asr && now < maghrib) phase = "asr";
    else if (now >= maghrib && now < isha) phase = "maghrib";
    else phase = "night";
    if (document.body.getAttribute("data-sky-phase") !== phase) {
      document.body.setAttribute("data-sky-phase", phase);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) {
        const theme = document.documentElement.getAttribute("data-theme");
        // Dark theme keeps a stable night-blue chrome; living sky colors are light-only.
        if (theme === "dark") {
          meta.setAttribute("content", "#16356b");
        } else {
          const colors = { dawn: "#6b4a5c", day: "#5b8fc7", asr: "#c4895a", maghrib: "#6a3350", night: "#0b1224" };
          meta.setAttribute("content", colors[phase] || "#0b1224");
        }
      }
    }
  }

  function attachAutocomplete(input, listEl, onChoose, opts) {
    opts = opts || {};
    let localItems = [], worldItems = [], items = [], active = -1;
    let wseq = 0, wtimer = null;
    const close = () => { listEl.hidden = true; active = -1; input.setAttribute("aria-expanded", "false"); };
    const liHtml = (c, i) => CTH_CITY_INP.optionHtml(cName(c), cCountry(c), i, active, input.value);
    function paint() {
      items = localItems.concat(worldItems);
      if (!items.length) { listEl.innerHTML = ""; close(); return; }
      let html = localItems.map((c, i) => liHtml(c, i)).join("");
      if (worldItems.length) {
        html += `<li class="ac-sep" aria-hidden="true">${LANG === "ar" ? "بقية مدن العالم" : "Worldwide"}</li>`;
        html += worldItems.map((c, k) => liHtml(c, localItems.length + k)).join("");
      }
      listEl.innerHTML = html;
      listEl.hidden = false; input.setAttribute("aria-expanded", "true");
    }
    function render() {
      const q = norm(input.value);
      localItems = q ? CITIES.filter(c => norm(`${c.name} ${c.name_ar || ""} ${c.country} ${c.country_ar || ""}`).includes(q)).slice(0, 8) : [];
      worldItems = [];
      active = -1;
      paint();
      if (opts.worldwide) scheduleWorld(input.value.trim(), q);
    }
    function scheduleWorld(raw, qnorm) {
      clearTimeout(wtimer);
      // Only reach out to the network when the curated list is thin — keeps the
      // OpenStreetMap load low and the common case instant/offline.
      if (raw.length < 3 || localItems.length >= 6) return;
      wtimer = setTimeout(() => {
        const my = ++wseq;
        worldSearch(raw).then(list => {
          if (my !== wseq || norm(input.value) !== qnorm) return; // stale response
          const localKeys = new Set(localItems.map(c => norm(cName(c) + "|" + cCountry(c))));
          worldItems = list.filter(c => !localKeys.has(norm(c.name + "|" + c.country))).slice(0, 6);
          paint();
        }).catch(() => {});
      }, 450);
    }
    function pick(i) { const c = items[i]; if (!c) return; input.blur(); onChoose(c); close(); }
    input.addEventListener("input", render);
    input.addEventListener("focus", () => { if (input.value) render(); });
    input.addEventListener("keydown", e => {
      if (listEl.hidden) return;
      if (e.key === "ArrowDown") { e.preventDefault(); active = Math.min(active + 1, items.length - 1); paint(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); active = Math.max(active - 1, 0); paint(); }
      else if (e.key === "Enter") { e.preventDefault(); pick(active < 0 ? 0 : active); }
      else if (e.key === "Escape") { close(); }
    });
    listEl.addEventListener("mousedown", e => { const li = e.target.closest(".ac-item"); if (li && li.dataset.i != null) { e.preventDefault(); pick(+li.dataset.i); } });
    input.addEventListener("blur", () => setTimeout(close, 150));
  }

  /* ---------- Unified city panel (time + prayer + sun, searchable) ---------- */
  function cityPayload(city) {
    if (!city || city.lat == null || city.lng == null) return null;
    return {
      name: city.name,
      name_ar: city.name_ar || city.name,
      country: city.country || "",
      country_ar: city.country_ar || city.country || "",
      lat: city.lat,
      lng: city.lng,
      method: city.method != null ? city.method : 3,
      school: city.school != null ? city.school : 0,
      tz: city.tz || ""
    };
  }
  // Only the latest user-driven city change may update the Android widget.
  // Without this, an older in-flight sync (e.g. a just-searched city) can finish
  // after the user already went back, and the widget gets stuck going "forward only".
  let prayerWidgetSyncSeq = 0;
  function syncPrayerCityToApp(city, timings) {
    if (!window.AndroidApp || typeof AndroidApp.syncPrayerCity !== "function") return;
    // Adhan reminder city is set only from the reminder dialog — not when browsing
    // cities on the Prayer tab. Skip the bridge while reminders are already on.
    try {
      if (typeof AndroidApp.isPrayerRemindersEnabled === "function" && AndroidApp.isPrayerRemindersEnabled()) return;
    } catch (e) {}
    const payload = cityPayload(city);
    if (!payload) return;
    if (timings && typeof timings === "object") payload.timings = timings;
    try { AndroidApp.syncPrayerCity(JSON.stringify(payload)); } catch (e) {}
  }

  function setCity(city, opts) {
    if (!city) return;
    currentCity = city;
    // Paint the name before any timezone math. A thrown offset used to reject
    // init() here and leave the clock at "--:--:--" and the city at "—".
    const nm = cName(city);
    const cEl = $("#lt-h"); if (cEl) cEl.textContent = nm;
    // Curated cities carry their own tz; a worldwide city has none yet — its tz
    // is resolved from the AlAdhan response inside loadPrayer, then the clock
    // refreshes. Until then we leave the previous offset untouched.
    if (city.tz) {
      ltTz = city.tz;
      try { ltOffsetMs = offsetHours(city.tz) * 3600000; } catch (e) {}
    }
    const onLocal = !!(detectedHome && city.slug === detectedHome.slug);
    const homeSlug = getHomeSlug();
    const onDefault = !!(homeSlug && city.slug === homeSlug);
    const eb = $("#cpEyebrow"); if (eb) eb.textContent = onLocal ? T.localEyebrow : (onDefault ? T.homeEyebrow : `${nm}، ${cCountry(city)}`);
    // "My city" returns to the detected local city — show it whenever we're NOT already on local
    const hb = $("#cpHome");
    if (hb) {
      hb.hidden = onLocal;
      if (T.tipLocalCity) setHoverTip(hb, T.tipLocalCity);
    }
    const inp = $("#cpSearch");
    if (inp && document.activeElement !== inp) {
      if (onLocal || onDefault) window.CTH_CITY_INP && window.CTH_CITY_INP.reset(inp);
      else window.CTH_CITY_INP && window.CTH_CITY_INP.show(inp, `${nm}, ${cCountry(city)}`);
    }
    updateSaveStar();
    // Tell the worship tracker whether this is the user's own city (local/saved).
    currentMine = onLocal || onDefault || isFav(city.slug);
    try {
      window.dispatchEvent(new CustomEvent("cth-city", { detail: { slug: city.slug, mine: currentMine } }));
    } catch (e) {}
    const cityPanel = document.getElementById("cityPanel");
    if (cityPanel) {
      if (city.tz) cityPanel.dataset.tz = city.tz;
      else delete cityPanel.dataset.tz;
    }
    try { updateStatusBox(); } catch (e) {}
    lastCityDayKey = cityDayKey(city);
    try { tick(); } catch (e) {}
    try { renderHomeCities(); } catch (e) {}
    // User-driven only — sync after timings load so Android applies the same city
    // the UI is showing (and so a newer choice cancels an older sync).
    const wantSync = !!(opts && opts.syncApp);
    const syncSeq = wantSync ? ++prayerWidgetSyncSeq : null;
    loadPrayer(city, syncSeq); loadSun(city);
  }

  /* Home features rail: desktop toggle under header + mobile edge-tab smart tuck */
  function initHomeRailSmart() {
    if (document.documentElement.classList.contains("app-mode")) return;
    if (!document.body.classList.contains("home-web")) return;

    const btn = document.getElementById("homeRailBtn");
    const check = document.getElementById("homeRailToggle");
    const dayboard = document.body.classList.contains("home-dayboard");
    const syncBtn = () => {
      if (!btn) return;
      const open = dayboard
        ? !!(check && check.checked)
        : document.body.classList.contains("home-rail-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    };
    if (btn) {
      if (dayboard) {
        // Dayboard: tools control lives in the header beside the brand (rail side).
        document.body.classList.remove("home-rail-open");
        document.body.classList.remove("home-dayboard-rail-open");
        btn.classList.remove("dayboard-tools-fab");
        btn.classList.add("dayboard-tools-btn");
        const brand = document.querySelector(".site-header .brand");
        if (brand && btn.parentElement !== brand.parentElement) {
          brand.insertAdjacentElement("afterend", btn);
        } else if (brand && btn.previousElementSibling !== brand) {
          brand.insertAdjacentElement("afterend", btn);
        }
        let lab = btn.querySelector(".dayboard-tools-btn-label");
        if (!lab) {
          lab = document.createElement("span");
          lab.className = "dayboard-tools-btn-label";
          btn.appendChild(lab);
        }
        lab.textContent = LANG === "ar" ? "أدوات" : "Tools";
        btn.setAttribute("aria-label", LANG === "ar" ? "فتح قائمة الأدوات" : "Open tools menu");
        btn.setAttribute("title", LANG === "ar" ? "الأدوات" : "Tools");
        const ico = '<svg class="dayboard-tools-ico" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3"/><path d="M1 14h6M9 8h6M17 16h6"/></svg>';
        const existing = btn.querySelector(".dayboard-tools-ico");
        if (existing) {
          existing.outerHTML = ico;
        } else {
          btn.querySelectorAll("svg").forEach((s) => s.remove());
          btn.insertAdjacentHTML("afterbegin", ico);
        }
        if (check && !check.dataset.dayboardInit) {
          // Start closed on desktop and mobile; user opens via Tools.
          check.checked = false;
          check.dataset.dayboardInit = "1";
        }
        const setRailOpen = (open) => {
          if (!check) return;
          const y = window.scrollY || window.pageYOffset || 0;
          check.checked = !!open;
          document.body.classList.toggle("home-dayboard-rail-open", !!open);
          // Keep focus off the hidden checkbox — labels used to scroll the page to top.
          if (document.activeElement === check) {
            try { check.blur(); } catch (_) {}
          }
          syncBtn();
          // Restore scroll if anything still nudged the viewport.
          if (Math.abs((window.scrollY || 0) - y) > 1) {
            window.scrollTo(0, y);
          }
        };
        setRailOpen(!!(check && check.checked));
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          setRailOpen(!(check && check.checked));
        });
        const closeBtn = document.getElementById("homeRailClose");
        if (closeBtn) {
          closeBtn.addEventListener("click", (e) => {
            e.preventDefault();
            setRailOpen(false);
          });
        }
        if (check) {
          check.addEventListener("change", () => {
            // Ignore scroll-into-view side effects from any leftover labels.
            const y = window.scrollY || 0;
            document.body.classList.toggle("home-dayboard-rail-open", !!check.checked);
            syncBtn();
            requestAnimationFrame(() => {
              if (Math.abs((window.scrollY || 0) - y) > 1) window.scrollTo(0, y);
            });
          });
        }
      } else {
        // Start closed; user opens via the tools control.
        document.body.classList.remove("home-rail-open");
        syncBtn();
        btn.addEventListener("click", () => {
          document.body.classList.toggle("home-rail-open");
          syncBtn();
        });
      }
    }

    const strip = document.querySelector(".home-rail-strip");
    if (!strip || !check) return;
    if (dayboard) return; // strip hidden; drawer is header-driven

    const mq = window.matchMedia("(max-width: 860px)");
    let lastY = window.scrollY || 0;
    let showTimer = 0;

    const clearAway = () => strip.classList.remove("is-away");
    const tuckAway = () => {
      if (!mq.matches || check.checked) return;
      strip.classList.add("is-away");
    };
    const scheduleShow = () => {
      window.clearTimeout(showTimer);
      showTimer = window.setTimeout(() => {
        if (!check.checked) clearAway();
      }, 850);
    };

    window.addEventListener("scroll", () => {
      if (!mq.matches || check.checked) { clearAway(); return; }
      const y = window.scrollY || 0;
      if (y > lastY + 6 && y > 48) tuckAway();
      else if (y < lastY - 6) clearAway();
      lastY = y;
      scheduleShow();
    }, { passive: true });

    check.addEventListener("change", () => {
      if (check.checked) clearAway();
    });
    strip.addEventListener("pointerenter", clearAway);
    strip.addEventListener("focus", clearAway);

    const panel = document.getElementById("cityPanel");
    if (panel) {
      panel.addEventListener("pointerdown", tuckAway, { passive: true });
      panel.addEventListener("focusin", tuckAway);
    }

    mq.addEventListener("change", () => { if (!mq.matches) clearAway(); });
  }

  /* Featured cities on web home — Mecca, Medina, Cairo first; then region/country */
  const HOME_CITIES_PIN = ["mecca", "medina", "cairo"];

  function renderHomeCities() {
    const strip = $("#homeCitiesStrip");
    if (!strip) return;
    if (document.documentElement.classList.contains("app-mode")) return;
    if (!document.body.classList.contains("home-web")) return;

    const cur = currentCity && currentCity.slug;
    const country = currentCity && currentCity.country;
    const tzRegion = currentCity && currentCity.tz ? String(currentCity.tz).split("/")[0] : "";

    const score = c => {
      let s = 0;
      if (c.page) s += 4;
      if (country && c.country === country) s += 10;
      if (tzRegion && c.tz && String(c.tz).startsWith(tzRegion + "/")) s += 3;
      return s;
    };

    const list = CITIES.filter(c => c.featured && c.slug !== cur);
    const bySlug = Object.fromEntries(list.map(c => [c.slug, c]));
    const pinned = HOME_CITIES_PIN.map(slug => bySlug[slug]).filter(Boolean);
    const rest = list
      .filter(c => !HOME_CITIES_PIN.includes(c.slug))
      .sort((a, b) => score(b) - score(a) || String(a.name).localeCompare(String(b.name)));

    const ordered = [...pinned, ...rest].slice(0, 20);

    strip.innerHTML = ordered.map(c => {
      const nm = cName(c);
      const co = cCountry(c);
      return `<a class="hc-chip pin" role="listitem" href="${CITY_BASE}${c.slug}.html" data-tz="${c.tz}" data-slug="${c.slug}" aria-label="${nm}${co ? " — " + co : ""}">` +
        `<span class="hc-dn" data-daynight aria-hidden="true">·</span>` +
        `<span class="hc-name">${nm}</span>` +
        `<span class="hc-time" data-time dir="ltr">--:--</span>` +
        `</a>`;
    }).join("");
  }
  function updateSaveStar() {
    const b = $("#cpSave"); if (!b || !currentCity) return;
    const on = isFav(currentCity.slug);
    const primary = on && getHomeSlug() === currentCity.slug;
    b.classList.toggle("is-fav", on);
    b.setAttribute("aria-pressed", on ? "true" : "false");
    setHoverTip(b, primary ? T.tipFavPrimary : T.tipFav);
    const t = b.querySelector(".cp-save-txt"); if (t) t.textContent = on ? T.saved : T.save;
  }
  function initCityPanel() {
    const host = $("#ltAnalog");
    if (host) {
      host.innerHTML = buildAnalogSvg();
      ltEls = { hour: host.querySelector("#ltHour"), min: host.querySelector("#ltMin"), sec: host.querySelector("#ltSec") };
      cancelAnimationFrame(ltRAF); ltFrame();
    }
    // Preferred default city (saved via "Save") wins; else detect from time zone (fallback Cairo)
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    const matches = CITIES.filter(c => c.tz === tz);
    const detected = matches.find(c => c.featured) || matches[0] || CITIES.find(c => c.slug === "cairo") || CITIES[0];
    const saved = getHomeCity();   // curated slug or a saved worldwide city
    detectedHome = detected;
    const home = saved || detected;
    setCity(home);

    const inp = $("#cpSearch"), list = $("#cpAcList");
    if (inp && list) attachAutocomplete(inp, list, c => setCity(c, { syncApp: true }), { worldwide: true });
    wireLocateButton();

    const sv = $("#cpSave");
    if (sv) sv.addEventListener("click", () => {
      if (!currentCity) return;
      const slug = currentCity.slug;
      // Pass the whole city so a worldwide city is stored with its coordinates.
      const r = toggleFav(currentCity);
      if (r.full) { toast(T.favFull(MAX_FAV)); return; }
      const nowFav = isFav(slug);
      // Save = favorite + pin this city as the panel's default (stays until changed).
      // Unsaving the current default reverts the default to the detected local city.
      if (nowFav) setHomeSlug(slug);
      else if (getHomeSlug() === slug) clearHomeSlug();
      setCity(currentCity); // re-render: keeps showing this city; "My city" stays available
      renderMyCities(); refreshStars();
      toast(nowFav ? T.savedToast : T.removedToast);
    });
    const hm = $("#cpHome");
    if (hm) hm.addEventListener("click", () => { if (detectedHome) setCity(detectedHome, { syncApp: true }); });

    const inst = $("#cpInstall");
    if (inst) {
      if (T.tipInstall) setHoverTip(inst, T.tipInstall);
      const syncInstall = () => {
        // In an installed app already → no need to show install
        inst.hidden = !!(window.CTH_PWA && window.CTH_PWA.inStandalone);
      };
      document.addEventListener("cth-pwa-ready", syncInstall);
      syncInstall();
      inst.addEventListener("click", () => {
        if (!currentCity || currentCity.world) return;
        location.href = (LANG === "ar" ? "/ar" : "") + "/app/" + currentCity.slug + "/";
      });
    }
  }

  // Angle methods that match the current source on a normal day. Other methods
  // (official minute tables) stay on the network so their numbers are not guessed.
  const PRAYER_ANGLE = {
    1: { fajr: 18, isha: 18 },
    2: { fajr: 15, isha: 15 },
    3: { fajr: 18, isha: 17 },
    4: { fajr: 18.5, ishaMin: 90 },
    5: { fajr: 19.5, isha: 17.5 },
    8: { fajr: 19.5, ishaMin: 90 },
    9: { fajr: 18, isha: 17.5 },
    10: { fajr: 18, ishaMin: 90 },
    11: { fajr: 20, isha: 18 },
    12: { fajr: 12, isha: 12 }
  };

  function localPrayerData(city) {
    const spec = PRAYER_ANGLE[city && city.method != null ? city.method : 3];
    if (!spec || city.lat == null || city.lng == null || !city.tz) return null;
    const parts = cityDateParts(city);
    const y = +parts.y, m = +parts.m, d = +parts.d;
    if (!y || !m || !d) return null;
    const timings = computePrayerTimes(y, m, d, +city.lat, +city.lng, offsetHours(city.tz), spec, city.school === 1 ? 2 : 1);
    return timings ? { timings } : null;
  }

  function computePrayerTimes(y, m, d, lat, lng, tz, spec, asrFactor) {
    const sin = x => Math.sin(x * Math.PI / 180);
    const cos = x => Math.cos(x * Math.PI / 180);
    const asin = x => Math.asin(Math.max(-1, Math.min(1, x))) * 180 / Math.PI;
    const acos = x => Math.acos(Math.max(-1, Math.min(1, x))) * 180 / Math.PI;
    const atan2 = (yy, xx) => Math.atan2(yy, xx) * 180 / Math.PI;
    const fix = (a, b) => { a = a % b; return a < 0 ? a + b : a; };
    const julian = (yy, mm, dd) => {
      if (mm <= 2) { yy -= 1; mm += 12; }
      const A = Math.floor(yy / 100);
      const B = 2 - A + Math.floor(A / 4);
      return Math.floor(365.25 * (yy + 4716)) + Math.floor(30.6001 * (mm + 1)) + dd + B - 1524.5;
    };
    const sun = (jd) => {
      const D = jd - 2451545.0;
      const g = fix(357.529 + 0.98560028 * D, 360);
      const q = fix(280.459 + 0.98564736 * D, 360);
      const L = fix(q + 1.915 * sin(g) + 0.020 * sin(2 * g), 360);
      const e = 23.439 - 0.00000036 * D;
      const RA = atan2(cos(e) * sin(L), cos(L)) / 15;
      return [asin(sin(e) * sin(L)), q / 15 - fix(RA, 24)];
    };
    const jdate = (t) => julian(y, m, d) - lng / 360 + t / 24;
    const midday = (t) => fix(12 - sun(jdate(t))[1], 24);
    const angleTime = (angle, t, ccw) => {
      const decl = sun(jdate(t))[0];
      const cosH = (-sin(angle) - sin(lat) * sin(decl)) / (cos(lat) * cos(decl));
      if (cosH < -1 || cosH > 1) return null;
      const h = acos(cosH) / 15;
      return midday(t) + (ccw ? -h : h);
    };
    const asrTime = (t) => {
      const decl = sun(jdate(t))[0];
      const angle = -atan2(1, asrFactor + Math.tan(Math.abs(lat - decl) * Math.PI / 180));
      return angleTime(angle, t, false);
    };
    const times = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, maghrib: 18, isha: 18 };
    for (let i = 0; i < 2; i++) {
      times.fajr = angleTime(spec.fajr, times.fajr, true);
      times.sunrise = angleTime(0.833, times.sunrise, true);
      times.dhuhr = midday(times.dhuhr);
      times.asr = asrTime(times.asr);
      times.maghrib = angleTime(0.833, times.maghrib, false);
      times.isha = spec.ishaMin ? times.maghrib + spec.ishaMin / 60 : angleTime(spec.isha, times.isha, false);
      if (Object.values(times).some(v => v == null || Number.isNaN(v))) return null;
    }
    const hm = (v) => {
      const mins = Math.floor(fix(v + tz - lng / 15, 24) * 60 + 0.5);
      const wrapped = ((mins % 1440) + 1440) % 1440;
      return String(Math.floor(wrapped / 60)).padStart(2, "0") + ":" + String(wrapped % 60).padStart(2, "0");
    };
    return {
      Fajr: hm(times.fajr), Sunrise: hm(times.sunrise), Dhuhr: hm(times.dhuhr),
      Asr: hm(times.asr), Sunset: hm(times.maghrib), Maghrib: hm(times.maghrib), Isha: hm(times.isha)
    };
  }

  async function loadPrayer(city, widgetSyncSeq) {
    if (!city) return;
    const grid = $("#prayerGrid");
    const ds = prayerApiDate(city);
    const url = `https://api.aladhan.com/v1/timings/${ds}?latitude=${city.lat}&longitude=${city.lng}&method=${city.method ?? 3}&school=${city.school ?? 0}`;
    const PKEY = "cth-prayer:" + city.slug;
    const maybeSyncWidget = () => {
      if (widgetSyncSeq == null || widgetSyncSeq !== prayerWidgetSyncSeq) return;
      if (currentCity !== city || !prayerState || prayerState.city !== city) return;
      syncPrayerCityToApp(city, prayerState.timings);
    };
    const clean = s => (s || "").split(" ")[0];
    const render = (data) => {
      if (currentCity !== city || !data || !data.timings) return;
      // Worldwide cities arrive without a timezone; AlAdhan returns it in meta.
      // Resolve it before anything that needs it (next-prayer, the live clock).
      if (!city.tz && data.meta && data.meta.timezone) {
        city.tz = data.meta.timezone;
        if (currentCity === city) {
          ltTz = city.tz;
          try { ltOffsetMs = offsetHours(city.tz) * 3600000; } catch (e) {}
          const cityPanel = document.getElementById("cityPanel");
          if (cityPanel) cityPanel.dataset.tz = city.tz;
          try { tick(); } catch (e) {}
        }
      }
      const t = data.timings;
      const g = data.date && data.date.gregorian;
      const h = data.date && data.date.hijri;
      if (g && h) {
        const g_d = new Date(Date.UTC(+g.year, (+(g.month && g.month.number) || 1) - 1, +g.day));
        $("#gregDate").textContent  = new Intl.DateTimeFormat(LANG === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }).format(g_d);
        $("#hijriDate").textContent = `${h.day} ${LANG === "ar" ? h.month.ar : h.month.en} ${h.year} ${T.ah}`;
      }
      const next = nextPrayer(t, city);
      prayerState = { city, timings: {} };
      PRAYERS.forEach(p => prayerState.timings[p] = clean(t[p]));
      if (t.Sunrise) prayerState.timings.Sunrise = clean(t.Sunrise);
      // Kept beside timings, not inside: timings is what the app and widgets receive.
      prayerState.imsak = t.Imsak ? clean(t.Imsak) : "";
      prayerState.hijri = h && h.month ? { day: +h.day, month: +h.month.number, days: +h.month.days || 0 } : null;
      grid.innerHTML = PRAYERS.map((p, i) => `
        <article class="prayer-card${p === next ? " is-next" : ""}" data-p="${p}">
          <div class="prayer-name">${T.prayers[i]}</div>
          <div class="prayer-time" data-hm="${clean(t[p])}">${clean(t[p])}</div>
          <span class="prayer-tag">${p === next ? T.next : ""}</span>
        </article>`).join("");
      updateStatusBox();
      renderSunArc();
      if (t.Sunrise && t.Sunset) fillSun(clean(t.Sunrise), clean(t.Sunset));
      try { refreshCityPulse(city, prayerState.timings); } catch (e) {}
      updateDayAtmosphere();
      maybeSyncWidget();
      try {
        window.dispatchEvent(new CustomEvent("cth-prayer-timings", {
          detail: { timings: prayerState.timings, tz: city.tz || null }
        }));
      } catch (e) {}
    };
    let cached = null;
    try { cached = JSON.parse(localStorage.getItem(PKEY) || "null"); } catch (e) {}
    const todayCache = cached && cached.ds === ds && cached.data && cached.data.timings;
    let reloaded = false;
    try {
      const nav = performance.getEntriesByType("navigation")[0];
      reloaded = !!(nav && nav.type === "reload");
    } catch (e) {}
    // Today's confirmed times stay on the phone. A normal open does not ask the network.
    // Pull-to-refresh still asks once, after the saved times are already on screen.
    if (todayCache) render(cached.data);
    if (todayCache && !reloaded) return;
    const local = todayCache ? null : localPrayerData(city);
    if (local) render(local);
    try {
      const ctrl = typeof AbortController === "function" ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), 8000) : null;
      const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
      if (timer) clearTimeout(timer);
      if (!res.ok) throw new Error("timings " + res.status);
      const { data } = await res.json();
      render(data);
      try { localStorage.setItem(PKEY, JSON.stringify({ ds, data })); } catch (e) {}
    } catch {
      if (local) return;
      if (cached && cached.data) { render(cached.data); }
      else if (grid) { grid.innerHTML = `<p class="no-results" style="grid-column:1/-1">${T.prayerErr}</p>`; }
    }
  }
  // Which prayer is next, and how long until it. One calculation feeding the
  // home teaser, the next-prayer line and the card tag on the Prayer tab, so
  // the app cannot end up stating the same wait three different ways.
  function nextPrayerCountdown() {
    if (!prayerState || !prayerState.city) return null;
    const off = offsetHours(prayerState.city.tz) * 3600000;
    const d = new Date(Date.now() + off);
    const nowMin = d.getUTCHours() * 60 + d.getUTCMinutes();
    let idx = -1, nextMin = 0;
    for (let i = 0; i < PRAYERS.length; i++) {
      if (PRAYERS[i] === "Sunrise") continue; // countdown is for prayers only
      const pm = parseHM(prayerState.timings[PRAYERS[i]]);
      if (pm > nowMin) { idx = i; nextMin = pm; break; }
    }
    let tomorrow = false;
    if (idx < 0) { idx = 0; nextMin = parseHM(prayerState.timings.Fajr) + 1440; tomorrow = true; }
    const diff = Math.max(0, nextMin - nowMin);
    return { idx, tomorrow, dh: Math.floor(diff / 60), dm: diff % 60 };
  }

  // The wait is shown on the next-prayer card itself, where the eye already is.
  function updateNextPrayerCard() {
    const grid = $("#prayerGrid"); if (!grid) return;
    const n = nextPrayerCountdown();
    grid.querySelectorAll(".prayer-card").forEach((card) => {
      const isNext = !!n && card.dataset.p === PRAYERS[n.idx];
      card.classList.toggle("is-next", isNext);
      const tag = card.querySelector(".prayer-tag");
      if (tag) tag.textContent = isNext ? T.inHM(n.dh, n.dm) : "";
    });
    updatePrayerHero();
  }

  /** Installed apps can stamp the wrong sky photo. Keep the site's prayer. */
  function applySkyPhoto(hero, skyKey) {
    if (!hero || !skyKey) return;
    hero.setAttribute("data-cth-real-sky", skyKey);
    if (hero.getAttribute("data-prayer-sky") !== skyKey) {
      hero.setAttribute("data-prayer-sky", skyKey);
    }
    const file = skyKey.toLowerCase();
    const url = "https://citytimehub.com/cth-app-sky/" + file + ".jpg";
    if ((hero.style.backgroundImage || "").toLowerCase().indexOf(file + ".jpg") === -1) {
      hero.style.setProperty("background-image", 'url("' + url + '")', "important");
      hero.style.setProperty("background-size", "cover", "important");
      hero.style.setProperty("background-position", "center", "important");
    }
    if (hero.getAttribute("data-cth-photo") !== skyKey) {
      hero.setAttribute("data-cth-photo", skyKey);
    }
  }

  function guardSkyPhoto(hero) {
    if (!hero || hero.__cthSkyGuard) return;
    hero.__cthSkyGuard = true;
    let fixing = false;
    const fix = () => {
      if (fixing) return;
      const real = hero.getAttribute("data-cth-real-sky");
      if (!real) return;
      const file = real.toLowerCase() + ".jpg";
      const imageOk = (hero.style.backgroundImage || "").toLowerCase().indexOf(file) !== -1;
      if (hero.getAttribute("data-prayer-sky") === real
          && hero.getAttribute("data-cth-photo") === real
          && imageOk) return;
      fixing = true;
      applySkyPhoto(hero, real);
      fixing = false;
    };
    new MutationObserver(fix).observe(hero, {
      attributes: true,
      attributeFilter: ["data-prayer-sky", "data-cth-photo", "style"]
    });
  }

  /** Prayer-tab hero only — presentation. Same countdown source as the list. */
  function updatePrayerHero() {
    const hero = $("#prayerHero");
    if (!hero) return;
    const root = document.documentElement;
    const onPrayer = root.classList.contains("app-mode")
      && (root.getAttribute("data-app-tab") || "home") === "prayer";
    if (!onPrayer || !prayerState || !prayerState.city) {
      hero.hidden = true;
      return;
    }
    const n = nextPrayerCountdownExact();
    if (!n) {
      hero.hidden = true;
      return;
    }
    const pad = x => String(x).padStart(2, "0");
    const skyKey = PRAYERS[n.idx] || "Dhuhr";
    applySkyPhoto(hero, skyKey);
    guardSkyPhoto(hero);
    const fast = ramadanState();
    const r = fast && fast.target;
    const label = r ? T[r.kind] : T.prayers[n.idx];
    const name = r ? label : T.prayers[n.idx] + (n.tomorrow ? " " + T.tomorrow : "");
    $("#prayerHeroName").textContent = label;
    $("#prayerHeroCount").textContent = r ? `${pad(r.h)}:${pad(r.m)}` : `${pad(n.h)}:${pad(n.m)}`;
    $("#prayerHeroCap").textContent = T.heroRemain(name);
    paintHeroTag(hero, r ? T.ramadanDay(r.day) : "");
    paintHeroBar(hero, r ? r.pct : heroElapsedPct(n));
    hero.hidden = false;
    paintFastTimes(hero, fast);
  }

  /** Today's Hijri date from the prayer data; the phone's Umm al-Qura calendar
   *  only while that data is missing (offline, before the first answer). */
  function hijriToday() {
    if (prayerState.hijri) return prayerState.hijri;
    try {
      const fmt = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
        timeZone: prayerState.city.tz || undefined, day: "numeric", month: "numeric"
      });
      const read = (d) => {
        const p = fmt.formatToParts(d);
        const g = k => +((p.find(x => x.type === k) || {}).value || 0);
        return { day: g("day"), month: g("month") };
      };
      const now = read(new Date());
      const next = read(new Date(Date.now() + 86400000));
      if (!now.day || !now.month || !next.month) return null;
      return { day: now.day, month: now.month, days: 0, next };
    } catch (e) { return null; }
  }

  /** Ramadan only: what the hero counts to, and the Imsak/Iftar pair under it.
   *  Fajr to Maghrib counts to Iftar, Isha to Imsak counts to Imsak; the rest
   *  of the day (and every other month) returns the normal next prayer. */
  function ramadanState() {
    if (!prayerState || !prayerState.city || !prayerState.timings) return null;
    const hj = hijriToday();
    if (!hj) return null;
    const t = prayerState.timings;
    const fajr = parseHM(t.Fajr), mag = parseHM(t.Maghrib), isha = parseHM(t.Isha);
    let ims = parseHM(prayerState.imsak || "");
    if (isNaN(ims)) ims = fajr - 10;
    if ([fajr, mag, isha, ims].some(isNaN) || !(ims >= 0 && ims < fajr && fajr < mag && mag < isha)) return null;
    const fastToday = hj.month === 9;
    const fastTomorrow = hj.next
      ? hj.next.month === 9
      : hj.days > 0 && (hj.month === 9 ? hj.day < hj.days : hj.month === 8 && hj.day >= hj.days);
    const tomorrowDay = hj.next ? hj.next.day : (hj.month === 9 ? hj.day + 1 : 1);
    const off = offsetHours(prayerState.city.tz) * 3600000;
    const d = new Date(Date.now() + off);
    const nowSec = d.getUTCHours() * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds();
    const now = nowSec / 60;
    let target = null;
    if (fastToday && now < ims) target = { kind: "imsak", at: ims, from: isha - 1440, day: hj.day };
    else if (fastToday && now >= fajr && now < mag) target = { kind: "iftar", at: mag, from: fajr, day: hj.day };
    else if (fastTomorrow && now >= isha) target = { kind: "imsak", at: ims + 1440, from: isha, day: tomorrowDay };
    if (!target && !(fastToday && now < isha)) return null;
    if (target) {
      const diff = Math.max(0, target.at * 60 - nowSec);
      target.h = Math.floor(diff / 3600);
      target.m = Math.floor((diff % 3600) / 60);
      const total = target.at - target.from;
      target.pct = total > 0 ? Math.max(0, Math.min(100, Math.round((now - target.from) / total * 100))) : null;
    }
    return { target, imsak: ims, iftar: mag };
  }

  function paintHeroTag(hero, text) {
    let tag = hero.querySelector(".prayer-hero-tag");
    if (!text) { if (tag) tag.hidden = true; return; }
    if (!tag) {
      tag = document.createElement("span");
      tag.className = "prayer-hero-tag";
      hero.insertBefore(tag, $("#prayerHeroName"));
    }
    if (tag.textContent !== text) tag.textContent = text;
    tag.hidden = false;
  }

  /** Follows the app's own 12/24h choice, the same flags its clock uses. */
  function fastUse12() {
    const f = window.__cthTimeFmt;
    return f === "12" || (f === "auto" && !!window.__cthDevice12);
  }

  function fastTimeHTML(min) {
    const h = Math.floor(min / 60) % 24, m = String(min % 60).padStart(2, "0");
    if (fastUse12()) {
      return `${h % 12 || 12}:${m}<span class="lt-ampm">${h < 12 ? T.am : T.pm}</span>`;
    }
    return `${String(h).padStart(2, "0")}:${m}`;
  }

  let lastFast = null;
  function paintFastTimes(hero, fast) {
    let box = document.getElementById("prayerFast");
    lastFast = fast;
    if (!fast) { if (box) box.hidden = true; return; }
    if (!box) {
      box = document.createElement("div");
      box.id = "prayerFast";
      box.className = "prayer-fast";
      box.innerHTML = `<div data-k="imsak"><em></em><span class="mono" dir="ltr"></span></div><div data-k="iftar"><em></em><span class="mono" dir="ltr"></span></div>`;
      hero.insertAdjacentElement("afterend", box);
      // The app flips its 12/24h flags without telling the site; the prayer
      // list follows at once, so these two must not wait for the next refresh.
      setInterval(() => {
        if (box.hidden || !lastFast || box.dataset.fmt === (fastUse12() ? "12" : "24")) return;
        paintFastTimes(hero, lastFast);
      }, 1000);
    }
    box.dataset.fmt = fastUse12() ? "12" : "24";
    box.querySelectorAll("[data-k]").forEach((cell) => {
      const k = cell.dataset.k;
      cell.querySelector("em").textContent = T[k];
      const html = fastTimeHTML(fast[k]);
      const span = cell.querySelector("span");
      if (span.innerHTML !== html) span.innerHTML = html;
      cell.classList.toggle("is-on", !!fast.target && fast.target.kind === k);
    });
    box.hidden = false;
  }

  /** Same elapsed share the countdown ring used. Presentation only. */
  function heroElapsedPct(n) {
    const order = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
    const key = PRAYERS[n.idx];
    const i = order.indexOf(key);
    if (i < 0 || !prayerState || !prayerState.timings) return null;
    let next = parseHM(prayerState.timings[key]);
    let prev = parseHM(prayerState.timings[order[(i + 4) % 5]]);
    if (isNaN(next) || isNaN(prev)) return null;
    if (i === 0) next += 1440;
    const total = next - prev;
    const rem = n.h * 60 + n.m;
    if (!(total > 0) || rem < 0 || rem > total) return null;
    return Math.round((1 - rem / total) * 100);
  }

  function paintHeroBar(hero, pct) {
    let bar = hero.querySelector(".prayer-hero-bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "prayer-hero-bar";
      bar.setAttribute("aria-hidden", "true");
      const fill = document.createElement("i");
      bar.appendChild(fill);
      hero.appendChild(bar);
    }
    if (pct == null) { bar.hidden = true; return; }
    bar.hidden = false;
    bar.firstChild.style.width = pct + "%";
  }

  function nextPrayerCountdownExact() {
    if (!prayerState || !prayerState.city) return null;
    const off = offsetHours(prayerState.city.tz) * 3600000;
    const d = new Date(Date.now() + off);
    const nowSec = d.getUTCHours() * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds();
    let idx = -1, nextSec = 0;
    for (let i = 0; i < PRAYERS.length; i++) {
      if (PRAYERS[i] === "Sunrise") continue;
      const pm = parseHM(prayerState.timings[PRAYERS[i]]);
      const ps = pm * 60;
      if (ps > nowSec) { idx = i; nextSec = ps; break; }
    }
    let tomorrow = false;
    if (idx < 0) {
      idx = 0;
      nextSec = parseHM(prayerState.timings.Fajr) * 60 + 86400;
      tomorrow = true;
    }
    const diff = Math.max(0, nextSec - nowSec);
    return {
      idx,
      tomorrow,
      h: Math.floor(diff / 3600),
      m: Math.floor((diff % 3600) / 60),
      s: diff % 60
    };
  }

  function updateNextLine() {
    const el = $("#cpNext"); if (!el) return;
    const n = nextPrayerCountdown();
    if (!n) { el.hidden = true; updateSunArcNext(); return; }
    el.hidden = false;
    el.innerHTML = `<span class="cp-next-dot" aria-hidden="true"></span>${T.next}: <strong>${T.prayers[n.idx]}${n.tomorrow ? " " + T.tomorrow : ""}</strong> · <span class="mono">${prayerState.timings[PRAYERS[n.idx]]}</span> <span class="cp-next-in">${T.inHM(n.dh, n.dm)}</span>`;
    updateSunArcNext();
  }

  /* ---------- Prayer streak (reads the same worship record the sheet writes) ---------- */
  const OBLIG = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
  const wDateStr = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  function wGetDay(ds) { try { return JSON.parse(localStorage.getItem("cth-worship:" + ds) || "{}") || {}; } catch (e) { return {}; } }
  function wFardCount(ds) { const w = wGetDay(ds); return OBLIG.reduce((n, p) => n + (w[p] && w[p].f ? 1 : 0), 0); }
  const wDayComplete = ds => wFardCount(ds) === 5;
  /** Mark a fard as prayed (one-way — does not uncheck). Same store as the prayer sheet. */
  function wMarkFard(prayer) {
    if (!OBLIG.includes(prayer)) return false;
    const ds = wDateStr(new Date());
    const w = wGetDay(ds);
    const cur = Object.assign({}, w[prayer] || {});
    if (cur.f) return false;
    cur.f = true;
    w[prayer] = cur;
    try { localStorage.setItem("cth-worship:" + ds, JSON.stringify(w)); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent("cth-worship")); } catch (e) {}
    return true;
  }
  function wStreak() {
    let n = 0, d = new Date();
    if (!wDayComplete(wDateStr(d))) d.setDate(d.getDate() - 1); // today still in progress → count up to yesterday
    while (wDayComplete(wDateStr(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  const prayerLabel = p => T.prayers[PRAYERS.indexOf(p)] || p;
  function prayerList(labels) {
    if (labels.length <= 1) return labels[0] || "";
    if (labels.length === 2) return LANG === "ar" ? `${labels[0]} و${labels[1]}` : `${labels[0]} and ${labels[1]}`;
    const last = labels[labels.length - 1];
    return LANG === "ar"
      ? `${labels.slice(0, -1).join("، ")}، و${last}`
      : `${labels.slice(0, -1).join(", ")}, and ${last}`;
  }
  function recoverMessage(pending) {
    const labels = pending.map(prayerLabel);
    if (labels.length === 1) return T.recover(labels[0]);
    if (labels.length === 2) return T.recoverPending(prayerList(labels));
    return T.recoverSeveral(labels.length);
  }
  // Obligatory prayers whose adhan has passed today but are not logged yet.
  function pendingFard() {
    if (!prayerState || !prayerState.city || !prayerState.timings) return [];
    const tz = prayerState.city.tz; if (!tz) return [];
    const t = prayerState.timings;
    const toMin = s => { const a = (s || "0:0").split(":"); return (+a[0]) * 60 + (+a[1]); };
    const d = new Date(Date.now() + offsetHours(tz) * 3600000);
    const nowMin = d.getUTCHours() * 60 + d.getUTCMinutes();
    const w = wGetDay(wDateStr(new Date()));
    return OBLIG.filter(p => {
      const start = t[p];
      if (!start) return false;
      return nowMin >= toMin(start) && !(w[p] && w[p].f);
    });
  }

  let streakFirstRender = true, streakCelebrateT = 0, completeCelebratedFor = null;
  function renderStreak(el) {
    const today = wDateStr(new Date());
    const prog = wFardCount(today);
    const complete = prog === 5;
    const justCompleted = complete && !streakFirstRender && completeCelebratedFor !== today;
    if (complete) completeCelebratedFor = today;
    el.hidden = false;

    if (justCompleted) {
      el.classList.remove("cp-recover");
      el.innerHTML = `<span class="cp-streak-main cp-streak-new">${T.streakNew}</span>`;
      el.classList.add("cp-celebrate");
      clearTimeout(streakCelebrateT);
      streakCelebrateT = setTimeout(() => { el.classList.remove("cp-celebrate"); updateStatusBox(); }, 2600);
      streakFirstRender = false;
      return;
    }

    let pips = "";
    for (let k = 0; k < 5; k++) pips += `<i class="cp-pip${k < prog ? " on" : ""}"></i>`;
    const sub = complete ? T.dayDone : `${T.todayWord} ${prog}/5`;
    const pct = Math.round((prog / 5) * 100);
    const barHtml =
      `<span class="cp-progress${complete ? " is-full" : ""}" role="progressbar" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${prog}" aria-label="${sub}">` +
      `<i style="width:${pct}%"></i></span>`;
    const subHtml =
      `<span class="cp-streak-sub">${sub}<span class="cp-pips" aria-hidden="true">${pips}</span></span>${barHtml}`;

    // Recovery: a gentle, blame-free nudge for every logged-missing fard whose time has passed.
    const pending = pendingFard();
    if (pending.length) {
      el.classList.add("cp-recover");
      el.innerHTML = `<span class="cp-streak-main cp-recover-main">${recoverMessage(pending)}</span>${subHtml}`;
      streakFirstRender = false;
      return;
    }
    el.classList.remove("cp-recover");

    const streak = wStreak();
    const main = streak > 0 ? `<span class="cp-flame" aria-hidden="true">🌙</span>${T.streakDays(streak)}` : T.streakStart;
    el.innerHTML = `<span class="cp-streak-main">${main}</span>${subHtml}`;
    streakFirstRender = false;
  }

  // A gentle supplication that crowns the streak box (shown for your own city).
  function ensureDuaEl() {
    let d = $("#cpDua"); if (d) return d;
    const box = $("#cpNext"); if (!box || !box.parentNode) return null;
    d = document.createElement("p");
    d.id = "cpDua"; d.className = "cp-dua"; d.hidden = true; d.setAttribute("dir", "rtl");
    d.innerHTML = `<span class="cp-dua-ar">${T.dua}</span>` + (LANG === "ar" || !T.duaTr ? "" : `<span class="cp-dua-tr" dir="ltr">${T.duaTr}</span>`);
    box.parentNode.insertBefore(d, box);
    syncStatusMount();
    return d;
  }

  /* ---------- 7-day strip + details panel ---------- */
  const dayStatus = ds => { const c = wFardCount(ds); return c === 5 ? "full" : c > 0 ? "part" : "none"; };
  const addDays = (base, n) => { const d = new Date(base); d.setDate(d.getDate() + n); return d; };

  function ensureWeekEl() {
    let wk = $("#cpWeek"); if (wk) return wk;
    const box = $("#cpNext"); if (!box || !box.parentNode) return null;
    wk = document.createElement("button");
    wk.id = "cpWeek"; wk.type = "button"; wk.className = "cp-week"; wk.hidden = true;
    wk.setAttribute("aria-label", T.statsTitle + " — " + T.statsHint);
    box.parentNode.insertBefore(wk, box.nextSibling);
    wk.addEventListener("click", openStatsPanel);
    syncStatusMount();
    return wk;
  }
  function renderWeek() {
    const wk = ensureWeekEl(); if (!wk) return;
    const now = new Date();
    let cells = "";
    for (let i = 6; i >= 0; i--) {
      const st = dayStatus(wDateStr(addDays(now, -i)));
      cells += `<i class="cp-wk-pip cp-wk-${st}${i === 0 ? " is-today" : ""}"></i>`;
    }
    wk.innerHTML = `<span class="cp-wk-label">${T.weekTitle}</span><span class="cp-wk-row">${cells}</span>`;
    wk.hidden = false;
  }
  function hideWeek() { const wk = $("#cpWeek"); if (wk) wk.hidden = true; }

  // A single compact, tappable prayer-tab line. It shows the real streak while
  // the seven dots remain the quick visual history; the full record stays on tap.
  function renderPrayerCommitment() {
    const isPrayerTab = document.documentElement.classList.contains("app-mode") &&
      document.documentElement.getAttribute("data-app-tab") === "prayer";
    const board = document.getElementById("cpNowBoard");
    if (!board) return;
    const shouldShow = isPrayerTab && currentMine;
    board.classList.toggle("is-empty", !shouldShow);
    if (!shouldShow) return;
    let status = document.getElementById("cpCommitmentStatus");
    if (!status) {
      status = document.createElement("span");
      status.id = "cpCommitmentStatus";
      status.className = "cp-commitment-status";
      board.insertBefore(status, board.firstChild);
    }
    const streak = wStreak();
    status.innerHTML = `<strong>${T.commitmentTitle}</strong><span>${streak > 0 ? T.commitmentStreak(streak) : T.commitmentStart}</span>`;
  }

  function bestStreak(daysBack = 120) {
    let best = 0, run = 0;
    const now = new Date();
    for (let i = daysBack; i >= 0; i--) {
      if (wDayComplete(wDateStr(addDays(now, -i)))) { run++; if (run > best) best = run; }
      else run = 0;
    }
    return best;
  }

  let statsOverlay = null;
  function hideStatsPanel() {
    if (!statsOverlay || statsOverlay.hidden) return;
    statsOverlay.hidden = true;
    document.body.style.overflow = "";
  }
  function closeStatsPanel() {
    try {
      if (history.state && history.state.cth === "prayer-stats") {
        history.back();
        return;
      }
    } catch (e) {}
    hideStatsPanel();
  }
  function openStatsPanel() {
    if (!statsOverlay) {
      statsOverlay = document.createElement("div");
      statsOverlay.className = "cp-stats-overlay cp-stats-page"; statsOverlay.hidden = true;
      statsOverlay.innerHTML = `<div class="cp-stats" role="dialog" aria-modal="true" aria-label="${T.statsTitle}">
        <div class="cp-stats-head">
          <button class="cp-stats-back" type="button" aria-label="${T.statsClose}">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>
            <span>${T.statsClose}</span>
          </button>
          <strong>${T.statsTitle}</strong>
        </div>
        <div class="cp-stats-nums"></div>
        <div class="cp-stats-grid"></div>
        <div class="cp-stats-legend">
          <span><i class="cp-wk-pip cp-wk-full"></i>${T.legendFull}</span>
          <span><i class="cp-wk-pip cp-wk-part"></i>${T.legendPart}</span>
          <span><i class="cp-wk-pip cp-wk-none"></i>${T.legendNone}</span>
        </div>
        <p class="cp-stats-note">${T.streakNote}</p></div>`;
      document.body.appendChild(statsOverlay);
      statsOverlay.querySelector(".cp-stats-back").addEventListener("click", closeStatsPanel);
      document.addEventListener("keydown", e => { if (e.key === "Escape" && !statsOverlay.hidden) closeStatsPanel(); });
      window.addEventListener("popstate", () => {
        const st = history.state;
        if (st && st.cth === "prayer-stats") return;
        hideStatsPanel();
      });
      document.addEventListener("cth-app-tab", hideStatsPanel);
    }
    // numbers
    statsOverlay.querySelector(".cp-stats-nums").innerHTML =
      `<div class="cp-stat"><b>${wStreak()}</b><span>${T.currentStreak}</span></div>` +
      `<div class="cp-stat"><b>${bestStreak()}</b><span>${T.bestStreak}</span></div>`;
    // last 14 days grid (oldest → today)
    const now = new Date();
    const wdFmt = new Intl.DateTimeFormat(LANG === "ar" ? "ar-EG-u-nu-latn" : "en-US", { weekday: "short" });
    let grid = "";
    for (let i = 13; i >= 0; i--) {
      const d = addDays(now, -i), ds = wDateStr(d), c = wFardCount(ds), st = dayStatus(ds);
      grid += `<div class="cp-stats-day${i === 0 ? " is-today" : ""}"><span class="cp-sd-wd">${wdFmt.format(d)}</span><i class="cp-wk-pip cp-wk-${st}"></i><span class="cp-sd-n">${c}/5</span></div>`;
    }
    statsOverlay.querySelector(".cp-stats-grid").innerHTML = grid;
    const wasHidden = statsOverlay.hidden;
    statsOverlay.hidden = false;
    document.body.style.overflow = "hidden";
    if (wasHidden) {
      try { history.pushState({ cth: "prayer-stats" }, ""); } catch (e) {}
    }
  }

  // The prayer sheet (js/prayer-azkar.js) is the way into the full record now
  // that the prayer tab shows a per-prayer count instead of a day-level card.
  window.CTHPrayerStats = { open: openStatsPanel };

  // Quiet "الآن" board on the Prayer tab (streak + week + dua).
  function ensureNowBoard() {
    let board = document.getElementById("cpNowBoard");
    if (board) return board;
    board = document.createElement("div");
    board.id = "cpNowBoard";
    board.className = "cp-now-board";
    board.addEventListener("click", e => {
      if (e.target.closest(".cp-checkin")) return;
      if (document.documentElement.getAttribute("data-app-tab") !== "prayer") return;
      const box = document.getElementById("cpNext");
      if (box && box.classList.contains("cp-streak")) openStatsPanel();
    });
    board.addEventListener("keydown", e => {
      if (e.key !== "Enter" && e.key !== " ") return;
      if (e.target.closest(".cp-checkin")) return;
      if (document.documentElement.getAttribute("data-app-tab") !== "prayer") return;
      const box = document.getElementById("cpNext");
      if (box && box.classList.contains("cp-streak")) { e.preventDefault(); openStatsPanel(); }
    });
    return board;
  }

  function ensureCheckInEl() {
    let el = document.getElementById("cpCheckIn");
    if (el) return el;
    el = document.createElement("div");
    el.id = "cpCheckIn";
    el.className = "cp-checkin";
    el.hidden = true;
    el.addEventListener("click", e => {
      const btn = e.target.closest("[data-checkin-prayer]");
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const prayer = btn.getAttribute("data-checkin-prayer");
      if (!prayer) return;
      if (wMarkFard(prayer)) {
        try {
          if (window.AndroidApp && typeof AndroidApp.hapticLight === "function") AndroidApp.hapticLight();
        } catch (err) {}
        if (typeof toast === "function") toast(T.checkinMarked(prayerLabel(prayer)));
      }
      updateStatusBox();
    });
    return el;
  }

  function renderCheckIn() {
    const el = ensureCheckInEl();
    if (!el) return;
    if (!currentMine) { el.hidden = true; return; }
    const pending = pendingFard();
    if (!pending.length) { el.hidden = true; return; }
    const first = pending[0];
    const label = prayerLabel(first);
    const rest = pending.slice(1);
    let more = "";
    if (rest.length) {
      more = `<div class="cp-checkin-more" aria-label="${T.checkinAlso}">` +
        rest.map(p =>
          `<button type="button" class="cp-checkin-chip" data-checkin-prayer="${p}">${prayerLabel(p)}</button>`
        ).join("") +
        `</div>`;
    }
    el.hidden = false;
    el.innerHTML =
      `<div class="cp-checkin-row">` +
        `<p class="cp-checkin-q">${T.checkinAsk(label)}</p>` +
        `<button type="button" class="cp-checkin-yes" data-checkin-prayer="${first}">${T.checkinYes}</button>` +
      `</div>${more}`;
  }

  // Keep #cpNext in the right place per surface without breaking streak wiring.
  function syncStatusMount() {
    const el = document.getElementById("cpNext");
    if (!el) return;
    const mid = document.querySelector(".cp-clock-mid");
    const info = mid && mid.querySelector(".cp-clock-info");
    const head = document.querySelector("#cityPanel .cp-dev-head");
    const isApp = document.documentElement.classList.contains("app-mode");
    const tab = document.documentElement.getAttribute("data-app-tab") || "home";
    const dua = document.getElementById("cpDua");
    const week = document.getElementById("cpWeek");
    const board = ensureNowBoard();
    const isWebHome = !isApp && document.body.classList.contains("home-web");

    if (isApp && tab === "home" && head) {
      // Home board: time → dates → next-prayer line (after .cp-dev-head).
      if (head.nextElementSibling !== el) head.insertAdjacentElement("afterend", el);
      return;
    }

    // Web homepage: keep the most useful reading order after the timetable.
    // The city pulse answers "what is happening now" before the optional
    // commitment controls, while the latter stay together as one quiet stage.
    if (isWebHome) {
      const grid = document.getElementById("prayerGrid");
      const devotion = document.querySelector("#cityPanel .cp-devotion");
      if (grid && devotion) {
        const azkarHint = document.getElementById("prayerAzkarTabHint");
        const pulse = document.getElementById("cityPulse");
        let anchor = grid;

        if (azkarHint && azkarHint.parentElement === devotion) {
          if (grid.nextElementSibling !== azkarHint) grid.insertAdjacentElement("afterend", azkarHint);
          anchor = azkarHint;
        }
        if (pulse && pulse.parentElement === devotion) {
          if (anchor.nextElementSibling !== pulse) anchor.insertAdjacentElement("afterend", pulse);
          anchor = pulse;
        }
        if (anchor.nextElementSibling !== el) anchor.insertAdjacentElement("afterend", el);
        const checkIn = ensureCheckInEl();
        if (checkIn) {
          if (el.nextElementSibling !== checkIn) {
            if (el.nextElementSibling) devotion.insertBefore(checkIn, el.nextElementSibling);
            else devotion.appendChild(checkIn);
          }
        }
        if (week) {
          const after = checkIn && checkIn.parentElement === devotion ? checkIn : el;
          if (after.nextElementSibling !== week) {
            if (after.nextElementSibling) devotion.insertBefore(week, after.nextElementSibling);
            else devotion.appendChild(week);
          }
        }
        if (dua) {
          const after = week && week.parentElement === devotion
            ? week
            : (checkIn && checkIn.parentElement === devotion ? checkIn : el);
          if (after.nextElementSibling !== dua) {
            if (after.nextElementSibling) devotion.insertBefore(dua, after.nextElementSibling);
            else devotion.appendChild(dua);
          }
        }
        return;
      }
    }

    if (isApp && tab === "prayer" && board) {
      // Prayer tab: times → after-prayer adhkar hint → reminder → weekly adherence.
      const grid = document.getElementById("prayerGrid");
      const devotion = document.querySelector("#cityPanel .cp-devotion");
      const remind = document.getElementById("cthPrayerRemindSlot");
      const azkarHint = document.getElementById("prayerAzkarTabHint");
      // Logging now lives entirely inside the sheet, so the hint has to say so.
      if (azkarHint) azkarHint.textContent = T.appAzkarHint;
      if (grid) {
        if (azkarHint && azkarHint.parentElement !== devotion) grid.insertAdjacentElement("afterend", azkarHint);
        const afterGrid = azkarHint || grid;
        if (remind && remind.previousElementSibling !== afterGrid) afterGrid.insertAdjacentElement("afterend", remind);
        const afterReminder = remind || afterGrid;
        if (afterReminder.nextElementSibling !== board) afterReminder.insertAdjacentElement("afterend", board);
      } else if (devotion && board.parentElement !== devotion) {
        devotion.appendChild(board);
      }
      if (el.parentElement !== board) board.appendChild(el);
      const checkIn = ensureCheckInEl();
      if (checkIn && checkIn.parentElement !== board) {
        if (el.nextSibling) board.insertBefore(checkIn, el.nextSibling);
        else board.appendChild(checkIn);
      }
      if (week && week.parentElement !== board) board.appendChild(week);
      if (dua && dua.parentElement !== board) board.appendChild(dua);
      return;
    }

    if (mid && info) {
      if (el.parentElement !== mid) info.insertAdjacentElement("afterend", el);
      const checkIn = ensureCheckInEl();
      if (checkIn) {
        if (el.nextSibling) mid.insertBefore(checkIn, el.nextSibling);
        else mid.appendChild(checkIn);
      }
      if (dua && dua.parentElement !== mid) mid.insertBefore(dua, el);
      if (week && week.parentElement !== mid) {
        if (checkIn && checkIn.parentElement === mid && checkIn.nextSibling) mid.insertBefore(week, checkIn.nextSibling);
        else if (el.nextSibling) mid.insertBefore(week, el.nextSibling);
        else mid.appendChild(week);
      }
    }
  }

  // Compact next-prayer line on the Home tab — one tap opens the Prayer tab.
  function updateHomeTeaser(el) {
    el.classList.remove("cp-streak", "cp-celebrate", "cp-recover");
    el.classList.add("cp-home-teaser");
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-label", T.openPrayer);
    const n = nextPrayerCountdown();
    if (!n) { el.hidden = true; return; }
    el.hidden = false;
    // Quiet results-board line (no chip / arrow), matching Home A+ mockup.
    el.innerHTML = `<strong>${T.prayers[n.idx]}${n.tomorrow ? " " + T.tomorrow : ""}</strong> · <span class="cp-next-in">${T.inHM(n.dh, n.dm)}</span>`;
    if (!el.dataset.teaserWired) {
      el.dataset.teaserWired = "1";
      const go = () => {
        if (window.CTH_AppTabs && typeof CTH_AppTabs.setActiveTab === "function") {
          CTH_AppTabs.setActiveTab("prayer", { smooth: true });
        } else {
          location.hash = "prayer";
        }
      };
      el.addEventListener("click", go);
      el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    }
  }

  // The box under the clock: your city → streak; another city → next-prayer line.
  function updateStatusBox() {
    updateNextPrayerCard();
    const el = $("#cpNext"); if (!el) return;
    syncStatusMount();
    const isApp = document.documentElement.classList.contains("app-mode");
    const tab = document.documentElement.getAttribute("data-app-tab") || "home";
    const dua = ensureDuaEl();
    if (isApp && tab === "home") {
      // The compact commitment strip belongs only to Prayer. Hide the whole
      // mount here so returning Home cannot leave its previous content visible.
      const board = document.getElementById("cpNowBoard");
      if (board) board.classList.add("is-empty");
      if (dua) dua.hidden = true;
      hideWeek();
      const checkIn = document.getElementById("cpCheckIn");
      if (checkIn) checkIn.hidden = true;
      updateHomeTeaser(el);
      return;
    }
    el.classList.remove("cp-home-teaser");
    el.removeAttribute("role");
    el.removeAttribute("tabindex");
    el.removeAttribute("aria-label");
    if (currentMine) {
      if (dua) dua.hidden = isApp && tab === "prayer";
      el.classList.add("cp-streak");
      renderStreak(el);
      renderCheckIn();
      renderWeek();
      renderPrayerCommitment();
      const board = document.getElementById("cpNowBoard");
      if (board && isApp && tab === "prayer") {
        board.setAttribute("role", "button");
        board.setAttribute("tabindex", "0");
        board.setAttribute("aria-label", T.statsTitle + " — " + T.statsHint);
      }
    }
    else {
      if (dua) dua.hidden = true;
      el.classList.remove("cp-streak", "cp-celebrate", "cp-recover");
      const checkIn = document.getElementById("cpCheckIn");
      if (checkIn) checkIn.hidden = true;
      hideWeek();
      updateNextLine();
      const board = document.getElementById("cpNowBoard");
      if (board) {
        board.classList.add("is-empty");
        board.removeAttribute("role");
        board.removeAttribute("tabindex");
        board.removeAttribute("aria-label");
      }
    }
    syncStatusMount();
  }

  function nextPrayer(t, city) {
    const off = city ? offsetHours(city.tz) * 3600000 : 0;
    const d = new Date(Date.now() + off);
    const mins = d.getUTCHours() * 60 + d.getUTCMinutes();
    for (const p of PRAYERS) {
      const [hh, mm] = (t[p] || "").split(" ")[0].split(":");
      if ((+hh) * 60 + (+mm) > mins) return p;
    }
    return "Fajr";
  }

  /* ---------- Day length + city pulse (sunrise/sunset live in prayer grid) ---------- */
  function dayLengthFromSun(sunrise, sunset) {
    const toMin = s => { const a = (s || "").split(":"); return (+a[0]) * 60 + (+a[1]); };
    let diff = toMin(sunset) - toMin(sunrise);
    if (diff < 0) diff += 1440;
    return T.dayLen(Math.floor(diff / 60), String(diff % 60).padStart(2, "0"));
  }
  function fillSun(sunrise, sunset) {
    return dayLengthFromSun(sunrise, sunset);
  }
  function refreshCityPulse(city, timings) {
    if (!city || !window.CthCityPulse) return;
    const sunrise = timings && timings.Sunrise;
    const sunset = timings && (timings.Sunset || timings.Maghrib);
    window.CthCityPulse.refresh(city, {
      mode: "home",
      timings: timings || {},
      sunrise,
      sunset,
      dayLen: sunrise && sunset ? dayLengthFromSun(sunrise, sunset) : null,
    });
    if (window.CthPrayerInsights) window.CthPrayerInsights.refresh(city, timings || {});
  }
  async function loadSun(city) {
    if (!city) return;
    /* day length + pulse are filled from prayer data in loadPrayer */
  }

  /* ---------- Boot ---------- */
  /* ---------- Your-local-time panel + analog clock ---------- */
  let ltTz = "UTC", ltOffsetMs = 0, ltEls = {}, ltRAF = 0;

  function buildAnalogSvg() {
    let ticks = "", nums = "";
    for (let i = 0; i < 60; i++) {
      const major = i % 5 === 0;
      const a = i * 6 * Math.PI / 180;
      const r1 = major ? 76 : 81, r2 = major ? 86 : 84;
      ticks += `<line x1="${(100 + r1 * Math.sin(a)).toFixed(1)}" y1="${(100 - r1 * Math.cos(a)).toFixed(1)}" x2="${(100 + r2 * Math.sin(a)).toFixed(1)}" y2="${(100 - r2 * Math.cos(a)).toFixed(1)}" stroke="var(--border-2)" stroke-width="${major ? 1.8 : 0.85}" stroke-linecap="round" opacity="${major ? .9 : .35}"/>`;
    }
    for (let n = 1; n <= 12; n++) {
      const a = n * 30 * Math.PI / 180, R = 65;
      nums += `<text x="${(100 + R * Math.sin(a)).toFixed(1)}" y="${(100 - R * Math.cos(a)).toFixed(1)}" text-anchor="middle" dominant-baseline="central" class="lt-num">${n}</text>`;
    }
    return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="lt-svg" aria-hidden="true">
      <rect x="7" y="7" width="186" height="186" rx="30" fill="var(--bg-soft)" stroke="var(--border)" stroke-width="1.5"/>
      <rect x="15" y="15" width="170" height="170" rx="24" fill="var(--surface)" stroke="var(--border-2)" stroke-width="1" opacity=".55"/>
      ${ticks}
      <g class="lt-nums">${nums}</g>
      <g id="ltHour" class="lt-hand-hour">
        <rect x="96" y="52" width="8" height="58" rx="4" fill="#c6a24b" stroke="#9c7c2e" stroke-width=".5"/>
        <rect x="98.2" y="56" width="3.6" height="42" rx="1.8" fill="#f3ecda"/>
      </g>
      <g id="ltMin" class="lt-hand-min">
        <rect x="97" y="32" width="6" height="80" rx="3" fill="#c6a24b" stroke="#9c7c2e" stroke-width=".5"/>
        <rect x="98.6" y="36" width="2.8" height="60" rx="1.4" fill="#f3ecda"/>
      </g>
      <g id="ltSec" class="lt-hand-sec">
        <line x1="100" y1="116" x2="100" y2="26" stroke="#c6a24b" stroke-width="1.1" stroke-linecap="round"/>
        <circle cx="100" cy="113" r="3" fill="none" stroke="#c6a24b" stroke-width="1.1"/>
      </g>
      <circle cx="100" cy="100" r="4.3" fill="#c6a24b" stroke="#9c7c2e" stroke-width=".5"/>
      <circle cx="100" cy="100" r="1.6" fill="#6f571b"/>
    </svg>`;
  }

  function ltFrame() {
    if (!ltEls.hour) return;
    const d = new Date(Date.now() + ltOffsetMs);
    const h = d.getUTCHours(), m = d.getUTCMinutes(), s = d.getUTCSeconds(), ms = d.getUTCMilliseconds();
    const secF = s + ms / 1000, minF = m + secF / 60, hF = (h % 12) + minF / 60;
    ltEls.hour.setAttribute("transform", `rotate(${(hF * 30).toFixed(2)} 100 100)`);
    ltEls.min.setAttribute("transform", `rotate(${(minF * 6).toFixed(2)} 100 100)`);
    ltEls.sec.setAttribute("transform", `rotate(${(secF * 6).toFixed(2)} 100 100)`);
    ltRAF = requestAnimationFrame(ltFrame);
  }

  async function init() {
    $("#year").textContent = new Date().getFullYear();
    initTheme();
    try { await loadCities(); }
    catch { const g = $("#cityGrid"); if (g) g.innerHTML = `<p class="no-results">${T.cityErr}</p>`; return; }

    const bc = $("#browseCount"); if (bc) bc.textContent = CITIES.length;
    renderCities(CITIES.filter(c => c.featured));   // no-op when there is no #cityGrid (homepage)
    renderMyCities();
    initFavorites();
    initSearch();                                   // no-op when there is no #citySearch (homepage)
    initCityPanel();
    renderHomeCities();
    initHomeRailSmart();
    initHelp();
    startClock();
    applyMood();
    setInterval(applyMood, 300000); // refresh the time-of-day mood every 5 min
    initStatsCount();
    ensureAppRemindCards();
    setTimeout(ensureAppRemindCards, 600);

    const params = new URLSearchParams(location.search);
    const cityParam = params.get("city");
    // Only honor the URL's city when the user hasn't pinned their own default,
    // so an installed app's start_url (/?city=…) never overrides a saved choice.
    if (cityParam && !getHomeSlug()) {
      const c = CITIES.find(x => x.slug === cityParam);
      if (c) setCity(c);
    }
    const q = params.get("q");
    if (q) {
      const inp = $("#citySearch");
      if (inp) { inp.value = q; inp.dispatchEvent(new Event("input")); }
      else {
        const nq = norm(q);
        const hit = CITIES.find(c => norm(`${c.name} ${c.name_ar || ""} ${c.country} ${c.country_ar || ""}`).includes(nq));
        if (hit) setCity(hit);
      }
    }
  }

  // ---- Help / welcome guide (first-run + reopen via "?") ----
  function initHelp() {
    const overlay = document.getElementById("helpOverlay");
    const btn = document.getElementById("helpBtn");
    if (!overlay || !btn) return;
    const HELP_KEY = "cth-help-seen";
    const app = document.documentElement.classList.contains("app-mode");
    const ar = (document.documentElement.lang || "").slice(0, 2) === "ar";

    if (app) {
      const remind = document.getElementById("cthRemindHelp");
      const perPrayer = document.getElementById("cthPerPrayerHelp");
      if (remind) {
        remind.hidden = false;
        const ic = remind.querySelector(".help-ic");
        if (ic) ic.textContent = "⚙️";
        const strong = remind.querySelector("div > strong");
        const body = remind.querySelector("div > span");
        if (strong && body) {
          if (ar) {
            strong.textContent = "إعدادات التطبيق";
            body.textContent = "زر الإعدادات ⚙️ أعلى الشاشة يفتح قائمة واحدة من كل التبويبات: إشعارات الصلاة (المدينة، الأذان، العداد)، تذكيرات الأذكار (صباح، مساء، وذكر الجمعة)، وإعدادات عرض الساعة (12 أو 24 ساعة).";
          } else {
            strong.textContent = "App settings";
            body.textContent = "The ⚙️ gear at the top opens the same menu from every tab: prayer notifications (city, adhan, status countdown), adhkar reminders (morning, evening, Friday), and clock display (12- or 24-hour).";
          }
        }
      }
      if (perPrayer) perPrayer.hidden = false;
      const quranHelp = document.getElementById("cthQuranHelp");
      if (quranHelp) quranHelp.hidden = false;
      const calHelp = document.getElementById("cthCalHelp");
      if (calHelp) calHelp.hidden = false;
      overlay.querySelectorAll(".help-list li").forEach(li => {
        const strong = li.querySelector("strong");
        const t = (strong || {}).textContent || "";
        if (/Install|التثبيت/.test(t)) { li.hidden = true; return; }
        // The streak is per prayer in the app, inside each prayer's own sheet.
        if (!/Daily adherence|التزامك اليومي/.test(t)) return;
        const body = li.querySelector("div > span");
        if (!strong || !body) return;
        strong.textContent = ar ? "سلسلة كل صلاة" : "Per-prayer streak";
        body.textContent = ar
          ? "افتح بطاقة أي صلاة لترى منذ كم يوم متتالٍ وأنت محافظ عليها، ومن السطر نفسه تفتح سجل التزامك الكامل: سلسلتك الحالية، وأطول سلسلة، وآخر ١٤ يومًا."
          : "Open any prayer's card to see how many days in a row you have kept it, and from that same line open your full record: current streak, best streak, and the last 14 days.";
      });
      const sub = overlay.querySelector(".help-sub");
      if (sub) sub.textContent = ar
        ? "دليل سريع للتبويبات والأزرار في التطبيق."
        : "A quick guide to the app tabs and buttons.";
    }

    const open = () => { overlay.hidden = false; document.body.style.overflow = "hidden"; };
    const close = () => { overlay.hidden = true; document.body.style.overflow = ""; try { localStorage.setItem(HELP_KEY, "1"); } catch (e) {} };
    // Let the tour reopen the full feature list from its last step.
    window.__cthOpenHelpSheet = open;
    overlay.querySelectorAll("[data-help-close]").forEach(el => el.addEventListener("click", close));
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !overlay.hidden) close(); });

    const tour = window.CthTour;
    const APP_VISITS_KEY = "cth-app-visits";
    // The "?" button launches the interactive tour (site + app; the tour adapts its
    // steps to each surface). The full feature list stays reachable from the tour's
    // "All features" button. If the tour engine is unavailable, fall back to the sheet.
    if (tour) {
      btn.addEventListener("click", () => tour.start());
      const holdTour = window.CTH_FirstSetup && typeof CTH_FirstSetup.holdTour === "function" && CTH_FirstSetup.holdTour();
      if (!tour.seen() && !holdTour) {
        const app = document.documentElement.classList.contains("app-mode");
        if (app) {
          let visits = 0;
          try {
            visits = parseInt(localStorage.getItem(APP_VISITS_KEY) || "0", 10) + 1;
            localStorage.setItem(APP_VISITS_KEY, String(visits));
          } catch (e) {}
          if (visits >= 1) whenReady(() => tour.start());
        } else {
          whenReady(() => tour.start());
        }
      }
    } else {
      btn.addEventListener("click", open);
      let seen = false;
      try { seen = localStorage.getItem(HELP_KEY) === "1"; } catch (e) {}
      if (!seen) setTimeout(open, 600); // show once on first visit
    }
  }

  // Start the tour once the prayer cards have rendered (or after a safety timeout).
  function whenReady(fn) {
    let tries = 0;
    const tick = () => {
      const grid = document.getElementById("prayerGrid");
      if ((grid && grid.querySelector(".prayer-card")) || tries > 40) { setTimeout(fn, 500); return; }
      tries++; setTimeout(tick, 200);
    };
    tick();
  }

  // The old per-tab reminder cards (Prayer-tab "تذكير الأذان" and Azkar-tab
  // "تذكير الأذكار") were retired: both actions now live in the single tab-aware
  // header bell (#notifCenterBtn, wired in js/pwa.js), so the slots stay empty
  // and hidden. Kept as a no-op — and window.cthRefreshPrayerReminderCard below
  // still exported — so existing calls from the Android side stay harmless.
  function ensureAppRemindCards() {}

  // Called by the Android bridge after its early injection, which can happen
  // after this script has loaded. It normalizes the native shell to this UI.
  window.cthRefreshPrayerReminderCard = ensureAppRemindCards;

  window.cthGetPrayerCity = function () {
    const payload = cityPayload(currentCity);
    return payload ? JSON.stringify(payload) : null;
  };
  window.cthListCities = function () { return CITIES.slice(); };

  window.cthSetPrayerCity = function (city) {
    if (typeof city === "string") {
      try { city = JSON.parse(city); } catch (e) { return false; }
    }
    if (!city || city.lat == null || city.lng == null) return false;
    const lat = parseFloat(city.lat), lng = parseFloat(city.lng);
    if (isNaN(lat) || isNaN(lng)) return false;
    const name = city.name || city.name_ar || "";
    setCity({
      name,
      name_ar: city.name_ar || name,
      country: city.country || "",
      country_ar: city.country_ar || city.country || "",
      lat, lng,
      method: city.method != null ? city.method : 3,
      school: city.school != null ? city.school : 0,
      world: city.world != null ? city.world : true,
      slug: city.slug || ("w:" + lat.toFixed(4) + "," + lng.toFixed(4)),
      tz: city.tz || ""
    }, { syncApp: true });
    return true;
  };

  // The Android Notification Center's "Favorite city" option — reuses the same
  // pinned home city as the site's star button, never a separate store.
  window.cthGetHomeCity = function () {
    const payload = cityPayload(getHomeCity());
    return payload ? JSON.stringify(payload) : null;
  };

  // Home's four-city dialog uses this same worldwide search. Choosing a row
  // must not call setCity — the caller only replaces that table row.
  window.cthAttachCitySearch = function (input, listEl, onChoose) {
    if (!input || !listEl || typeof onChoose !== "function") return;
    attachAutocomplete(input, listEl, onChoose, { worldwide: true });
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
