// ReaderPro Ultra v2 — Sade 4 Sekmeli Arayüz (Ana Sayfa, Egzersizler, Ayarlar, Profil)

window.RP_APP = (() => {
  const { escapeHtml, SFX, showToast, parseEpubFile } = window.RP_CORE;

  let currentTab = "home";
  const nowDate = new Date();
  let calYear = nowDate.getFullYear();
  let calMonth = nowDate.getMonth();

  const TAB_TITLES = {
    home: "Ana Sayfa",
    drills: "Egzersizler",
    settings: "Ayarlar",
    profile: "Profil"
  };

  function init() {
    const st = window.RP_CORE.getState();
    window.RP_CORE.applyTheme(st.settings.theme);

    document.querySelectorAll(".nav-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const tab = btn.dataset.tab;
        if (tab === currentTab) return;
        SFX.tap();
        switchTab(tab);
      });
    });

    document.getElementById("ov-close").addEventListener("click", () => {
      SFX.tap();
      window.RP_DRILLS.closeOverlay();
    });

    window.onAndroidBackPressed = () => {
      const ov = document.getElementById("drill-overlay");
      if (ov && ov.classList.contains("open")) {
        window.RP_DRILLS.closeOverlay();
        return true;
      }
      if (currentTab !== "home") {
        switchTab("home");
        return true;
      }
      return false;
    };

    refreshAll();
  }

  function switchTab(tab) {
    currentTab = tab;
    document.getElementById("topbar-title").textContent = TAB_TITLES[tab] || "ReaderPro Ultra";
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
    document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === `view-${tab}`));
    refreshCurrent();
    document.getElementById("view-container").scrollTop = 0;
  }

  function refreshCurrent() {
    if (currentTab === "home") renderHome();
    else if (currentTab === "drills") renderDrills();
    else if (currentTab === "settings") renderSettings();
    else if (currentTab === "profile") renderProfile();
  }

  function refreshAll() { refreshCurrent(); }

  // ---- Kronometre SVG Üretici (Çabuk / Periyodik / Optimal / Yoğun) ----
  function stopwatchSvg(arcDeg) {
    const r = 24;
    const rad = (arcDeg - 90) * Math.PI / 180;
    const x = 36 + r * Math.cos(rad);
    const y = 40 + r * Math.sin(rad);
    const largeArc = arcDeg > 180 ? 1 : 0;
    const wedge = arcDeg >= 350
      ? `<circle cx="36" cy="40" r="${r}" fill="#4c8dff" opacity="0.72"/>`
      : `<path d="M36,40 L36,${40 - r} A${r},${r} 0 ${largeArc},1 ${x.toFixed(1)},${y.toFixed(1)} Z" fill="#4c8dff" opacity="0.72"/>`;

    return `
      <svg viewBox="0 0 72 74" width="76" height="76">
        <rect x="31" y="4" width="10" height="5" rx="2" fill="#3151c4"/>
        <line x1="36" y1="9" x2="36" y2="14" stroke="#3151c4" stroke-width="3.5"/>
        <line x1="54" y1="18" x2="59" y2="13" stroke="#3151c4" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="18" y1="18" x2="13" y2="13" stroke="#3151c4" stroke-width="3.5" stroke-linecap="round"/>
        ${wedge}
        <circle cx="36" cy="40" r="26" fill="none" stroke="#3151c4" stroke-width="4.5"/>
        <line x1="36" y1="40" x2="36" y2="21" stroke="#273c96" stroke-width="3" stroke-linecap="round"/>
        <circle cx="36" cy="40" r="3" fill="#273c96"/>
      </svg>`;
  }

  // ---- 1. ANA SAYFA ----
  function renderHome() {
    const container = document.getElementById("view-home");
    const todaySec = window.RP_CORE.getState().dailySecondsMap[window.RP_CORE.todayStr()] || 0;
    const todayMin = Math.floor(todaySec / 60);

    container.innerHTML = `
      <div class="home-section-label">Çalışmalar</div>
      <div class="workout-carousel" id="home-workouts">
        ${window.RP_DATA.WORKOUTS.map(w => `
          <div class="workout-card" data-w="${w.id}">
            <div class="wc-clock">${stopwatchSvg(w.arcDeg)}</div>
            <div class="wc-stars">${"★".repeat(w.stars)}</div>
            <div class="wc-title">${escapeHtml(w.name)}</div>
            <div class="wc-dur">${w.minutes} dak.</div>
          </div>
        `).join("")}
      </div>

      <div class="action-stack">
        <button class="wide-action-btn" id="btn-how-to">
          <span class="wide-action-ico">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
          </span>
          <span class="wide-action-label">Nasıl egzersiz yapılır?</span>
        </button>

        <button class="wide-action-btn" id="btn-add-book-home">
          <span class="wide-action-ico">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>
          </span>
          <span class="wide-action-label">Kendi Metnin / Kitap Ekle</span>
        </button>
      </div>

      ${todaySec > 0 ? `
      <div class="card mt-16 text-center">
        <div class="text-sm text-muted">Bugünkü çalışma süren</div>
        <div style="font-size:20px;font-weight:800;color:var(--accent);margin-top:2px;">${todayMin > 0 ? `${todayMin} dakika` : `${todaySec} saniye`}</div>
      </div>` : ""}
    `;

    container.querySelectorAll(".workout-card").forEach(card => {
      card.addEventListener("click", () => {
        SFX.ok();
        window.RP_DRILLS.startWorkout(card.dataset.w);
      });
    });

    document.getElementById("btn-how-to").addEventListener("click", openHowToModal);
    document.getElementById("btn-add-book-home").addEventListener("click", openAddBookModal);
  }

  // ---- 2. EGZERSİZLER (15 Orijinal Egzersiz — Sade Tek Sütun Liste) ----
  function renderDrills() {
    const st = window.RP_CORE.getState();
    const container = document.getElementById("view-drills");

    container.innerHTML = `
      <div class="drill-list">
        ${window.RP_DATA.DRILLS.map(d => {
          const stat = st.drillStats[d.id];
          return `
            <div class="drill-row" data-id="${d.id}">
              <div class="drill-badge-icon">${d.badge}</div>
              <div class="drill-row-info">
                <div class="drill-row-name">${escapeHtml(d.name)}</div>
                ${stat ? `<div class="drill-row-sub">En iyi: ${escapeHtml(stat.lastLabel || "")}</div>` : ""}
              </div>
              <span class="drill-row-chevron">›</span>
            </div>
          `;
        }).join("")}
      </div>
    `;

    container.querySelectorAll(".drill-row").forEach(row => {
      row.addEventListener("click", () => {
        SFX.tap();
        window.RP_DRILLS.launchDrill(row.dataset.id);
      });
    });
  }

  // ---- 3. AYARLAR (Videodaki Gibi Temiz Düz Liste) ----
  function renderSettings() {
    const s = window.RP_CORE.getState().settings;
    const container = document.getElementById("view-settings");

    container.innerHTML = `
      <div class="settings-list">
        <div class="settings-item">
          <div class="settings-ico">🔊</div>
          <div class="settings-body"><div class="settings-title">Ses</div></div>
          <label class="switch"><input type="checkbox" id="st-sound" ${s.sound ? "checked" : ""}><span class="switch-slider"></span></label>
        </div>

        <div class="settings-item">
          <div class="settings-ico">💡</div>
          <div class="settings-body"><div class="settings-title">Çalışma ipuçları</div></div>
          <label class="switch"><input type="checkbox" id="st-tips" ${s.showTips ? "checked" : ""}><span class="switch-slider"></span></label>
        </div>

        <div class="settings-item">
          <div class="settings-ico">📳</div>
          <div class="settings-body"><div class="settings-title">Yanlış cevapta titretme</div></div>
          <label class="switch"><input type="checkbox" id="st-vib" ${s.vibrateOnWrong ? "checked" : ""}><span class="switch-slider"></span></label>
        </div>

        <div class="settings-item">
          <div class="settings-ico">⏱️</div>
          <div class="settings-body">
            <div class="settings-title">Varsayılan egzersiz süresi</div>
            <div class="option-pills" id="st-dur">
              ${window.RP_DATA.DURATION_OPTIONS.map(sec =>
                `<button class="opt-pill ${s.defaultDurationSec === sec ? "selected" : ""}" style="padding:6px 10px;font-size:12.5px;" data-s="${sec}">${sec}sn</button>`
              ).join("")}
            </div>
          </div>
        </div>

        <div class="settings-item">
          <div class="settings-ico">🎨</div>
          <div class="settings-body">
            <div class="settings-title">Tema</div>
            <div class="option-pills" id="st-theme">
              <button class="opt-pill ${s.theme === "cream" ? "selected" : ""}" style="padding:6px 11px;font-size:12.5px;" data-t="cream">Klasik Krem</button>
              <button class="opt-pill ${s.theme === "dark" ? "selected" : ""}" style="padding:6px 11px;font-size:12.5px;" data-t="dark">Gece</button>
              <button class="opt-pill ${s.theme === "light" ? "selected" : ""}" style="padding:6px 11px;font-size:12.5px;" data-t="light">Beyaz</button>
            </div>
          </div>
        </div>

        <div class="settings-item">
          <div class="settings-ico">Aa</div>
          <div class="settings-body">
            <div class="row-between">
              <div class="settings-title">Metin boyutu</div>
              <span class="text-sm text-muted" id="st-fs-val">${s.fontSize} px</span>
            </div>
            <input type="range" id="st-fs" min="14" max="28" value="${s.fontSize}" class="mt-8">
          </div>
        </div>

        <div class="settings-item">
          <div class="settings-ico">☀️</div>
          <div class="settings-body"><div class="settings-title">Egzersizde ekranı açık tut</div></div>
          <label class="switch"><input type="checkbox" id="st-awake" ${s.keepAwake ? "checked" : ""}><span class="switch-slider"></span></label>
        </div>

        <div class="settings-item clickable" id="st-custom-books">
          <div class="settings-ico">📚</div>
          <div class="settings-body">
            <div class="settings-title">Kendi metinlerin & EPUB kitaplar</div>
            <div class="settings-sub">${window.RP_CORE.getState().customBooks.length} özel metin kayıtlı</div>
          </div>
          <span class="drill-row-chevron">›</span>
        </div>

        <div class="settings-item">
          <div class="settings-ico">ℹ️</div>
          <div class="settings-body">
            <div class="settings-title">Program hakkında</div>
            <div class="settings-sub">ReaderPro Ultra v2.0 • Reklamsız & %100 İnternetsiz</div>
          </div>
        </div>
      </div>
    `;

    document.getElementById("st-sound").addEventListener("change", e => window.RP_CORE.updateSetting("sound", e.target.checked));
    document.getElementById("st-tips").addEventListener("change", e => window.RP_CORE.updateSetting("showTips", e.target.checked));
    document.getElementById("st-vib").addEventListener("change", e => window.RP_CORE.updateSetting("vibrateOnWrong", e.target.checked));
    document.getElementById("st-awake").addEventListener("change", e => window.RP_CORE.updateSetting("keepAwake", e.target.checked));

    document.getElementById("st-dur").addEventListener("click", e => {
      const b = e.target.closest(".opt-pill");
      if (!b) return;
      SFX.tap();
      window.RP_CORE.updateSetting("defaultDurationSec", parseInt(b.dataset.s, 10));
      renderSettings();
    });

    document.getElementById("st-theme").addEventListener("click", e => {
      const b = e.target.closest(".opt-pill");
      if (!b) return;
      SFX.tap();
      window.RP_CORE.updateSetting("theme", b.dataset.t);
      renderSettings();
    });

    document.getElementById("st-fs").addEventListener("input", e => {
      const v = parseInt(e.target.value, 10);
      window.RP_CORE.updateSetting("fontSize", v);
      document.getElementById("st-fs-val").textContent = `${v} px`;
    });

    document.getElementById("st-custom-books").addEventListener("click", openAddBookModal);
  }

  // ---- 4. PROFİL (Videodaki Gibi: Tamamlanan Sayı + Aylık Takvim + Egzersiz Verimi) ----
  function renderCalendarHtml(state) {
    const trMonths = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
    const first = new Date(calYear, calMonth, 1);
    const startDow = (first.getDay() + 6) % 7; // Pzt=0
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const prevDays = new Date(calYear, calMonth, 0).getDate();
    const todayIso = window.RP_CORE.todayStr();

    const cells = [];
    for (let i = startDow - 1; i >= 0; i--) {
      cells.push(`<div class="cal-day other">${prevDays - i}</div>`);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const sec = state.dailySecondsMap[iso] || 0;
      const min = sec / 60;
      const stars = min >= 30 ? "★★★" : min >= 10 ? "★★" : sec >= 30 ? "★" : "";
      cells.push(`
        <div class="cal-day ${iso === todayIso ? "today" : ""}">
          <span>${d}</span>
          ${stars ? `<span class="cal-day-stars">${stars}</span>` : ""}
        </div>`);
    }
    const rem = (7 - (cells.length % 7)) % 7;
    for (let i = 1; i <= rem; i++) cells.push(`<div class="cal-day other">${i}</div>`);

    return `
      <div class="cal-header">
        <button class="icon-btn-flat" id="cal-prev">‹</button>
        <div class="cal-month">${trMonths[calMonth]} ${calYear}</div>
        <button class="icon-btn-flat" id="cal-next">›</button>
      </div>
      <div class="cal-grid">
        ${["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"].map(x => `<div class="cal-dow">${x}</div>`).join("")}
        ${cells.join("")}
      </div>
      <div class="cal-legend">
        <span><strong style="color:var(--accent-bright);">★</strong> 5 dakika</span>
        <span><strong style="color:var(--accent-bright);">★★</strong> 10 dakika</span>
        <span><strong style="color:var(--accent-bright);">★★★</strong> 30 dakika</span>
      </div>`;
  }

  function renderProfile() {
    const st = window.RP_CORE.getState();
    const container = document.getElementById("view-profile");
    const playedDrills = window.RP_DATA.DRILLS.filter(d => st.drillStats[d.id]);

    container.innerHTML = `
      <div class="card">
        <div class="row-between" style="padding-bottom:10px;border-bottom:1px solid var(--border);">
          <span style="font-size:15.5px;font-weight:600;">Tamamlanan egzersiz sayısı:</span>
          <strong style="font-size:19px;">${st.completedCount}</strong>
        </div>
        <div class="row mt-12" style="justify-content:flex-end;gap:14px;">
          <button class="btn btn-secondary btn-sm" id="pf-export">DIŞA AKTAR</button>
          <button class="btn btn-secondary btn-sm" id="pf-import">İÇE AKTAR</button>
          <input type="file" id="pf-file" accept=".json,application/json" style="display:none;">
        </div>
      </div>

      <div class="card" id="pf-cal">
        ${renderCalendarHtml(st)}
      </div>

      <div class="card">
        <div style="font-size:15.5px;font-weight:700;margin-bottom:8px;">Egzersizlerin verimi:</div>
        ${playedDrills.length === 0
          ? `<div class="text-sm text-muted" style="padding:18px 0;text-align:center;">Henüz tamamlanan egzersiz yok. Egzersizler sekmesinden başlayabilirsin.</div>`
          : playedDrills.map(d => {
              const s = st.drillStats[d.id];
              return `
                <div class="eff-row">
                  <div>
                    <div style="font-weight:700;">${escapeHtml(d.name)}</div>
                    <div class="text-sm text-muted">${s.runs} kez • En iyi: ${escapeHtml(s.lastLabel || "")}</div>
                  </div>
                  <strong style="color:var(--accent);">%${s.bestAcc}</strong>
                </div>`;
            }).join("")}
      </div>

      <div class="mt-12">
        <button class="btn btn-danger btn-block btn-sm" id="pf-reset">İstatistikleri Sıfırla</button>
      </div>
    `;

    document.getElementById("cal-prev").addEventListener("click", () => {
      calMonth--; if (calMonth < 0) { calMonth = 11; calYear--; }
      renderProfile();
    });
    document.getElementById("cal-next").addEventListener("click", () => {
      calMonth++; if (calMonth > 11) { calMonth = 0; calYear++; }
      renderProfile();
    });

    document.getElementById("pf-export").addEventListener("click", () => {
      const jsonStr = window.RP_CORE.exportJson();
      if (window.AndroidBridge && typeof window.AndroidBridge.shareText === "function") {
        window.AndroidBridge.shareText("ReaderPro Ultra Yedek", jsonStr);
        showToast("Paylaşım menüsü açıldı.");
        return;
      }
      const blob = new Blob([jsonStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ReaderPro_Yedek_${window.RP_CORE.todayStr()}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("Yedek indirildi.");
    });

    const fIn = document.getElementById("pf-file");
    document.getElementById("pf-import").addEventListener("click", () => fIn.click());
    fIn.addEventListener("change", async e => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      try {
        window.RP_CORE.importJson(await f.text());
        SFX.win(); showToast("İstatistikler yüklendi!");
        renderProfile();
      } catch (err) {
        SFX.err(); showToast("Hata: " + err.message);
      }
    });

    let confirmReset = false;
    document.getElementById("pf-reset").addEventListener("click", e => {
      if (!confirmReset) {
        confirmReset = true;
        e.target.textContent = "Emin misin? Tekrar dokun";
        setTimeout(() => { confirmReset = false; if (e.target) e.target.textContent = "İstatistikleri Sıfırla"; }, 3000);
        return;
      }
      window.RP_CORE.resetAll();
      showToast("İstatistikler sıfırlandı.");
      renderProfile();
    });
  }

  // ---- Nasıl Egzersiz Yapılır? Modalı ----
  function openHowToModal() {
    SFX.tap();
    document.getElementById("ov-title").textContent = "Nasıl egzersiz yapılır?";
    document.getElementById("ov-sub").textContent = "Kısa hızlı okuma rehberi";
    document.getElementById("drill-overlay").classList.add("open");
    document.getElementById("ov-body").innerHTML = `
      <div class="card">
        <div style="font-weight:800;font-size:16px;">1. Düzenli kısa çalışmalar yap</div>
        <p class="text-sm text-muted mt-8">Her gün 5–10 dakikalık düzenli çalışma (Çabuk veya Periyodik program) haftada bir yapılan uzun çalışmadan çok daha etkilidir.</p>
      </div>
      <div class="card">
        <div style="font-weight:800;font-size:16px;">2. Süre boyunca akışta kal</div>
        <p class="text-sm text-muted mt-8">Tüm egzersizler seçtiğin süre (30, 60, 90, 120 veya 180 sn) boyunca devam eder. Doğru yaptıkça seviye otomatik yükselir ve tablo/hız zorlaşır.</p>
      </div>
      <div class="card">
        <div style="font-weight:800;font-size:16px;">3. Merkeze odaklan, iç sesini azalt</div>
        <p class="text-sm text-muted mt-8">Schulte Tablosu ve Görüş Mesafesi'nde gözünü ortadan ayırmadan kenarları görmeye çalış. Okurken kelimeleri içinden seslendirme.</p>
      </div>
      <div class="card">
        <div style="font-weight:800;font-size:16px;">4. Haftada bir hızını ölç</div>
        <p class="text-sm text-muted mt-8"><strong>Okumanın Değerlendirilmesi</strong> egzersiziyle hem okuma hızını (KDK) hem de anlama oranını düzenli takip et.</p>
      </div>`;
  }

  // ---- Kendi Metnin / TXT / EPUB Ekleme Modalı ----
  function openAddBookModal() {
    SFX.tap();
    document.getElementById("ov-title").textContent = "Kendi Metnin / Kitap Ekle";
    document.getElementById("ov-sub").textContent = ".txt veya .epub yükle ya da metin yapıştır";
    document.getElementById("drill-overlay").classList.add("open");

    const customBooks = window.RP_CORE.getState().customBooks;
    const body = document.getElementById("ov-body");
    body.innerHTML = `
      <div class="card">
        <div style="font-weight:700;font-size:14.5px;">Telefondan Dosya Yükle (.txt / .epub)</div>
        <input type="file" id="bk-file" accept=".txt,.epub,text/plain,application/epub+zip" style="display:none;">
        <button class="btn btn-secondary btn-block mt-8" id="bk-pick">📂 Dosya Seç (.txt veya .epub)</button>
        <div id="bk-status" class="text-sm text-muted mt-8"></div>
      </div>
      <div class="card">
        <div style="font-weight:700;font-size:14px;">Başlık</div>
        <input type="text" class="text-input mt-8" id="bk-title" placeholder="Örn: Ders Notları veya Kitap Bölümü">
        <div style="font-weight:700;font-size:14px;" class="mt-12">Metin</div>
        <textarea class="textarea-input mt-8" id="bk-text" placeholder="Okumak istediğin metni buraya yapıştır..."></textarea>
        <button class="btn btn-primary btn-block mt-12" id="bk-save">Kaydet</button>
      </div>
      ${customBooks.length ? `
      <div class="card">
        <div style="font-weight:700;font-size:14.5px;margin-bottom:8px;">Kayıtlı Metinlerin</div>
        ${customBooks.map(b => `
          <div class="eff-row">
            <span>${escapeHtml(b.title)}</span>
            <button class="btn btn-danger btn-sm" data-del="${b.id}">Sil</button>
          </div>`).join("")}
      </div>` : ""}
    `;

    const fIn = document.getElementById("bk-file");
    document.getElementById("bk-pick").addEventListener("click", () => fIn.click());
    fIn.addEventListener("change", async e => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const stEl = document.getElementById("bk-status");
      stEl.textContent = "Okunuyor...";
      try {
        if (/\.epub$/i.test(f.name)) {
          const p = await parseEpubFile(f);
          document.getElementById("bk-title").value = p.title;
          document.getElementById("bk-text").value = p.text;
          stEl.textContent = `EPUB hazır (${p.text.split(/\s+/).length} kelime).`;
        } else {
          const t = await f.text();
          document.getElementById("bk-title").value = f.name.replace(/\.[^.]+$/, "");
          document.getElementById("bk-text").value = t;
          stEl.textContent = `TXT hazır (${t.trim().split(/\s+/).length} kelime).`;
        }
        SFX.ok();
      } catch (err) {
        SFX.err();
        stEl.textContent = "Hata: " + err.message;
      }
    });

    document.getElementById("bk-save").addEventListener("click", () => {
      const txt = document.getElementById("bk-text").value.trim();
      if (txt.length < 20) { showToast("Lütfen en az birkaç cümle gir."); return; }
      window.RP_CORE.addCustomBook(document.getElementById("bk-title").value || "Özel Metin", txt);
      SFX.win();
      showToast("Metin eklendi! Okuma egzersizlerinde seçebilirsin.");
      openAddBookModal();
    });

    body.querySelectorAll("[data-del]").forEach(b => {
      b.addEventListener("click", () => {
        window.RP_CORE.deleteCustomBook(b.dataset.del);
        showToast("Metin silindi.");
        openAddBookModal();
      });
    });
  }

  return { init, switchTab, refreshAll };
})();

document.addEventListener("DOMContentLoaded", () => window.RP_APP.init());
