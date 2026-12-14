// ReaderPro Ultra — 12 Tam Fonksiyonel, Uyarlanabilir Bilişsel & Hızlı Okuma Egzersiz Motoru

window.RP_DRILLS = (() => {
  const { SFX, NativeBridge, shuffle, escapeHtml, fmtSec } = window.RP_CORE;

  let activeCleanup = null;
  let dailyQueue = null; // Günlük program sırası: { ids: [...], idx: 0 }

  function stopActive() {
    if (typeof activeCleanup === "function") {
      try { activeCleanup(); } catch {}
    }
    activeCleanup = null;
  }

  function openOverlay(title, subtitle) {
    const ov = document.getElementById("drill-overlay");
    document.getElementById("ov-title").textContent = title;
    document.getElementById("ov-sub").textContent = subtitle || "";
    ov.classList.add("open");
    if (window.RP_CORE.getState().settings.keepAwake) {
      NativeBridge.setKeepScreenOn(true);
    }
  }

  function closeOverlay() {
    stopActive();
    dailyQueue = null;
    document.getElementById("drill-overlay").classList.remove("open");
    document.getElementById("ov-body").innerHTML = "";
    NativeBridge.setKeepScreenOn(false);
    if (window.RP_APP) window.RP_APP.refreshAll();
  }

  function startDailySequence() {
    const plan = window.RP_CORE.ensureDailyPlan();
    const pending = plan.items.filter(i => !i.done).map(i => i.drillId);
    const ids = pending.length > 0 ? pending : plan.items.map(i => i.drillId);
    dailyQueue = { ids, idx: 0 };
    launchDrill(ids[0], true);
  }

  function launchDrill(drillId, fromDaily = false) {
    stopActive();
    if (!fromDaily) dailyQueue = null;
    const drill = window.RP_DATA.DRILLS.find(d => d.id === drillId);
    if (!drill) return;

    const lvl = window.RP_CORE.getDrillLevel(drillId);
    const dailyTag = dailyQueue ? `Günlük Program (${dailyQueue.idx + 1}/${dailyQueue.ids.length})` : drill.catLabel;
    openOverlay(drill.name, `${dailyTag} • Seviye ${lvl}`);

    const body = document.getElementById("ov-body");
    renderSetupScreen(drill, lvl, body);
  }

  // ---- Egzersiz Başlangıç / Ayar Ekranı ----
  function renderSetupScreen(drill, lvl, body) {
    const best = window.RP_CORE.getState().drillBest[drill.id];
    let optsHtml = "";
    const cfg = { level: lvl };

    if (drill.id === "schulte") {
      cfg.size = lvl <= 2 ? 4 : (lvl <= 6 ? 5 : 6);
      cfg.mode = "normal"; // normal | reverse | gorbov | letters
      cfg.shuffleAfter = false;
      optsHtml = `
        <div class="control-label">Tablo Boyutu</div>
        <div class="option-pills" data-cfg="size">
          ${[3, 4, 5, 6, 7].map(n => `<button class="opt-pill ${cfg.size === n ? 'selected' : ''}" data-val="${n}">${n}×${n}</button>`).join("")}
        </div>
        <div class="control-label mt-12">Mod</div>
        <div class="option-pills" data-cfg="mode">
          <button class="opt-pill selected" data-val="normal">Normal (1→N)</button>
          <button class="opt-pill" data-val="reverse">Ters (N→1)</button>
          <button class="opt-pill" data-val="gorbov">Gorbov Kırmızı-Siyah</button>
          <button class="opt-pill" data-val="letters">Harfler (A→Z)</button>
        </div>
        <div class="control-row mt-12">
          <div><div class="control-label">Dinamik Karıştırma</div><div class="control-sub">Her tıklamada sayılar yer değiştirir</div></div>
          <label class="switch"><input type="checkbox" id="cfg-shuffle"><span class="switch-slider"></span></label>
        </div>`;
    } else if (drill.id === "even_numbers") {
      cfg.size = lvl <= 3 ? 4 : 5;
      cfg.rule = "even"; // even | odd | mult3
      optsHtml = `
        <div class="control-label">Kural</div>
        <div class="option-pills" data-cfg="rule">
          <button class="opt-pill selected" data-val="even">Sadece Çiftler</button>
          <button class="opt-pill" data-val="odd">Sadece Tekler</button>
          <button class="opt-pill" data-val="mult3">3'ün Katları</button>
        </div>
        <div class="control-label mt-12">Tablo Boyutu</div>
        <div class="option-pills" data-cfg="size">
          ${[4, 5, 6].map(n => `<button class="opt-pill ${cfg.size === n ? 'selected' : ''}" data-val="${n}">${n}×${n}</button>`).join("")}
        </div>`;
    } else if (drill.id === "remember_number") {
      cfg.startDigits = Math.min(8, 3 + Math.ceil(lvl / 2));
      cfg.reverse = false;
      optsHtml = `
        <div class="control-label">Başlangıç Hane Sayısı</div>
        <div class="option-pills" data-cfg="startDigits">
          ${[4, 5, 6, 7, 8].map(n => `<button class="opt-pill ${cfg.startDigits === n ? 'selected' : ''}" data-val="${n}">${n} Hane</button>`).join("")}
        </div>
        <div class="control-row mt-12">
          <div><div class="control-label">Tersinden Yaz (Zor Mod)</div><div class="control-sub">Gördüğün sayıyı sondan başa gir</div></div>
          <label class="switch"><input type="checkbox" id="cfg-reverse"><span class="switch-slider"></span></label>
        </div>`;
    } else if (drill.id === "find_word") {
      cfg.count = lvl <= 3 ? 12 : (lvl <= 6 ? 15 : 18);
      cfg.rounds = 8;
      optsHtml = `
        <div class="control-label">Kelime Yoğunluğu</div>
        <div class="option-pills" data-cfg="count">
          <button class="opt-pill ${cfg.count === 12 ? 'selected' : ''}" data-val="12">12 Kelime</button>
          <button class="opt-pill ${cfg.count === 15 ? 'selected' : ''}" data-val="15">15 Kelime</button>
          <button class="opt-pill ${cfg.count === 18 ? 'selected' : ''}" data-val="18">18 Kelime</button>
          <button class="opt-pill" data-val="24">24 Kelime</button>
        </div>`;
    } else if (drill.id === "line_of_sight") {
      cfg.speedMs = Math.max(600, 1500 - lvl * 90);
      optsHtml = `
        <div class="control-label">Gösterim Süresi</div>
        <div class="option-pills" data-cfg="speedMs">
          <button class="opt-pill ${cfg.speedMs >= 1200 ? 'selected' : ''}" data-val="1400">Rahat (1.4 sn)</button>
          <button class="opt-pill ${cfg.speedMs < 1200 && cfg.speedMs > 850 ? 'selected' : ''}" data-val="950">Orta (0.95 sn)</button>
          <button class="opt-pill ${cfg.speedMs <= 850 ? 'selected' : ''}" data-val="650">Hızlı (0.65 sn)</button>
        </div>`;
    } else if (drill.id === "running_words") {
      cfg.wpm = 140 + lvl * 25;
      optsHtml = `
        <div class="control-label">Akış Hızı</div>
        <div class="option-pills" data-cfg="wpm">
          <button class="opt-pill ${cfg.wpm <= 180 ? 'selected' : ''}" data-val="160">160 KDK</button>
          <button class="opt-pill ${cfg.wpm > 180 && cfg.wpm <= 260 ? 'selected' : ''}" data-val="230">230 KDK</button>
          <button class="opt-pill ${cfg.wpm > 260 && cfg.wpm <= 340 ? 'selected' : ''}" data-val="310">310 KDK</button>
          <button class="opt-pill ${cfg.wpm > 340 ? 'selected' : ''}" data-val="400">400 KDK</button>
        </div>`;
    } else if (drill.id === "word_chains") {
      cfg.gridCount = lvl <= 3 ? 9 : (lvl <= 6 ? 12 : 15);
      optsHtml = `
        <div class="control-label">Tur Başına Kelime Sayısı</div>
        <div class="option-pills" data-cfg="gridCount">
          <button class="opt-pill ${cfg.gridCount === 9 ? 'selected' : ''}" data-val="9">9 Kelime</button>
          <button class="opt-pill ${cfg.gridCount === 12 ? 'selected' : ''}" data-val="12">12 Kelime</button>
          <button class="opt-pill ${cfg.gridCount === 15 ? 'selected' : ''}" data-val="15">15 Kelime</button>
        </div>`;
    } else if (drill.id === "letter_search") {
      cfg.size = lvl <= 3 ? 7 : (lvl <= 6 ? 8 : 9);
      optsHtml = `
        <div class="control-label">Matris Boyutu</div>
        <div class="option-pills" data-cfg="size">
          <button class="opt-pill ${cfg.size === 7 ? 'selected' : ''}" data-val="7">7×7</button>
          <button class="opt-pill ${cfg.size === 8 ? 'selected' : ''}" data-val="8">8×8</button>
          <button class="opt-pill ${cfg.size === 9 ? 'selected' : ''}" data-val="9">9×9</button>
        </div>`;
    } else if (drill.id === "eye_saccade") {
      cfg.pattern = "infinity"; // horizontal | vertical | z | infinity | corners
      cfg.speed = 2;
      optsHtml = `
        <div class="control-label">Göz Rotası</div>
        <div class="option-pills" data-cfg="pattern">
          <button class="opt-pill" data-val="horizontal">Yatay</button>
          <button class="opt-pill" data-val="vertical">Dikey</button>
          <button class="opt-pill" data-val="z">Z-Tarama</button>
          <button class="opt-pill selected" data-val="infinity">Sonsuzluk ∞</button>
          <button class="opt-pill" data-val="corners">Köşe Sıçrama</button>
        </div>
        <div class="control-label mt-12">Hız</div>
        <div class="option-pills" data-cfg="speed">
          <button class="opt-pill" data-val="1">Yavaş</button>
          <button class="opt-pill selected" data-val="2">Orta</button>
          <button class="opt-pill" data-val="3">Hızlı</button>
          <button class="opt-pill" data-val="4">Pro</button>
        </div>`;
    } else if (drill.id === "memory_matrix") {
      cfg.startTiles = Math.min(7, 3 + Math.floor(lvl / 2));
      optsHtml = `
        <div class="control-label">Başlangıç Kare Sayısı</div>
        <div class="option-pills" data-cfg="startTiles">
          ${[3, 4, 5, 6].map(n => `<button class="opt-pill ${cfg.startTiles === n ? 'selected' : ''}" data-val="${n}">${n} Kare</button>`).join("")}
        </div>`;
    } else if (drill.id === "stroop") {
      cfg.rounds = 15;
      optsHtml = `
        <div class="control-label">Soru Sayısı</div>
        <div class="option-pills" data-cfg="rounds">
          <button class="opt-pill" data-val="10">10 Soru</button>
          <button class="opt-pill selected" data-val="15">15 Soru</button>
          <button class="opt-pill" data-val="25">25 Soru</button>
        </div>`;
    } else if (drill.id === "flash_read") {
      cfg.flashMs = Math.max(150, 460 - lvl * 30);
      optsHtml = `
        <div class="control-label">Flaş Süresi</div>
        <div class="option-pills" data-cfg="flashMs">
          <button class="opt-pill ${cfg.flashMs >= 380 ? 'selected' : ''}" data-val="420">420 ms (Rahat)</button>
          <button class="opt-pill ${cfg.flashMs < 380 && cfg.flashMs >= 260 ? 'selected' : ''}" data-val="300">300 ms (Orta)</button>
          <button class="opt-pill ${cfg.flashMs < 260 && cfg.flashMs >= 190 ? 'selected' : ''}" data-val="210">210 ms (Hızlı)</button>
          <button class="opt-pill ${cfg.flashMs < 190 ? 'selected' : ''}" data-val="140">140 ms (Usta)</button>
        </div>`;
    }

    body.innerHTML = `
      <div class="setup-card">
        <div class="row">
          <div class="drill-icon" style="width:48px;height:48px;border-radius:14px;">${drill.icon}</div>
          <div>
            <div style="font-size:18px;font-weight:800;">${escapeHtml(drill.name)}</div>
            <div class="text-sm text-muted">${escapeHtml(drill.catLabel)} • Seviye ${lvl}${best ? ` • Rekor: ${escapeHtml(best.label)}` : ""}</div>
          </div>
        </div>
        <p class="text-sm mt-12" style="color:var(--text-secondary);margin-bottom:0;">${escapeHtml(drill.shortDesc)}</p>
        <div class="mt-12" style="padding:10px 12px;border-radius:11px;background:var(--accent-soft);color:var(--text);font-size:13px;">
          <strong>İpucu:</strong> ${escapeHtml(drill.tip)}
        </div>
      </div>
      ${optsHtml ? `<div class="setup-card">${optsHtml}</div>` : ""}
      <div style="margin-top:auto;padding-top:10px;">
        <button class="btn btn-primary btn-block" id="btn-start-drill" style="padding:15px;font-size:16px;">Egzersizi Başlat</button>
      </div>
    `;

    body.querySelectorAll(".option-pills").forEach(group => {
      const key = group.dataset.cfg;
      group.querySelectorAll(".opt-pill").forEach(btn => {
        btn.addEventListener("click", () => {
          SFX.tap();
          group.querySelectorAll(".opt-pill").forEach(b => b.classList.remove("selected"));
          btn.classList.add("selected");
          const raw = btn.dataset.val;
          cfg[key] = /^\d+$/.test(raw) ? parseInt(raw, 10) : raw;
        });
      });
    });

    document.getElementById("btn-start-drill").addEventListener("click", () => {
      SFX.ok();
      NativeBridge.vibrate(20);
      const sh = document.getElementById("cfg-shuffle");
      if (sh) cfg.shuffleAfter = sh.checked;
      const rev = document.getElementById("cfg-reverse");
      if (rev) cfg.reverse = rev.checked;
      runDrillEngine(drill, cfg, body);
    });
  }

  // ---- Egzersiz Sonuç Ekranı ----
  function showResult(drill, { mainText, subText, metricValue, metricLabel, accuracy, durationSec, suggestedLevelDelta = 0, stats = [] }) {
    stopActive();
    SFX.win();
    NativeBridge.vibrate(35);

    const res = window.RP_CORE.recordDrillSession({
      drillId: drill.id,
      metricValue,
      metricLabel,
      accuracy,
      durationSec,
      suggestedLevelDelta
    });

    const body = document.getElementById("ov-body");
    const hasNext = dailyQueue && dailyQueue.idx + 1 < dailyQueue.ids.length;

    body.innerHTML = `
      <div class="result-hero">
        ${res.isRecord ? `<div class="result-badge">YENİ REKOR</div>` : `<div class="result-badge" style="background:var(--success-soft);color:var(--success);">TAMAMLANDI</div>`}
        <div class="result-score">${escapeHtml(mainText)}</div>
        <div class="text-sm text-muted mt-8">${escapeHtml(subText)}</div>
        <div class="row" style="justify-content:center;margin-top:14px;">
          <span class="pill pill-xp">+${res.xp} XP</span>
          ${res.newLvl > res.oldLvl ? `<span class="pill" style="color:var(--success);">Seviye ${res.newLvl} ↑</span>` : `<span class="pill">Seviye ${res.newLvl}</span>`}
        </div>
      </div>

      <div class="kpi-grid" style="margin-top:0;margin-bottom:16px;">
        ${stats.map(s => `
          <div class="kpi-card">
            <div class="kpi-val">${escapeHtml(s.val)}</div>
            <div class="kpi-lbl">${escapeHtml(s.lbl)}</div>
          </div>
        `).join("")}
      </div>

      <div style="margin-top:auto;display:flex;flex-direction:column;gap:10px;">
        ${hasNext ? `<button class="btn btn-success btn-block" id="btn-next-daily">Sonraki Günlük Egzersiz (${dailyQueue.idx + 2}/${dailyQueue.ids.length}) →</button>` : ""}
        <button class="btn btn-primary btn-block" id="btn-retry-drill">Tekrar Oyna</button>
        <button class="btn btn-secondary btn-block" id="btn-done-drill">Ana Ekrana Dön</button>
      </div>
    `;

    if (hasNext) {
      document.getElementById("btn-next-daily").addEventListener("click", () => {
        dailyQueue.idx += 1;
        launchDrill(dailyQueue.ids[dailyQueue.idx], true);
      });
    }
    document.getElementById("btn-retry-drill").addEventListener("click", () => {
      launchDrill(drill.id, !!dailyQueue);
    });
    document.getElementById("btn-done-drill").addEventListener("click", closeOverlay);
  }

  // ---- 12 EGZERSİZ MOTORU DİSPATCHER ----
  function runDrillEngine(drill, cfg, body) {
    const engines = {
      schulte: runSchulte,
      even_numbers: runEvenNumbers,
      remember_number: runRememberNumber,
      find_word: runFindWord,
      line_of_sight: runLineOfSight,
      running_words: runRunningWords,
      word_chains: runWordChains,
      letter_search: runLetterSearch,
      eye_saccade: runEyeSaccade,
      memory_matrix: runMemoryMatrix,
      stroop: runStroop,
      flash_read: runFlashRead
    };
    if (engines[drill.id]) engines[drill.id](drill, cfg, body);
  }

  // =========================================================================
  // 1. SCHULTE TABLOSU (Normal / Ters / Gorbov Kırmızı-Siyah / Türkçe Harfler)
  // =========================================================================
  function runSchulte(drill, cfg, body) {
    const size = cfg.size || 5;
    const total = size * size;
    let sequence = [];
    let cells = [];

    if (cfg.mode === "letters") {
      const letters = window.RP_DATA.TR_ALPHABET.slice(0, Math.min(total, 29));
      while (letters.length < total) letters.push(String(letters.length - 28));
      sequence = letters.map(ch => ({ key: ch, label: ch, cls: "" }));
    } else if (cfg.mode === "gorbov") {
      const blackCount = Math.ceil(total / 2);
      const redCount = total - blackCount;
      const bItems = Array.from({ length: blackCount }, (_, i) => ({ key: `B${i + 1}`, label: String(i + 1), cls: "gorbov-black", tag: `Siyah ${i + 1}` }));
      const rItems = Array.from({ length: redCount }, (_, i) => ({ key: `R${redCount - i}`, label: String(redCount - i), cls: "gorbov-red", tag: `Kırmızı ${redCount - i}` }));
      for (let i = 0; i < blackCount; i++) {
        sequence.push(bItems[i]);
        if (rItems[i]) sequence.push(rItems[i]);
      }
    } else {
      const nums = Array.from({ length: total }, (_, i) => i + 1);
      if (cfg.mode === "reverse") nums.reverse();
      sequence = nums.map(n => ({ key: String(n), label: String(n), cls: "" }));
    }

    cells = shuffle(sequence);
    let idx = 0;
    let errors = 0;
    const startTs = performance.now();
    let timerId = null;

    const fontSize = size <= 4 ? "26px" : size === 5 ? "21px" : size === 6 ? "17px" : "14px";

    body.innerHTML = `
      <div class="hud-bar">
        <div class="hud-box"><div class="hud-label">Hedef</div><div class="hud-val target" id="sc-target">${sequence[0].tag || sequence[0].label}</div></div>
        <div class="hud-box"><div class="hud-label">Süre</div><div class="hud-val" id="sc-time">0.0 sn</div></div>
        <div class="hud-box"><div class="hud-label">Hata</div><div class="hud-val" id="sc-err">0</div></div>
      </div>
      <div class="board-wrap">
        <div class="center-dot"></div>
        <div class="schulte-grid" id="sc-grid" style="grid-template-columns:repeat(${size},1fr);"></div>
      </div>
      <div class="text-center text-sm text-muted mt-12">Gözünü ortadaki kırmızı noktada sabit tut</div>
    `;

    const gridEl = document.getElementById("sc-grid");
    const targetEl = document.getElementById("sc-target");
    const timeEl = document.getElementById("sc-time");
    const errEl = document.getElementById("sc-err");

    function renderGrid() {
      gridEl.innerHTML = cells.map(c => {
        const done = sequence.findIndex(s => s.key === c.key) < idx;
        return `<button class="grid-cell ${c.cls} ${done && !cfg.shuffleAfter ? 'hit-fade' : ''}" data-key="${c.key}" style="font-size:${fontSize}">${c.label}</button>`;
      }).join("");
    }

    renderGrid();

    timerId = setInterval(() => {
      timeEl.textContent = ((performance.now() - startTs) / 1000).toFixed(1) + " sn";
    }, 100);
    activeCleanup = () => clearInterval(timerId);

    gridEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".grid-cell");
      if (!btn) return;
      const expected = sequence[idx];
      if (btn.dataset.key === expected.key) {
        SFX.ok();
        NativeBridge.vibrate(12);
        idx++;
        if (idx >= sequence.length) {
          const sec = (performance.now() - startTs) / 1000;
          const acc = Math.round((total / (total + errors)) * 100);
          showResult(drill, {
            mainText: sec.toFixed(1) + " sn",
            subText: `${size}×${size} Schulte (${cfg.mode === "gorbov" ? "Gorbov" : cfg.mode === "reverse" ? "Ters" : cfg.mode === "letters" ? "Harfler" : "Klasik"})`,
            metricValue: Number(sec.toFixed(2)),
            metricLabel: `${sec.toFixed(1)} sn`,
            accuracy: acc,
            durationSec: sec,
            suggestedLevelDelta: (acc >= 92 && sec < size * size * 1.1) ? 1 : 0,
            stats: [
              { val: `${acc}%`, lbl: "Doğruluk" },
              { val: `${errors}`, lbl: "Hata" },
              { val: `${(sec / total).toFixed(2)}s`, lbl: "Öğe / sn" }
            ]
          });
          return;
        }
        targetEl.textContent = sequence[idx].tag || sequence[idx].label;
        if (cfg.shuffleAfter) {
          cells = shuffle(cells);
          renderGrid();
        } else {
          btn.classList.add("hit-fade");
        }
      } else {
        SFX.err();
        NativeBridge.vibrate(35);
        errors++;
        errEl.textContent = errors;
        btn.classList.remove("miss");
        void btn.offsetWidth;
        btn.classList.add("miss");
      }
    });
  }

  // =========================================================================
  // 2. ÇİFT & TEK SAYILAR (Even / Odd / 3'ün Katları)
  // =========================================================================
  function runEvenNumbers(drill, cfg, body) {
    const size = cfg.size || 5;
    const total = size * size;
    const baseOffset = Math.floor(Math.random() * 20) + 1;
    const numbers = Array.from({ length: total }, (_, i) => baseOffset + i);

    const matchFn = cfg.rule === "odd"
      ? (n => n % 2 !== 0)
      : cfg.rule === "mult3"
        ? (n => n % 3 === 0)
        : (n => n % 2 === 0);

    const targets = numbers.filter(matchFn).sort((a, b) => a - b);
    const cells = shuffle(numbers);
    let idx = 0;
    let errors = 0;
    const startTs = performance.now();
    const ruleLabel = cfg.rule === "odd" ? "Tek Sayılar" : cfg.rule === "mult3" ? "3'ün Katları" : "Çift Sayılar";

    body.innerHTML = `
      <div class="hud-bar">
        <div class="hud-box"><div class="hud-label">Kalan</div><div class="hud-val target" id="ev-rem">${targets.length}</div></div>
        <div class="hud-box"><div class="hud-label">Sıradaki</div><div class="hud-val" id="ev-next">${targets[0]}</div></div>
        <div class="hud-box"><div class="hud-label">Süre</div><div class="hud-val" id="ev-time">0.0 sn</div></div>
      </div>
      <div class="board-wrap">
        <div class="schulte-grid" id="ev-grid" style="grid-template-columns:repeat(${size},1fr);">
          ${cells.map(n => `<button class="grid-cell" data-n="${n}" style="font-size:${size <= 4 ? '24px' : size === 5 ? '20px' : '16px'}">${n}</button>`).join("")}
        </div>
      </div>
      <div class="text-center text-sm text-muted mt-12">Yalnızca <strong>${ruleLabel}</strong> küçükten büyüğe seç</div>
    `;

    const timerId = setInterval(() => {
      document.getElementById("ev-time").textContent = ((performance.now() - startTs) / 1000).toFixed(1) + " sn";
    }, 100);
    activeCleanup = () => clearInterval(timerId);

    document.getElementById("ev-grid").addEventListener("click", (e) => {
      const btn = e.target.closest(".grid-cell");
      if (!btn || btn.classList.contains("hit")) return;
      const val = parseInt(btn.dataset.n, 10);
      if (val === targets[idx]) {
        SFX.ok();
        NativeBridge.vibrate(12);
        btn.classList.add("hit");
        idx++;
        document.getElementById("ev-rem").textContent = targets.length - idx;
        if (idx >= targets.length) {
          const sec = (performance.now() - startTs) / 1000;
          const acc = Math.round((targets.length / (targets.length + errors)) * 100);
          showResult(drill, {
            mainText: sec.toFixed(1) + " sn",
            subText: `${ruleLabel} (${size}×${size} tablo)`,
            metricValue: Number(sec.toFixed(2)),
            metricLabel: `${sec.toFixed(1)} sn`,
            accuracy: acc,
            durationSec: sec,
            suggestedLevelDelta: acc >= 90 ? 1 : 0,
            stats: [
              { val: `${acc}%`, lbl: "Doğruluk" },
              { val: `${targets.length}`, lbl: "Bulunan" },
              { val: `${errors}`, lbl: "Hata" }
            ]
          });
          return;
        }
        document.getElementById("ev-next").textContent = targets[idx];
      } else {
        SFX.err();
        NativeBridge.vibrate(35);
        errors++;
        btn.classList.remove("miss");
        void btn.offsetWidth;
        btn.classList.add("miss");
      }
    });
  }

  // =========================================================================
  // 3. SAYIYI HATIRLA (Working Memory — 5 Tur Adaptif)
  // =========================================================================
  function runRememberNumber(drill, cfg, body) {
    let digits = cfg.startDigits || 4;
    let round = 1;
    const totalRounds = 5;
    let correctCount = 0;
    let maxDigitsSolved = 0;
    let currentNum = "";
    let userInput = "";
    let phase = "show"; // show | input
    const startTs = performance.now();
    let timeoutId = null;

    activeCleanup = () => clearTimeout(timeoutId);

    body.innerHTML = `
      <div class="hud-bar">
        <div class="hud-box"><div class="hud-label">Tur</div><div class="hud-val" id="rn-round">1/${totalRounds}</div></div>
        <div class="hud-box"><div class="hud-label">Uzunluk</div><div class="hud-val target" id="rn-len">${digits} hane</div></div>
        <div class="hud-box"><div class="hud-label">Doğru</div><div class="hud-val" id="rn-ok">0</div></div>
      </div>
      <div class="flash-stage" id="rn-stage">
        <div class="text-sm text-muted" id="rn-hint">Sayiyi dikkatle incele</div>
        <div class="big-number mt-8" id="rn-display">----</div>
      </div>
      <div class="keypad" id="rn-pad" style="opacity:0.35;pointer-events:none;">
        ${[1,2,3,4,5,6,7,8,9,"Sil",0,"Tamam"].map(k =>
          `<button class="key-btn ${typeof k === 'string' ? 'action' : ''}" data-k="${k}">${k}</button>`
        ).join("")}
      </div>
    `;

    const roundEl = document.getElementById("rn-round");
    const lenEl = document.getElementById("rn-len");
    const okEl = document.getElementById("rn-ok");
    const hintEl = document.getElementById("rn-hint");
    const dispEl = document.getElementById("rn-display");
    const padEl = document.getElementById("rn-pad");

    function startRound() {
      userInput = "";
      phase = "show";
      currentNum = "";
      for (let i = 0; i < digits; i++) {
        currentNum += String(i === 0 ? Math.floor(Math.random() * 9) + 1 : Math.floor(Math.random() * 10));
      }
      roundEl.textContent = `${round}/${totalRounds}`;
      lenEl.textContent = `${digits} hane`;
      hintEl.textContent = cfg.reverse ? "Hafızanda tut (TERSİNDEN gireceksin!)" : "Sayıyı hafızanda tut...";
      dispEl.style.color = "var(--text)";
      dispEl.textContent = currentNum;
      padEl.style.opacity = "0.3";
      padEl.style.pointerEvents = "none";

      const showMs = 1100 + digits * 340;
      timeoutId = setTimeout(() => {
        phase = "input";
        hintEl.textContent = cfg.reverse ? "Sayıyı TERSİNDEN gir:" : "Hatırladığın sayıyı gir:";
        dispEl.textContent = "_".repeat(digits);
        padEl.style.opacity = "1";
        padEl.style.pointerEvents = "auto";
      }, showMs);
    }

    function submit() {
      const expected = cfg.reverse ? currentNum.split("").reverse().join("") : currentNum;
      const isOk = userInput === expected;
      phase = "show";
      padEl.style.opacity = "0.3";
      padEl.style.pointerEvents = "none";

      if (isOk) {
        SFX.ok();
        NativeBridge.vibrate(15);
        correctCount++;
        maxDigitsSolved = Math.max(maxDigitsSolved, digits);
        okEl.textContent = correctCount;
        dispEl.style.color = "var(--success)";
        hintEl.textContent = "Harika! Doğru hatırladın.";
        digits = Math.min(12, digits + 1);
      } else {
        SFX.err();
        NativeBridge.vibrate(40);
        dispEl.style.color = "var(--danger)";
        hintEl.textContent = `Doğru cevap: ${expected}`;
        digits = Math.max(4, digits - 1);
      }

      timeoutId = setTimeout(() => {
        if (round >= totalRounds) {
          const sec = (performance.now() - startTs) / 1000;
          const acc = Math.round((correctCount / totalRounds) * 100);
          showResult(drill, {
            mainText: `${maxDigitsSolved || cfg.startDigits} Hane`,
            subText: `${correctCount}/${totalRounds} tur doğru${cfg.reverse ? " (Ters Mod)" : ""}`,
            metricValue: maxDigitsSolved,
            metricLabel: `${maxDigitsSolved} hane`,
            accuracy: acc,
            durationSec: sec,
            suggestedLevelDelta: correctCount >= 4 ? 1 : 0,
            stats: [
              { val: `${acc}%`, lbl: "Doğruluk" },
              { val: `${maxDigitsSolved}`, lbl: "Maks Hane" },
              { val: fmtSec(sec), lbl: "Süre" }
            ]
          });
        } else {
          round++;
          startRound();
        }
      }, 1100);
    }

    padEl.addEventListener("click", (e) => {
      if (phase !== "input") return;
      const btn = e.target.closest(".key-btn");
      if (!btn) return;
      const k = btn.dataset.k;
      SFX.tap();
      if (k === "Sil") {
        userInput = userInput.slice(0, -1);
      } else if (k === "Tamam") {
        if (userInput.length > 0) submit();
        return;
      } else if (userInput.length < digits) {
        userInput += k;
      }
      dispEl.textContent = userInput.padEnd(digits, "_");
      if (userInput.length === digits) {
        timeoutId = setTimeout(submit, 180);
      }
    });

    startRound();
  }

  // =========================================================================
  // 4. KELİMEYİ BUL (Find the Word)
  // =========================================================================
  function runFindWord(drill, cfg, body) {
    const count = cfg.count || 15;
    const totalRounds = cfg.rounds || 8;
    let round = 0;
    let errors = 0;
    const startTs = performance.now();
    let currentTarget = "";

    body.innerHTML = `
      <div class="hud-bar">
        <div class="hud-box"><div class="hud-label">Tur</div><div class="hud-val" id="fw-round">1/${totalRounds}</div></div>
        <div class="hud-box"><div class="hud-label">Süre</div><div class="hud-val" id="fw-time">0.0 sn</div></div>
        <div class="hud-box"><div class="hud-label">Hata</div><div class="hud-val" id="fw-err">0</div></div>
      </div>
      <div class="card text-center" style="margin-bottom:12px;padding:12px;border-color:var(--accent);">
        <div class="text-sm text-muted">Aşağıda bu kelimeyi hızla bul:</div>
        <div style="font-size:24px;font-weight:900;color:var(--accent);margin-top:2px;" id="fw-target">---</div>
      </div>
      <div class="word-grid" id="fw-grid"></div>
    `;

    const timerId = setInterval(() => {
      document.getElementById("fw-time").textContent = ((performance.now() - startTs) / 1000).toFixed(1) + " sn";
    }, 100);
    activeCleanup = () => clearInterval(timerId);

    function nextRound() {
      round++;
      if (round > totalRounds) {
        const sec = (performance.now() - startTs) / 1000;
        const acc = Math.round((totalRounds / (totalRounds + errors)) * 100);
        showResult(drill, {
          mainText: sec.toFixed(1) + " sn",
          subText: `${totalRounds} kelime (${count}'li matris)`,
          metricValue: Number(sec.toFixed(2)),
          metricLabel: `${sec.toFixed(1)} sn`,
          accuracy: acc,
          durationSec: sec,
          suggestedLevelDelta: acc >= 90 && sec < totalRounds * 2.2 ? 1 : 0,
          stats: [
            { val: `${acc}%`, lbl: "Doğruluk" },
            { val: `${(sec / totalRounds).toFixed(2)}s`, lbl: "Ort. Bulma" },
            { val: `${errors}`, lbl: "Hata" }
          ]
        });
        return;
      }
      document.getElementById("fw-round").textContent = `${round}/${totalRounds}`;
      const words = shuffle(window.RP_DATA.TR_WORDS).slice(0, count);
      currentTarget = words[Math.floor(Math.random() * words.length)];
      document.getElementById("fw-target").textContent = currentTarget.toUpperCase();
      document.getElementById("fw-grid").innerHTML = words.map(w =>
        `<button class="word-cell" data-w="${w}">${w}</button>`
      ).join("");
    }

    document.getElementById("fw-grid").addEventListener("click", (e) => {
      const btn = e.target.closest(".word-cell");
      if (!btn) return;
      if (btn.dataset.w === currentTarget) {
        SFX.ok();
        NativeBridge.vibrate(12);
        btn.classList.add("hit");
        setTimeout(nextRound, 140);
      } else {
        SFX.err();
        NativeBridge.vibrate(35);
        errors++;
        document.getElementById("fw-err").textContent = errors;
        btn.classList.remove("miss");
        void btn.offsetWidth;
        btn.classList.add("miss");
      }
    });

    nextRound();
  }

  // =========================================================================
  // 5. GÖRÜŞ ALANI PİRAMİDİ (Line of Sight — Çevresel Görüş Genişletme)
  // =========================================================================
  function runLineOfSight(drill, cfg, body) {
    const totalRounds = 12;
    let round = 0;
    let score = 0;
    let gapPx = 28; // Her turda merkeze uzaklık genişler!
    let isSame = false;
    let waitingAnswer = false;
    const startTs = performance.now();
    let timerId = null;
    activeCleanup = () => clearTimeout(timerId);

    body.innerHTML = `
      <div class="hud-bar">
        <div class="hud-box"><div class="hud-label">Tur</div><div class="hud-val" id="ls-round">1/${totalRounds}</div></div>
        <div class="hud-box"><div class="hud-label">Genişlik</div><div class="hud-val target" id="ls-gap">${gapPx} px</div></div>
        <div class="hud-box"><div class="hud-label">Doğru</div><div class="hud-val" id="ls-ok">0</div></div>
      </div>
      <div class="pyramid-stage">
        <div class="center-axis"></div>
        <div class="text-sm text-muted" id="ls-msg" style="position:absolute;top:12px;">Kırmızı çizgiye bak, gözünü oynatma!</div>
        <div class="pyramid-row" id="ls-row" style="gap:${gapPx}px;opacity:0;">
          <span id="ls-left">---</span>
          <span id="ls-right">---</span>
        </div>
      </div>
      <div class="row mt-16">
        <button class="btn btn-success btn-block" id="ls-same" style="padding:16px;">AYNI</button>
        <button class="btn btn-danger btn-block" id="ls-diff" style="padding:16px;">FARKLI</button>
      </div>
    `;

    const rowEl = document.getElementById("ls-row");
    const leftEl = document.getElementById("ls-left");
    const rightEl = document.getElementById("ls-right");
    const msgEl = document.getElementById("ls-msg");

    function nextRound() {
      round++;
      if (round > totalRounds) {
        const sec = (performance.now() - startTs) / 1000;
        const acc = Math.round((score / totalRounds) * 100);
        showResult(drill, {
          mainText: `${score}/${totalRounds}`,
          subText: `Maksimum görüş genişliği: ${gapPx} px`,
          metricValue: score * 10 + Math.round(gapPx / 5),
          metricLabel: `${acc}% (${gapPx}px)`,
          accuracy: acc,
          durationSec: sec,
          suggestedLevelDelta: acc >= 85 ? 1 : 0,
          stats: [
            { val: `${acc}%`, lbl: "Doğruluk" },
            { val: `${gapPx}px`, lbl: "Görüş Genişliği" },
            { val: fmtSec(sec), lbl: "Süre" }
          ]
        });
        return;
      }

      document.getElementById("ls-round").textContent = `${round}/${totalRounds}`;
      document.getElementById("ls-gap").textContent = `${gapPx} px`;
      waitingAnswer = false;
      rowEl.style.opacity = "0";
      rowEl.style.gap = `${gapPx}px`;
      msgEl.textContent = "Merkeze odaklan...";

      const pair = window.RP_DATA.SIMILAR_WORD_SETS[Math.floor(Math.random() * window.RP_DATA.SIMILAR_WORD_SETS.length)];
      isSame = Math.random() < 0.5;
      leftEl.textContent = pair[0];
      rightEl.textContent = isSame ? pair[0] : pair[1];

      timerId = setTimeout(() => {
        rowEl.style.opacity = "1";
        waitingAnswer = true;
        msgEl.textContent = "Aynı mı, farklı mı?";
        timerId = setTimeout(() => {
          rowEl.style.opacity = "0";
        }, cfg.speedMs || 950);
      }, 450);
    }

    function answer(choiceSame) {
      if (!waitingAnswer) return;
      waitingAnswer = false;
      clearTimeout(timerId);
      rowEl.style.opacity = "0";

      if (choiceSame === isSame) {
        SFX.ok();
        NativeBridge.vibrate(12);
        score++;
        document.getElementById("ls-ok").textContent = score;
        gapPx = Math.min(180, gapPx + 14);
        msgEl.textContent = "Doğru! Görüş alanı genişliyor...";
      } else {
        SFX.err();
        NativeBridge.vibrate(35);
        gapPx = Math.max(24, gapPx - 12);
        msgEl.textContent = isSame ? "Aynıydı!" : "Farklıydı!";
      }
      timerId = setTimeout(nextRound, 450);
    }

    document.getElementById("ls-same").addEventListener("click", () => answer(true));
    document.getElementById("ls-diff").addEventListener("click", () => answer(false));
    nextRound();
  }

  // =========================================================================
  // 6. KAYAN KELİMELER (Running Words — Kategori Yakalama)
  // =========================================================================
  function runRunningWords(drill, cfg, body) {
    const cat = window.RP_DATA.WORD_CATEGORIES[Math.floor(Math.random() * window.RP_DATA.WORD_CATEGORIES.length)];
    const totalWords = 24;
    const stream = [];
    for (let i = 0; i < totalWords; i++) {
      const isTarget = Math.random() < 0.36;
      const pool = isTarget ? cat.targets : cat.distractors;
      stream.push({ word: pool[Math.floor(Math.random() * pool.length)], isTarget, tapped: false });
    }
    const targetTotal = stream.filter(s => s.isTarget).length || 1;
    const intervalMs = Math.round(60000 / (cfg.wpm || 220)) + 260;

    let idx = -1;
    let hits = 0;
    let falsePos = 0;
    const startTs = performance.now();
    let timerId = null;

    body.innerHTML = `
      <div class="hud-bar">
        <div class="hud-box"><div class="hud-label">İlerleme</div><div class="hud-val" id="rw-prog">0/${totalWords}</div></div>
        <div class="hud-box"><div class="hud-label">Yakalanan</div><div class="hud-val target" id="rw-hits">0</div></div>
        <div class="hud-box"><div class="hud-label">Yanlış</div><div class="hud-val" id="rw-err">0</div></div>
      </div>
      <div class="card text-center" style="margin-bottom:12px;padding:12px;border-color:var(--warning);">
        <div class="text-sm text-muted">Hedef Kategori:</div>
        <div style="font-size:20px;font-weight:900;color:var(--warning);">${escapeHtml(cat.name)}</div>
      </div>
      <div class="runner-track" id="rw-track">
        <div class="runner-word" id="rw-word">Hazır...</div>
      </div>
      <button class="btn btn-primary btn-block" id="rw-catch" style="padding:18px;font-size:17px;">YAKALA! (Kategoriye Uygun)</button>
    `;

    const wordEl = document.getElementById("rw-word");
    const trackEl = document.getElementById("rw-track");

    function step() {
      idx++;
      if (idx >= totalWords) {
        clearInterval(timerId);
        const sec = (performance.now() - startTs) / 1000;
        const acc = Math.max(0, Math.round(((hits - falsePos * 0.5) / targetTotal) * 100));
        showResult(drill, {
          mainText: `${acc}%`,
          subText: `${cat.name} • ${hits}/${targetTotal} yakalandı`,
          metricValue: acc,
          metricLabel: `${acc}%`,
          accuracy: acc,
          durationSec: sec,
          suggestedLevelDelta: acc >= 85 ? 1 : 0,
          stats: [
            { val: `${hits}/${targetTotal}`, lbl: "Yakalanan" },
            { val: `${falsePos}`, lbl: "Yanlış Basım" },
            { val: `${cfg.wpm}`, lbl: "KDK Hızı" }
          ]
        });
        return;
      }
      document.getElementById("rw-prog").textContent = `${idx + 1}/${totalWords}`;
      wordEl.textContent = stream[idx].word;
      trackEl.style.borderColor = "var(--border-strong)";
    }

    timerId = setInterval(step, intervalMs);
    activeCleanup = () => clearInterval(timerId);
    setTimeout(step, 350);

    document.getElementById("rw-catch").addEventListener("click", () => {
      if (idx < 0 || idx >= totalWords) return;
      const cur = stream[idx];
      if (cur.tapped) return;
      cur.tapped = true;
      if (cur.isTarget) {
        SFX.ok();
        NativeBridge.vibrate(14);
        hits++;
        document.getElementById("rw-hits").textContent = hits;
        trackEl.style.borderColor = "var(--success)";
      } else {
        SFX.err();
        NativeBridge.vibrate(35);
        falsePos++;
        document.getElementById("rw-err").textContent = falsePos;
        trackEl.style.borderColor = "var(--danger)";
      }
    });
  }

  // =========================================================================
  // 7. KELİME ZİNCİRİ (Benzer Kelimeler Arasında Farklıyı Bul)
  // =========================================================================
  function runWordChains(drill, cfg, body) {
    const gridCount = cfg.gridCount || 12;
    const totalRounds = 10;
    let round = 0;
    let errors = 0;
    let oddIndex = 0;
    const startTs = performance.now();

    body.innerHTML = `
      <div class="hud-bar">
        <div class="hud-box"><div class="hud-label">Tur</div><div class="hud-val" id="wc-round">1/${totalRounds}</div></div>
        <div class="hud-box"><div class="hud-label">Süre</div><div class="hud-val target" id="wc-time">0.0 sn</div></div>
        <div class="hud-box"><div class="hud-label">Hata</div><div class="hud-val" id="wc-err">0</div></div>
      </div>
      <div class="text-center text-sm text-muted" style="margin-bottom:10px;">Tek farklı yazılmış kelimeye hızla dokun</div>
      <div class="word-grid" id="wc-grid"></div>
    `;

    const timerId = setInterval(() => {
      document.getElementById("wc-time").textContent = ((performance.now() - startTs) / 1000).toFixed(1) + " sn";
    }, 100);
    activeCleanup = () => clearInterval(timerId);

    const pairs = shuffle(window.RP_DATA.SIMILAR_WORD_SETS);

    function nextRound() {
      round++;
      if (round > totalRounds) {
        const sec = (performance.now() - startTs) / 1000;
        const acc = Math.round((totalRounds / (totalRounds + errors)) * 100);
        showResult(drill, {
          mainText: sec.toFixed(1) + " sn",
          subText: `${totalRounds} turda tek farklı kelimeyi bulma`,
          metricValue: Number(sec.toFixed(2)),
          metricLabel: `${sec.toFixed(1)} sn`,
          accuracy: acc,
          durationSec: sec,
          suggestedLevelDelta: acc >= 90 && sec < totalRounds * 2 ? 1 : 0,
          stats: [
            { val: `${acc}%`, lbl: "Doğruluk" },
            { val: `${(sec / totalRounds).toFixed(2)}s`, lbl: "Tur Ort." },
            { val: `${errors}`, lbl: "Hata" }
          ]
        });
        return;
      }
      document.getElementById("wc-round").textContent = `${round}/${totalRounds}`;
      const pair = pairs[(round - 1) % pairs.length];
      const flip = Math.random() < 0.5;
      const majority = flip ? pair[0] : pair[1];
      const odd = flip ? pair[1] : pair[0];
      oddIndex = Math.floor(Math.random() * gridCount);

      document.getElementById("wc-grid").innerHTML = Array.from({ length: gridCount }, (_, i) =>
        `<button class="word-cell" data-i="${i}">${i === oddIndex ? odd : majority}</button>`
      ).join("");
    }

    document.getElementById("wc-grid").addEventListener("click", (e) => {
      const btn = e.target.closest(".word-cell");
      if (!btn) return;
      if (parseInt(btn.dataset.i, 10) === oddIndex) {
        SFX.ok();
        NativeBridge.vibrate(12);
        btn.classList.add("hit");
        setTimeout(nextRound, 130);
      } else {
        SFX.err();
        NativeBridge.vibrate(35);
        errors++;
        document.getElementById("wc-err").textContent = errors;
        btn.classList.remove("miss");
        void btn.offsetWidth;
        btn.classList.add("miss");
      }
    });

    nextRound();
  }

  // =========================================================================
  // 8. HARF AVI (Letter Search)
  // =========================================================================
  function runLetterSearch(drill, cfg, body) {
    const size = cfg.size || 8;
    const total = size * size;
    const pool = ["A","B","C","Ç","D","E","F","G","H","K","L","M","N","O","P","R","S","Ş","T","U","V","Y","Z"];
    const targetChar = pool[Math.floor(Math.random() * pool.length)];
    const targetCount = Math.max(6, Math.round(total * 0.16));
    const others = pool.filter(c => c !== targetChar);

    const cells = [];
    for (let i = 0; i < targetCount; i++) cells.push(targetChar);
    while (cells.length < total) cells.push(others[Math.floor(Math.random() * others.length)]);
    const board = shuffle(cells);

    let found = 0;
    let errors = 0;
    const startTs = performance.now();

    body.innerHTML = `
      <div class="hud-bar">
        <div class="hud-box"><div class="hud-label">Hedef Harf</div><div class="hud-val target">${targetChar}</div></div>
        <div class="hud-box"><div class="hud-label">Kalan</div><div class="hud-val" id="la-rem">${targetCount}</div></div>
        <div class="hud-box"><div class="hud-label">Süre</div><div class="hud-val" id="la-time">0.0 sn</div></div>
      </div>
      <div class="board-wrap">
        <div class="schulte-grid" id="la-grid" style="grid-template-columns:repeat(${size},1fr);gap:4px;">
          ${board.map((ch, i) => `<button class="grid-cell" data-ch="${ch}" data-i="${i}" style="font-size:${size <= 7 ? '18px' : size === 8 ? '16px' : '14px'};border-radius:8px;">${ch}</button>`).join("")}
        </div>
      </div>
    `;

    const timerId = setInterval(() => {
      document.getElementById("la-time").textContent = ((performance.now() - startTs) / 1000).toFixed(1) + " sn";
    }, 100);
    activeCleanup = () => clearInterval(timerId);

    document.getElementById("la-grid").addEventListener("click", (e) => {
      const btn = e.target.closest(".grid-cell");
      if (!btn || btn.classList.contains("hit")) return;
      if (btn.dataset.ch === targetChar) {
        SFX.ok();
        NativeBridge.vibrate(10);
        btn.classList.add("hit");
        found++;
        document.getElementById("la-rem").textContent = targetCount - found;
        if (found >= targetCount) {
          const sec = (performance.now() - startTs) / 1000;
          const acc = Math.round((targetCount / (targetCount + errors)) * 100);
          showResult(drill, {
            mainText: sec.toFixed(1) + " sn",
            subText: `${size}×${size} matriste ${targetCount} adet "${targetChar}" harfi`,
            metricValue: Number(sec.toFixed(2)),
            metricLabel: `${sec.toFixed(1)} sn`,
            accuracy: acc,
            durationSec: sec,
            suggestedLevelDelta: acc >= 90 ? 1 : 0,
            stats: [
              { val: `${acc}%`, lbl: "Doğruluk" },
              { val: `${targetCount}`, lbl: "Bulunan" },
              { val: `${errors}`, lbl: "Hata" }
            ]
          });
        }
      } else {
        SFX.err();
        NativeBridge.vibrate(30);
        errors++;
        btn.classList.remove("miss");
        void btn.offsetWidth;
        btn.classList.add("miss");
      }
    });
  }

  // =========================================================================
  // 9. GÖZ KASI & SAKKAD TAKİBİ (Eye Saccade Trainer)
  // =========================================================================
  function runEyeSaccade(drill, cfg, body) {
    const durationSec = 30;
    const speedMul = (cfg.speed || 2) * 0.75;
    let startTs = performance.now();
    let rafId = null;
    let starActive = false;
    let starShown = 0;
    let starHits = 0;
    let nextStarAt = startTs + 3200;
    let starEndAt = 0;

    body.innerHTML = `
      <div class="hud-bar">
        <div class="hud-box"><div class="hud-label">Kalan</div><div class="hud-val" id="es-rem">${durationSec} sn</div></div>
        <div class="hud-box"><div class="hud-label">Yakalama</div><div class="hud-val target" id="es-hits">0</div></div>
        <div class="hud-box"><div class="hud-label">Rota</div><div class="hud-val" style="font-size:14px;">${cfg.pattern === "infinity" ? "∞" : cfg.pattern === "horizontal" ? "Yatay" : cfg.pattern === "vertical" ? "Dikey" : cfg.pattern === "z" ? "Z" : "Köşe"}</div></div>
      </div>
      <div class="saccade-arena" id="es-arena">
        <div class="saccade-target" id="es-dot">●</div>
      </div>
      <button class="btn btn-primary btn-block" id="es-tap" style="padding:16px;">★ YILDIZ GÖRÜNDÜĞÜNDE DOKUN</button>
    `;

    const dot = document.getElementById("es-dot");
    const remEl = document.getElementById("es-rem");
    const hitsEl = document.getElementById("es-hits");

    function posFor(t) {
      const p = cfg.pattern || "infinity";
      if (p === "horizontal") {
        const x = 14 + 72 * (0.5 + 0.5 * Math.sin(t * 2.2));
        const y = 18 + 64 * ((Math.floor((t * 2.2) / Math.PI) % 5) / 4);
        return [x, y];
      }
      if (p === "vertical") {
        const y = 14 + 72 * (0.5 + 0.5 * Math.sin(t * 2.4));
        const x = 16 + 68 * ((Math.floor((t * 2.4) / Math.PI) % 5) / 4);
        return [x, y];
      }
      if (p === "corners") {
        const pts = [[15, 15], [85, 15], [85, 85], [15, 85], [50, 50]];
        const idx = Math.floor(t * 1.4) % pts.length;
        return pts[idx];
      }
      if (p === "z") {
        const phase = (t * 0.65) % 1;
        if (phase < 0.33) return [15 + 70 * (phase / 0.33), 18];
        if (phase < 0.66) {
          const k = (phase - 0.33) / 0.33;
          return [85 - 70 * k, 18 + 64 * k];
        }
        return [15 + 70 * ((phase - 0.66) / 0.34), 82];
      }
      // infinity
      const a = t * 1.6;
      const x = 50 + 36 * Math.sin(a);
      const y = 50 + 30 * Math.sin(a * 2) / 1.2;
      return [x, y];
    }

    function loop(now) {
      const elapsed = (now - startTs) / 1000;
      const rem = Math.max(0, durationSec - elapsed);
      remEl.textContent = Math.ceil(rem) + " sn";

      const [x, y] = posFor(elapsed * speedMul);
      dot.style.left = x + "%";
      dot.style.top = y + "%";

      if (!starActive && now >= nextStarAt && rem > 1.5) {
        starActive = true;
        starShown++;
        starEndAt = now + 1100;
        dot.textContent = "★";
        dot.style.background = "var(--warning)";
      } else if (starActive && now >= starEndAt) {
        starActive = false;
        dot.textContent = "●";
        dot.style.background = "var(--accent)";
        nextStarAt = now + 2400 + Math.random() * 2400;
      }

      if (elapsed >= durationSec) {
        const acc = starShown > 0 ? Math.round((starHits / starShown) * 100) : 100;
        showResult(drill, {
          mainText: `${acc}%`,
          subText: `${durationSec} sn göz takibi • ${starHits}/${starShown} yıldız yakalandı`,
          metricValue: acc,
          metricLabel: `${acc}%`,
          accuracy: acc,
          durationSec,
          suggestedLevelDelta: acc >= 80 ? 1 : 0,
          stats: [
            { val: `${starHits}/${starShown}`, lbl: "Yakalama" },
            { val: `${durationSec}s`, lbl: "Süre" },
            { val: `${acc}%`, lbl: "Odak" }
          ]
        });
        return;
      }
      rafId = requestAnimationFrame(loop);
    }

    activeCleanup = () => cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);

    document.getElementById("es-tap").addEventListener("click", () => {
      if (starActive) {
        SFX.ok();
        NativeBridge.vibrate(14);
        starHits++;
        hitsEl.textContent = starHits;
        starActive = false;
        dot.textContent = "●";
        dot.style.background = "var(--success)";
        nextStarAt = performance.now() + 2200 + Math.random() * 2400;
        setTimeout(() => { if (!starActive) dot.style.background = "var(--accent)"; }, 220);
      } else {
        SFX.err();
        NativeBridge.vibrate(25);
      }
    });
  }

  // =========================================================================
  // 10. HAFIZA MATRİSİ (Spatial Pattern Memory — 5 Tur)
  // =========================================================================
  function runMemoryMatrix(drill, cfg, body) {
    let tiles = cfg.startTiles || 4;
    let round = 1;
    const totalRounds = 5;
    let solved = 0;
    let bestTiles = 0;
    let targets = new Set();
    let picks = new Set();
    let canClick = false;
    const startTs = performance.now();
    let timerId = null;
    activeCleanup = () => clearTimeout(timerId);

    body.innerHTML = `
      <div class="hud-bar">
        <div class="hud-box"><div class="hud-label">Tur</div><div class="hud-val" id="mm-round">1/${totalRounds}</div></div>
        <div class="hud-box"><div class="hud-label">Kare</div><div class="hud-val target" id="mm-tiles">${tiles}</div></div>
        <div class="hud-box"><div class="hud-label">Başarılı</div><div class="hud-val" id="mm-ok">0</div></div>
      </div>
      <div class="text-center text-sm text-muted" id="mm-msg" style="margin-bottom:10px;">Deseni dikkatle izle...</div>
      <div class="board-wrap">
        <div class="schulte-grid" id="mm-grid"></div>
      </div>
    `;

    const gridEl = document.getElementById("mm-grid");
    const msgEl = document.getElementById("mm-msg");

    function startRound() {
      const size = tiles <= 4 ? 3 : tiles <= 8 ? 4 : 5;
      const total = size * size;
      canClick = false;
      picks = new Set();
      targets = new Set(shuffle(Array.from({ length: total }, (_, i) => i)).slice(0, tiles));

      document.getElementById("mm-round").textContent = `${round}/${totalRounds}`;
      document.getElementById("mm-tiles").textContent = tiles;
      msgEl.textContent = "Yanan kareleri hafızana al...";

      gridEl.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
      gridEl.innerHTML = Array.from({ length: total }, (_, i) =>
        `<button class="grid-cell ${targets.has(i) ? 'lit' : ''}" data-i="${i}"></button>`
      ).join("");

      timerId = setTimeout(() => {
        gridEl.querySelectorAll(".grid-cell").forEach(c => c.classList.remove("lit"));
        canClick = true;
        msgEl.textContent = `${tiles} kareyi şimdi işaretle!`;
      }, 1150 + tiles * 110);
    }

    function endRound(success) {
      canClick = false;
      if (success) {
        SFX.ok();
        NativeBridge.vibrate(15);
        solved++;
        bestTiles = Math.max(bestTiles, tiles);
        document.getElementById("mm-ok").textContent = solved;
        msgEl.textContent = "Kusursuz! Bir kare daha ekleniyor.";
        tiles = Math.min(12, tiles + 1);
      } else {
        SFX.err();
        NativeBridge.vibrate(40);
        gridEl.querySelectorAll(".grid-cell").forEach(c => {
          if (targets.has(parseInt(c.dataset.i, 10))) c.classList.add("lit");
        });
        msgEl.textContent = "Kaçırdın! Bir sonraki turda tekrar odaklan.";
        tiles = Math.max(3, tiles - 1);
      }

      timerId = setTimeout(() => {
        if (round >= totalRounds) {
          const sec = (performance.now() - startTs) / 1000;
          const acc = Math.round((solved / totalRounds) * 100);
          showResult(drill, {
            mainText: `${bestTiles || cfg.startTiles} Kare`,
            subText: `${solved}/${totalRounds} desen eksiksiz hatırlandı`,
            metricValue: bestTiles,
            metricLabel: `${bestTiles} kare`,
            accuracy: acc,
            durationSec: sec,
            suggestedLevelDelta: solved >= 4 ? 1 : 0,
            stats: [
              { val: `${acc}%`, lbl: "Doğruluk" },
              { val: `${bestTiles}`, lbl: "En Büyük Desen" },
              { val: fmtSec(sec), lbl: "Süre" }
            ]
          });
        } else {
          round++;
          startRound();
        }
      }, 1050);
    }

    gridEl.addEventListener("click", (e) => {
      if (!canClick) return;
      const btn = e.target.closest(".grid-cell");
      if (!btn) return;
      const i = parseInt(btn.dataset.i, 10);
      if (picks.has(i)) return;
      picks.add(i);
      if (targets.has(i)) {
        SFX.tap();
        NativeBridge.vibrate(10);
        btn.classList.add("hit");
        if (picks.size === targets.size) endRound(true);
      } else {
        btn.classList.add("miss");
        endRound(false);
      }
    });

    startRound();
  }

  // =========================================================================
  // 11. STROOP ODAK TESTİ
  // =========================================================================
  function runStroop(drill, cfg, body) {
    const totalRounds = cfg.rounds || 15;
    let round = 0;
    let correct = 0;
    let totalReaction = 0;
    let roundStart = 0;
    let targetColor = null;
    const startTs = performance.now();

    body.innerHTML = `
      <div class="hud-bar">
        <div class="hud-box"><div class="hud-label">Soru</div><div class="hud-val" id="st-round">1/${totalRounds}</div></div>
        <div class="hud-box"><div class="hud-label">Doğru</div><div class="hud-val target" id="st-ok">0</div></div>
        <div class="hud-box"><div class="hud-label">Tepki</div><div class="hud-val" id="st-ms">--</div></div>
      </div>
      <div class="flash-stage">
        <div class="text-sm text-muted">YAZININ MÜREKKEP RENGİNİ SEÇ</div>
        <div class="stroop-word mt-12" id="st-word">---</div>
      </div>
      <div class="color-options" id="st-opts"></div>
    `;

    function nextRound() {
      round++;
      if (round > totalRounds) {
        const sec = (performance.now() - startTs) / 1000;
        const avgMs = Math.round(totalReaction / totalRounds);
        const acc = Math.round((correct / totalRounds) * 100);
        showResult(drill, {
          mainText: `${avgMs} ms`,
          subText: `${correct}/${totalRounds} doğru • Ortalama tepki süresi`,
          metricValue: avgMs,
          metricLabel: `${avgMs} ms`,
          accuracy: acc,
          durationSec: sec,
          suggestedLevelDelta: acc >= 90 && avgMs < 1100 ? 1 : 0,
          stats: [
            { val: `${acc}%`, lbl: "Doğruluk" },
            { val: `${avgMs}ms`, lbl: "Ort. Tepki" },
            { val: fmtSec(sec), lbl: "Toplam" }
          ]
        });
        return;
      }

      document.getElementById("st-round").textContent = `${round}/${totalRounds}`;
      const colors = shuffle(window.RP_DATA.STROOP_COLORS).slice(0, 4);
      targetColor = colors[Math.floor(Math.random() * colors.length)];
      const wordColor = colors.find(c => c.name !== targetColor.name) || colors[0];

      const wordEl = document.getElementById("st-word");
      wordEl.textContent = wordColor.name;
      wordEl.style.color = targetColor.hex;

      document.getElementById("st-opts").innerHTML = colors.map(c => `
        <button class="color-btn" data-name="${c.name}">
          <span class="color-swatch" style="background:${c.hex}"></span>
          <span>${c.name}</span>
        </button>
      `).join("");

      roundStart = performance.now();
    }

    document.getElementById("st-opts").addEventListener("click", (e) => {
      const btn = e.target.closest(".color-btn");
      if (!btn) return;
      const ms = Math.round(performance.now() - roundStart);
      totalReaction += ms;
      document.getElementById("st-ms").textContent = ms + "ms";
      if (btn.dataset.name === targetColor.name) {
        SFX.ok();
        NativeBridge.vibrate(10);
        correct++;
        document.getElementById("st-ok").textContent = correct;
      } else {
        SFX.err();
        NativeBridge.vibrate(35);
      }
      nextRound();
    });

    nextRound();
  }

  // =========================================================================
  // 12. ANLIK FLAŞ (Takistoskop / Flash Read)
  // =========================================================================
  function runFlashRead(drill, cfg, body) {
    const flashMs = cfg.flashMs || 300;
    const totalRounds = 8;
    const phrases = shuffle(window.RP_DATA.FLASH_PHRASES).slice(0, totalRounds);
    let round = 0;
    let correct = 0;
    let locked = true;
    const startTs = performance.now();
    let timerId = null;
    activeCleanup = () => clearTimeout(timerId);

    body.innerHTML = `
      <div class="hud-bar">
        <div class="hud-box"><div class="hud-label">Tur</div><div class="hud-val" id="fl-round">1/${totalRounds}</div></div>
        <div class="hud-box"><div class="hud-label">Flaş</div><div class="hud-val target">${flashMs} ms</div></div>
        <div class="hud-box"><div class="hud-label">Doğru</div><div class="hud-val" id="fl-ok">0</div></div>
      </div>
      <div class="flash-stage">
        <div class="text-sm text-muted" id="fl-hint">Ortaya bak, ifade birazdan parlayacak...</div>
        <div style="font-size:26px;font-weight:900;min-height:38px;margin-top:10px;" id="fl-text">+</div>
      </div>
      <div id="fl-opts"></div>
    `;

    const textEl = document.getElementById("fl-text");
    const hintEl = document.getElementById("fl-hint");
    const optsEl = document.getElementById("fl-opts");

    function nextRound() {
      round++;
      if (round > totalRounds) {
        const sec = (performance.now() - startTs) / 1000;
        const acc = Math.round((correct / totalRounds) * 100);
        showResult(drill, {
          mainText: `${acc}%`,
          subText: `${correct}/${totalRounds} ifade ${flashMs} ms flaşla yakalandı`,
          metricValue: acc,
          metricLabel: `${acc}% (${flashMs}ms)`,
          accuracy: acc,
          durationSec: sec,
          suggestedLevelDelta: acc >= 85 ? 1 : 0,
          stats: [
            { val: `${correct}/${totalRounds}`, lbl: "Doğru" },
            { val: `${flashMs}ms`, lbl: "Flaş Süresi" },
            { val: fmtSec(sec), lbl: "Süre" }
          ]
        });
        return;
      }

      locked = true;
      document.getElementById("fl-round").textContent = `${round}/${totalRounds}`;
      optsEl.innerHTML = "";
      hintEl.textContent = "Merkeze (+) odaklan...";
      textEl.textContent = "+";
      textEl.style.color = "var(--orp)";

      const set = phrases[round - 1];
      const answer = set[0];

      timerId = setTimeout(() => {
        textEl.style.color = "var(--text)";
        textEl.textContent = answer;
        SFX.tick();
        timerId = setTimeout(() => {
          textEl.textContent = "•••";
          textEl.style.color = "var(--text-muted)";
          hintEl.textContent = "Gördüğün ifadeyi seç:";
          const shuffledOpts = shuffle(set);
          optsEl.innerHTML = shuffledOpts.map(o =>
            `<button class="quiz-option" data-v="${escapeHtml(o)}">${escapeHtml(o)}</button>`
          ).join("");
          locked = false;

          optsEl.querySelectorAll(".quiz-option").forEach(btn => {
            btn.addEventListener("click", () => {
              if (locked) return;
              locked = true;
              if (btn.dataset.v === answer) {
                SFX.ok();
                NativeBridge.vibrate(14);
                btn.classList.add("correct");
                correct++;
                document.getElementById("fl-ok").textContent = correct;
              } else {
                SFX.err();
                NativeBridge.vibrate(35);
                btn.classList.add("wrong");
                optsEl.querySelectorAll(".quiz-option").forEach(b => {
                  if (b.dataset.v === answer) b.classList.add("correct");
                });
              }
              timerId = setTimeout(nextRound, 700);
            });
          });
        }, flashMs);
      }, 650);
    }

    nextRound();
  }

  return {
    launchDrill,
    startDailySequence,
    closeOverlay,
    stopActive
  };
})();
