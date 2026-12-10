/* =====================================================================
   CityTimeHub — js/prayer-insights.js
   "Prayer insights" card. Fully client-side, computed from today's
   prayer timings (Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha) — no API.
   Shows: when the last third of the night begins, and whether it is currently
   a disliked (karahah) time. The countdown to the next prayer belongs to the
   prayer card, not here; whether it is day or night the reader can see; and
   night length was only a step toward the last third, so it is not shown.
   Times are approximate and shown for guidance; the note points detailed
   rulings back to scholars.
   Matches the city-pulse / occasions card styling.
   ===================================================================== */
(() => {
  "use strict";

  const I = {
    en: {
      kicker: "Prayer insights",
      lastThirdTitle: "Last third",
      lastThirdFrom: t => t,
      lastThirdNow: "Now",
      karahahTitle: "Disliked time",
      karahahNow: "Now",
      karahahClear: "Outside disliked times",
      note: "Times are approximate, for guidance. Detailed rulings on the disliked times are best confirmed with people of knowledge.",
    },
    ar: {
      kicker: "إضاءات الصلاة",
      lastThirdTitle: "الثلث الأخير",
      lastThirdFrom: t => t,
      lastThirdNow: "الآن",
      karahahTitle: "وقت الكراهة",
      karahahNow: "الآن",
      karahahClear: "خارج أوقات النهي",
      note: "الأوقات تقديرية للاسترشاد، وتفاصيل أوقات الكراهة تُراجع من أهل العلم.",
    },
  };

  const lang = () => ((document.documentElement.lang || "en").slice(0, 2) === "ar" ? "ar" : "en");
  const pad = n => String(n).padStart(2, "0");
  const toMin = s => { const a = (s || "").split(":"); return (+a[0]) * 60 + (+a[1]); };
  const hhmm = m => { m = ((m % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ":" + pad(m % 60); };
  const normMin = m => ((m % 1440) + 1440) % 1440;
  let shortOffsetOk;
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
  function offsetHours(tz, when = new Date()) {
    if (!tz) return 0;
    if (shortOffsetOk !== false) {
      try {
        const p = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "shortOffset", hour: "2-digit" })
          .formatToParts(when).find(x => x.type === "timeZoneName");
        shortOffsetOk = true;
        if (!p) return 0;
        const m = p.value.match(/([+-])(\d{1,2})(?::(\d{2}))?/);
        if (!m) return 0;
        return (m[1] === "-" ? -1 : 1) * (parseInt(m[2], 10) + (m[3] ? parseInt(m[3], 10) / 60 : 0));
      } catch (e) {
        const msg = String((e && e.message) || e);
        if (!/timeZoneName|shortOffset|longOffset/i.test(msg)) throw e;
        shortOffsetOk = false;
      }
    }
    return wallOffsetHours(tz, when);
  }
  function nowLocal(tz) {
    const d = new Date(Date.now() + offsetHours(tz) * 3600000);
    return { min: d.getUTCHours() * 60 + d.getUTCMinutes(), sec: d.getUTCHours() * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds() };
  }

  /** True if [start, end) spans midnight (start >= end after normalize). */
  function inMinWindow(min, start, end) {
    const s = normMin(start), e = normMin(end), m = normMin(min);
    if (s === e) return false;
    if (s < e) return m >= s && m < e;
    return m >= s || m < e;
  }

  function isKarahah(t, tz) {
    const { min } = nowLocal(tz);
    const sr = toMin(t.Sunrise), dh = toMin(t.Dhuhr), mg = toMin(t.Maghrib);
    if (t.Sunrise && min >= sr && min < sr + 15) return true;
    if (t.Dhuhr && min >= dh - 10 && min < dh) return true;
    if (t.Maghrib && min >= mg - 15 && min < mg) return true;
    return false;
  }

  /** Active from last-third start until Fajr (exclusive). */
  function isLastThirdNow(t, tz) {
    if (!t.Maghrib || !t.Fajr) return false;
    const mg = toMin(t.Maghrib);
    const fajr = toMin(t.Fajr);
    const nightMin = (fajr + 1440) - mg;
    const start = mg + Math.round(nightMin * 2 / 3);
    return inMinWindow(nowLocal(tz).min, start, fajr);
  }

  let ctx = null, timer = null;

  function render() {
    if (!ctx) return;
    const T = I[lang()], t = ctx.timings, tz = ctx.tz;
    const chipsEl = document.getElementById("piChips");
    if (!chipsEl) return;

    const mg = toMin(t.Maghrib);
    let lastThirdLabel = "—";
    if (t.Maghrib && t.Fajr) {
      const nightMin = (toMin(t.Fajr) + 1440) - mg;
      const lastThird = mg + Math.round(nightMin * 2 / 3);
      lastThirdLabel = T.lastThirdFrom(hhmm(lastThird));
    }
    const lastThirdLit = isLastThirdNow(t, tz);
    const warn = isKarahah(t, tz);
    chipsEl.innerHTML =
      '<div class="pi-card' + (lastThirdLit ? " is-lit" : "") + '">'
      + '<span class="pi-card-ico" aria-hidden="true">☽</span>'
      + '<span class="pi-card-label">' + T.lastThirdTitle + "</span>"
      + '<strong class="pi-card-val' + (lastThirdLit ? "" : " mono") + '">'
      + (lastThirdLit ? T.lastThirdNow : lastThirdLabel) + "</strong>"
      + "</div>"
      + '<div class="pi-card' + (warn ? " is-warn is-lit" : "") + '">'
      + '<span class="pi-card-ico" aria-hidden="true">⊘</span>'
      + '<span class="pi-card-label">' + T.karahahTitle + "</span>"
      + '<strong class="pi-card-val">' + (warn ? T.karahahNow : T.karahahClear) + "</strong>"
      + "</div>";
  }

  function anchor() {
    return document.getElementById("cityPulse")
      || document.getElementById("cityPulseSection")
      || document.getElementById("prayerGrid");
  }

  function mount() {
    if (document.getElementById("prayerInsights")) return true;
    const host = anchor();
    if (!host) return false;
    const T = I[lang()];
    const html = '<div id="prayerInsights" class="prayer-insights" aria-live="polite">'
      + '<span class="pi-kicker">' + T.kicker + "</span>"
      + '<div class="pi-chips" id="piChips"></div>'
      + '<p class="pi-note">' + T.note + "</p>"
      + "</div>";
    host.insertAdjacentHTML("afterend", html);
    return true;
  }

  function refresh(city, timings) {
    if (!city || !timings || !timings.Fajr) return;
    ctx = { timings, tz: city.tz };
    let tries = 0;
    (function tick() {
      if (mount()) { render(); return; }
      if (tries++ < 25) setTimeout(tick, 300);
    })();
    if (timer) clearInterval(timer);
    timer = setInterval(render, 20000);
  }

  window.CthPrayerInsights = { refresh };
})();
