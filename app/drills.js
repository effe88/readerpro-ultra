// ReaderPro Ultra v2.1 — 15 Orijinal Egzersiz • 1-20 Sayısal Zorluk Skalası • Süreli & Gerçekten Zorlaşan Motor

window.RP_DRILLS = (() => {
  const { SFX, NativeBridge, shuffle, escapeHtml, fmtClock } = window.RP_CORE;

  const MAX_LEVEL = 20;
  let cleanupFns = [];
  let workoutQueue = null;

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
    launchDrill(first.drillId, { fromWorkout: true, forcedSec: first.sec });
  }

  function launchDrill(drillId, opts = {}) {
    stopActive();
    if (!opts.fromWorkout) workoutQueue = null;
    const drill = window.RP_DATA.DRILLS.find(d => d.id === drillId);
    if (!drill) return;

    const sub = workoutQueue
      ? `${workoutQueue.name} Çalışma (${workoutQueue.idx + 1}/${workoutQueue.steps.length})`
      : "Seviye 1–20 • Süreli & Kademeli Zorlaşan";
    openOverlay(drill.name, drill.timed ? sub : "Okuma Hızı ve Anlama Testi");
    renderSetup(drill, document.getElementById("ov-body"), opts);
  }

  // ---- Her Egzersiz İçin 1-20 Seviye Teknik Önizlemesi ----
  function describeLevel(id, lvl) {
    switch (id) {
      case "anagrams": {
        const len = lvl <= 3 ? "4–5 harf" : lvl <= 6 ? "6–7 harf" : lvl <= 10 ? "8–10 harf" : "11–15 harf";
        const opt = lvl <= 5 ? "4 şık" : lvl <= 11 ? "6 şık (tuzaklı)" : "6 ultra tuzaklı şık";
        const lim = lvl >= 14 ? ` • Soru başı ${(Math.max(2.8, 7 - (lvl - 13) * 0.6)).toFixed(1)} sn` : "";
        return `Seviye ${lvl}: ${len} • ${opt}${lim}`;
      }
      case "schulte": {
        const s = lvl <= 1 ? 3 : lvl <= 2 ? 4 : lvl <= 4 ? 5 : lvl <= 6 ? 6 : lvl <= 8 ? 7 : lvl <= 10 ? 8 : lvl <= 12 ? 7 : lvl <= 14 ? 9 : lvl <= 17 ? 7 : 8;
        const dyn = (lvl >= 11 && lvl <= 12) || lvl >= 18 ? " • Dinamik Karıştırma" : "";
        const gorb = lvl >= 15 ? " • Gorbov Kırmızı-Siyah" : "";
        return `Seviye ${lvl}: ${s}×${s} (${s * s} hücre)${gorb}${dyn}`;
      }
      case "letter_find": {
        const s = Math.min(12, 4 + Math.ceil(lvl * 0.42));
        const t = lvl >= 16 ? 3 : lvl >= 10 ? 2 : 1;
        return `Seviye ${lvl}: ${s}×${s} (${s * s} harf) • ${t} hedef harf${lvl >= 6 ? " • Benzer çeldirici" : ""}`;
      }
      case "number_search": {
        const s = lvl <= 1 ? 3 : lvl <= 3 ? 4 : lvl <= 6 ? 5 : lvl <= 11 ? 6 : 7;
        const d = lvl <= 1 ? 2 : lvl <= 3 ? 2 : lvl <= 5 ? 3 : lvl <= 7 ? 4 : lvl <= 10 ? 5 : lvl <= 14 ? 6 : 7;
        return `Seviye ${lvl}: ${s}×${s} tablo • ${d} haneli${lvl >= 8 ? " transpozisyon tuzaklı" : ""} sayılar`;
      }
      case "even_odd": {
        const s = lvl <= 1 ? 3 : lvl <= 3 ? 4 : lvl <= 6 ? 5 : lvl <= 10 ? 6 : lvl <= 14 ? 7 : 8;
        const ord = lvl >= 9 ? " • Küçükten büyüğe sıralı" : "";
        const alt = lvl >= 15 ? " • Dönüşümlü Çift↔Tek" : "";
        return `Seviye ${lvl}: ${s}×${s} tablo${ord}${alt}`;
      }
      case "remember_num": {
        const rev = lvl >= 15;
        const dig = rev ? Math.min(14, 7 + (lvl - 14)) : Math.min(15, 3 + lvl);
        const ms = Math.max(600, 1750 - lvl * 55);
        return `Seviye ${lvl}: ${dig} hane • ${ms} ms${rev ? " • TERSİNDEN GİR!" : ""}`;
      }
      case "fast_words": {
        const ms = Math.max(65, 540 - lvl * 25);
        const type = lvl <= 3 ? "1 kelime" : lvl <= 9 ? "3 kelime" : "4–5 kelimelik cümle (6 şık)";
        return `Seviye ${lvl}: ${ms} ms flaş • ${type}`;
      }
      case "search_words": {
        const s = Math.min(10, 4 + Math.ceil(lvl * 0.32));
        const dirs = lvl <= 2 ? "Yatay" : lvl <= 4 ? "Yatay+Dikey" : lvl <= 7 ? "+Çapraz" : "8 Yön (Ters dahil!)";
        return `Seviye ${lvl}: ${s}×${s} bulmaca • ${dirs}`;
      }
      case "word_pairs": {
        const c = Math.min(14, 4 + Math.floor((lvl - 1) / 2) * 2);
        return `Seviye ${lvl}: ${c} çift${lvl >= 10 ? " • 10–15 harf tek harf tuzaklı" : ""}`;
      }
      case "fov": {
        const cnt = Math.min(44, 8 + lvl * 2);
        const odd = lvl <= 4 ? 2 : lvl <= 9 ? 3 : lvl <= 14 ? 4 : 5;
        const shift = lvl >= 11 ? " • Hareketli alan" : "";
        return `Seviye ${lvl}: ${cnt} harf • ${odd} hedef${shift}`;
      }
      case "blue_dot": {
        const wpm = 180 + (lvl - 1) * 56;
        return `Seviye ${lvl}: ${wpm} KDK başlangıç • Süre içinde hızlanır`;
      }
      case "word_chain": {
        const ms = Math.max(115, 620 - (lvl - 1) * 26);
        const t = lvl >= 15 ? "2 hedef kelime + tuzaklar" : lvl >= 9 ? "Benzer harf tuzaklı" : "Standart zincir";
        return `Seviye ${lvl}: ${ms} ms/kelime • ${t}`;
      }
      case "read_accel": {
        const wpm = 200 + (lvl - 1) * 60;
        return `Seviye ${lvl}: ${wpm} KDK başlangıç • Otomatik ivmelenir`;
      }
      case "text_search": {
        const wc = Math.min(260, 35 + lvl * 12);
        const tg = lvl <= 3 ? 1 : lvl <= 7 ? 2 : lvl <= 11 ? 3 : lvl <= 15 ? 4 : 5;
        return `Seviye ${lvl}: ~${wc} kelimelik metinde ${tg} hedef kelime`;
      }
      default:
        return `Seviye ${lvl}`;
    }
  }

  // ---- Sade Başlangıç Ekranı (1–20 Sayısal Seviye + 30/60/90/120/180 sn Süre) ----
  function renderSetup(drill, body, opts) {
    const st = window.RP_CORE.getState();
    const prevStat = st.drillStats[drill.id];
    const cfg = {
      durationSec: opts.forcedSec || st.settings.defaultDurationSec || 60,
      startLevel: Math.min(MAX_LEVEL, Math.max(1, (prevStat && prevStat.bestLevel) ? Math.min(prevStat.bestLevel, 10) : 1)),
      mode: "normal",
      rule: "even",
      pairMode: "same",
      accelMode: "rsvp",
      bookId: window.RP_CORE.getAllBooks()[0].id
    };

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
          <button class="opt-pill selected" data-val="even">Çift Sayılar</button>
          <button class="opt-pill" data-val="odd">Tek Sayılar</button>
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
            <div class="text-sm text-muted" style="margin-top:3px;">${escapeHtml(drill.shortDesc)}</div>
          </div>
        </div>
        ${st.settings.showTips ? `<div class="mt-12" style="padding:9px 11px;border-radius:10px;background:var(--accent-soft);font-size:12.5px;"><strong>İpucu:</strong> ${escapeHtml(drill.tip)}</div>` : ""}
      </div>

      ${drill.timed ? `
      <div class="card">
        <div style="font-size:13.5px;font-weight:700;">Süre</div>
        <div class="option-pills" data-cfg="durationSec">
          ${window.RP_DATA.DURATION_OPTIONS.map(s =>
            `<button class="opt-pill ${cfg.durationSec === s ? "selected" : ""}" data-val="${s}">${s} sn</button>`
          ).join("")}
        </div>

        <div class="mt-12 row-between">
          <span style="font-size:13.5px;font-weight:700;">Zorluk Seviyesi (1–20)</span>
          <span class="text-sm text-muted">Doğru yaptıkça otomatik artar</span>
        </div>
        <div class="level-grid-20" id="cfg-lvl-grid">
          ${Array.from({ length: MAX_LEVEL }, (_, i) => i + 1).map(n =>
            `<button class="lvl-btn ${cfg.startLevel === n ? "selected" : ""} ${n >= 15 ? "extreme" : ""}" data-lvl="${n}">${n}</button>`
          ).join("")}
        </div>
        <div class="lvl-preview" id="cfg-lvl-preview">${escapeHtml(describeLevel(drill.id, cfg.startLevel))}</div>
        ${extraHtml}
      </div>` : (extraHtml ? `<div class="card">${extraHtml}</div>` : "")}

      <div style="margin-top:auto;padding-top:10px;">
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

    const lvlGrid = document.getElementById("cfg-lvl-grid");
    if (lvlGrid) {
      lvlGrid.addEventListener("click", e => {
        const b = e.target.closest(".lvl-btn");
        if (!b) return;
        SFX.tap();
        cfg.startLevel = parseInt(b.dataset.lvl, 10);
        lvlGrid.querySelectorAll(".lvl-btn").forEach(x => x.classList.remove("selected"));
        b.classList.add("selected");
        document.getElementById("cfg-lvl-preview").textContent = describeLevel(drill.id, cfg.startLevel);
      });
    }

    document.getElementById("btn-start-drill").addEventListener("click", () => {
      const bk = document.getElementById("cfg-book");
      if (bk) cfg.bookId = bk.value;
      SFX.ok();
      startEngine(drill, cfg, body);
    });
  }

  // ---- ORTAK SÜRELİ + 1-20 DİNAMİK ZORLAŞMA MOTORU ----
  function createTimedSession(drill, cfg, body, { upEvery = 2, subPrompt = "" }) {
    const totalSec = cfg.durationSec || 60;
    let remaining = totalSec;
    let level = Math.min(MAX_LEVEL, Math.max(1, cfg.startLevel || 1));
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
        <div class="hud-box"><div class="hud-label">Seviye</div><div class="hud-val" id="tm-lvl">${level} / 20</div></div>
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
      barEl.style.width = Math.max(0, (remaining / totalSec) * 100) + "%";
      if (remaining <= 10) barEl.classList.add("low");
      if (remaining <= 0) api.finish();
    }, 150);
    addCleanup(() => clearInterval(intervalId));

    const api = {
      stage: stageEl,
      getLevel: () => level,
      isEnded: () => ended,
      setSub: (html) => { const el = document.getElementById("tm-sub"); if (el) el.innerHTML = html; },
      markCorrect(stepWeight = 1) {
        if (ended) return false;
        correct += stepWeight;
        okEl.textContent = correct;
        streakOk += 1;
        streakErr = 0;
        let leveledUp = false;
        if (streakOk >= upEvery) {
          streakOk = 0;
          if (level < MAX_LEVEL) {
            level += 1;
            maxLevel = Math.max(maxLevel, level);
            leveledUp = true;
            SFX.levelUp();
            lvlEl.textContent = `${level} ↑`;
            lvlEl.classList.add("up");
            setTimeout(() => {
              if (!ended) { lvlEl.textContent = `${level} / 20`; lvlEl.classList.remove("up"); }
            }, 850);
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
          lvlEl.textContent = `${level} / 20`;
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
          extraLabel: customHeadline || `Seviye ${maxLevel} • ${correct} doğru`
        });
        renderTimedResult(drill, body, {
          headline: customHeadline || `${correct} Doğru`,
          sub: `${Math.round(elapsedSec)} sn • Ulaşılan en yüksek seviye: ${maxLevel} / 20`,
          maxLevel,
          errors,
          acc: saved.acc,
          isRecord: saved.isNewRecord
        });
      }
    };
    return api;
  }

  function renderTimedResult(drill, body, { headline, sub, maxLevel, errors, acc, isRecord }) {
    const hasNext = workoutQueue && workoutQueue.idx + 1 < workoutQueue.steps.length;
    body.innerHTML = `
      <div class="result-hero">
        <div class="result-badge">${isRecord ? "YENİ REKOR" : "SÜRE DOLDU • TAMAMLANDI"}</div>
        <div class="result-score">${escapeHtml(headline)}</div>
        <div class="text-sm text-muted mt-8">${escapeHtml(sub)}</div>
      </div>
      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-val" style="color:var(--accent);">${maxLevel}/20</div><div class="kpi-lbl">Maks Seviye</div></div>
        <div class="kpi-card"><div class="kpi-val" style="color:var(--success);">${acc}%</div><div class="kpi-lbl">Doğruluk</div></div>
        <div class="kpi-card"><div class="kpi-val">${errors}</div><div class="kpi-lbl">Hata</div></div>
      </div>
      <div style="margin-top:auto;display:flex;flex-direction:column;gap:10px;">
        ${hasNext ? `<button class="btn btn-success btn-block" id="btn-next-wk">Sonraki Egzersiz (${workoutQueue.idx + 2}/${workoutQueue.steps.length}) →</button>` : ""}
        <button class="btn btn-primary btn-block" id="btn-again">Tekrar Yap</button>
        <button class="btn btn-secondary btn-block" id="btn-close-res">Kapat</button>
      </div>`;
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
  // 1. ANAGRAMLAR (1–20: 4 harften 15 harfe + 6 tuzaklı şık + Sv.14+ mikro süre!)
  // =========================================================================
  function scrambleWord(word) {
    const chars = word.split("");
    for (let t = 0; t < 12; t++) {
      const sh = shuffle(chars).join("");
      if (sh !== word && sh[0] !== word[0]) return sh;
    }
    return chars.reverse().join("");
  }

  function mutateFakeWord(word) {
    // 1-2 harfi değiştirilmiş ya da yer değiştirmiş sinsi tuzak kelime
    const arr = word.split("");
    const vowels = "AEIİOÖUÜ";
    const cons = "BCÇDFGĞHJKLMNPRSŞTVYZ";
    if (Math.random() < 0.5 && arr.length >= 6) {
      const i = 1 + Math.floor(Math.random() * (arr.length - 3));
      const tmp = arr[i]; arr[i] = arr[i + 1]; arr[i + 1] = tmp;
    } else {
      const i = 1 + Math.floor(Math.random() * (arr.length - 2));
      const pool = vowels.includes(arr[i]) ? vowels : cons;
      arr[i] = pool[Math.floor(Math.random() * pool.length)];
    }
    return arr.join("");
  }

  function runAnagrams(drill, cfg, body) {
    const tm = createTimedSession(drill, cfg, body, { upEvery: 2, subPrompt: "Karışık harflerden doğru kelimeyi seç" });
    let qTimer = null;

    function nextQ() {
      clearTimeout(qTimer);
      if (tm.isEnded()) return;
      const lvl = tm.getLevel();
      const [minL, maxL] = lvl <= 3 ? [4, 5] : lvl <= 6 ? [6, 7] : lvl <= 10 ? [8, 10] : lvl <= 14 ? [10, 13] : [11, 15];
      let pool = window.RP_DATA.ANAGRAM_WORDS.filter(w => w.length >= minL && w.length <= maxL);
      if (pool.length < 6) pool = window.RP_DATA.ANAGRAM_WORDS.filter(w => w.length >= minL);

      const target = pool[Math.floor(Math.random() * pool.length)];
      const scrambled = scrambleWord(target);
      const optCount = lvl <= 5 ? 4 : 6;

      const optSet = new Set([target]);
      // Sv.11+ yüksek seviyede 2-3 tane 1-harf tuzaklı sahte şık ekle ki tahmini imkânsız olsun!
      const fakeQuota = lvl >= 15 ? 3 : lvl >= 11 ? 2 : 0;
      let g = 0;
      while (optSet.size < 1 + fakeQuota && g++ < 40) {
        const f = mutateFakeWord(target);
        if (f !== target) optSet.add(f);
      }
      for (const cand of shuffle(pool.filter(w => w !== target))) {
        if (optSet.size >= optCount) break;
        optSet.add(cand);
      }
      const opts = shuffle(Array.from(optSet));
      const perQSec = lvl >= 14 ? Math.max(2.8, 7.0 - (lvl - 13) * 0.6) : 0;
      tm.setSub(perQSec > 0 ? `Hız Baskısı: <strong>${perQSec.toFixed(1)} sn</strong> içinde çöz!` : `${target.length} harfli anagramı çöz`);

      const fs = target.length >= 12 ? "22px" : target.length >= 9 ? "27px" : "33px";
      tm.stage.innerHTML = `
        <div class="flash-stage" style="min-height:118px;padding:14px;">
          <div class="big-display" style="color:var(--accent);font-size:${fs};letter-spacing:0.1em;">${scrambled}</div>
        </div>
        <div style="display:grid;grid-template-columns:${optCount >= 6 ? 'repeat(2,1fr)' : '1fr'};gap:8px;">
          ${opts.map(o => `<button class="quiz-option" style="margin:0;padding:12px 10px;font-size:${optCount >= 6 ? '13px' : '15px'};text-align:center;" data-w="${o}">${o}</button>`).join("")}
        </div>`;

      let locked = false;
      if (perQSec > 0) {
        qTimer = setTimeout(() => {
          if (locked || tm.isEnded()) return;
          locked = true;
          tm.markWrong();
          nextQ();
        }, perQSec * 1000);
        addCleanup(() => clearTimeout(qTimer));
      }

      tm.stage.querySelectorAll(".quiz-option").forEach(btn => {
        btn.addEventListener("click", () => {
          if (locked || tm.isEnded()) return;
          locked = true;
          clearTimeout(qTimer);
          if (btn.dataset.w === target) {
            btn.classList.add("correct");
            tm.markCorrect(1);
            const t = setTimeout(nextQ, 200); addCleanup(() => clearTimeout(t));
          } else {
            btn.classList.add("wrong");
            tm.stage.querySelectorAll(".quiz-option").forEach(b => { if (b.dataset.w === target) b.classList.add("correct"); });
            tm.markWrong();
            const t = setTimeout(nextQ, 520); addCleanup(() => clearTimeout(t));
          }
        });
      });
    }
    nextQ();
  }

  // =========================================================================
  // 2. SCHULTE TABLOSU (1–20: 3×3'ten 9×9'a + Dinamik Karıştırma + 8×8 Gorbov!)
  // =========================================================================
  function runSchulte(drill, cfg, body) {
    const tm = createTimedSession(drill, cfg, body, { upEvery: 1, subPrompt: "Ortadaki kırmızı halkadan gözünü ayırma" });

    function nextBoard() {
      if (tm.isEnded()) return;
      const lvl = tm.getLevel();
      const size = lvl <= 1 ? 3 : lvl <= 2 ? 4 : lvl <= 4 ? 5 : lvl <= 6 ? 6 : lvl <= 8 ? 7 : lvl <= 10 ? 8 : lvl <= 12 ? 7 : lvl <= 14 ? 9 : lvl <= 17 ? 7 : 8;
      const dynamicShuffle = (lvl >= 11 && lvl <= 12) || lvl >= 18;
      const effectiveMode = lvl >= 15 ? "gorbov" : cfg.mode;
      const total = size * size;
      let seq = [];

      if (effectiveMode === "letters") {
        const ls = [];
        const abc = window.RP_DATA.TR_ALPHABET;
        for (let i = 0; i < total; i++) {
          const lbl = i < abc.length ? abc[i] : abc[Math.floor(i / abc.length) - 1] + abc[i % abc.length];
          ls.push({ key: `L${i}`, label: lbl, cls: "" });
        }
        seq = ls;
      } else if (effectiveMode === "gorbov") {
        const bCount = Math.ceil(total / 2), rCount = total - bCount;
        for (let i = 0; i < bCount; i++) {
          seq.push({ key: `B${i + 1}`, label: String(i + 1), cls: "", tag: `Siyah ${i + 1}` });
          if (i < rCount) seq.push({ key: `R${rCount - i}`, label: String(rCount - i), cls: "gorbov-red", tag: `Kırmızı ${rCount - i}` });
        }
      } else {
        const arr = Array.from({ length: total }, (_, i) => i + 1);
        if (effectiveMode === "reverse") arr.reverse();
        seq = arr.map(n => ({ key: String(n), label: String(n), cls: "" }));
      }

      let cells = shuffle(seq);
      let idx = 0;
      const fs = size <= 3 ? "28px" : size === 4 ? "24px" : size === 5 ? "20px" : size === 6 ? "16px" : size === 7 ? "14px" : size === 8 ? "12px" : "10.5px";
      const gap = size >= 8 ? "3px" : "5px";

      function draw() {
        tm.setSub(`Hedef: <strong style="color:var(--accent);font-size:16px;" id="sc-next">${seq[idx].tag || seq[idx].label}</strong> • ${size}×${size}${dynamicShuffle ? " • Karışan" : ""}`);
        tm.stage.innerHTML = `
          <div class="board-wrap">
            <div class="center-dot"></div>
            <div class="schulte-grid" id="sc-grid" style="grid-template-columns:repeat(${size},1fr);gap:${gap};">
              ${cells.map(c => {
                const done = !dynamicShuffle && seq.findIndex(s => s.key === c.key) < idx;
                return `<button class="grid-cell ${c.cls} ${done ? 'hit-fade' : ''}" data-k="${c.key}" style="font-size:${fs};border-radius:${size >= 8 ? '6px' : '9px'};">${c.label}</button>`;
              }).join("")}
            </div>
          </div>`;

        document.getElementById("sc-grid").addEventListener("click", (e) => {
          if (tm.isEnded()) return;
          const btn = e.target.closest(".grid-cell");
          if (!btn) return;
          if (btn.dataset.k === seq[idx].key) {
            SFX.tap();
            idx++;
            if (idx >= seq.length) {
              tm.markCorrect(1);
              const t = setTimeout(nextBoard, 200); addCleanup(() => clearTimeout(t));
              return;
            }
            if (dynamicShuffle) {
              cells = shuffle(cells);
              draw();
            } else {
              btn.classList.add("hit-fade");
              const nx = document.getElementById("sc-next");
              if (nx) nx.textContent = seq[idx].tag || seq[idx].label;
            }
          } else {
            tm.markWrong();
            btn.classList.remove("miss"); void btn.offsetWidth; btn.classList.add("miss");
          }
        });
      }
      draw();
    }
    nextBoard();
  }

  // =========================================================================
  // 3. HARF BULMA (1–20: 5×5 → 12×12 (144 harf!) + 1→3 Hedef Harf + Ultra Benzer)
  // =========================================================================
  function runLetterFind(drill, cfg, body) {
    const tm = createTimedSession(drill, cfg, body, { upEvery: 1, subPrompt: "Hedef harflerin tümünü bul" });
    const confGroups = [
      ["O", "Ö", "C", "Ç", "G", "Ğ", "D", "U", "Ü"],
      ["E", "F", "B", "P", "R", "H", "L", "T"],
      ["S", "Ş", "Z", "C", "Ç", "G", "B", "E"],
      ["I", "İ", "L", "T", "H", "J", "N", "M"],
      ["M", "N", "H", "K", "V", "Y", "A", "R"]
    ];

    function nextBoard() {
      if (tm.isEnded()) return;
      const lvl = tm.getLevel();
      const size = Math.min(12, 4 + Math.ceil(lvl * 0.42));
      const total = size * size;
      const targetKinds = lvl >= 16 ? 3 : lvl >= 10 ? 2 : 1;

      const group = lvl >= 5 ? shuffle(confGroups[Math.floor(Math.random() * confGroups.length)]) : shuffle(window.RP_DATA.TR_ALPHABET);
      const targets = new Set(group.slice(0, targetKinds));
      const distractors = group.slice(targetKinds);
      const targetTotal = Math.max(4, Math.min(18, Math.round(total * 0.13)));

      const cells = [];
      const tArr = Array.from(targets);
      for (let i = 0; i < targetTotal; i++) cells.push(tArr[i % tArr.length]);
      while (cells.length < total) cells.push(distractors[Math.floor(Math.random() * distractors.length)]);
      const board = shuffle(cells);
      let rem = targetTotal;

      tm.setSub(`Hedef: <strong style="color:var(--accent);font-size:17px;">${tArr.join(" ve ")}</strong> • Kalan: <strong id="lf-rem">${rem}</strong> (${size}×${size})`);
      const fs = size <= 6 ? "20px" : size <= 8 ? "15px" : size <= 10 ? "12px" : "10px";
      const gap = size >= 9 ? "2px" : "4px";
      tm.stage.innerHTML = `
        <div class="board-wrap">
          <div class="schulte-grid" id="lf-grid" style="grid-template-columns:repeat(${size},1fr);gap:${gap};">
            ${board.map(ch => `<button class="grid-cell" data-ch="${ch}" style="font-size:${fs};border-radius:${size >= 9 ? '5px' : '8px'};">${ch}</button>`).join("")}
          </div>
        </div>`;

      document.getElementById("lf-grid").addEventListener("click", (e) => {
        if (tm.isEnded()) return;
        const btn = e.target.closest(".grid-cell");
        if (!btn || btn.classList.contains("hit")) return;
        if (targets.has(btn.dataset.ch)) {
          SFX.tap();
          btn.classList.add("hit");
          rem--;
          const rEl = document.getElementById("lf-rem");
          if (rEl) rEl.textContent = rem;
          if (rem <= 0) {
            tm.markCorrect(1);
            const t = setTimeout(nextBoard, 200); addCleanup(() => clearTimeout(t));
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
  // 4. SAYI ARAMA (1–20: 3×3 2-hane → 7×7 7-haneli transpozisyon tuzaklı!)
  // =========================================================================
  function runNumberSearch(drill, cfg, body) {
    const tm = createTimedSession(drill, cfg, body, { upEvery: 2, subPrompt: "Hedef sayıyı tabloda hızla bul" });

    function nextBoard() {
      if (tm.isEnded()) return;
      const lvl = tm.getLevel();
      const size = lvl <= 1 ? 3 : lvl <= 3 ? 4 : lvl <= 6 ? 5 : lvl <= 11 ? 6 : 7;
      const digits = lvl <= 1 ? 2 : lvl <= 3 ? 2 : lvl <= 5 ? 3 : lvl <= 7 ? 4 : lvl <= 10 ? 5 : lvl <= 14 ? 6 : 7;
      const total = size * size;
      const minV = lvl <= 1 ? 1 : Math.pow(10, digits - 1);
      const maxV = lvl <= 1 ? 30 : Math.pow(10, digits) - 1;

      const target = Math.floor(minV + Math.random() * (maxV - minV + 1));
      const tStr = String(target);
      const set = new Set([target]);
      let guard = 0;

      while (set.size < total && guard++ < 800) {
        if (lvl >= 5 && digits >= 3 && Math.random() < 0.82) {
          const s = tStr.split("");
          if (lvl >= 8 && Math.random() < 0.5) {
            // Bitişik 2 haneyi yer değiştir (sinsi transpozisyon tuzağı!)
            const p = Math.floor(Math.random() * (s.length - 1));
            const tmp = s[p]; s[p] = s[p + 1]; s[p + 1] = tmp;
          } else {
            // Sadece 1 (veya 2) haneyi değiştir
            const p = Math.floor(Math.random() * s.length);
            s[p] = String(p === 0 ? 1 + Math.floor(Math.random() * 9) : Math.floor(Math.random() * 10));
          }
          const cand = parseInt(s.join(""), 10);
          if (cand >= minV && cand <= maxV) set.add(cand);
        } else {
          set.add(Math.floor(minV + Math.random() * (maxV - minV + 1)));
        }
      }
      let fb = minV;
      while (set.size < total) set.add(fb++);
      const board = shuffle(Array.from(set));

      const fs = digits >= 7 ? "9.5px" : digits === 6 ? "11px" : digits === 5 ? "12.5px" : digits === 4 ? "14.5px" : digits === 3 ? "17px" : "22px";
      tm.setSub(`Bul: <strong style="color:var(--accent);font-size:21px;font-family:var(--font-mono);letter-spacing:0.04em;">${target}</strong> (${size}×${size})`);
      tm.stage.innerHTML = `
        <div class="board-wrap">
          <div class="schulte-grid" id="ns-grid" style="grid-template-columns:repeat(${size},1fr);gap:${size >= 6 ? '3px' : '5px'};">
            ${board.map(n => `<button class="grid-cell" data-n="${n}" style="font-size:${fs};border-radius:${size >= 6 ? '6px' : '9px'};">${n}</button>`).join("")}
          </div>
        </div>`;

      document.getElementById("ns-grid").addEventListener("click", (e) => {
        if (tm.isEnded()) return;
        const btn = e.target.closest(".grid-cell");
        if (!btn) return;
        if (parseInt(btn.dataset.n, 10) === target) {
          btn.classList.add("hit");
          tm.markCorrect(1);
          const t = setTimeout(nextBoard, 170); addCleanup(() => clearTimeout(t));
        } else {
          tm.markWrong();
          btn.classList.remove("miss"); void btn.offsetWidth; btn.classList.add("miss");
        }
      });
    }
    nextBoard();
  }

  // =========================================================================
  // 5. ÇİFT / TEK (1–20: Sv.9+ Sıralı Seçim, Sv.15+ Dönüşümlü Çift↔Tek + 8×8!)
  // =========================================================================
  function runEvenOdd(drill, cfg, body) {
    const wantEven = cfg.rule !== "odd";
    const lbl = wantEven ? "ÇİFT" : "TEK";
    const tm = createTimedSession(drill, cfg, body, { upEvery: 1, subPrompt: `Yalnızca ${lbl} sayıları seç` });

    function nextBoard() {
      if (tm.isEnded()) return;
      const lvl = tm.getLevel();
      const size = lvl <= 1 ? 3 : lvl <= 3 ? 4 : lvl <= 6 ? 5 : lvl <= 10 ? 6 : lvl <= 14 ? 7 : 8;
      const total = size * size;
      const ordered = lvl >= 9;
      const alternating = lvl >= 15;
      const minV = lvl <= 2 ? 1 : lvl <= 5 ? 10 : lvl <= 8 ? 100 : lvl <= 13 ? 1000 : 10000;
      const maxV = lvl <= 2 ? 40 : lvl <= 5 ? 99 : lvl <= 8 ? 999 : lvl <= 13 ? 9999 : 99999;

      const set = new Set();
      let guard = 0;
      while (set.size < total && guard++ < 800) {
        set.add(Math.floor(minV + Math.random() * (maxV - minV + 1)));
      }
      let fb = minV;
      while (set.size < total) set.add(fb++);
      const board = shuffle(Array.from(set));

      let targets = [];
      if (alternating) {
        const evs = board.filter(n => n % 2 === 0).sort((a, b) => a - b);
        const ods = board.filter(n => n % 2 !== 0).sort((a, b) => a - b);
        const len = Math.min(evs.length, ods.length, 10);
        for (let i = 0; i < len; i++) { targets.push(evs[i]); targets.push(ods[i]); }
      } else {
        targets = board.filter(n => wantEven ? n % 2 === 0 : n % 2 !== 0).sort((a, b) => a - b);
        if (ordered && targets.length > 14) targets = targets.slice(0, 14);
      }
      if (!targets.length) { nextBoard(); return; }

      let idx = 0;
      let rem = targets.length;
      const updateSub = () => {
        if (alternating) {
          const cur = targets[idx];
          tm.setSub(`Dönüşümlü: <strong style="color:var(--accent);">${cur % 2 === 0 ? "En küçük ÇİFT" : "En küçük TEK"}</strong> • Kalan: ${rem}`);
        } else if (ordered) {
          tm.setSub(`<strong>Küçükten büyüğe</strong> ${lbl} seç • Kalan: <strong id="eo-rem">${rem}</strong>`);
        } else {
          tm.setSub(`Tüm <strong style="color:var(--accent);">${lbl}</strong> sayıları seç • Kalan: <strong id="eo-rem">${rem}</strong>`);
        }
      };
      updateSub();

      const fs = maxV >= 10000 ? "10px" : maxV >= 1000 ? "11.5px" : size >= 6 ? "14px" : size === 5 ? "17px" : "21px";
      tm.stage.innerHTML = `
        <div class="board-wrap">
          <div class="schulte-grid" id="eo-grid" style="grid-template-columns:repeat(${size},1fr);gap:${size >= 7 ? '2.5px' : '5px'};">
            ${board.map(n => `<button class="grid-cell" data-n="${n}" style="font-size:${fs};border-radius:${size >= 7 ? '5px' : '9px'};">${n}</button>`).join("")}
          </div>
        </div>`;

      document.getElementById("eo-grid").addEventListener("click", (e) => {
        if (tm.isEnded()) return;
        const btn = e.target.closest(".grid-cell");
        if (!btn || btn.classList.contains("hit")) return;
        const val = parseInt(btn.dataset.n, 10);
        const isOk = (ordered || alternating) ? (val === targets[idx]) : (wantEven ? val % 2 === 0 : val % 2 !== 0);
        if (isOk) {
          SFX.tap();
          btn.classList.add("hit");
          idx++; rem--;
          if (rem <= 0) {
            tm.markCorrect(1);
            const t = setTimeout(nextBoard, 200); addCleanup(() => clearTimeout(t));
          } else {
            updateSub();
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
  // 6. NUMARAYI AKLINDA TUT (1–20: 4→15 hane, Sv.15+ TERSİNDEN GİR!)
  // =========================================================================
  function runRememberNum(drill, cfg, body) {
    const tm = createTimedSession(drill, cfg, body, { upEvery: 1, subPrompt: "Sayıyı hafızanda tutup gir" });
    let currentNum = "", expected = "", input = "", phase = "show";

    tm.stage.innerHTML = `
      <div class="flash-stage" style="min-height:132px;">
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
      const lvl = tm.getLevel();
      const reverse = lvl >= 15;
      const digits = reverse ? Math.min(14, 7 + (lvl - 14)) : Math.min(15, 3 + lvl);
      currentNum = "";
      for (let i = 0; i < digits; i++) currentNum += String(i === 0 ? 1 + Math.floor(Math.random() * 9) : Math.floor(Math.random() * 10));
      expected = reverse ? currentNum.split("").reverse().join("") : currentNum;
      input = "";
      phase = "show";

      dEl.style.fontSize = digits >= 12 ? "22px" : digits >= 9 ? "27px" : "34px";
      hEl.innerHTML = reverse ? `<strong style="color:var(--danger);">TERSİNDEN GİRECEKSİN!</strong> (${digits} hane)` : `${digits} haneli sayıyı aklında tut...`;
      dEl.style.color = "var(--text)";
      dEl.textContent = currentNum;
      pad.style.opacity = "0.3";
      pad.style.pointerEvents = "none";

      const showMs = Math.max(600, 1750 - lvl * 55 + Math.min(600, digits * 55));
      const t = setTimeout(() => {
        if (tm.isEnded()) return;
        phase = "input";
        hEl.innerHTML = reverse ? `<strong style="color:var(--danger);">Sondan başa (TERS) gir:</strong>` : "Hatırladığın numarayı gir:";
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
      if (input === expected) {
        dEl.style.color = "var(--success)";
        hEl.textContent = "Doğru!";
        tm.markCorrect(1);
      } else {
        dEl.style.color = "var(--danger)";
        hEl.textContent = `Doğrusu: ${expected}`;
        tm.markWrong();
      }
      const t = setTimeout(nextRound, 680);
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
      else if (input.length < expected.length) input += k;
      dEl.textContent = input.padEnd(expected.length, "_");
      if (input.length === expected.length) {
        const t = setTimeout(submit, 130); addCleanup(() => clearTimeout(t));
      }
    });
    nextRound();
  }

  // =========================================================================
  // 7. HIZLI KELİMELER (1–20: 540 ms → 65 ms flaş, 4–5 kelimelik 6 şıklı cümle!)
  // =========================================================================
  function runFastWords(drill, cfg, body) {
    const tm = createTimedSession(drill, cfg, body, { upEvery: 2, subPrompt: "Parlayıp kaybolan ifadeyi yakala" });

    function nextRound() {
      if (tm.isEnded()) return;
      const lvl = tm.getLevel();
      const pool = lvl <= 3 ? window.RP_DATA.FAST_PHRASES_EASY : lvl <= 9 ? window.RP_DATA.FAST_PHRASES_HARD : window.RP_DATA.FAST_PHRASES_EXTREME;
      const set = pool[Math.floor(Math.random() * pool.length)];
      const ans = set[0];
      const flashMs = Math.max(65, 540 - lvl * 25);

      tm.stage.innerHTML = `
        <div class="flash-stage" style="min-height:120px;">
          <div class="text-sm text-muted" id="fw-h">Ortaya odaklan (${flashMs} ms)...</div>
          <div style="font-size:${lvl >= 10 ? '21px' : '26px'};font-weight:900;min-height:36px;margin-top:8px;color:var(--orp);" id="fw-t">+</div>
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
          optsEl.innerHTML = shuffle(set).map(o => `<button class="quiz-option" style="padding:10px 12px;font-size:${set.length >= 6 ? '13.5px' : '15px'};" data-v="${escapeHtml(o)}">${escapeHtml(o)}</button>`).join("");
          let locked = false;
          optsEl.querySelectorAll(".quiz-option").forEach(btn => {
            btn.addEventListener("click", () => {
              if (locked || tm.isEnded()) return;
              locked = true;
              if (btn.dataset.v === ans) {
                btn.classList.add("correct");
                tm.markCorrect(1);
                const t3 = setTimeout(nextRound, 180); addCleanup(() => clearTimeout(t3));
              } else {
                btn.classList.add("wrong");
                optsEl.querySelectorAll(".quiz-option").forEach(b => { if (b.dataset.v === ans) b.classList.add("correct"); });
                tm.markWrong();
                const t3 = setTimeout(nextRound, 480); addCleanup(() => clearTimeout(t3));
              }
            });
          });
        }, flashMs);
        addCleanup(() => clearTimeout(t2));
      }, 360);
      addCleanup(() => clearTimeout(t1));
    }
    nextRound();
  }

  // =========================================================================
  // 8. KELİMELERİ ARA (1–20: 5×5 yatay → 10×10 8-yönlü ters çapraz + sahte tuzaklar!)
  // =========================================================================
  function runSearchWords(drill, cfg, body) {
    const tm = createTimedSession(drill, cfg, body, { upEvery: 1, subPrompt: "Gizli kelimenin İLK ve SON harfine dokun" });

    function nextPuzzle() {
      if (tm.isEnded()) return;
      const lvl = tm.getLevel();
      const size = Math.min(10, 4 + Math.ceil(lvl * 0.32));
      const minW = lvl <= 3 ? 4 : lvl <= 8 ? 5 : lvl <= 13 ? 6 : 7;
      const maxW = Math.min(size, lvl <= 3 ? 5 : lvl <= 8 ? 6 : 9);
      let cands = window.RP_DATA.GRID_SEARCH_WORDS.filter(w => w.length >= minW && w.length <= maxW);
      if (!cands.length) cands = window.RP_DATA.GRID_SEARCH_WORDS.filter(w => w.length <= size);
      const word = cands[Math.floor(Math.random() * cands.length)];

      // 8 yön (Sv.8+ sağdan sola, aşağıdan yukarıya, ters çapraz!)
      const dirs = [[0, 1]];
      if (lvl >= 3) dirs.push([1, 0]);
      if (lvl >= 5) dirs.push([1, 1]);
      if (lvl >= 8) dirs.push([0, -1], [-1, 0]);
      if (lvl >= 11) dirs.push([-1, -1], [1, -1], [-1, 1]);
      const [dr, dc] = dirs[Math.floor(Math.random() * dirs.length)];

      const rMin = dr < 0 ? word.length - 1 : 0;
      const rMax = dr > 0 ? size - word.length : size - 1;
      const cMin = dc < 0 ? word.length - 1 : 0;
      const cMax = dc > 0 ? size - word.length : size - 1;
      const r0 = rMin + Math.floor(Math.random() * (rMax - rMin + 1));
      const c0 = cMin + Math.floor(Math.random() * (cMax - cMin + 1));

      // Yüksek seviyede dolgu harfleri kelimenin kendi harflerinden ağırlıklı seç (sahte başlangıç tuzağı!)
      const wordChars = word.split("");
      const grid = Array.from({ length: size }, () =>
        Array.from({ length: size }, () =>
          (lvl >= 9 && Math.random() < 0.55)
            ? wordChars[Math.floor(Math.random() * wordChars.length)]
            : window.RP_DATA.TR_ALPHABET[Math.floor(Math.random() * 25)]
        )
      );

      const wordCells = [];
      for (let i = 0; i < word.length; i++) {
        const rr = r0 + dr * i, cc = c0 + dc * i;
        grid[rr][cc] = word[i];
        wordCells.push(`${rr},${cc}`);
      }
      const startKey = wordCells[0], endKey = wordCells[wordCells.length - 1];
      let firstPick = null;

      tm.setSub(`Bul: <strong style="color:var(--accent);font-size:18px;">${word}</strong> (${size}×${size}${lvl >= 8 ? " • 8 yön" : ""})`);
      const fs = size <= 5 ? "21px" : size <= 7 ? "16px" : size <= 8 ? "13.5px" : "11px";
      const gap = size >= 8 ? "2px" : "4px";
      tm.stage.innerHTML = `
        <div class="board-wrap">
          <div class="schulte-grid" id="sw-grid" style="grid-template-columns:repeat(${size},1fr);gap:${gap};">
            ${grid.flatMap((row, r) => row.map((ch, c) =>
              `<button class="grid-cell" data-pos="${r},${c}" style="font-size:${fs};border-radius:${size >= 8 ? '5px' : '8px'};">${ch}</button>`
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
            SFX.tap(); firstPick = pos; btn.classList.add("selected");
          } else {
            tm.markWrong(); btn.classList.remove("miss"); void btn.offsetWidth; btn.classList.add("miss");
          }
        } else {
          if ((firstPick === startKey && pos === endKey) || (firstPick === endKey && pos === startKey)) {
            wordCells.forEach(p => {
              const el = gridEl.querySelector(`[data-pos="${p}"]`);
              if (el) { el.classList.remove("selected"); el.classList.add("hit"); }
            });
            tm.markCorrect(1);
            const t = setTimeout(nextPuzzle, 280); addCleanup(() => clearTimeout(t));
          } else {
            gridEl.querySelectorAll(".selected").forEach(el => el.classList.remove("selected"));
            firstPick = null; tm.markWrong();
            btn.classList.remove("miss"); void btn.offsetWidth; btn.classList.add("miss");
          }
        }
      });
    }
    nextPuzzle();
  }

  // =========================================================================
  // 9. İKİLİ KELİMELER (1–20: 4 çiftten 14 çifte + 14 harfli ultra sinsi farklar!)
  // =========================================================================
  function runWordPairs(drill, cfg, body) {
    const findSame = cfg.pairMode !== "diff";
    const tm = createTimedSession(drill, cfg, body, { upEvery: 2, subPrompt: findSame ? "AYNI çiftlere dokun" : "FARKLI çifti bul" });

    function nextSet() {
      if (tm.isEnded()) return;
      const lvl = tm.getLevel();
      const cardCount = Math.min(14, 4 + Math.floor((lvl - 1) / 2) * 2);
      const targetCount = findSame ? Math.max(1, Math.min(4, Math.floor(cardCount / 3))) : 1;
      const pool = lvl >= 10 ? window.RP_DATA.SIMILAR_PAIRS_HARD : window.RP_DATA.SIMILAR_PAIRS;
      const pairs = shuffle(pool).slice(0, cardCount);

      const cards = pairs.map((p, idx) => {
        const isSame = findSame ? idx < targetCount : idx >= targetCount;
        return { w1: p[0], w2: isSame ? p[0] : p[1], isTarget: findSame ? isSame : !isSame };
      });
      const board = shuffle(cards);
      let rem = targetCount;

      tm.setSub(findSame
        ? `<strong style="color:var(--accent);">AYNI</strong> olan ${targetCount} çifti bul • Kalan: <strong id="wp-rem">${rem}</strong>`
        : `<strong style="color:var(--accent);">FARKLI</strong> yazılmış tek çifti bul (${cardCount} çift)`);

      const fs = lvl >= 10 ? "12.5px" : cardCount >= 10 ? "13.5px" : "16px";
      const pad = cardCount >= 10 ? "9px 5px" : "13px 8px";
      tm.stage.innerHTML = `
        <div class="pair-grid" id="wp-grid" style="gap:${cardCount >= 10 ? '7px' : '10px'};">
          ${board.map(c => `
            <button class="pair-card" style="padding:${pad};" data-t="${c.isTarget ? 1 : 0}">
              <div class="pair-w" style="font-size:${fs};">${c.w1}</div>
              <div class="pair-w" style="font-size:${fs};opacity:0.86;">${c.w2}</div>
            </button>`).join("")}
        </div>`;

      document.getElementById("wp-grid").addEventListener("click", (e) => {
        if (tm.isEnded()) return;
        const card = e.target.closest(".pair-card");
        if (!card || card.classList.contains("hit")) return;
        if (card.dataset.t === "1") {
          card.classList.add("hit"); rem--;
          const rEl = document.getElementById("wp-rem");
          if (rEl) rEl.textContent = rem;
          if (rem <= 0) {
            tm.markCorrect(1);
            const t = setTimeout(nextSet, 200); addCleanup(() => clearTimeout(t));
          } else SFX.tap();
        } else {
          tm.markWrong();
          card.classList.remove("miss"); void card.offsetWidth; card.classList.add("miss");
        }
      });
    }
    nextSet();
  }

  // =========================================================================
  // 10. GÖRÜŞ MESAFESİ (1–20: 10→44 harf, 2→5 hedef, Sv.11+ kayan harf alanı!)
  // =========================================================================
  function runFov(drill, cfg, body) {
    const tm = createTimedSession(drill, cfg, body, { upEvery: 1, subPrompt: "Ortadaki nişangâha bak, farklı harfleri yakala" });
    const easyPairs = [["A", "K"], ["E", "F"], ["M", "N"], ["P", "R"]];
    const hardPairs = [["O", "Ö"], ["C", "Ç"], ["S", "Ş"], ["I", "İ"], ["G", "Ğ"], ["U", "Ü"], ["E", "F"], ["O", "Q"]];
    let shiftTimer = null;

    function nextField() {
      clearTimeout(shiftTimer);
      if (tm.isEnded()) return;
      const lvl = tm.getLevel();
      const pairPool = lvl >= 7 ? hardPairs : easyPairs;
      const [bgChar, oddChar] = pairPool[Math.floor(Math.random() * pairPool.length)];
      const totalItems = Math.min(44, 8 + lvl * 2);
      const oddCount = lvl <= 4 ? 2 : lvl <= 9 ? 3 : lvl <= 14 ? 4 : 5;
      const minRadius = Math.min(39, 15 + lvl * 1.4);
      const minDist = totalItems >= 32 ? 9.5 : 12.5;

      const pts = [];
      for (let i = 0; i < totalItems; i++) {
        let placed = false;
        for (let tries = 0; tries < 45; tries++) {
          const ang = Math.random() * Math.PI * 2;
          const r = (i < oddCount ? minRadius : 14) + Math.random() * (45 - (i < oddCount ? minRadius : 14));
          const x = 50 + Math.cos(ang) * r, y = 50 + Math.sin(ang) * r;
          if (x < 7 || x > 93 || y < 7 || y > 93) continue;
          if (pts.every(p => Math.hypot(p.x - x, p.y - y) > minDist)) {
            pts.push({ x, y, odd: i < oddCount, ch: i < oddCount ? oddChar : bgChar });
            placed = true; break;
          }
        }
        if (!placed) {
          const ang = (i / totalItems) * Math.PI * 2;
          pts.push({ x: 50 + Math.cos(ang) * 40, y: 50 + Math.sin(ang) * 40, odd: i < oddCount, ch: i < oddCount ? oddChar : bgChar });
        }
      }

      let rem = oddCount;
      const fs = totalItems >= 34 ? "14px" : totalItems >= 22 ? "16.5px" : "20px";
      const wh = totalItems >= 34 ? "28px" : "36px";
      tm.setSub(`<strong>${bgChar}</strong> içinde <strong style="color:var(--accent);">${oddCount} adet ${oddChar}</strong> • Kalan: <strong id="fov-rem">${rem}</strong>`);
      tm.stage.innerHTML = `
        <div class="fov-arena" id="fov-arena">
          <div class="fov-crosshair">
            <svg viewBox="0 0 32 32" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="16" cy="16" r="7"/><line x1="16" y1="2" x2="16" y2="30"/><line x1="2" y1="16" x2="30" y2="16"/>
            </svg>
          </div>
          ${pts.map(p => `<button class="fov-item" data-o="${p.odd ? 1 : 0}" style="left:${p.x.toFixed(1)}%;top:${p.y.toFixed(1)}%;font-size:${fs};width:${wh};height:${wh};">${p.ch}</button>`).join("")}
        </div>`;

      // Sv.11+ yüksek seviyede harfler belli sürede kayar — hızlı yakalamazsan yeni dizilim gelir!
      if (lvl >= 11) {
        const shiftMs = Math.max(2200, 5200 - (lvl - 10) * 300);
        shiftTimer = setTimeout(() => { if (!tm.isEnded()) nextField(); }, shiftMs);
        addCleanup(() => clearTimeout(shiftTimer));
      }

      document.getElementById("fov-arena").addEventListener("click", (e) => {
        if (tm.isEnded()) return;
        const btn = e.target.closest(".fov-item");
        if (!btn || btn.classList.contains("hit")) return;
        if (btn.dataset.o === "1") {
          btn.classList.add("hit"); rem--;
          const rEl = document.getElementById("fov-rem");
          if (rEl) rEl.textContent = rem;
          if (rem <= 0) {
            clearTimeout(shiftTimer);
            tm.markCorrect(1);
            const t = setTimeout(nextField, 200); addCleanup(() => clearTimeout(t));
          } else SFX.tap();
        } else {
          tm.markWrong();
          btn.classList.add("miss");
          setTimeout(() => btn.classList.remove("miss"), 260);
        }
      });
    }
    nextField();
  }

  // =========================================================================
  // 11. MAVİ NOKTA (1–20: 180 KDK → 1250 KDK + geniş blok sıçraması!)
  // =========================================================================
  function runBlueDot(drill, cfg, body) {
    const books = window.RP_CORE.getAllBooks();
    const book = books.find(b => b.id === cfg.bookId) || books[0];
    const words = book.text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
    const tm = createTimedSession(drill, cfg, body, { upEvery: 1, subPrompt: "Mavi noktayı geri dönmeden takip ederek oku" });

    let wpm = 180 + (cfg.startLevel - 1) * 56;
    let wIdx = 0;
    let timerId = null, accelId = null;

    tm.stage.innerHTML = `
      <div class="reading-paper" id="bd-paper" style="font-size:${window.RP_CORE.getState().settings.fontSize}px;">
        <div class="blue-dot-cursor" id="bd-dot" style="left:16px;top:24px;"></div>
        <div id="bd-text">${words.map((w, i) => `<span data-i="${i}">${escapeHtml(w)}</span>`).join(" ")}</div>
      </div>
      <div class="row mt-12">
        <button class="btn btn-secondary" id="bd-slower" style="flex:1;">-40</button>
        <div style="padding:10px 14px;background:var(--bg-card);border:1px solid var(--border);border-radius:10px;font-weight:800;" id="bd-wpm">${wpm} KDK</div>
        <button class="btn btn-secondary" id="bd-faster" style="flex:1;">+40</button>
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
      const jump = tm.getLevel() >= 12 ? 4 : tm.getLevel() >= 7 ? 3 : 2;
      wIdx += jump;
      timerId = setTimeout(step, (60000 / wpm) * jump);
    }

    accelId = setInterval(() => {
      if (tm.isEnded()) return;
      wpm = Math.min(1400, wpm + 45);
      const wEl = document.getElementById("bd-wpm");
      if (wEl) wEl.textContent = `${wpm} KDK`;
      tm.markCorrect(1);
    }, 10000);

    addCleanup(() => { clearTimeout(timerId); clearInterval(accelId); });
    step();

    document.getElementById("bd-slower").addEventListener("click", () => { wpm = Math.max(120, wpm - 40); document.getElementById("bd-wpm").textContent = `${wpm} KDK`; });
    document.getElementById("bd-faster").addEventListener("click", () => { wpm = Math.min(1400, wpm + 40); document.getElementById("bd-wpm").textContent = `${wpm} KDK`; });
  }

  // =========================================================================
  // 12. KELİME ZİNCİRİ (1–20: 620 ms → 115 ms, Sv.9+ benzer tuzak, Sv.15+ 2 hedef!)
  // =========================================================================
  function runWordChain(drill, cfg, body) {
    const tm = createTimedSession(drill, cfg, body, { upEvery: 2, subPrompt: "Hedef kelime yandığı anda YAKALA!" });
    let targets = new Set();
    let slots = [];
    let curIdx = -1, tappedCur = false, timerId = null;

    function buildChain() {
      const lvl = tm.getLevel();
      const cols = lvl >= 8 ? 4 : 3;
      const rowsCnt = lvl >= 12 ? 5 : 4;
      const total = cols * rowsCnt;
      const useSimilar = lvl >= 9;
      const dualTarget = lvl >= 15;

      const pairPool = shuffle(window.RP_DATA.SIMILAR_PAIRS);
      const p1 = pairPool[0], p2 = pairPool[1];
      targets = new Set(dualTarget ? [p1[0], p2[0]] : [p1[0]]);
      const distractors = useSimilar
        ? [p1[1], p2[1], ...pairPool.slice(2, 10).flat()]
        : shuffle(window.RP_DATA.GRID_SEARCH_WORDS.filter(w => !targets.has(w)));

      slots = Array.from({ length: total }, (_, i) => distractors[i % distractors.length]);
      const tArr = Array.from(targets);
      shuffle(Array.from({ length: total }, (_, i) => i)).slice(0, dualTarget ? 4 : 3).forEach((pos, k) => {
        slots[pos] = tArr[k % tArr.length];
      });

      curIdx = -1;
      tm.setSub(`Hedef: <strong style="color:var(--accent);font-size:17px;">${tArr.join(" veya ")}</strong>`);

      const rowsHtml = [];
      for (let r = 0; r < rowsCnt; r++) {
        rowsHtml.push(`<div class="chain-line">${slots.slice(r * cols, (r + 1) * cols).map((w, ci) =>
          `<span class="chain-word" style="font-size:${cols >= 4 ? '13.5px' : '16px'};padding:4px 6px;" data-i="${r * cols + ci}">${w}</span>`
        ).join("")}</div>`);
      }
      tm.stage.innerHTML = `
        <div class="chain-stage" style="gap:${rowsCnt >= 5 ? '8px' : '12px'};">${rowsHtml.join("")}</div>
        <button class="btn btn-primary btn-block" id="wc-catch" style="padding:17px;font-size:16.5px;margin-top:auto;">YAKALA! (${tArr.join(" / ")})</button>`;

      document.getElementById("wc-catch").addEventListener("click", () => {
        if (tm.isEnded() || curIdx < 0 || tappedCur) return;
        tappedCur = true;
        if (targets.has(slots[curIdx])) tm.markCorrect(1);
        else tm.markWrong();
      });
    }

    function tick() {
      if (tm.isEnded()) return;
      curIdx++; tappedCur = false;
      if (curIdx >= slots.length) { buildChain(); curIdx = 0; }
      tm.stage.querySelectorAll(".chain-word").forEach((el, i) => el.classList.toggle("active", i === curIdx));
      const ms = Math.max(115, 620 - (tm.getLevel() - 1) * 26);
      timerId = setTimeout(tick, ms);
    }

    addCleanup(() => clearTimeout(timerId));
    buildChain();
    tick();
  }

  // =========================================================================
  // 13. OKUMANIN DEĞERLENDİRİLMESİ
  // =========================================================================
  function runReadEval(drill, cfg, body) {
    const books = window.RP_CORE.getAllBooks();
    const book = books.find(b => b.id === cfg.bookId) || books[0];
    const words = book.text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
    const hasQuiz = Array.isArray(book.questions) && book.questions.length > 0;
    const startTs = performance.now();

    body.innerHTML = `
      <div class="row-between card" style="padding:10px 14px;margin-bottom:10px;">
        <span class="text-sm text-muted"><strong>${escapeHtml(book.title)}</strong> (${words.length} klm)</span>
        <span style="font-weight:800;color:var(--accent);font-variant-numeric:tabular-nums;" id="re-clock">00:00</span>
      </div>
      <div class="reading-paper" style="font-size:${window.RP_CORE.getState().settings.fontSize}px;flex:1;max-height:none;">
        ${book.text.split(/\n\n+/).map(p => `<p style="margin:0 0 14px;">${escapeHtml(p.trim())}</p>`).join("")}
      </div>
      <button class="btn btn-success btn-block mt-12" id="re-finish" style="padding:15px;font-size:16px;">Okumayı Bitirdim ✓</button>`;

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
      if (!hasQuiz) { finishEval(book, rawWpm, 100, sec, body); return; }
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
            if (locked) return; locked = true;
            if (parseInt(btn.dataset.i, 10) === q.answer) { SFX.ok(); btn.classList.add("correct"); ok++; }
            else { SFX.err(); NativeBridge.vibrate(32, true); btn.classList.add("wrong"); body.querySelectorAll(".quiz-option")[q.answer].classList.add("correct"); }
            const t = setTimeout(() => {
              qIdx++;
              if (qIdx >= book.questions.length) finishEval(book, rawWpm, Math.round((ok / book.questions.length) * 100), sec, body);
              else showQ();
            }, 580);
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
        <div class="text-sm text-muted mt-8">Efektif Okuma Hızı</div>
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
  // 14. OKUMA HIZLANDIRICI (1–20: 200 KDK → 1350 KDK + otomatik ivmelenme!)
  // =========================================================================
  function getOrp(w) {
    const l = w.length;
    return l <= 1 ? 0 : l <= 5 ? 1 : l <= 9 ? 2 : l <= 13 ? 3 : 4;
  }

  function runReadAccel(drill, cfg, body) {
    const books = window.RP_CORE.getAllBooks();
    const book = books.find(b => b.id === cfg.bookId) || books[0];
    const words = book.text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
    const tm = createTimedSession(drill, cfg, body, { upEvery: 1, subPrompt: "Hız her 10 saniyede +35 KDK otomatik artar" });

    let mode = cfg.accelMode || "rsvp";
    let wpm = 200 + (cfg.startLevel - 1) * 60;
    let idx = 0, paused = false, playTimer = null;

    function renderMode() {
      clearTimeout(playTimer);
      if (mode === "rsvp") {
        tm.stage.innerHTML = `
          <div class="rsvp-box">
            <div class="rsvp-guides"></div>
            <div class="rsvp-word-display" id="ra-word"></div>
          </div>
          <div class="row-between card" style="padding:10px 14px;">
            <span class="text-sm text-muted" id="ra-pos">0 / ${words.length}</span>
            <strong style="color:var(--accent);" id="ra-wpm">${wpm} KDK</strong>
          </div>
          <div class="row mt-12">
            <button class="btn btn-secondary" id="ra-slow" style="flex:1;">-50</button>
            <button class="btn btn-primary" id="ra-toggle" style="flex:2;">❚❚ Duraklat</button>
            <button class="btn btn-secondary" id="ra-fast" style="flex:1;">+50</button>
          </div>`;
        const tick = () => {
          if (tm.isEnded() || paused) return;
          if (idx >= words.length) idx = 0;
          const w = words[idx++];
          const oi = getOrp(w);
          const el = document.getElementById("ra-word");
          if (el) el.innerHTML = `<span class="rsvp-pre">${escapeHtml(w.slice(0, oi))}</span><span class="rsvp-orp">${escapeHtml(w[oi] || "")}</span><span class="rsvp-post">${escapeHtml(w.slice(oi + 1))}</span>`;
          const p = document.getElementById("ra-pos");
          if (p) p.textContent = `${idx} / ${words.length}`;
          let delay = 60000 / wpm;
          if (/[.!?]$/.test(w)) delay *= 1.5;
          playTimer = setTimeout(tick, delay);
        };
        tick();
        document.getElementById("ra-toggle").addEventListener("click", e => { paused = !paused; e.target.textContent = paused ? "▶ Devam" : "❚❚ Duraklat"; if (!paused) tick(); });
        document.getElementById("ra-slow").addEventListener("click", () => { wpm = Math.max(120, wpm - 50); document.getElementById("ra-wpm").textContent = `${wpm} KDK`; });
        document.getElementById("ra-fast").addEventListener("click", () => { wpm = Math.min(1500, wpm + 50); document.getElementById("ra-wpm").textContent = `${wpm} KDK`; });
      } else if (mode === "pacer") {
        tm.stage.innerHTML = `
          <div class="reading-paper" style="font-size:${window.RP_CORE.getState().settings.fontSize}px;flex:1;">
            ${words.map((w, i) => `<span class="pacer-word" data-i="${i}">${escapeHtml(w)}</span>`).join(" ")}
          </div>
          <div class="row-between mt-8"><span class="text-sm text-muted">Kılavuz Hızı</span><strong style="color:var(--accent);" id="ra-wpm">${wpm} KDK</strong></div>`;
        const spans = tm.stage.querySelectorAll(".pacer-word");
        const tick = () => {
          if (tm.isEnded() || paused) return;
          if (idx >= spans.length) idx = 0;
          const jump = tm.getLevel() >= 10 ? 3 : 2;
          spans.forEach((s, i) => { s.classList.toggle("active", i >= idx && i < idx + jump); s.classList.toggle("past", i < idx); });
          if (spans[idx]) spans[idx].scrollIntoView({ block: "center", behavior: "smooth" });
          idx += jump;
          playTimer = setTimeout(tick, (60000 / wpm) * jump);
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
      wpm = Math.min(1500, wpm + 35);
      const el = document.getElementById("ra-wpm");
      if (el) el.textContent = `${wpm} KDK`;
      tm.markCorrect(1);
    }, 10000);
    addCleanup(() => { clearTimeout(playTimer); clearInterval(accelId); });
    renderMode();
  }

  // =========================================================================
  // 15. METİNDE ARA (1–20: 35 → 260 kelimelik yoğun metinde 1 → 5 nadir hedef kelime!)
  // =========================================================================
  function runTextSearch(drill, cfg, body) {
    const books = window.RP_CORE.getAllBooks();
    const tm = createTimedSession(drill, cfg, body, { upEvery: 1, subPrompt: "Metnin içinden hedef kelimeleri bul" });

    function nextPassage() {
      if (tm.isEnded()) return;
      const lvl = tm.getLevel();
      const book = books[Math.floor(Math.random() * books.length)];
      const allWords = book.text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
      const sliceLen = Math.min(allWords.length, 35 + lvl * 12);
      const start = Math.floor(Math.random() * Math.max(1, allWords.length - sliceLen));
      const passage = allWords.slice(start, start + sliceLen);

      const clean = w => w.replace(/[.,;:!?""''()]/g, "").toLocaleLowerCase("tr-TR");
      const freq = {};
      passage.forEach(w => { const n = clean(w); freq[n] = (freq[n] || 0) + 1; });

      const targetCount = lvl <= 3 ? 1 : lvl <= 7 ? 2 : lvl <= 11 ? 3 : lvl <= 15 ? 4 : 5;
      const minLen = lvl <= 4 ? 4 : lvl <= 10 ? 6 : 8;
      // Yüksek seviyede metinde yalnızca 1 kez geçen nadir kelimeleri seç!
      let cands = passage.map(w => ({ raw: w.replace(/[.,;:!?""''()]/g, ""), norm: clean(w) }))
        .filter(x => x.norm.length >= minLen && (lvl < 10 || freq[x.norm] === 1));
      const uniqMap = new Map();
      cands.forEach(c => { if (!uniqMap.has(c.norm)) uniqMap.set(c.norm, c); });
      const chosen = shuffle(Array.from(uniqMap.values())).slice(0, targetCount);
      if (!chosen.length) chosen.push({ raw: passage[0], norm: clean(passage[0]) });

      const remainingTargets = new Set(chosen.map(c => c.norm));
      const updateSub = () => {
        const list = chosen.map(c => remainingTargets.has(c.norm)
          ? `<strong style="color:var(--accent);">${escapeHtml(c.raw)}</strong>`
          : `<span style="text-decoration:line-through;opacity:0.45;">${escapeHtml(c.raw)}</span>`
        ).join(" • ");
        tm.setSub(`Bul: ${list}`);
      };
      updateSub();

      const fs = lvl >= 14 ? 13.5 : lvl >= 9 ? 15 : 16.5;
      tm.stage.innerHTML = `
        <div class="reading-paper" id="ts-paper" style="font-size:${fs}px;line-height:${lvl >= 12 ? 1.55 : 1.75};flex:1;max-height:none;">
          ${passage.map((w, i) => `<span class="search-word-span" data-n="${escapeHtml(clean(w))}" data-i="${i}">${escapeHtml(w)}</span>`).join(" ")}
        </div>`;

      document.getElementById("ts-paper").addEventListener("click", (e) => {
        if (tm.isEnded()) return;
        const sp = e.target.closest(".search-word-span");
        if (!sp || sp.classList.contains("hit")) return;
        const n = sp.dataset.n;
        if (remainingTargets.has(n)) {
          sp.classList.add("hit");
          remainingTargets.delete(n);
          if (remainingTargets.size === 0) {
            tm.markCorrect(1);
            const t = setTimeout(nextPassage, 260); addCleanup(() => clearTimeout(t));
          } else {
            SFX.tap(); updateSub();
          }
        } else {
          tm.markWrong();
          sp.classList.add("miss");
          setTimeout(() => sp.classList.remove("miss"), 280);
        }
      });
    }
    nextPassage();
  }

  return { launchDrill, startWorkout, closeOverlay, stopActive };
})();
