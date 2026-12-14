// ReaderPro Ultra — 4 Modlu Hızlı Okuma Stüdyosu (RSVP ORP, Pacer, Biyonik, KDK & Anlama Testi) + TXT/EPUB Yükleyici

window.RP_READER = (() => {
  const { SFX, NativeBridge, escapeHtml, showToast, parseEpubFile } = window.RP_CORE;

  let currentMode = "rsvp"; // rsvp | pacer | bionic | test
  let selectedBookId = "lib-speed-science";
  let words = [];
  let wordIndex = 0;
  let playing = false;
  let playTimer = null;

  // Hız testi durumu
  let testRunning = false;
  let testStartTs = 0;
  let testTimer = null;

  function getAllBooks() {
    const custom = window.RP_CORE.getState().customBooks || [];
    return [...custom, ...window.RP_DATA.LIBRARY];
  }

  function getActiveBook() {
    const all = getAllBooks();
    return all.find(b => b.id === selectedBookId) || all[0];
  }

  function stopPlayback() {
    playing = false;
    clearTimeout(playTimer);
    clearInterval(testTimer);
    testRunning = false;
    NativeBridge.setKeepScreenOn(false);
  }

  // Optimal Recognition Point (ORP) harf indeksi
  function getOrpIndex(word) {
    const len = word.length;
    if (len <= 1) return 0;
    if (len <= 5) return 1;
    if (len <= 9) return 2;
    if (len <= 13) return 3;
    return 4;
  }

  function renderOrpHtml(chunkText) {
    const parts = chunkText.split(" ");
    if (parts.length > 1) {
      // Çoklu kelime grubunda orta kelimenin ORP'sini vurgula
      const mid = Math.floor(parts.length / 2);
      return parts.map((w, i) => {
        if (i !== mid) return `<span>${escapeHtml(w)}</span>`;
        const idx = getOrpIndex(w);
        return `<span>${escapeHtml(w.slice(0, idx))}<span class="rsvp-orp">${escapeHtml(w[idx] || "")}</span>${escapeHtml(w.slice(idx + 1))}</span>`;
      }).join("&nbsp;");
    }
    const w = parts[0] || "";
    const idx = getOrpIndex(w);
    const pre = escapeHtml(w.slice(0, idx));
    const orp = escapeHtml(w[idx] || "");
    const post = escapeHtml(w.slice(idx + 1));
    return `<span class="rsvp-pre" style="width:7ch;overflow:visible;">${pre}</span><span class="rsvp-orp">${orp}</span><span class="rsvp-post" style="width:7ch;overflow:visible;">${post}</span>`;
  }

  function toBionicHtml(text) {
    return text.split(/\n\n+/).map(para => {
      const htmlWords = para.trim().split(/\s+/).map(w => {
        if (!w) return "";
        const boldLen = w.length <= 2 ? 1 : Math.ceil(w.length * 0.45);
        return `<span class="bionic-b">${escapeHtml(w.slice(0, boldLen))}</span><span class="bionic-rest">${escapeHtml(w.slice(boldLen))}</span>`;
      }).join(" ");
      return `<p style="margin:0 0 14px;">${htmlWords}</p>`;
    }).join("");
  }

  function render() {
    stopPlayback();
    const container = document.getElementById("view-reader");
    const st = window.RP_CORE.getState().settings;
    const books = getAllBooks();
    const book = getActiveBook();
    selectedBookId = book.id;
    words = book.text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
    if (wordIndex >= words.length) wordIndex = 0;

    container.innerHTML = `
      <div class="row-between" style="margin-bottom:10px;">
        <select class="select-input" id="rd-book-select" style="flex:1;">
          ${books.map(b => `<option value="${escapeHtml(b.id)}" ${b.id === book.id ? "selected" : ""}>[${escapeHtml(b.category)}] ${escapeHtml(b.title)} (${b.text.trim().split(/\s+/).length} klm)</option>`).join("")}
        </select>
        <button class="btn btn-secondary btn-sm" id="rd-add-btn" style="flex-shrink:0;">+ Ekle</button>
      </div>

      <div class="mode-tabs" id="rd-mode-tabs">
        <button class="mode-tab ${currentMode === "rsvp" ? "active" : ""}" data-m="rsvp">RSVP Odak</button>
        <button class="mode-tab ${currentMode === "pacer" ? "active" : ""}" data-m="pacer">Kılavuz</button>
        <button class="mode-tab ${currentMode === "bionic" ? "active" : ""}" data-m="bionic">Biyonik</button>
        <button class="mode-tab ${currentMode === "test" ? "active" : ""}" data-m="test">Hız Testi</button>
      </div>

      <div id="rd-stage"></div>

      ${currentMode !== "test" ? `
      <div class="card mt-12">
        ${currentMode !== "bionic" ? `
        <div class="control-row">
          <div style="flex:1;">
            <div class="row-between">
              <span class="control-label">Okuma Hızı</span>
              <span class="pill pill-xp" id="rd-wpm-val">${st.readerWpm} KDK</span>
            </div>
            <input type="range" id="rd-wpm" min="100" max="1100" step="10" value="${st.readerWpm}" class="mt-8">
          </div>
        </div>` : ""}
        ${currentMode === "rsvp" ? `
        <div class="control-row">
          <div><div class="control-label">Kelime Grubu</div><div class="control-sub">Tek bakışta gösterilecek kelime</div></div>
          <div class="option-pills" style="margin-top:0;" id="rd-chunk-pills">
            ${[1, 2, 3].map(c => `<button class="opt-pill ${st.readerChunk === c ? "selected" : ""}" data-c="${c}">${c}</button>`).join("")}
          </div>
        </div>
        <div class="control-row">
          <div><div class="control-label">Noktalama Duraklaması</div><div class="control-sub">Nokta ve virgülde doğal nefes</div></div>
          <label class="switch"><input type="checkbox" id="rd-punct" ${st.readerPausePunct ? "checked" : ""}><span class="switch-slider"></span></label>
        </div>` : ""}
        <div class="control-row">
          <div style="flex:1;">
            <div class="row-between">
              <span class="control-label">Yazı Boyutu</span>
              <span class="text-sm text-muted" id="rd-fs-val">${st.readerFontSize} px</span>
            </div>
            <input type="range" id="rd-fs" min="14" max="34" step="1" value="${st.readerFontSize}" class="mt-8">
          </div>
        </div>
        ${book.id.startsWith("custom-") ? `
        <div class="control-row">
          <span class="control-label text-muted">Özel metin</span>
          <button class="btn btn-danger btn-sm" id="rd-del-book">Bu Metni Sil</button>
        </div>` : ""}
      </div>` : ""}
    `;

    // Event bindings
    document.getElementById("rd-book-select").addEventListener("change", (e) => {
      selectedBookId = e.target.value;
      wordIndex = 0;
      render();
    });

    document.getElementById("rd-add-btn").addEventListener("click", openAddBookOverlay);

    document.getElementById("rd-mode-tabs").addEventListener("click", (e) => {
      const btn = e.target.closest(".mode-tab");
      if (!btn) return;
      SFX.tap();
      currentMode = btn.dataset.m;
      render();
    });

    const wpmEl = document.getElementById("rd-wpm");
    if (wpmEl) {
      wpmEl.addEventListener("input", (e) => {
        const v = parseInt(e.target.value, 10);
        window.RP_CORE.updateSetting("readerWpm", v);
        document.getElementById("rd-wpm-val").textContent = `${v} KDK`;
        updateEta();
      });
    }

    const chunkWrap = document.getElementById("rd-chunk-pills");
    if (chunkWrap) {
      chunkWrap.addEventListener("click", (e) => {
        const b = e.target.closest(".opt-pill");
        if (!b) return;
        SFX.tap();
        window.RP_CORE.updateSetting("readerChunk", parseInt(b.dataset.c, 10));
        chunkWrap.querySelectorAll(".opt-pill").forEach(x => x.classList.remove("selected"));
        b.classList.add("selected");
        if (!playing) updateRsvpDisplay();
      });
    }

    const punctEl = document.getElementById("rd-punct");
    if (punctEl) {
      punctEl.addEventListener("change", (e) => {
        window.RP_CORE.updateSetting("readerPausePunct", e.target.checked);
      });
    }

    const fsEl = document.getElementById("rd-fs");
    if (fsEl) {
      fsEl.addEventListener("input", (e) => {
        const v = parseInt(e.target.value, 10);
        window.RP_CORE.updateSetting("readerFontSize", v);
        document.getElementById("rd-fs-val").textContent = `${v} px`;
        const paper = document.querySelector(".reading-paper");
        if (paper) paper.style.fontSize = v + "px";
        const rsvpDisp = document.getElementById("rsvp-disp");
        if (rsvpDisp) rsvpDisp.style.fontSize = Math.max(22, v + 12) + "px";
      });
    }

    const delBtn = document.getElementById("rd-del-book");
    if (delBtn) {
      delBtn.addEventListener("click", () => {
        window.RP_CORE.deleteCustomBook(book.id);
        selectedBookId = window.RP_DATA.LIBRARY[0].id;
        showToast("Metin silindi.");
        render();
      });
    }

    renderStage(book);
  }

  function renderStage(book) {
    const stage = document.getElementById("rd-stage");
    const st = window.RP_CORE.getState().settings;

    if (currentMode === "rsvp") {
      stage.innerHTML = `
        <div class="rsvp-box">
          <div class="rsvp-guides"></div>
          <div class="rsvp-word-display" id="rsvp-disp" style="font-size:${Math.max(22, st.readerFontSize + 12)}px;"></div>
        </div>
        <div class="daily-progress-bar" style="margin-bottom:8px;">
          <div class="daily-progress-fill" id="rsvp-bar" style="width:${Math.round((wordIndex / Math.max(1, words.length)) * 100)}%"></div>
        </div>
        <div class="row-between text-sm text-muted" style="margin-bottom:12px;">
          <span id="rd-pos">${wordIndex} / ${words.length} kelime</span>
          <span id="rd-eta"></span>
        </div>
        <div class="row">
          <button class="btn btn-secondary" id="rd-back" style="flex:1;">« -10</button>
          <button class="btn btn-primary" id="rd-play" style="flex:2;">▶ Başlat</button>
          <button class="btn btn-secondary" id="rd-reset" style="flex:1;">Başa</button>
        </div>
      `;
      updateRsvpDisplay();
      updateEta();

      document.getElementById("rd-play").addEventListener("click", toggleRsvp);
      document.getElementById("rd-back").addEventListener("click", () => {
        wordIndex = Math.max(0, wordIndex - 10);
        updateRsvpDisplay();
      });
      document.getElementById("rd-reset").addEventListener("click", () => {
        stopPlayback();
        wordIndex = 0;
        updateRsvpDisplay();
        document.getElementById("rd-play").textContent = "▶ Başlat";
      });
    } else if (currentMode === "pacer") {
      stage.innerHTML = `
        <div class="reading-paper" id="pacer-paper" style="font-size:${st.readerFontSize}px;">
          ${words.map((w, i) => `<span class="pacer-word" data-i="${i}">${escapeHtml(w)}</span>`).join(" ")}
        </div>
        <div class="row-between text-sm text-muted mt-8">
          <span id="rd-pos">${wordIndex} / ${words.length} kelime</span>
          <span id="rd-eta"></span>
        </div>
        <div class="row mt-12">
          <button class="btn btn-primary" id="pacer-play" style="flex:2;">▶ Kılavuzu Başlat</button>
          <button class="btn btn-secondary" id="pacer-reset" style="flex:1;">Başa</button>
        </div>
      `;
      updateEta();
      document.getElementById("pacer-play").addEventListener("click", togglePacer);
      document.getElementById("pacer-reset").addEventListener("click", () => {
        stopPlayback();
        wordIndex = 0;
        document.querySelectorAll(".pacer-word").forEach(el => el.classList.remove("active", "past"));
        document.getElementById("pacer-play").textContent = "▶ Kılavuzu Başlat";
      });
    } else if (currentMode === "bionic") {
      stage.innerHTML = `
        <div class="reading-paper" style="font-size:${st.readerFontSize}px;font-family:var(--font-sans);">
          ${toBionicHtml(book.text)}
        </div>
        <div class="text-center text-sm text-muted mt-8">Kelimelerin başındaki kalın harfler gözün hızlı kilitlenmesini sağlar</div>
      `;
    } else if (currentMode === "test") {
      const hasQuiz = Array.isArray(book.questions) && book.questions.length > 0;
      stage.innerHTML = `
        <div class="card" id="test-intro">
          <div style="font-size:18px;font-weight:800;">Okuma Hızı & Anlama Testi</div>
          <p class="text-sm text-muted mt-8">
            <strong>"${escapeHtml(book.title)}"</strong> metni (${words.length} kelime) kronometre ile okunacak.
            ${hasQuiz ? `Ardından <strong>${book.questions.length} anlama sorusu</strong> ile gerçek (efektif) okuma hızın hesaplanacak.` : "Bu özel metinde soru olmadığı için doğrudan okuma hızın (KDK) ölçülecek."}
          </p>
          <button class="btn btn-primary btn-block mt-12" id="btn-start-test" style="padding:14px;">Kronometreyi Başlat ve Oku</button>
        </div>
        <div id="test-active" style="display:none;">
          <div class="row-between card" style="padding:10px 14px;margin-bottom:10px;">
            <span class="text-sm text-muted">${words.length} kelime</span>
            <span class="pill pill-xp" id="test-clock">0.0 sn</span>
          </div>
          <div class="reading-paper" style="font-size:${st.readerFontSize}px;">
            ${book.text.split(/\n\n+/).map(p => `<p style="margin:0 0 14px;">${escapeHtml(p.trim())}</p>`).join("")}
          </div>
          <button class="btn btn-success btn-block mt-12" id="btn-finish-test" style="padding:15px;font-size:16px;">Okumayı Bitirdim ✓</button>
        </div>
        <div id="test-quiz" style="display:none;"></div>
      `;

      document.getElementById("btn-start-test").addEventListener("click", () => {
        SFX.ok();
        testRunning = true;
        testStartTs = performance.now();
        document.getElementById("test-intro").style.display = "none";
        document.getElementById("test-active").style.display = "block";
        testTimer = setInterval(() => {
          const el = document.getElementById("test-clock");
          if (el) el.textContent = ((performance.now() - testStartTs) / 1000).toFixed(1) + " sn";
        }, 100);
      });

      document.getElementById("btn-finish-test").addEventListener("click", () => {
        if (!testRunning) return;
        const sec = Math.max(2, (performance.now() - testStartTs) / 1000);
        clearInterval(testTimer);
        testRunning = false;
        const rawWpm = Math.round((words.length / sec) * 60);
        SFX.ok();
        document.getElementById("test-active").style.display = "none";
        if (hasQuiz) {
          renderComprehensionQuiz(book, rawWpm, sec);
        } else {
          finishReadingTest(book, rawWpm, 100, sec);
        }
      });
    }
  }

  function renderComprehensionQuiz(book, rawWpm, sec) {
    const wrap = document.getElementById("test-quiz");
    wrap.style.display = "block";
    let qIdx = 0;
    let correct = 0;

    function showQ() {
      const q = book.questions[qIdx];
      wrap.innerHTML = `
        <div class="card">
          <div class="text-sm text-muted">Anlama Testi • Soru ${qIdx + 1} / ${book.questions.length}</div>
          <div style="font-size:16.5px;font-weight:800;margin:8px 0 14px;">${escapeHtml(q.q)}</div>
          <div id="quiz-opts">
            ${q.options.map((o, i) => `<button class="quiz-option" data-i="${i}">${escapeHtml(o)}</button>`).join("")}
          </div>
        </div>
      `;
      let answered = false;
      wrap.querySelectorAll(".quiz-option").forEach(btn => {
        btn.addEventListener("click", () => {
          if (answered) return;
          answered = true;
          const pick = parseInt(btn.dataset.i, 10);
          if (pick === q.answer) {
            SFX.ok();
            NativeBridge.vibrate(14);
            btn.classList.add("correct");
            correct++;
          } else {
            SFX.err();
            NativeBridge.vibrate(35);
            btn.classList.add("wrong");
            wrap.querySelectorAll(".quiz-option")[q.answer].classList.add("correct");
          }
          setTimeout(() => {
            qIdx++;
            if (qIdx >= book.questions.length) {
              const comp = Math.round((correct / book.questions.length) * 100);
              finishReadingTest(book, rawWpm, comp, sec);
            } else {
              showQ();
            }
          }, 650);
        });
      });
    }
    showQ();
  }

  function finishReadingTest(book, rawWpm, comprehension, sec) {
    const effWpm = Math.round(rawWpm * (comprehension / 100));
    const res = window.RP_CORE.recordReadingLog({
      title: book.title,
      rawWpm,
      comprehension,
      effectiveWpm: effWpm,
      wordCount: words.length,
      durationSec: sec
    });
    SFX.win();
    NativeBridge.vibrate(35);

    const wrap = document.getElementById("test-quiz");
    wrap.style.display = "block";
    const levelDesc = effWpm >= 450 ? "Üst Düzey Hızlı Okur" : effWpm >= 300 ? "Hızlı Okur" : effWpm >= 200 ? "Ortalama Üstü" : "Gelişime Açık";

    wrap.innerHTML = `
      <div class="result-hero">
        <div class="result-badge">${levelDesc} • +${res.xp} XP</div>
        <div class="result-score">${effWpm} KDK</div>
        <div class="text-sm text-muted mt-8">Efektif Okuma Hızın (Ham Hız × Anlama)</div>
      </div>
      <div class="kpi-grid" style="margin-top:0;margin-bottom:14px;">
        <div class="kpi-card"><div class="kpi-val">${rawWpm}</div><div class="kpi-lbl">Ham KDK</div></div>
        <div class="kpi-card"><div class="kpi-val" style="color:var(--success);">${comprehension}%</div><div class="kpi-lbl">Anlama</div></div>
        <div class="kpi-card"><div class="kpi-val">${sec.toFixed(0)}s</div><div class="kpi-lbl">Süre</div></div>
      </div>
      <button class="btn btn-primary btn-block" id="btn-test-again">Yeni Metinle Tekrar Ölç</button>
    `;
    document.getElementById("btn-test-again").addEventListener("click", () => render());
    if (window.RP_APP) window.RP_APP.refreshTopbar();
  }

  // ---- RSVP Döngüsü ----
  function updateRsvpDisplay() {
    const disp = document.getElementById("rsvp-disp");
    if (!disp) return;
    const chunk = window.RP_CORE.getState().settings.readerChunk || 1;
    const slice = words.slice(wordIndex, wordIndex + chunk).join(" ");
    disp.innerHTML = slice ? renderOrpHtml(slice) : `<span style="color:var(--success)">Bitti!</span>`;
    const bar = document.getElementById("rsvp-bar");
    if (bar) bar.style.width = Math.min(100, Math.round((wordIndex / Math.max(1, words.length)) * 100)) + "%";
    const pos = document.getElementById("rd-pos");
    if (pos) pos.textContent = `${Math.min(wordIndex, words.length)} / ${words.length} kelime`;
  }

  function updateEta() {
    const el = document.getElementById("rd-eta");
    if (!el) return;
    const wpm = window.RP_CORE.getState().settings.readerWpm || 300;
    const remWords = Math.max(0, words.length - wordIndex);
    const sec = Math.round((remWords / wpm) * 60);
    el.textContent = `~${sec < 60 ? sec + " sn" : Math.floor(sec / 60) + " dk " + (sec % 60) + " sn"}`;
  }

  function toggleRsvp() {
    const btn = document.getElementById("rd-play");
    if (playing) {
      stopPlayback();
      btn.textContent = "▶ Devam Et";
      return;
    }
    if (wordIndex >= words.length) wordIndex = 0;
    playing = true;
    btn.textContent = "❚❚ Duraklat";
    if (window.RP_CORE.getState().settings.keepAwake) NativeBridge.setKeepScreenOn(true);

    function tick() {
      if (!playing) return;
      const st = window.RP_CORE.getState().settings;
      const chunk = st.readerChunk || 1;
      updateRsvpDisplay();
      updateEta();
      const currentText = words.slice(wordIndex, wordIndex + chunk).join(" ");
      wordIndex += chunk;
      if (wordIndex > words.length) {
        stopPlayback();
        SFX.win();
        btn.textContent = "↻ Tekrar Oku";
        showToast("Metin tamamlandı!");
        return;
      }
      let delay = (60000 / (st.readerWpm || 300)) * chunk;
      if (st.readerPausePunct) {
        if (/[.!?]["»”]?$/.test(currentText)) delay *= 1.85;
        else if (/[,;:]["»”]?$/.test(currentText)) delay *= 1.35;
      }
      if (currentText.length > 10 * chunk) delay *= 1.15;
      playTimer = setTimeout(tick, delay);
    }
    tick();
  }

  // ---- Pacer (Kılavuz Çizgi) Döngüsü ----
  function togglePacer() {
    const btn = document.getElementById("pacer-play");
    if (playing) {
      stopPlayback();
      btn.textContent = "▶ Devam Et";
      return;
    }
    if (wordIndex >= words.length) wordIndex = 0;
    playing = true;
    btn.textContent = "❚❚ Duraklat";
    const spans = document.querySelectorAll("#pacer-paper .pacer-word");

    function tick() {
      if (!playing) return;
      const st = window.RP_CORE.getState().settings;
      const group = 2;
      spans.forEach((sp, i) => {
        if (i < wordIndex) { sp.classList.remove("active"); sp.classList.add("past"); }
        else if (i < wordIndex + group) { sp.classList.add("active"); sp.classList.remove("past"); }
        else { sp.classList.remove("active", "past"); }
      });
      const activeSpan = spans[wordIndex];
      if (activeSpan) activeSpan.scrollIntoView({ block: "center", behavior: "smooth" });
      const pos = document.getElementById("rd-pos");
      if (pos) pos.textContent = `${Math.min(wordIndex, words.length)} / ${words.length} kelime`;
      updateEta();

      wordIndex += group;
      if (wordIndex >= words.length) {
        stopPlayback();
        SFX.win();
        btn.textContent = "↻ Tekrar Oku";
        showToast("Kılavuz okuma tamamlandı!");
        return;
      }
      const delay = (60000 / (st.readerWpm || 300)) * group;
      playTimer = setTimeout(tick, delay);
    }
    tick();
  }

  // ---- Özel Metin / TXT / EPUB Ekleme Ekranı ----
  function openAddBookOverlay() {
    stopPlayback();
    const ov = document.getElementById("drill-overlay");
    document.getElementById("ov-title").textContent = "Metin veya Kitap Ekle";
    document.getElementById("ov-sub").textContent = "Metin yapıştır veya .txt / .epub yükle";
    ov.classList.add("open");

    const body = document.getElementById("ov-body");
    body.innerHTML = `
      <div class="setup-card">
        <div class="control-label">Telefondan Dosya Yükle (.txt veya .epub)</div>
        <p class="text-sm text-muted mt-8">İnternetsiz EPUB ve TXT kitap desteği dahili olarak çalışır.</p>
        <input type="file" id="book-file-input" accept=".txt,.epub,text/plain,application/epub+zip" style="display:none;">
        <button class="btn btn-secondary btn-block mt-8" id="btn-pick-file">📂 Dosya Seç (.txt / .epub)</button>
        <div id="file-status" class="text-sm text-muted mt-8"></div>
      </div>

      <div class="setup-card">
        <div class="control-label">Başlık</div>
        <input type="text" class="text-input mt-8" id="book-title-in" placeholder="Örn: Atomik Alışkanlıklar - Bölüm 1">
        <div class="control-label mt-12">Metin İçeriği</div>
        <textarea class="textarea-input mt-8" id="book-text-in" placeholder="Okumak istediğin makale, ders notu veya kitap bölümünü buraya yapıştır..."></textarea>
        <button class="btn btn-primary btn-block mt-12" id="btn-save-book">Kütüphaneye Kaydet ve Aç</button>
      </div>
    `;

    const fileIn = document.getElementById("book-file-input");
    const statusEl = document.getElementById("file-status");
    const titleIn = document.getElementById("book-title-in");
    const textIn = document.getElementById("book-text-in");

    document.getElementById("btn-pick-file").addEventListener("click", () => fileIn.click());

    fileIn.addEventListener("change", async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      statusEl.textContent = "Dosya okunuyor...";
      try {
        if (/\.epub$/i.test(f.name)) {
          const parsed = await parseEpubFile(f);
          titleIn.value = parsed.title;
          textIn.value = parsed.text;
          statusEl.textContent = `EPUB yüklendi (${parsed.text.split(/\s+/).length} kelime).`;
        } else {
          const txt = await f.text();
          titleIn.value = f.name.replace(/\.[^.]+$/, "");
          textIn.value = txt;
          statusEl.textContent = `TXT yüklendi (${txt.trim().split(/\s+/).length} kelime).`;
        }
        SFX.ok();
      } catch (err) {
        SFX.err();
        statusEl.textContent = "Hata: " + err.message;
      }
    });

    document.getElementById("btn-save-book").addEventListener("click", () => {
      const text = textIn.value.trim();
      if (text.length < 20) {
        showToast("Lütfen en az birkaç cümlelik metin ekleyin.");
        return;
      }
      const added = window.RP_CORE.addCustomBook(titleIn.value || "Özel Metin", text);
      if (added) {
        selectedBookId = added.id;
        wordIndex = 0;
        SFX.win();
        showToast("Kütüphaneye eklendi!");
        window.RP_DRILLS.closeOverlay();
        render();
      }
    });
  }

  return { render, stopPlayback };
})();
