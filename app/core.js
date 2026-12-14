// ReaderPro Ultra v2 — Çekirdek Durum, Süreli Takvim Kaydı, Ses/Titreşim, EPUB Çözücü

window.RP_CORE = (() => {
  const STORAGE_KEY = "readerpro_ultra_v2";

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function defaultState() {
    return {
      version: 2,
      settings: {
        theme: "cream",       // cream (klasik) | dark | light
        sound: true,
        showTips: true,
        vibrateOnWrong: true,
        keepAwake: true,
        defaultDurationSec: 60,
        fontSize: 18,
        readerWpm: 280,
        readerChunk: 1,
        readerAutoAccel: true
      },
      completedCount: 0,
      dailySecondsMap: {},    // { "YYYY-MM-DD": seconds }
      drillStats: {},         // { drillId: { runs, bestLevel, bestScore, bestAcc, totalCorrect, lastDate } }
      readingLogs: [],        // [{ date, title, rawWpm, comprehension, effectiveWpm }]
      customBooks: []         // [{ id, title, category, text, addedAt }]
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const p = JSON.parse(raw);
      const def = defaultState();
      return {
        ...def,
        ...p,
        settings: { ...def.settings, ...(p.settings || {}) },
        dailySecondsMap: p.dailySecondsMap || {},
        drillStats: p.drillStats || {},
        readingLogs: Array.isArray(p.readingLogs) ? p.readingLogs : [],
        customBooks: Array.isArray(p.customBooks) ? p.customBooks : []
      };
    } catch {
      return defaultState();
    }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  function getState() { return state; }

  function updateSetting(key, val) {
    state.settings[key] = val;
    saveState();
    if (key === "theme") applyTheme(val);
    if (key === "keepAwake") NativeBridge.setKeepScreenOn(val);
  }

  function recordDrillResult({ drillId, correct = 0, errors = 0, maxLevel = 1, durationSec = 60, extraLabel = "" }) {
    const today = todayStr();
    state.completedCount += 1;
    state.dailySecondsMap[today] = (state.dailySecondsMap[today] || 0) + Math.max(5, Math.round(durationSec));

    const acc = (correct + errors) > 0 ? Math.round((correct / (correct + errors)) * 100) : 100;
    const prev = state.drillStats[drillId] || { runs: 0, bestLevel: 1, bestScore: 0, bestAcc: 0, totalCorrect: 0, lastDate: today };
    state.drillStats[drillId] = {
      runs: prev.runs + 1,
      bestLevel: Math.max(prev.bestLevel, maxLevel),
      bestScore: Math.max(prev.bestScore, correct),
      bestAcc: Math.max(prev.bestAcc, acc),
      totalCorrect: prev.totalCorrect + correct,
      lastLabel: extraLabel || `Sv.${maxLevel} • ${correct} doğru`,
      lastDate: today
    };
    saveState();
    return { acc, isNewRecord: correct > prev.bestScore || maxLevel > prev.bestLevel };
  }

  function recordReadingEval({ title, rawWpm, comprehension, effectiveWpm, durationSec }) {
    const today = todayStr();
    state.completedCount += 1;
    state.dailySecondsMap[today] = (state.dailySecondsMap[today] || 0) + Math.max(15, Math.round(durationSec || 60));
    state.readingLogs.push({
      date: today,
      title,
      rawWpm: Math.round(rawWpm),
      comprehension: Math.round(comprehension),
      effectiveWpm: Math.round(effectiveWpm)
    });
    if (state.readingLogs.length > 100) state.readingLogs = state.readingLogs.slice(-100);

    const prev = state.drillStats["read_eval"] || { runs: 0, bestLevel: 1, bestScore: 0, bestAcc: 0, totalCorrect: 0 };
    state.drillStats["read_eval"] = {
      runs: prev.runs + 1,
      bestLevel: 1,
      bestScore: Math.max(prev.bestScore, Math.round(effectiveWpm)),
      bestAcc: Math.max(prev.bestAcc, Math.round(comprehension)),
      totalCorrect: prev.totalCorrect + 1,
      lastLabel: `${Math.round(effectiveWpm)} KDK (%${Math.round(comprehension)})`,
      lastDate: today
    };
    saveState();
  }

  function addCustomBook(title, text) {
    const clean = text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    if (!clean) return null;
    const book = {
      id: "custom-" + Date.now(),
      title: (title || "Özel Metin").trim().slice(0, 80),
      category: "Benim Metnim",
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

  function getAllBooks() {
    return [...(state.customBooks || []), ...window.RP_DATA.LIBRARY];
  }

  function exportJson() { return JSON.stringify(state, null, 2); }

  function importJson(jsonText) {
    const p = JSON.parse(jsonText);
    if (!p || typeof p !== "object") throw new Error("Geçersiz yedek dosyası.");
    const def = defaultState();
    state = { ...def, ...p, settings: { ...def.settings, ...(p.settings || {}) } };
    saveState();
    applyTheme(state.settings.theme);
  }

  function resetAll() {
    state = defaultState();
    saveState();
    applyTheme(state.settings.theme);
  }

  // ---- Web Audio Ses Sentezi ----
  let audioCtx = null;
  function getAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playTone(freq, dur = 0.06, type = "sine", vol = 0.075, delay = 0) {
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
    tap: () => playTone(520, 0.04, "sine", 0.045),
    ok: () => playTone(760, 0.065, "triangle", 0.08),
    levelUp: () => { playTone(660, 0.08, "triangle", 0.08, 0); playTone(880, 0.12, "triangle", 0.09, 0.07); },
    err: () => playTone(185, 0.14, "sawtooth", 0.07),
    win: () => {
      playTone(523.25, 0.11, "triangle", 0.09, 0);
      playTone(659.25, 0.11, "triangle", 0.09, 0.09);
      playTone(783.99, 0.22, "triangle", 0.1, 0.18);
    }
  };

  // ---- Native Android Köprüsü ----
  const NativeBridge = {
    vibrate(ms = 24, isError = false) {
      if (isError && !state.settings.vibrateOnWrong) return;
      if (!isError && !state.settings.vibrateOnWrong) return;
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
    if (theme === "dark") NativeBridge.setSystemBars("#172357", false);
    else NativeBridge.setSystemBars("#273c96", false);
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  // ---- Offline EPUB Çözücü ----
  async function parseEpubFile(file) {
    const buf = await file.arrayBuffer();
    const view = new DataView(buf);
    const bytes = new Uint8Array(buf);
    let eocd = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65558); i--) {
      if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error("Geçerli bir EPUB dosyası değil.");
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
      if (e.method === 0) return decoder.decode(slice);
      if (e.method === 8) {
        const ds = new DecompressionStream("deflate-raw");
        const ab = await new Response(new Blob([slice]).stream().pipeThrough(ds)).arrayBuffer();
        return decoder.decode(ab);
      }
      return "";
    }
    let opfPath = null;
    const cxml = await readEntryText("META-INF/container.xml");
    if (cxml) {
      const m = cxml.match(/full-path=["']([^"']+)["']/i);
      if (m) opfPath = m[1];
    }
    let htmls = [];
    let title = file.name.replace(/\.epub$/i, "");
    if (opfPath && entries.has(opfPath)) {
      const opf = await readEntryText(opfPath);
      const base = opfPath.includes("/") ? opfPath.slice(0, opfPath.lastIndexOf("/") + 1) : "";
      const doc = new DOMParser().parseFromString(opf, "application/xml");
      const tEl = doc.querySelector("title, dc\\:title");
      if (tEl && tEl.textContent.trim()) title = tEl.textContent.trim();
      const map = new Map();
      doc.querySelectorAll("manifest item").forEach(it => map.set(it.getAttribute("id"), decodeURIComponent(it.getAttribute("href") || "")));
      doc.querySelectorAll("spine itemref").forEach(r => { const h = map.get(r.getAttribute("idref")); if (h) htmls.push(base + h); });
    }
    if (!htmls.length) {
      for (const n of entries.keys()) if (/\.(xhtml|html|htm)$/i.test(n)) htmls.push(n);
      htmls.sort();
    }
    const parts = [];
    for (let i = 0; i < Math.min(htmls.length, 60); i++) {
      const h = await readEntryText(htmls[i]);
      if (!h) continue;
      const doc = new DOMParser().parseFromString(h, "text/html");
      doc.querySelectorAll("script, style").forEach(el => el.remove());
      const t = (doc.body ? doc.body.textContent : "").replace(/\s+\n/g, "\n").replace(/[ \t]+/g, " ").trim();
      if (t.length > 20) parts.push(t);
    }
    const full = parts.join("\n\n").trim();
    if (!full) throw new Error("EPUB içinde metin bulunamadı.");
    return { title, text: full };
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function fmtClock(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  return {
    getState,
    saveState,
    updateSetting,
    recordDrillResult,
    recordReadingEval,
    addCustomBook,
    deleteCustomBook,
    getAllBooks,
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
    fmtClock,
    todayStr
  };
})();
