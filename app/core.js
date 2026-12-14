// ReaderPro Ultra — Çekirdek Durum Yönetimi, Ses/Haptik Köprüsü, Günlük Planlayıcı ve Offline EPUB Çözücü

window.RP_CORE = (() => {
  const STORAGE_KEY = "readerpro_ultra_v1";

  const TITLES = [
    "Yeni Okur", "Dikkatli Göz", "Hızlı Tarayıcı", "Odak Ustası",
    "Zihin Mimarı", "Çevresel Bakış", "Süper Okur", "Bilişsel Atlet",
    "Bilgi Kâşifi", "Üst Düzey Zihin"
  ];

  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function defaultState() {
    return {
      version: 1,
      xp: 0,
      streak: 0,
      lastActiveDate: null,
      settings: {
        theme: "dark",       // dark | light | sepia
        sound: true,
        haptic: true,
        keepAwake: true,
        dailyGoalMin: 10,
        readerWpm: 300,
        readerChunk: 1,
        readerFontSize: 18,
        readerPausePunct: true
      },
      drillLevels: {},       // { drillId: 1..10 }
      drillBest: {},         // { drillId: { value, label, date } }
      dailyPlan: {
        date: null,
        items: [],           // [{ drillId, done, xp }]
        minutesToday: 0
      },
      sessions: [],          // [{ date, ts, drillId, category, score, metric, accuracy, durationSec, xp }]
      readingLogs: [],       // [{ date, ts, title, rawWpm, comprehension, effectiveWpm, wordCount }]
      customBooks: [],       // [{ id, title, category, text, addedAt }]
      dailyMinutesMap: {}    // { "YYYY-MM-DD": seconds }
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const def = defaultState();
      return {
        ...def,
        ...parsed,
        settings: { ...def.settings, ...(parsed.settings || {}) },
        dailyPlan: { ...def.dailyPlan, ...(parsed.dailyPlan || {}) },
        drillLevels: parsed.drillLevels || {},
        drillBest: parsed.drillBest || {},
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        readingLogs: Array.isArray(parsed.readingLogs) ? parsed.readingLogs : [],
        customBooks: Array.isArray(parsed.customBooks) ? parsed.customBooks : [],
        dailyMinutesMap: parsed.dailyMinutesMap || {}
      };
    } catch {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Storage full or blocked", e);
    }
  }

  function getState() { return state; }

  function updateSetting(key, val) {
    state.settings[key] = val;
    saveState();
    if (key === "theme") applyTheme(val);
    if (key === "keepAwake") NativeBridge.setKeepScreenOn(val);
  }

  function getLevelInfo() {
    const level = Math.floor(Math.sqrt(state.xp / 60)) + 1;
    const curBase = (level - 1) * (level - 1) * 60;
    const nextBase = level * level * 60;
    const pct = Math.min(100, Math.max(0, Math.round(((state.xp - curBase) / Math.max(1, nextBase - curBase)) * 100)));
    const title = TITLES[Math.min(TITLES.length - 1, Math.floor((level - 1) / 2))];
    return { level, xp: state.xp, nextBase, pct, title };
  }

  function getDrillLevel(drillId) {
    return state.drillLevels[drillId] || 1;
  }

  function setDrillLevel(drillId, lvl) {
    state.drillLevels[drillId] = Math.max(1, Math.min(10, lvl));
    saveState();
  }

  function ensureDailyPlan() {
    const today = todayStr();
    if (state.dailyPlan.date === today && state.dailyPlan.items.length > 0) {
      return state.dailyPlan;
    }
    // Dengeli günlük antrenman: 4 kategoriden seçilmiş 5 egzersiz
    const drills = window.RP_DATA.DRILLS;
    const byCat = { vision: [], speed: [], memory: [], focus: [] };
    drills.forEach(d => { if (byCat[d.category]) byCat[d.category].push(d.id); });

    // Gün bazlı deterministik ama çeşitli seçim
    const seed = today.split("-").reduce((a, b) => a * 31 + parseInt(b, 10), 7);
    const pick = (arr, offset) => arr[(seed + offset) % arr.length];

    const chosen = [
      "schulte", // Her gün 1 Schulte temeli
      pick(byCat.speed, 1),
      pick(byCat.memory, 2),
      pick(byCat.focus, 3),
      pick(byCat.vision.filter(id => id !== "schulte"), 4)
    ];

    state.dailyPlan = {
      date: today,
      items: chosen.map(id => ({ drillId: id, done: false, xp: 0 })),
      minutesToday: Math.round((state.dailyMinutesMap[today] || 0) / 60)
    };
    saveState();
    return state.dailyPlan;
  }

  function updateStreak() {
    const today = todayStr();
    if (state.lastActiveDate === today) return;
    const yest = new Date();
    yest.setDate(yest.getDate() - 1);
    const yStr = `${yest.getFullYear()}-${String(yest.getMonth() + 1).padStart(2, "0")}-${String(yest.getDate()).padStart(2, "0")}`;
    if (state.lastActiveDate === yStr) {
      state.streak += 1;
    } else {
      state.streak = 1;
    }
    state.lastActiveDate = today;
  }

  function recordDrillSession({ drillId, metricValue, metricLabel, accuracy = 100, durationSec = 30, suggestedLevelDelta = 0 }) {
    const drill = window.RP_DATA.DRILLS.find(d => d.id === drillId);
    const today = todayStr();
    updateStreak();

    // XP hesaplama
    const baseXp = 25;
    const accBonus = Math.round((accuracy / 100) * 20);
    const xp = baseXp + accBonus;
    state.xp += xp;

    // Günlük süre kaydı
    state.dailyMinutesMap[today] = (state.dailyMinutesMap[today] || 0) + Math.max(10, Math.round(durationSec));
    ensureDailyPlan();
    state.dailyPlan.minutesToday = Math.round(state.dailyMinutesMap[today] / 60);

    // Günlük plandaysa tamamla
    const planItem = state.dailyPlan.items.find(i => i.drillId === drillId && !i.done);
    if (planItem) {
      planItem.done = true;
      planItem.xp = xp;
    }

    // Rekor kontrolü
    let isRecord = false;
    const prevBest = state.drillBest[drillId];
    if (metricValue !== null && metricValue !== undefined && !Number.isNaN(metricValue)) {
      if (!prevBest) {
        isRecord = true;
      } else if (drill && drill.lowerIsBetter) {
        if (metricValue < prevBest.value) isRecord = true;
      } else {
        if (metricValue > prevBest.value) isRecord = true;
      }
      if (isRecord) {
        state.drillBest[drillId] = { value: metricValue, label: metricLabel, date: today };
      }
    }

    // Adaptif seviye önerisi
    const oldLvl = getDrillLevel(drillId);
    let newLvl = oldLvl;
    if (suggestedLevelDelta !== 0) {
      newLvl = Math.max(1, Math.min(10, oldLvl + suggestedLevelDelta));
      state.drillLevels[drillId] = newLvl;
    }

    state.sessions.push({
      date: today,
      ts: Date.now(),
      drillId,
      category: drill ? drill.category : "focus",
      metricValue,
      metricLabel,
      accuracy: Math.round(accuracy),
      durationSec: Math.round(durationSec),
      xp
    });
    if (state.sessions.length > 300) state.sessions = state.sessions.slice(-300);

    saveState();
    return { xp, isRecord, oldLvl, newLvl };
  }

  function recordReadingLog({ title, rawWpm, comprehension, effectiveWpm, wordCount, durationSec }) {
    const today = todayStr();
    updateStreak();
    const xp = 35 + Math.round((comprehension || 0) * 0.25);
    state.xp += xp;
    state.dailyMinutesMap[today] = (state.dailyMinutesMap[today] || 0) + Math.max(15, Math.round(durationSec || 60));
    state.readingLogs.push({
      date: today,
      ts: Date.now(),
      title,
      rawWpm: Math.round(rawWpm),
      comprehension: Math.round(comprehension),
      effectiveWpm: Math.round(effectiveWpm),
      wordCount
    });
    if (state.readingLogs.length > 100) state.readingLogs = state.readingLogs.slice(-100);
    saveState();
    return { xp };
  }

  function addCustomBook(title, text) {
    const clean = text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    if (!clean) return null;
    const book = {
      id: "custom-" + Date.now(),
      title: (title || "Özel Metin").trim().slice(0, 80),
      category: "Benim Metnim",
      readTime: Math.max(1, Math.round(clean.split(/\s+/).length / 220)) + " dk",
      text: clean,
      addedAt: todayStr()
    };
    state.customBooks.unshift(book);
    saveState();
    return book;
  }

  function deleteCustomBook(id) {
    state.customBooks = state.customBooks.filter(b => b.id !== id);
    saveState();
  }

  function exportJson() {
    return JSON.stringify(state, null, 2);
  }

  function importJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== "object" || typeof parsed.xp !== "number") {
      throw new Error("Geçersiz yedek dosyası.");
    }
    const def = defaultState();
    state = {
      ...def,
      ...parsed,
      settings: { ...def.settings, ...(parsed.settings || {}) }
    };
    saveState();
    applyTheme(state.settings.theme);
  }

  function resetAll() {
    state = defaultState();
    saveState();
    applyTheme(state.settings.theme);
  }

  // ---- Web Audio API Ses Sentezi ----
  let audioCtx = null;
  function getAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, dur = 0.06, type = "sine", vol = 0.08, delay = 0) {
    if (!state.settings.sound) return;
    try {
      const ctx = getAudio();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch {}
  }

  const SFX = {
    tap: () => playTone(520, 0.04, "sine", 0.05),
    ok: () => playTone(740, 0.07, "triangle", 0.08),
    err: () => playTone(190, 0.14, "sawtooth", 0.07),
    tick: () => playTone(880, 0.03, "sine", 0.04),
    win: () => {
      playTone(523.25, 0.12, "triangle", 0.09, 0);
      playTone(659.25, 0.12, "triangle", 0.09, 0.09);
      playTone(783.99, 0.22, "triangle", 0.1, 0.18);
    }
  };

  // ---- Native Android Köprüsü ----
  const NativeBridge = {
    vibrate(ms = 18) {
      if (!state.settings.haptic) return;
      try {
        if (window.AndroidBridge && typeof window.AndroidBridge.vibrate === "function") {
          window.AndroidBridge.vibrate(ms);
        } else if (navigator.vibrate) {
          navigator.vibrate(ms);
        }
      } catch {}
    },
    setSystemBars(bgHex, isLight) {
      try {
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute("content", bgHex);
        if (window.AndroidBridge && typeof window.AndroidBridge.setSystemBars === "function") {
          window.AndroidBridge.setSystemBars(bgHex, !!isLight);
        }
      } catch {}
    },
    setKeepScreenOn(enabled) {
      try {
        if (window.AndroidBridge && typeof window.AndroidBridge.setKeepScreenOn === "function") {
          window.AndroidBridge.setKeepScreenOn(!!enabled);
        }
      } catch {}
    }
  };

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    if (theme === "light") NativeBridge.setSystemBars("#f6f4ef", true);
    else if (theme === "sepia") NativeBridge.setSystemBars("#f2ead9", true);
    else NativeBridge.setSystemBars("#0c0f16", false);
  }

  // ---- Toast Bildirimi ----
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  }

  // ---- Offline Saf JS EPUB Çözücü (ZIP + DecompressionStream) ----
  async function parseEpubFile(file) {
    const buf = await file.arrayBuffer();
    const view = new DataView(buf);
    const bytes = new Uint8Array(buf);

    // End of Central Directory bul
    let eocd = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65558); i--) {
      if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error("Geçerli bir EPUB (ZIP) arşivi değil.");

    const cdCount = view.getUint16(eocd + 10, true);
    const cdOffset = view.getUint32(eocd + 16, true);
    const decoder = new TextDecoder("utf-8");
    const entries = new Map();

    let ptr = cdOffset;
    for (let i = 0; i < cdCount; i++) {
      if (view.getUint32(ptr, true) !== 0x02014b50) break;
      const method = view.getUint16(ptr + 10, true);
      const compSize = view.getUint32(ptr + 20, true);
      const nameLen = view.getUint16(ptr + 28, true);
      const extraLen = view.getUint16(ptr + 30, true);
      const commentLen = view.getUint16(ptr + 32, true);
      const localOffset = view.getUint32(ptr + 42, true);
      const name = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
      entries.set(name, { method, compSize, localOffset });
      ptr += 46 + nameLen + extraLen + commentLen;
    }

    async function readEntryText(name) {
      const e = entries.get(name);
      if (!e) return null;
      const lp = e.localOffset;
      const nLen = view.getUint16(lp + 26, true);
      const eLen = view.getUint16(lp + 28, true);
      const dataStart = lp + 30 + nLen + eLen;
      const slice = bytes.subarray(dataStart, dataStart + e.compSize);
      if (e.method === 0) {
        return decoder.decode(slice);
      } else if (e.method === 8) {
        if (typeof DecompressionStream === "undefined") {
          throw new Error("Tarayıcı sıkıştırılmış EPUB akışını desteklemiyor.");
        }
        const ds = new DecompressionStream("deflate-raw");
        const stream = new Blob([slice]).stream().pipeThrough(ds);
        const ab = await new Response(stream).arrayBuffer();
        return decoder.decode(ab);
      }
      return "";
    }

    // container.xml -> OPF yolunu bul
    let opfPath = null;
    const containerXml = await readEntryText("META-INF/container.xml");
    if (containerXml) {
      const m = containerXml.match(/full-path=["']([^"']+)["']/i);
      if (m) opfPath = m[1];
    }

    let orderedHtmls = [];
    let bookTitle = file.name.replace(/\.epub$/i, "");

    if (opfPath && entries.has(opfPath)) {
      const opfXml = await readEntryText(opfPath);
      const baseDir = opfPath.includes("/") ? opfPath.slice(0, opfPath.lastIndexOf("/") + 1) : "";
      const doc = new DOMParser().parseFromString(opfXml, "application/xml");
      const titleEl = doc.querySelector("title, dc\\:title");
      if (titleEl && titleEl.textContent.trim()) bookTitle = titleEl.textContent.trim();

      const manifest = new Map();
      doc.querySelectorAll("manifest item").forEach(it => {
        manifest.set(it.getAttribute("id"), decodeURIComponent(it.getAttribute("href") || ""));
      });
      doc.querySelectorAll("spine itemref").forEach(ref => {
        const href = manifest.get(ref.getAttribute("idref"));
        if (href) orderedHtmls.push(baseDir + href);
      });
    }

    if (orderedHtmls.length === 0) {
      for (const name of entries.keys()) {
        if (/\.(xhtml|html|htm)$/i.test(name)) orderedHtmls.push(name);
      }
      orderedHtmls.sort();
    }

    const parts = [];
    const maxChapters = Math.min(orderedHtmls.length, 60);
    for (let i = 0; i < maxChapters; i++) {
      const html = await readEntryText(orderedHtmls[i]);
      if (!html) continue;
      const doc = new DOMParser().parseFromString(html, "text/html");
      doc.querySelectorAll("script, style").forEach(el => el.remove());
      const txt = (doc.body ? doc.body.textContent : "").replace(/\s+\n/g, "\n").replace(/[ \t]+/g, " ").trim();
      if (txt.length > 20) parts.push(txt);
    }

    const fullText = parts.join("\n\n").trim();
    if (!fullText) throw new Error("EPUB içinden okunabilir metin çıkarılamadı.");
    return { title: bookTitle, text: fullText };
  }

  // Yardımcılar
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, s => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[s]));
  }

  function fmtSec(sec) {
    if (sec < 60) return sec.toFixed(1) + " sn";
    const m = Math.floor(sec / 60);
    const s = (sec % 60).toFixed(0).padStart(2, "0");
    return `${m}:${s}`;
  }

  return {
    getState,
    saveState,
    updateSetting,
    getLevelInfo,
    getDrillLevel,
    setDrillLevel,
    ensureDailyPlan,
    recordDrillSession,
    recordReadingLog,
    addCustomBook,
    deleteCustomBook,
    exportJson,
    importJson,
    resetAll,
    SFX,
    NativeBridge,
    applyTheme,
    showToast,
    parseEpubFile,
    shuffle,
    escapeHtml,
    fmtSec,
    todayStr
  };
})();
