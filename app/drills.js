// ReaderPro Ultra v2 — 15 Orijinal Egzersiz + Süre Bazlı Geri Sayım (30/60/90/120/180 sn) + Dinamik Zorlaşma Motoru

window.RP_DRILLS = (() => {
  const { SFX, NativeBridge, shuffle, escapeHtml, fmtClock, showToast } = window.RP_CORE;

  let cleanupFns = [];
  let workoutQueue = null; // { name, steps: [{ drillId, sec }], idx: 0 }

  function addCleanup(fn) { cleanupFns.push(fn); }
  function stopActive() {
    cleanupFns.forEach(fn => { try { fn(); } catch {} });
    cleanupFns = [];
  }

  function openOverlay(title, sub) {
    document.getElementById("ov-title").textContent = title;
    document.getElementById("ov-sub").textContent = sub || "";
    document.getElementById("drill-overlay").classList.add("open");
    if (window.RP_CORE.getState().settings.keepAwake) NativeBridge.setKeepScreenOn(true);
  }

  function closeOverlay() {
    stopActive();
    workoutQueue = null;
    document.getElementById("drill-overlay").classList.remove("open");
    document.getElementById("ov-body").innerHTML = "";
    NativeBridge.setKeepScreenOn(false);
    if (window.RP_APP) window.RP_APP.refreshAll();
  }

  function startWorkout(workoutId) {
    const w = window.RP_DATA.WORKOUTS.find(x => x.id === workoutId);
    if (!w) return;
    workoutQueue = { name: w.name, steps: w.steps, idx: 0 };
    const first = w.steps[0];
    launchDrill(first.drillId, { fromWorkout: true, forcedSec: first.sec, autoStart: false });
  }

  function launchDrill(drillId, opts = {}) {
    stopActive();
    if (!opts.fromWorkout) workoutQueue = null;
    const drill = window.RP_DATA.DRILLS.find(d => d.id === drillId);
    if (!drill) return;

    const sub = workoutQueue
      ? `${workoutQueue.name} Çalışma (${workoutQueue.idx + 1}/${workoutQueue.steps.length})`
      : "Süreli & Kademeli Zorlaşan Egzersiz";
    openOverlay(drill.name, drill.timed ? sub : "Okuma Hızı ve Anlama Testi");

    const body = document.getElementById("ov-body");
    renderSetup(drill, body, opts);
  }

  // ---- Sade Başlangıç Ekranı (Süre Seçimi: 30 / 60 / 90 / 120 / 180 sn) ----
  function renderSetup(drill, body, opts) {
    const st = window.RP_CORE.getState();
    const cfg = {
      durationSec: opts.forcedSec || st.settings.defaultDurationSec || 60,
      startLevel: 1,
      mode: "normal",
      rule: "even",
      pairMode: "same",
      accelMode: "rsvp",
      autoAccel: st.settings.readerAutoAccel,
      bookId: window.RP_CORE.getAllBooks()[0].id
    };

    const prevStat = st.drillStats[drill.id];
    let extraHtml = "";

    if (drill.id === "schulte") {
      extraHtml = `
        <div class="mt-12" style="font-size:13.5px;font-weight:700;">Tablo Modu</div>
        <div class="option-pills" data-cfg="mode">
          <button class="opt-pill selected" data-val="normal">Klasik (1→N)</button>
          <button class="opt-pill" data-val="reverse">Ters (N→1)</button>
          <button class="opt-pill" data-val="gorbov">Kırmızı-Siyah</button>
          <button class="opt-pill" data-val="letters">Harfler</button>
        </div>`;
    } else if (drill.id === "even_odd") {
      extraHtml = `
        <div class="mt-12" style="font-size:13.5px;font-weight:700;">Seçim Kuralı</div>
        <div class="option-pills" data-cfg="rule">
          <button class="opt-pill selected" data-val="even">Sadece Çiftler</button>
          <button class="opt-pill" data-val="odd">Sadece Tekler</button>
        </div>`;
    } else if (drill.id === "word_pairs") {
      extraHtml = `
        <div class="mt-12" style="font-size:13.5px;font-weight:700;">Hedef</div>
        <div class="option-pills" data-cfg="pairMode">
          <button class="opt-pill selected" data-val="same">Aynı Çiftleri Bul</button>
          <button class="opt-pill" data-val="diff">Farklı Çifti Bul</button>
        </div>`;
    } else if (drill.id === "read_eval" || drill.id === "read_accel" || drill.id === "blue_dot") {
      const books = window.RP_CORE.getAllBooks();
      extraHtml = `
        <div class="mt-12" style="font-size:13.5px;font-weight:700;">Okuma Metni</div>
        <select class="select-input mt-8" id="cfg-book">
          ${books.map(b => `<option value="${escapeHtml(b.id)}">[${escapeHtml(b.category)}] ${escapeHtml(b.title)}</option>`).join("")}
        </select>
        ${drill.id === "read_accel" ? `
        <div class="mt-12" style="font-size:13.5px;font-weight:700;">Okuma Modu</div>
        <div class="option-pills" data-cfg="accelMode">
          <button class="opt-pill selected" data-val="rsvp">RSVP Odak</button>
          <button class="opt-pill" data-val="pacer">Kılavuz</button>
          <button class="opt-pill" data-val="bionic">Biyonik</button>
        </div>` : ""}`;
    }

    body.innerHTML = `
      <div class="card">
        <div class="row">
          <div class="drill-badge-icon">${drill.badge}</div>
          <div style="flex:1;">
            <div style="font-size:18px;font-weight:800;">${escapeHtml(drill.name)}</div>
            <div class="text-sm text-muted mt-8" style="margin-top:3px;">${escapeHtml(drill.shortDesc)}</div>
          </div>
        </div>
        ${st.settings.showTips ? `<div class="mt-12" style="padding:10px 12px;border-radius:10px;background:var(--accent-soft);font-size:13px;"><strong>İpucu:</strong> ${escapeHtml(drill.tip)}</div>` : ""}
        ${prevStat ? `<div class="text-sm text-muted mt-8">Son performans: <strong>${escapeHtml(prevStat.lastLabel || "")}</strong></div>` : ""}
      </div>

      ${drill.timed ? `
      <div class="card">
        <div style="font-size:13.5px;font-weight:700;">Egzersiz Süresi</div>
        <div class="option-pills" data-cfg="durationSec">
          ${window.RP_DATA.DURATION_OPTIONS.map(s =>
            `<button class="opt-pill ${cfg.durationSec === s ? "selected" : ""}" data-val="${s}">${s} sn</button>`
          ).join("")}
        </div>
        <div class="mt-12" style="font-size:13.5px;font-weight:700;">Başlangıç Zorluğu</div>
        <div class="option-pills" data-cfg="startLevel">
          <button class="opt-pill selected" data-val="1">Kolay (Sv.1)</button>
          <button class="opt-pill" data-val="3">Orta (Sv.3)</button>
          <button class="opt-pill" data-val="5">Zor (Sv.5)</button>
        </div>
        <div class="text-sm text-muted mt-8">Doğru yaptıkça egzersiz süre bitene kadar otomatik zorlaşır.</div>
        ${extraHtml}
      </div>` : (extraHtml ? `<div class="card">${extraHtml}</div>` : "")}

      <div style="margin-top:auto;padding-top:12px;">
        <button class="btn btn-primary btn-block" id="btn-start-drill" style="padding:15px;font-size:16px;">Başlat</button>
      </div>
    `;

    body.querySelectorAll(".option-pills").forEach(grp => {
      const k = grp.dataset.cfg;
      grp.querySelectorAll(".opt-pill").forEach(b => {
        b.addEventListener("click", () => {
          SFX.tap();
          grp.querySelectorAll(".opt-pill").forEach(x => x.classList.remove("selected"));
          b.classList.add("selected");
          const raw = b.dataset.val;
          cfg[k] = /^\d+$/.test(raw) ? parseInt(raw, 10) : raw;
        });
      });
    });

    document.getElementById("btn-start-drill").addEventListener("click", () => {
      const bk = document.getElementById("cfg-book");
      if (bk) cfg.bookId = bk.value;
      SFX.ok();
      startEngine(drill, cfg, body);
    });
  }

  // ---- ORTAK SÜRELİ + DİNAMİK ZORLAŞMA DENETLEYİCİSİ ----
  function createTimedSession(drill, cfg, body, { upEvery = 2, subPrompt = "" }) {
    const totalSec = cfg.durationSec || 60;
    let remaining = totalSec;
    let level = cfg.startLevel || 1;
    let maxLevel = level;
    let correct = 0;
    let errors = 0;
    let streakOk = 0;
    let streakErr = 0;
    let ended = false;
    const startTs = performance.now();

    body.innerHTML = `
      <div class="timer-track"><div class="timer-fill" id="tm-bar" style="width:100%"></div></div>
      <div class="hud-bar">
        <div class="hud-box"><div class="hud-label">Kalan Süre</div><div class="hud-val accent" id="tm-clock">${fmtClock(remaining)}</div></div>
        <div class="hud-box"><div class="hud-label">Doğru</div><div class="hud-val" id="tm-ok">0</div></div>
        <div class="hud-box"><div class="hud-label">Zorluk</div><div class="hud-val" id="tm-lvl">Sv.${level}</div></div>
      </div>
      ${subPrompt ? `<div class="text-center text-sm text-muted" id="tm-sub" style="margin-bottom:8px;">${subPrompt}</div>` : ""}
      <div id="tm-stage" style="flex:1;display:flex;flex-direction:column;"></div>
    `;

    const barEl = document.getElementById("tm-bar");
    const clockEl = document.getElementById("tm-clock");
    const okEl = document.getElementById("tm-ok");
    const lvlEl = document.getElementById("tm-lvl");
    const stageEl = document.getElementById("tm-stage");

    const intervalId = setInterval(() => {
      if (ended) return;
      const elapsed = (performance.now() - startTs) / 1000;
      remaining = Math.max(0, totalSec - elapsed);
      clockEl.textContent = fmtClock(remaining);
      const pct = Math.max(0, (remaining / totalSec) * 100);
      barEl.style.width = pct + "%";
      if (remaining <= 10) barEl.classList.add("low");
      if (remaining <= 0) {
        api.finish();
      }
    }, 150);
    addCleanup(() => clearInterval(intervalId));

    const api = {
      stage: stageEl,
      getLevel: () => level,
      isEnded: () => ended,
      setSub: (txt) => { const el = document.getElementById("tm-sub"); if (el) el.innerHTML = txt; },
      markCorrect(stepWeight = 1) {
        if (ended) return false;
        correct += stepWeight;
        okEl.textContent = correct;
        streakOk += 1;
        streakErr = 0;
        let leveledUp = false;
        if (streakOk >= upEvery) {
          streakOk = 0;
          if (level < 10) {
            level += 1;
            maxLevel = Math.max(maxLevel, level);
            leveledUp = true;
            SFX.levelUp();
            lvlEl.textContent = `Sv.${level} ↑`;
            lvlEl.classList.add("up");
            setTimeout(() => {
              if (!ended) { lvlEl.textContent = `Sv.${level}`; lvlEl.classList.remove("up"); }
            }, 900);
          } else {
            SFX.ok();
          }
        } else {
          SFX.ok();
        }
        return leveledUp;
      },
      markWrong() {
        if (ended) return;
        errors += 1;
        streakOk = 0;
        streakErr += 1;
        SFX.err();
        NativeBridge.vibrate(32, true);
        if (streakErr >= 3 && level > 1) {
          streakErr = 0;
          level -= 1;
          lvlEl.textContent = `Sv.${level}`;
        }
      },
      finish(customHeadline = null) {
        if (ended) return;
        ended = true;
        const elapsedSec = Math.max(1, (performance.now() - startTs) / 1000);
        stopActive();
        SFX.win();
        const saved = window.RP_CORE.recordDrillResult({
          drillId: drill.id,
          correct,
          errors,
          maxLevel,
          durationSec: elapsedSec,
          extraLabel: customHeadline || `Sv.${maxLevel} • ${correct} doğru`
        });
        renderTimedResult(drill, body, {
          headline: customHeadline || `${correct} Doğru`,
          sub: `${Math.round(elapsedSec)} saniyede ulaşılan en yüksek seviye: Sv.${maxLevel}`,
          maxLevel,
          correct,
          errors,
          acc: saved.acc,
          isRecord: saved.isNewRecord
        });
      }
    };
    return api;
  }

  function renderTimedResult(drill, body, { headline, sub, maxLevel, correct, errors, acc, isRecord }) {
    const hasNext = workoutQueue && workoutQueue.idx + 1 < workoutQueue.steps.length;
    body.innerHTML = `
      <div class="result-hero">
        <div class="result-badge">${isRecord ? "YENİ EN İYİ PERFORMANS" : "SÜRE DOLDU • TAMAMLANDI"}</div>
        <div class="result-score">${escapeHtml(headline)}</div>
        <div class="text-sm text-muted mt-8">${escapeHtml(sub)}</div>
      </div>
      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-val" style="color:var(--accent);">Sv.${maxLevel}</div><div class="kpi-lbl">Maks Zorluk</div></div>
        <div class="kpi-card"><div class="kpi-val" style="color:var(--success);">${acc}%</div><div class="kpi-lbl">Doğruluk</div></div>
        <div class="kpi-card"><div class="kpi-val">${errors}</div><div class="kpi-lbl">Hata</div></div>
      </div>
      <div style="margin-top:auto;display:flex;flex-direction:column;gap:10px;">
        ${hasNext ? `<button class="btn btn-success btn-block" id="btn-next-wk">Sonraki Egzersiz (${workoutQueue.idx + 2}/${workoutQueue.steps.length}) →</button>` : ""}
        <button class="btn btn-primary btn-block" id="btn-again">Tekrar Yap</button>
        <button class="btn btn-secondary btn-block" id="btn-close-res">Kapat</button>
      </div>
    `;
    if (hasNext) {
      document.getElementById("btn-next-wk").addEventListener("click", () => {
        workoutQueue.idx += 1;
        const step = workoutQueue.steps[workoutQueue.idx];
        launchDrill(step.drillId, { fromWorkout: true, forcedSec: step.sec });
      });
    }
    document.getElementById("btn-again").addEventListener("click", () => launchDrill(drill.id, { fromWorkout: !!workoutQueue }));
    document.getElementById("btn-close-res").addEventListener("click", closeOverlay);
  }

  function startEngine(drill, cfg, body) {
    const map = {
      anagrams: runAnagrams,
      schulte: runSchulte,
      letter_find: runLetterFind,
      number_search: runNumberSearch,
      even_odd: runEvenOdd,
      remember_num: runRememberNum,
      fast_words: runFastWords,
      search_words: runSearchWords,
      word_pairs: runWordPairs,
      fov: runFov,
      blue_dot: runBlueDot,
      word_chain: runWordChain,
      read_eval: runReadEval,
      read_accel: runReadAccel,
      text_search: runTextSearch
    };
    if (map[drill.id]) map[drill.id](drill, cfg, body);
  }

  // =========================================================================
  // 1. ANAGRAMLAR (Süreli + Sv.1'den Sv.10'a uzayan kelimeler)
  // =========================================================================
  function scrambleWord(word) {
    const chars = word.split("");
    for (let tries = 0; tries < 10; tries++) {
      const sh = shuffle(chars).join("");
      if (sh !== word) return sh;
    }
    return chars.reverse().join("");
  }

  function runAnagrams(drill, cfg, body) {
    const tm = createTimedSession(drill, cfg, body, { upEvery: 2, subPrompt: "Karışık harflerden doğru kelimeyi seç" });

    function nextQ() {
      if (tm.isEnded()) return;
      const lvl = tm.getLevel();
      const minLen = lvl <= 2 ? 4 : lvl <= 4 ? 5 : lvl <= 6 ? 6 : 7;
      const maxLen = lvl <= 2 ? 5 : lvl <= 4 ? 6 : lvl <= 6 ? 7 : 9;
      let pool = window.RP_DATA.ANAGRAM_WORDS.filter(w => w.length >= minLen && w.length <= maxLen);
      if (pool.length < 6) pool = window.RP_DATA.ANAGRAM_WORDS;

      const target = pool[Math.floor(Math.random() * pool.length)];
      const scrambled = scrambleWord(target);
      const distractors = shuffle(pool.filter(w => w !== target)).slice(0, 3);
      const opts = shuffle([target, ...distractors]);

      tm.stage.innerHTML = `
        <div class="flash-stage">
          <div class="text-sm text-muted">ANAGRAM (${target.length} harf)</div>
          <div class="big-display mt-8" style="color:var(--accent);">${scrambled}</div>
        </div>
        <div id="an-opts">
          ${opts.map(o => `<button class="quiz-option" data-w="${o}">${o}</button>`).join("")}
        </div>
      `;

      let locked = false;
      tm.stage.querySelectorAll(".quiz-option").forEach(btn => {
        btn.addEventListener("click", () => {
          if (locked || tm.isEnded()) return;
          locked = true;
          if (btn.dataset.w === target) {
            btn.classList.add("correct");
            tm.markCorrect(1);
            const t = setTimeout(nextQ, 220);
            addCleanup(() => clearTimeout(t));
          } else {
            btn.classList.add("wrong");
            tm.stage.querySelectorAll(".quiz-option").forEach(b => { if (b.dataset.w === target) b.classList.add("correct"); });
            tm.markWrong();
            const t = setTimeout(nextQ, 550);
            addCleanup(() => clearTimeout(t));
          }
        });
      });
    }
    nextQ();
  }

  // =========================================================================
  // 2. SCHULTE TABLOSU (Süreli + Tablo Bitince Zorlaşarak Yeni Tablo!)
  // =========================================================================
  function runSchulte(drill, cfg, body) {
    const tm = createTimedSession(drill, cfg, body, { upEvery: 1, subPrompt: "Ortadaki kırmızı halkaya bakarak sırayla bul" });

    function nextBoard() {
      if (tm.isEnded()) return;
      const lvl = tm.getLevel();
      const size = lvl <= 1 ? 3 : lvl <= 3 ? 4 : lvl <= 6 ? 5 : lvl <= 8 ? 6 : 7;
      const total = size * size;
      let seq = [];

      if (cfg.mode === "letters") {
        const ls = window.RP_DATA.TR_ALPHABET.slice(0, Math.min(total, 29));
        while (ls.length < total) ls.push(String(ls.length - 28));
        seq = ls.map(ch => ({ key: ch, label: ch, cls: "" }));
      } else if (cfg.mode === "gorbov") {
        const bCount = Math.ceil(total / 2), rCount = total - bCount;
        for (let i = 0; i < bCount; i++) {
          seq.push({ key: `B${i + 1}`, label: String(i + 1), cls: "", tag: `Siyah ${i + 1}` });
          if (i < rCount) seq.push({ key: `R${rCount - i}`, label: String(rCount - i), cls: "gorbov-red", tag: `Kırmızı ${rCount - i}` });
        }
      } else {
        const arr = Array.from({ length: total }, (_, i) => i + 1);
        if (cfg.mode === "reverse") arr.reverse();
        seq = arr.map(n => ({ key: String(n), label: String(n), cls: "" }));
      }

      const cells = shuffle(seq);
      let idx = 0;
      const fs = size <= 3 ? "28px" : size === 4 ? "24px" : size === 5 ? "20px" : size === 6 ? "16px" : "13px";
      tm.setSub(`Hedef: <strong style="color:var(--accent);font-size:16px;" id="sc-next">${seq[0].tag || seq[0].label}</strong> • Tablo ${size}×${size}`);

      tm.stage.innerHTML = `
        <div class="board-wrap">
          <div class="center-dot"></div>
          <div class="schulte-grid" id="sc-grid" style="grid-template-columns:repeat(${size},1fr);">
            ${cells.map(c => `<button class="grid-cell ${c.cls}" data-k="${c.key}" style="font-size:${fs}">${c.label}</button>`).join("")}
          </div>
        </div>
      `;

      document.getElementById("sc-grid").addEventListener("click", (e) => {
        if (tm.isEnded()) return;
        const btn = e.target.closest(".grid-cell");
        if (!btn) return;
        if (btn.dataset.k === seq[idx].key) {
          SFX.tap();
          btn.classList.add("hit-fade");
          idx++;
          if (idx >= seq.length) {
            tm.markCorrect(1);
            const t = setTimeout(nextBoard, 220);
            addCleanup(() => clearTimeout(t));
            return;
          }
          const nx = document.getElementById("sc-next");
          if (nx) nx.textContent = seq[idx].tag || seq[idx].label;
        } else {
          tm.markWrong();
          btn.classList.remove("miss"); void btn.offsetWidth; btn.classList.add("miss");
        }
      });
    }
    nextBoard();
  }

  // =========================================================================
  // 3. HARF BULMA (Süreli + Matris Büyür & Benzer Harf Çeldiricileri Artar)
  // =========================================================================
  function runLetterFind(drill, cfg, body) {
    const tm = createTimedSession(drill, cfg, body, { upEvery: 1, subPrompt: "Hedef harfin tüm kopyalarını bul" });
    const confusable = {
      "O": ["Ö", "C", "Ç", "G", "D", "U"],
      "E": ["F", "B", "P", "L", "T", "H"],
      "S": ["Ş", "C", "Ç", "Z", "B", "G"],
      "I": ["İ", "L", "T", "H", "J", "N"],
      "K": ["R", "H", "X", "N", "M", "V"],
      "A": ["V", "M", "N", "H", "K", "Y"]
    };

    function nextBoard() {
      if (tm.isEnded()) return;
      const lvl = tm.getLevel();
      const size = lvl <= 1 ? 5 : lvl <= 3 ? 6 : lvl <= 5 ? 7 : lvl <= 7 ? 8 : 9;
      const total = size * size;
      const keys = Object.keys(confusable);
      const target = lvl >= 4 ? keys[Math.floor(Math.random() * keys.length)] : window.RP_DATA.TR_ALPHABET[Math.floor(Math.random() * 25)];
      const count = Math.max(4, Math.round(total * 0.16));
      const pool = (lvl >= 4 && confusable[target]) ? confusable[target] : window.RP_DATA.TR_ALPHABET.filter(c => c !== target);

      const cells = Array(count).fill(target);
      while (cells.length < total) cells.push(pool[Math.floor(Math.random() * pool.length)]);
      const board = shuffle(cells);
      let rem = count;

      tm.setSub(`Hedef Harf: <strong style="color:var(--accent);font-size:18px;">${target}</strong> • Kalan: <strong id="lf-rem">${rem}</strong>`);
      const fs = size <= 5 ? "22px" : size === 6 ? "19px" : size === 7 ? "16px" : "14px";
      tm.stage.innerHTML = `
        <div class="board-wrap">
          <div class="schulte-grid" id="lf-grid" style="grid-template-columns:repeat(${size},1fr);gap:4px;">
            ${board.map(ch => `<button class="grid-cell" data-ch="${ch}" style="font-size:${fs}">${ch}</button>`).join("")}
          </div>
        </div>`;

      document.getElementById("lf-grid").addEventListener("click", (e) => {
        if (tm.isEnded()) return;
        const btn = e.target.closest(".grid-cell");
        if (!btn || btn.classList.contains("hit")) return;
        if (btn.dataset.ch === target) {
          SFX.tap();
          btn.classList.add("hit");
          rem--;
          const rEl = document.getElementById("lf-rem");
          if (rEl) rEl.textContent = rem;
          if (rem <= 0) {
            tm.markCorrect(1);
            const t = setTimeout(nextBoard, 220);
            addCleanup(() => clearTimeout(t));
          }
        } else {
          tm.markWrong();
          btn.classList.remove("miss"); void btn.offsetWidth; btn.classList.add("miss");
        }
      });
    }
    nextBoard();
  }

  // =========================================================================
  // 4. SAYI ARAMA (Süreli + Matris ve Basamak Sayısı Kademeli Artar!)
  // =========================================================================
  function runNumberSearch(drill, cfg, body) {
    const tm = createTimedSession(drill, cfg, body, { upEvery: 2, subPrompt: "Hedef sayıyı tabloda hızla bul" });

    function nextBoard() {
      if (tm.isEnded()) return;
      const lvl = tm.getLevel();
      const size = lvl <= 1 ? 3 : lvl <= 3 ? 4 : lvl <= 6 ? 5 : 6;
      const digits = lvl <= 1 ? 2 : lvl <= 3 ? 2 : lvl <= 6 ? 3 : 4;
      const total = size * size;
      const minV = lvl <= 1 ? 1 : Math.pow(10, digits - 1);
      const maxV = lvl <= 1 ? 30 : Math.pow(10, digits) - 1;

      const target = Math.floor(minV + Math.random() * (maxV - minV + 1));
      const set = new Set([target]);
      let guard = 0;
      while (set.size < total && guard++ < 600) {
        if (lvl >= 3 && digits >= 2 && Math.random() < 0.65) {
          const s = String(target).split("");
          const pos = Math.floor(Math.random() * s.length);
          s[pos] = String(Math.floor(Math.random() * 10));
          const cand = parseInt(s.join(""), 10);
          if (cand >= minV && cand <= maxV) set.add(cand);
        } else {
          set.add(Math.floor(minV + Math.random() * (maxV - minV + 1)));
        }
      }
      let fallback = minV;
      while (set.size < total) { set.add(fallback++); }
      const board = shuffle(Array.from(set));
      const fs = digits >= 4 ? (size >= 6 ? "13px" : "15px") : (digits === 3 ? "17px" : "22px");
      tm.setSub(`Bu sayıyı bul: <strong style="color:var(--accent);font-size:22px;font-family:var(--font-mono);">${target}</strong>`);

      tm.stage.innerHTML = `
        <div class="board-wrap">
          <div class="schulte-grid" id="ns-grid" style="grid-template-columns:repeat(${size},1fr);">
            ${board.map(n => `<button class="grid-cell" data-n="${n}" style="font-size:${fs}">${n}</button>`).join("")}
          </div>
        </div>`;

      document.getElementById("ns-grid").addEventListener("click", (e) => {
        if (tm.isEnded()) return;
        const btn = e.target.closest(".grid-cell");
        if (!btn) return;
        if (parseInt(btn.dataset.n, 10) === target) {
          btn.classList.add("hit");
          tm.markCorrect(1);
          const t = setTimeout(nextBoard, 180);
          addCleanup(() => clearTimeout(t));
        } else {
          tm.markWrong();
          btn.classList.remove("miss"); void btn.offsetWidth; btn.classList.add("miss");
        }
      });
    }
    nextBoard();
  }

  // =========================================================================
  // 5. ÇİFT / TEK (Süreli + Tablo & Sayı Büyüklüğü Kademeli Artar)
  // =========================================================================
  function runEvenOdd(drill, cfg, body) {
    const wantEven = cfg.rule !== "odd";
    const lbl = wantEven ? "ÇİFT" : "TEK";
    const tm = createTimedSession(drill, cfg, body, { upEvery: 1, subPrompt: `Yalnızca ${lbl} sayıları seç` });

    function nextBoard() {
      if (tm.isEnded()) return;
      const lvl = tm.getLevel();
      const size = lvl <= 1 ? 3 : lvl <= 3 ? 4 : lvl <= 6 ? 5 : 6;
      const total = size * size;
      const base = lvl <= 2 ? 1 : lvl <= 4 ? 20 : lvl <= 6 ? 80 : 200;
      const nums = Array.from({ length: total }, (_, i) => base + i + Math.floor(Math.random() * 2));
      const unique = Array.from(new Set(nums));
      while (unique.length < total) unique.push(base + unique.length * 2 + 1);
      const board = shuffle(unique.slice(0, total));
      const targets = board.filter(n => wantEven ? n % 2 === 0 : n % 2 !== 0);
      let rem = targets.length;
      if (rem === 0) { nextBoard(); return; }

      tm.setSub(`Tüm <strong style="color:var(--accent);">${lbl}</strong> sayıları seç • Kalan: <strong id="eo-rem">${rem}</strong>`);
      const fs = size <= 4 ? "22px" : size === 5 ? "18px" : "15px";
      tm.stage.innerHTML = `
        <div class="board-wrap">
          <div class="schulte-grid" id="eo-grid" style="grid-template-columns:repeat(${size},1fr);">
            ${board.map(n => `<button class="grid-cell" data-n="${n}" style="font-size:${fs}">${n}</button>`).join("")}
          </div>
        </div>`;

      document.getElementById("eo-grid").addEventListener("click", (e) => {
        if (tm.isEnded()) return;
        const btn = e.target.closest(".grid-cell");
        if (!btn || btn.classList.contains("hit")) return;
        const val = parseInt(btn.dataset.n, 10);
        const ok = wantEven ? val % 2 === 0 : val % 2 !== 0;
        if (ok) {
          SFX.tap();
          btn.classList.add("hit");
          rem--;
          const rEl = document.getElementById("eo-rem");
          if (rEl) rEl.textContent = rem;
          if (rem <= 0) {
            tm.markCorrect(1);
            const t = setTimeout(nextBoard, 220);
            addCleanup(() => clearTimeout(t));
          }
        } else {
          tm.markWrong();
          btn.classList.remove("miss"); void btn.offsetWidth; btn.classList.add("miss");
        }
      });
    }
    nextBoard();
  }

  // =========================================================================
  // 6. NUMARAYI AKLINDA TUT (Süreli + Her Doğruda Hane Artar!)
  // =========================================================================
  function runRememberNum(drill, cfg, body) {
    const tm = createTimedSession(drill, cfg, body, { upEvery: 1, subPrompt: "Parlayan sayıyı hafızanda tutup gir" });
    let currentNum = "";
    let input = "";
    let phase = "show";

    tm.stage.innerHTML = `
      <div class="flash-stage">
        <div class="text-sm text-muted" id="rn-h">Sayıyı aklında tut...</div>
        <div class="big-display mt-8" id="rn-d">----</div>
      </div>
      <div class="keypad" id="rn-pad" style="opacity:0.35;pointer-events:none;">
        ${[1,2,3,4,5,6,7,8,9,"Sil",0,"Tamam"].map(k =>
          `<button class="key-btn ${typeof k === "string" ? "action" : ""}" data-k="${k}">${k}</button>`
        ).join("")}
      </div>`;

    const hEl = document.getElementById("rn-h");
    const dEl = document.getElementById("rn-d");
    const pad = document.getElementById("rn-pad");

    function nextRound() {
      if (tm.isEnded()) return;
      const digits = Math.min(11, 3 + tm.getLevel());
      currentNum = "";
      for (let i = 0; i < digits; i++) currentNum += String(i === 0 ? Math.floor(Math.random() * 9) + 1 : Math.floor(Math.random() * 10));
      input = "";
      phase = "show";
      hEl.textContent = `${digits} haneli sayıyı aklında tut...`;
      dEl.style.color = "var(--text)";
      dEl.textContent = currentNum;
      pad.style.opacity = "0.3";
      pad.style.pointerEvents = "none";

      const showMs = Math.max(900, 1000 + digits * 240 - tm.getLevel() * 45);
      const t = setTimeout(() => {
        if (tm.isEnded()) return;
        phase = "input";
        hEl.textContent = "Hatırladığın numarayı gir:";
        dEl.textContent = "_".repeat(digits);
        pad.style.opacity = "1";
        pad.style.pointerEvents = "auto";
      }, showMs);
      addCleanup(() => clearTimeout(t));
    }

    function submit() {
      if (tm.isEnded()) return;
      phase = "show";
      pad.style.opacity = "0.3";
      pad.style.pointerEvents = "none";
      if (input === currentNum) {
        dEl.style.color = "var(--success)";
        hEl.textContent = "Doğru!";
        tm.markCorrect(1);
      } else {
        dEl.style.color = "var(--danger)";
        hEl.textContent = `Doğrusu: ${currentNum}`;
        tm.markWrong();
      }
      const t = setTimeout(nextRound, 700);
      addCleanup(() => clearTimeout(t));
    }

    pad.addEventListener("click", (e) => {
      if (phase !== "input" || tm.isEnded()) return;
      const b = e.target.closest(".key-btn");
      if (!b) return;
      SFX.tap();
      const k = b.dataset.k;
      if (k === "Sil") input = input.slice(0, -1);
      else if (k === "Tamam") { if (input.length) submit(); return; }
      else if (input.length < currentNum.length) input += k;
      dEl.textContent = input.padEnd(currentNum.length, "_");
      if (input.length === currentNum.length) {
        const t = setTimeout(submit, 140);
        addCleanup(() => clearTimeout(t));
      }
    });

    nextRound();
  }

  // =========================================================================
  // 7. HIZLI KELİMELER (Süreli Flaş + Süre Kısalır ve Kelime Grubu Büyür!)
  // =========================================================================
  function runFastWords(drill, cfg, body) {
    const tm = createTimedSession(drill, cfg, body, { upEvery: 2, subPrompt: "Parlayıp kaybolan kelimeyi yakala" });

    function nextRound() {
      if (tm.isEnded()) return;
      const lvl = tm.getLevel();
      const pool = lvl <= 3 ? window.RP_DATA.FAST_PHRASES_EASY : window.RP_DATA.FAST_PHRASES_HARD;
      const set = pool[Math.floor(Math.random() * pool.length)];
      const ans = set[0];
      const flashMs = Math.max(120, 480 - lvl * 36);

      tm.stage.innerHTML = `
        <div class="flash-stage">
          <div class="text-sm text-muted" id="fw-h">Ortaya odaklan (${flashMs} ms)...</div>
          <div style="font-size:26px;font-weight:900;min-height:38px;margin-top:8px;color:var(--orp);" id="fw-t">+</div>
        </div>
        <div id="fw-opts"></div>`;

      const t1 = setTimeout(() => {
        if (tm.isEnded()) return;
        const txt = document.getElementById("fw-t");
        if (txt) { txt.style.color = "var(--text)"; txt.textContent = ans; }
        const t2 = setTimeout(() => {
          if (tm.isEnded()) return;
          if (txt) { txt.style.color = "var(--text-muted)"; txt.textContent = "•••"; }
          const h = document.getElementById("fw-h");
          if (h) h.textContent = "Hangisini gördün?";
          const optsEl = document.getElementById("fw-opts");
          if (!optsEl) return;
          optsEl.innerHTML = shuffle(set).map(o => `<button class="quiz-option" data-v="${escapeHtml(o)}">${escapeHtml(o)}</button>`).join("");
          let locked = false;
          optsEl.querySelectorAll(".quiz-option").forEach(btn => {
            btn.addEventListener("click", () => {
              if (locked || tm.isEnded()) return;
              locked = true;
              if (btn.dataset.v === ans) {
                btn.classList.add("correct");
                tm.markCorrect(1);
                const t3 = setTimeout(nextRound, 220);
                addCleanup(() => clearTimeout(t3));
              } else {
                btn.classList.add("wrong");
                optsEl.querySelectorAll(".quiz-option").forEach(b => { if (b.dataset.v === ans) b.classList.add("correct"); });
                tm.markWrong();
                const t3 = setTimeout(nextRound, 520);
                addCleanup(() => clearTimeout(t3));
              }
            });
          });
        }, flashMs);
        addCleanup(() => clearTimeout(t2));
      }, 420);
      addCleanup(() => clearTimeout(t1));
    }
    nextRound();
  }

  // =========================================================================
  // 8. KELİMELERİ ARA (Gerçek Harf Bulmacası — İlk ve Son Harfe Dokun!)
  // =========================================================================
  function runSearchWords(drill, cfg, body) {
    const tm = createTimedSession(drill, cfg, body, { upEvery: 1, subPrompt: "Gizli kelimenin İLK ve SON harfine dokun" });

    function nextPuzzle() {
      if (tm.isEnded()) return;
      const lvl = tm.getLevel();
      const size = lvl <= 2 ? 5 : lvl <= 4 ? 6 : lvl <= 6 ? 7 : 8;
      const maxWordLen = Math.min(size, lvl <= 2 ? 4 : lvl <= 4 ? 5 : 6);
      const candidates = window.RP_DATA.GRID_SEARCH_WORDS.filter(w => w.length <= maxWordLen && w.length >= 4);
      const word = candidates[Math.floor(Math.random() * candidates.length)];

      // Yönler: Sv.1-2 yatay; Sv.3-5 yatay+dikey; Sv.6+ yatay+dikey+çapraz
      const dirs = [[0, 1]];
      if (lvl >= 3) dirs.push([1, 0]);
      if (lvl >= 6) dirs.push([1, 1]);
      const [dr, dc] = dirs[Math.floor(Math.random() * dirs.length)];

      const maxR = dr === 0 ? size - 1 : size - word.length;
      const maxC = dc === 0 ? size - 1 : size - word.length;
      const r0 = Math.floor(Math.random() * (maxR + 1));
      const c0 = Math.floor(Math.random() * (maxC + 1));

      const grid = Array.from({ length: size }, () =>
        Array.from({ length: size }, () => window.RP_DATA.TR_ALPHABET[Math.floor(Math.random() * 25)])
      );
      const wordCells = [];
      for (let i = 0; i < word.length; i++) {
        const rr = r0 + dr * i, cc = c0 + dc * i;
        grid[rr][cc] = word[i];
        wordCells.push(`${rr},${cc}`);
      }
      const startKey = wordCells[0];
      const endKey = wordCells[wordCells.length - 1];
      let firstPick = null;

      tm.setSub(`Kelimeyi bul: <strong style="color:var(--accent);font-size:18px;">${word}</strong> (İlk → Son harfe dokun)`);
      const fs = size <= 5 ? "21px" : size === 6 ? "18px" : size === 7 ? "16px" : "14px";

      tm.stage.innerHTML = `
        <div class="board-wrap">
          <div class="schulte-grid" id="sw-grid" style="grid-template-columns:repeat(${size},1fr);gap:4px;">
            ${grid.flatMap((row, r) => row.map((ch, c) =>
              `<button class="grid-cell" data-pos="${r},${c}" style="font-size:${fs}">${ch}</button>`
            )).join("")}
          </div>
        </div>`;

      const gridEl = document.getElementById("sw-grid");
      gridEl.addEventListener("click", (e) => {
        if (tm.isEnded()) return;
        const btn = e.target.closest(".grid-cell");
        if (!btn) return;
        const pos = btn.dataset.pos;

        if (!firstPick) {
          if (pos === startKey || pos === endKey) {
            SFX.tap();
            firstPick = pos;
            btn.classList.add("selected");
          } else {
            tm.markWrong();
            btn.classList.remove("miss"); void btn.offsetWidth; btn.classList.add("miss");
          }
        } else {
          const validPair = (firstPick === startKey && pos === endKey) || (firstPick === endKey && pos === startKey);
          if (validPair) {
            wordCells.forEach(p => {
              const el = gridEl.querySelector(`[data-pos="${p}"]`);
              if (el) { el.classList.remove("selected"); el.classList.add("hit"); }
            });
            tm.markCorrect(1);
            const t = setTimeout(nextPuzzle, 320);
            addCleanup(() => clearTimeout(t));
          } else {
            gridEl.querySelectorAll(".selected").forEach(el => el.classList.remove("selected"));
            firstPick = null;
            tm.markWrong();
            btn.classList.remove("miss"); void btn.offsetWidth; btn.classList.add("miss");
          }
        }
      });
    }
    nextPuzzle();
  }

  // =========================================================================
  // 9. İKİLİ KELİMELER (MAMA/MAMA vs META/BETA — Aynı veya Farklı Çiftleri Bul)
  // =========================================================================
  function runWordPairs(drill, cfg, body) {
    const findSame = cfg.pairMode !== "diff";
    const tm = createTimedSession(drill, cfg, body, { upEvery: 2, subPrompt: findSame ? "AYNI olan kelime çiftlerine dokun" : "FARKLI olan kelime çiftine dokun" });

    function nextSet() {
      if (tm.isEnded()) return;
      const lvl = tm.getLevel();
      const cardCount = lvl <= 2 ? 4 : lvl <= 5 ? 6 : 8;
      const targetCount = findSame ? Math.max(1, Math.floor(cardCount / 2)) : 1;
      const pairs = shuffle(window.RP_DATA.SIMILAR_PAIRS).slice(0, cardCount);

      const cards = pairs.map((p, idx) => {
        const isSameCard = findSame ? idx < targetCount : idx >= targetCount;
        return {
          w1: p[0],
          w2: isSameCard ? p[0] : p[1],
          isTarget: findSame ? isSameCard : !isSameCard
        };
      });
      const board = shuffle(cards);
      let rem = targetCount;

      tm.setSub(findSame
        ? `<strong style="color:var(--accent);">AYNI</strong> olan ${targetCount} çifti bul • Kalan: <strong id="wp-rem">${rem}</strong>`
        : `<strong style="color:var(--accent);">FARKLI</strong> yazılmış tek çifti bul`);

      tm.stage.innerHTML = `
        <div class="pair-grid" id="wp-grid">
          ${board.map((c, i) => `
            <button class="pair-card" data-t="${c.isTarget ? 1 : 0}" data-i="${i}">
              <div class="pair-w">${c.w1}</div>
              <div class="pair-w" style="opacity:0.86;">${c.w2}</div>
            </button>
          `).join("")}
        </div>`;

      document.getElementById("wp-grid").addEventListener("click", (e) => {
        if (tm.isEnded()) return;
        const card = e.target.closest(".pair-card");
        if (!card || card.classList.contains("hit")) return;
        if (card.dataset.t === "1") {
          card.classList.add("hit");
          rem--;
          const rEl = document.getElementById("wp-rem");
          if (rEl) rEl.textContent = rem;
          if (rem <= 0) {
            tm.markCorrect(1);
            const t = setTimeout(nextSet, 220);
            addCleanup(() => clearTimeout(t));
          } else {
            SFX.tap();
          }
        } else {
          tm.markWrong();
          card.classList.remove("miss"); void card.offsetWidth; card.classList.add("miss");
        }
      });
    }
    nextSet();
  }

  // =========================================================================
  // 10. GÖRÜŞ MESAFESİ (Ortada Nişangâh, Çevrede Farklı Harfleri Yakala!)
  // =========================================================================
  function runFov(drill, cfg, body) {
    const tm = createTimedSession(drill, cfg, body, { upEvery: 1, subPrompt: "Ortadaki nişangâha bak, farklı harfleri yakala" });
    const letterPairs = [["A", "K"], ["E", "F"], ["O", "Q"], ["C", "G"], ["M", "N"], ["P", "R"], ["S", "Ş"], ["V", "Y"]];

    function nextField() {
      if (tm.isEnded()) return;
      const lvl = tm.getLevel();
      const [bgChar, oddChar] = letterPairs[Math.floor(Math.random() * letterPairs.length)];
      const totalItems = Math.min(22, 8 + lvl * 2);
      const oddCount = lvl <= 4 ? 2 : 3;
      const minRadius = Math.min(34, 16 + lvl * 2.2); // Doğru yaptıkça merkeze daha uzak kenarlara yayılır!

      const pts = [];
      for (let i = 0; i < totalItems; i++) {
        let placed = false;
        for (let tries = 0; tries < 40; tries++) {
          const angle = Math.random() * Math.PI * 2;
          const r = (i < oddCount ? minRadius : 16) + Math.random() * (43 - (i < oddCount ? minRadius : 16));
          const x = 50 + Math.cos(angle) * r;
          const y = 50 + Math.sin(angle) * r;
          if (x < 9 || x > 91 || y < 9 || y > 91) continue;
          if (pts.every(p => Math.hypot(p.x - x, p.y - y) > 13.5)) {
            pts.push({ x, y, odd: i < oddCount, ch: i < oddCount ? oddChar : bgChar });
            placed = true;
            break;
          }
        }
        if (!placed) {
          const angle = (i / totalItems) * Math.PI * 2;
          pts.push({ x: 50 + Math.cos(angle) * 38, y: 50 + Math.sin(angle) * 38, odd: i < oddCount, ch: i < oddCount ? oddChar : bgChar });
        }
      }

      let rem = oddCount;
      tm.setSub(`<strong>${bgChar}</strong> harfleri arasında <strong style="color:var(--accent);">${oddCount} adet ${oddChar}</strong> bul • Kalan: <strong id="fov-rem">${rem}</strong>`);

      tm.stage.innerHTML = `
        <div class="fov-arena" id="fov-arena">
          <div class="fov-crosshair">
            <svg viewBox="0 0 32 32" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="16" cy="16" r="7"/><line x1="16" y1="2" x2="16" y2="30"/><line x1="2" y1="16" x2="30" y2="16"/>
            </svg>
          </div>
          ${pts.map(p => `<button class="fov-item" data-o="${p.odd ? 1 : 0}" style="left:${p.x.toFixed(1)}%;top:${p.y.toFixed(1)}%;">${p.ch}</button>`).join("")}
        </div>`;

      document.getElementById("fov-arena").addEventListener("click", (e) => {
        if (tm.isEnded()) return;
        const btn = e.target.closest(".fov-item");
        if (!btn || btn.classList.contains("hit")) return;
        if (btn.dataset.o === "1") {
          btn.classList.add("hit");
          rem--;
          const rEl = document.getElementById("fov-rem");
          if (rEl) rEl.textContent = rem;
          if (rem <= 0) {
            tm.markCorrect(1);
            const t = setTimeout(nextField, 220);
            addCleanup(() => clearTimeout(t));
          } else {
            SFX.tap();
          }
        } else {
          tm.markWrong();
          btn.classList.add("miss");
          setTimeout(() => btn.classList.remove("miss"), 300);
        }
      });
    }
    nextField();
  }

  // =========================================================================
  // 11. MAVİ NOKTA (Metin Üzerinde Hızlanan Mavi Nokta Göz Takibi)
  // =========================================================================
  function runBlueDot(drill, cfg, body) {
    const books = window.RP_CORE.getAllBooks();
    const book = books.find(b => b.id === cfg.bookId) || books[0];
    const words = book.text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
    const tm = createTimedSession(drill, cfg, body, { upEvery: 1, subPrompt: "Mavi noktayı geri dönmeden takip ederek oku" });

    let wpm = 220 + (cfg.startLevel - 1) * 40;
    let wIdx = 0;
    let timerId = null;
    let accelId = null;

    tm.stage.innerHTML = `
      <div class="reading-paper" id="bd-paper" style="font-size:${window.RP_CORE.getState().settings.fontSize}px;">
        <div class="blue-dot-cursor" id="bd-dot" style="left:16px;top:24px;"></div>
        <div id="bd-text">${words.map((w, i) => `<span data-i="${i}">${escapeHtml(w)}</span>`).join(" ")}</div>
      </div>
      <div class="row mt-12">
        <button class="btn btn-secondary" id="bd-slower" style="flex:1;">- Yavaşlat</button>
        <div class="pill" style="padding:10px 14px;background:var(--bg-card);border:1px solid var(--border);border-radius:10px;font-weight:800;" id="bd-wpm">${wpm} KDK</div>
        <button class="btn btn-secondary" id="bd-faster" style="flex:1;">+ Hızlandır</button>
      </div>`;

    const paper = document.getElementById("bd-paper");
    const dot = document.getElementById("bd-dot");
    const spans = paper.querySelectorAll("#bd-text span");

    function step() {
      if (tm.isEnded()) return;
      if (wIdx >= spans.length) wIdx = 0;
      const sp = spans[wIdx];
      const left = sp.offsetLeft + sp.offsetWidth / 2;
      const top = sp.offsetTop + sp.offsetHeight / 2;
      dot.style.left = left + "px";
      dot.style.top = top + "px";
      if (top > paper.scrollTop + paper.clientHeight - 50 || top < paper.scrollTop + 20) {
        paper.scrollTop = Math.max(0, top - 80);
      }
      wIdx += 2;
      timerId = setTimeout(step, (60000 / wpm) * 2);
    }

    // Her 12 saniyede otomatik hızlanma + seviye artışı
    accelId = setInterval(() => {
      if (tm.isEnded()) return;
      wpm = Math.min(900, wpm + 30);
      const wEl = document.getElementById("bd-wpm");
      if (wEl) wEl.textContent = `${wpm} KDK`;
      tm.markCorrect(1);
    }, 12000);

    addCleanup(() => { clearTimeout(timerId); clearInterval(accelId); });
    step();

    document.getElementById("bd-slower").addEventListener("click", () => {
      wpm = Math.max(120, wpm - 30);
      document.getElementById("bd-wpm").textContent = `${wpm} KDK`;
    });
    document.getElementById("bd-faster").addEventListener("click", () => {
      wpm = Math.min(950, wpm + 30);
      document.getElementById("bd-wpm").textContent = `${wpm} KDK`;
    });
  }

  // =========================================================================
  // 12. KELİME ZİNCİRİ (Satır Boyunca Akan Zincirde Hedef Kelimeyi Yakala!)
  // =========================================================================
  function runWordChain(drill, cfg, body) {
    const tm = createTimedSession(drill, cfg, body, { upEvery: 2, subPrompt: "Hedef kelime yandığı anda YAKALA'ya dokun" });
    const pool = window.RP_DATA.GRID_SEARCH_WORDS;
    let target = "";
    let slots = [];
    let curIdx = -1;
    let tappedCur = false;
    let timerId = null;

    function buildChain() {
      target = pool[Math.floor(Math.random() * pool.length)];
      const others = shuffle(pool.filter(w => w !== target)).slice(0, 12);
      slots = [];
      for (let i = 0; i < 12; i++) slots.push(others[i % others.length]);
      // 3 rastgele pozisyona hedef kelimeyi koy
      shuffle([0,1,2,3,4,5,6,7,8,9,10,11]).slice(0, 3).forEach(pos => { slots[pos] = target; });
      curIdx = -1;
      tm.setSub(`Hedef Kelime: <strong style="color:var(--accent);font-size:18px;">${target}</strong>`);

      const rows = [slots.slice(0, 3), slots.slice(3, 6), slots.slice(6, 9), slots.slice(9, 12)];
      tm.stage.innerHTML = `
        <div class="chain-stage" id="wc-stage">
          ${rows.map((r, ri) => `
            <div class="chain-line">
              ${r.map((w, ci) => `<span class="chain-word" data-i="${ri * 3 + ci}">${w}</span>`).join("")}
            </div>
          `).join("")}
        </div>
        <button class="btn btn-primary btn-block" id="wc-catch" style="padding:17px;font-size:17px;margin-top:auto;">YAKALA! (${target})</button>`;

      document.getElementById("wc-catch").addEventListener("click", () => {
        if (tm.isEnded() || curIdx < 0 || tappedCur) return;
        tappedCur = true;
        if (slots[curIdx] === target) {
          tm.markCorrect(1);
        } else {
          tm.markWrong();
        }
      });
    }

    function tick() {
      if (tm.isEnded()) return;
      curIdx++;
      tappedCur = false;
      if (curIdx >= 12) {
        buildChain();
        curIdx = 0;
      }
      tm.stage.querySelectorAll(".chain-word").forEach((el, i) => el.classList.toggle("active", i === curIdx));
      const ms = Math.max(200, 620 - tm.getLevel() * 44);
      timerId = setTimeout(tick, ms);
    }

    addCleanup(() => clearTimeout(timerId));
    buildChain();
    tick();
  }

  // =========================================================================
  // 13. OKUMANIN DEĞERLENDİRİLMESİ (Kronometreli Okuma + 4 Anlama Sorusu)
  // =========================================================================
  function runReadEval(drill, cfg, body) {
    const books = window.RP_CORE.getAllBooks();
    const book = books.find(b => b.id === cfg.bookId) || books[0];
    const words = book.text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
    const hasQuiz = Array.isArray(book.questions) && book.questions.length > 0;
    const startTs = performance.now();

    body.innerHTML = `
      <div class="row-between card" style="padding:10px 14px;margin-bottom:10px;">
        <span class="text-sm text-muted"><strong>${escapeHtml(book.title)}</strong> (${words.length} kelime)</span>
        <span style="font-weight:800;color:var(--accent);font-variant-numeric:tabular-nums;" id="re-clock">00:00</span>
      </div>
      <div class="reading-paper" style="font-size:${window.RP_CORE.getState().settings.fontSize}px;flex:1;max-height:none;">
        ${book.text.split(/\n\n+/).map(p => `<p style="margin:0 0 14px;">${escapeHtml(p.trim())}</p>`).join("")}
      </div>
      <button class="btn btn-success btn-block mt-12" id="re-finish" style="padding:15px;font-size:16px;">Okumayı Bitirdim ✓</button>
    `;

    const tId = setInterval(() => {
      const el = document.getElementById("re-clock");
      if (el) el.textContent = fmtClock((performance.now() - startTs) / 1000);
    }, 200);
    addCleanup(() => clearInterval(tId));

    document.getElementById("re-finish").addEventListener("click", () => {
      clearInterval(tId);
      const sec = Math.max(2, (performance.now() - startTs) / 1000);
      const rawWpm = Math.round((words.length / sec) * 60);
      SFX.ok();
      if (!hasQuiz) {
        finishEval(book, rawWpm, 100, sec, body);
        return;
      }
      let qIdx = 0, ok = 0;
      function showQ() {
        const q = book.questions[qIdx];
        body.innerHTML = `
          <div class="card">
            <div class="text-sm text-muted">Anlama Sorusu ${qIdx + 1} / ${book.questions.length}</div>
            <div style="font-size:17px;font-weight:800;margin:8px 0 14px;">${escapeHtml(q.q)}</div>
            ${q.options.map((o, i) => `<button class="quiz-option" data-i="${i}">${escapeHtml(o)}</button>`).join("")}
          </div>`;
        let locked = false;
        body.querySelectorAll(".quiz-option").forEach(btn => {
          btn.addEventListener("click", () => {
            if (locked) return;
            locked = true;
            if (parseInt(btn.dataset.i, 10) === q.answer) {
              SFX.ok(); btn.classList.add("correct"); ok++;
            } else {
              SFX.err(); NativeBridge.vibrate(32, true);
              btn.classList.add("wrong");
              body.querySelectorAll(".quiz-option")[q.answer].classList.add("correct");
            }
            const t = setTimeout(() => {
              qIdx++;
              if (qIdx >= book.questions.length) finishEval(book, rawWpm, Math.round((ok / book.questions.length) * 100), sec, body);
              else showQ();
            }, 600);
            addCleanup(() => clearTimeout(t));
          });
        });
      }
      showQ();
    });
  }

  function finishEval(book, rawWpm, comp, sec, body) {
    const eff = Math.round(rawWpm * (comp / 100));
    window.RP_CORE.recordReadingEval({ title: book.title, rawWpm, comprehension: comp, effectiveWpm: eff, durationSec: sec });
    SFX.win();
    const hasNext = workoutQueue && workoutQueue.idx + 1 < workoutQueue.steps.length;
    body.innerHTML = `
      <div class="result-hero">
        <div class="result-badge">OKUMA DEĞERLENDİRMESİ</div>
        <div class="result-score">${eff} KDK</div>
        <div class="text-sm text-muted mt-8">Efektif Okuma Hızı (Ham Hız × Anlama)</div>
      </div>
      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-val">${rawWpm}</div><div class="kpi-lbl">Ham KDK</div></div>
        <div class="kpi-card"><div class="kpi-val" style="color:var(--success);">${comp}%</div><div class="kpi-lbl">Anlama</div></div>
        <div class="kpi-card"><div class="kpi-val">${sec.toFixed(0)}s</div><div class="kpi-lbl">Süre</div></div>
      </div>
      <div style="margin-top:auto;display:flex;flex-direction:column;gap:10px;">
        ${hasNext ? `<button class="btn btn-success btn-block" id="btn-next-wk">Sonraki Egzersiz →</button>` : ""}
        <button class="btn btn-primary btn-block" id="btn-again-ev">Başka Metinle Ölç</button>
        <button class="btn btn-secondary btn-block" id="btn-close-ev">Kapat</button>
      </div>`;
    if (hasNext) {
      document.getElementById("btn-next-wk").addEventListener("click", () => {
        workoutQueue.idx += 1;
        const step = workoutQueue.steps[workoutQueue.idx];
        launchDrill(step.drillId, { fromWorkout: true, forcedSec: step.sec });
      });
    }
    document.getElementById("btn-again-ev").addEventListener("click", () => launchDrill("read_eval"));
    document.getElementById("btn-close-ev").addEventListener("click", closeOverlay);
  }

  // =========================================================================
  // 14. OKUMA HIZLANDIRICI (RSVP ORP / Kılavuz / Biyonik + Süre İçinde Hızlanma!)
  // =========================================================================
  function getOrp(w) {
    const l = w.length;
    return l <= 1 ? 0 : l <= 5 ? 1 : l <= 9 ? 2 : l <= 13 ? 3 : 4;
  }

  function runReadAccel(drill, cfg, body) {
    const books = window.RP_CORE.getAllBooks();
    const book = books.find(b => b.id === cfg.bookId) || books[0];
    const words = book.text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
    const tm = createTimedSession(drill, cfg, body, { upEvery: 1, subPrompt: "Hız her 15 saniyede otomatik artar" });

    let mode = cfg.accelMode || "rsvp";
    let wpm = Math.max(180, window.RP_CORE.getState().settings.readerWpm + (cfg.startLevel - 1) * 35);
    let idx = 0;
    let paused = false;
    let playTimer = null;

    function renderMode() {
      clearTimeout(playTimer);
      if (mode === "rsvp") {
        tm.stage.innerHTML = `
          <div class="rsvp-box">
            <div class="rsvp-guides"></div>
            <div class="rsvp-word-display" id="ra-word"></div>
          </div>
          <div class="row-between card" style="padding:10px 14px;">
            <span class="text-sm text-muted" id="ra-pos">0 / ${words.length} kelime</span>
            <strong style="color:var(--accent);" id="ra-wpm">${wpm} KDK</strong>
          </div>
          <div class="row mt-12">
            <button class="btn btn-secondary" id="ra-slow" style="flex:1;">-25</button>
            <button class="btn btn-primary" id="ra-toggle" style="flex:2;">❚❚ Duraklat</button>
            <button class="btn btn-secondary" id="ra-fast" style="flex:1;">+25</button>
          </div>`;
        const tick = () => {
          if (tm.isEnded() || paused) return;
          if (idx >= words.length) idx = 0;
          const w = words[idx++];
          const oi = getOrp(w);
          const el = document.getElementById("ra-word");
          if (el) el.innerHTML = `<span class="rsvp-pre">${escapeHtml(w.slice(0, oi))}</span><span class="rsvp-orp">${escapeHtml(w[oi] || "")}</span><span class="rsvp-post">${escapeHtml(w.slice(oi + 1))}</span>`;
          const p = document.getElementById("ra-pos");
          if (p) p.textContent = `${idx} / ${words.length} kelime`;
          let delay = 60000 / wpm;
          if (/[.!?]$/.test(w)) delay *= 1.6;
          playTimer = setTimeout(tick, delay);
        };
        tick();
        document.getElementById("ra-toggle").addEventListener("click", (e) => {
          paused = !paused;
          e.target.textContent = paused ? "▶ Devam Et" : "❚❚ Duraklat";
          if (!paused) tick();
        });
        document.getElementById("ra-slow").addEventListener("click", () => { wpm = Math.max(120, wpm - 25); document.getElementById("ra-wpm").textContent = `${wpm} KDK`; });
        document.getElementById("ra-fast").addEventListener("click", () => { wpm = Math.min(1100, wpm + 25); document.getElementById("ra-wpm").textContent = `${wpm} KDK`; });
      } else if (mode === "pacer") {
        tm.stage.innerHTML = `
          <div class="reading-paper" id="ra-paper" style="font-size:${window.RP_CORE.getState().settings.fontSize}px;flex:1;">
            ${words.map((w, i) => `<span class="pacer-word" data-i="${i}">${escapeHtml(w)}</span>`).join(" ")}
          </div>
          <div class="row-between mt-8"><span class="text-sm text-muted">Kılavuz Hızı</span><strong style="color:var(--accent);" id="ra-wpm">${wpm} KDK</strong></div>`;
        const spans = tm.stage.querySelectorAll(".pacer-word");
        const tick = () => {
          if (tm.isEnded() || paused) return;
          if (idx >= spans.length) idx = 0;
          spans.forEach((s, i) => { s.classList.toggle("active", i >= idx && i < idx + 2); s.classList.toggle("past", i < idx); });
          if (spans[idx]) spans[idx].scrollIntoView({ block: "center", behavior: "smooth" });
          idx += 2;
          playTimer = setTimeout(tick, (60000 / wpm) * 2);
        };
        tick();
      } else {
        const html = book.text.split(/\n\n+/).map(p => `<p style="margin:0 0 14px;">${p.trim().split(/\s+/).map(w => {
          const bl = w.length <= 2 ? 1 : Math.ceil(w.length * 0.45);
          return `<span class="bionic-b">${escapeHtml(w.slice(0, bl))}</span><span class="bionic-rest">${escapeHtml(w.slice(bl))}</span>`;
        }).join(" ")}</p>`).join("");
        tm.stage.innerHTML = `<div class="reading-paper" style="font-family:var(--font-sans);font-size:${window.RP_CORE.getState().settings.fontSize}px;flex:1;max-height:none;">${html}</div>`;
      }
    }

    const accelId = setInterval(() => {
      if (tm.isEnded() || paused) return;
      wpm = Math.min(1100, wpm + 25);
      const el = document.getElementById("ra-wpm");
      if (el) el.textContent = `${wpm} KDK`;
      tm.markCorrect(1);
    }, 15000);

    addCleanup(() => { clearTimeout(playTimer); clearInterval(accelId); });
    renderMode();
  }

  // =========================================================================
  // 15. METİNDE ARA (Gerçek Türkçe Metinde Hedef Kelimeyi Hızla Bul!)
  // =========================================================================
  function runTextSearch(drill, cfg, body) {
    const books = window.RP_CORE.getAllBooks();
    const tm = createTimedSession(drill, cfg, body, { upEvery: 2, subPrompt: "Metnin içinden hedef kelimeye hızla dokun" });

    function nextPassage() {
      if (tm.isEnded()) return;
      const lvl = tm.getLevel();
      const book = books[Math.floor(Math.random() * books.length)];
      const allWords = book.text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
      const sliceLen = Math.min(allWords.length, 38 + lvl * 12);
      const start = Math.floor(Math.random() * Math.max(1, allWords.length - sliceLen));
      const passage = allWords.slice(start, start + sliceLen);

      const clean = w => w.replace(/[.,;:!?""''()]/g, "").toLocaleLowerCase("tr-TR");
      const eligible = passage.map((w, i) => ({ raw: w, norm: clean(w), i })).filter(x => x.norm.length >= (lvl <= 2 ? 4 : 6));
      const pick = eligible[Math.floor(Math.random() * eligible.length)] || { raw: passage[0], norm: clean(passage[0]) };
      const targetNorm = pick.norm;

      tm.setSub(`Metinde bu kelimeyi bul: <strong style="color:var(--accent);font-size:18px;">${escapeHtml(pick.raw.replace(/[.,;:!?""''()]/g, ""))}</strong>`);
      tm.stage.innerHTML = `
        <div class="reading-paper" id="ts-paper" style="font-size:${Math.max(15, window.RP_CORE.getState().settings.fontSize - 1)}px;flex:1;max-height:none;">
          ${passage.map((w, i) => `<span class="search-word-span" data-n="${escapeHtml(clean(w))}" data-i="${i}">${escapeHtml(w)}</span>`).join(" ")}
        </div>`;

      document.getElementById("ts-paper").addEventListener("click", (e) => {
        if (tm.isEnded()) return;
        const sp = e.target.closest(".search-word-span");
        if (!sp) return;
        if (sp.dataset.n === targetNorm) {
          sp.classList.add("hit");
          tm.markCorrect(1);
          const t = setTimeout(nextPassage, 260);
          addCleanup(() => clearTimeout(t));
        } else {
          tm.markWrong();
          sp.classList.add("miss");
          setTimeout(() => sp.classList.remove("miss"), 320);
        }
      });
    }
    nextPassage();
  }

  return { launchDrill, startWorkout, closeOverlay, stopActive };
})();
