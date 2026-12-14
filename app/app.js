// ReaderPro Ultra — Ana Uygulama Denetleyicisi ve Sekme Yöneticisi

window.RP_APP = (() => {
  const { escapeHtml, SFX } = window.RP_CORE;

  let currentTab = "today";
  let activeCategory = "all";

  function init() {
    const st = window.RP_CORE.getState();
    window.RP_CORE.applyTheme(st.settings.theme);

    // Alt navigasyon
    document.querySelectorAll(".nav-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const tab = btn.dataset.tab;
        if (tab === currentTab) return;
        SFX.tap();
        switchTab(tab);
      });
    });

    // Overlay kapatma
    document.getElementById("ov-close").addEventListener("click", () => {
      SFX.tap();
      window.RP_DRILLS.closeOverlay();
    });

    // Android donanım/hareket geri tuşu köprüsü
    window.onAndroidBackPressed = () => {
      const ov = document.getElementById("drill-overlay");
      if (ov && ov.classList.contains("open")) {
        window.RP_DRILLS.closeOverlay();
        return true; // Tüketildi
      }
      if (currentTab !== "today") {
        switchTab("today");
        return true;
      }
      return false; // Android çıkış mantığına devret
    };

    refreshAll();
  }

  function switchTab(tab) {
    if (currentTab === "reader" && tab !== "reader") {
      window.RP_READER.stopPlayback();
    }
    currentTab = tab;
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
    document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === `view-${tab}`));

    if (tab === "today") renderToday();
    else if (tab === "drills") renderDrills();
    else if (tab === "reader") window.RP_READER.render();
    else if (tab === "stats") window.RP_STATS.render();

    document.getElementById("view-container").scrollTop = 0;
  }

  function refreshTopbar() {
    const st = window.RP_CORE.getState();
    const lvl = window.RP_CORE.getLevelInfo();
    document.getElementById("tb-streak").textContent = st.streak;
    document.getElementById("tb-lvl").textContent = `Sv.${lvl.level}`;
  }

  function renderToday() {
    const st = window.RP_CORE.getState();
    const plan = window.RP_CORE.ensureDailyPlan();
    const doneCount = plan.items.filter(i => i.done).length;
    const totalCount = plan.items.length;
    const pct = Math.round((doneCount / Math.max(1, totalCount)) * 100);
    const lastLog = st.readingLogs[st.readingLogs.length - 1];
    const schulteBest = st.drillBest["schulte"];
    const todayMin = Math.round((st.dailyMinutesMap[window.RP_CORE.todayStr()] || 0) / 60);

    const container = document.getElementById("view-today");
    container.innerHTML = `
      <div class="hero-card">
        <div class="hero-badge">${doneCount === totalCount ? "GÜNLÜK HEDEF TAMAMLANDI" : `GÜNLÜK ANTRENMAN • ${doneCount}/${totalCount}`}</div>
        <h1 class="hero-title">${doneCount === totalCount ? "Harika İş Çıkardın!" : "Zihnini Hızlandırmaya Hazır mısın?"}</h1>
        <p class="hero-desc">
          ${doneCount === totalCount
            ? "Bugünkü tüm bilişsel egzersizlerini bitirdin. İstersen Hızlı Okuma Stüdyosu'nda pratik yapmaya devam edebilirsin."
            : "Görüş alanı, odak, hafıza ve algı hızını dengeli çalıştıran bugüne özel 5 adımlık programın hazır."}
        </p>
        <div class="daily-progress-bar">
          <div class="daily-progress-fill" style="width:${pct}%"></div>
        </div>
        <button class="btn btn-primary btn-block" id="btn-start-daily">
          ${doneCount === 0 ? "▶ Günlük Programı Başlat" : doneCount < totalCount ? "▶ Kaldığın Yerden Devam Et" : "↻ Programı Tekrarla"}
        </button>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-val" style="color:var(--accent);">${lastLog ? lastLog.effectiveWpm : "--"}</div>
          <div class="kpi-lbl">Son KDK</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-val">${schulteBest ? schulteBest.label : "--"}</div>
          <div class="kpi-lbl">Schulte Rekor</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-val" style="color:var(--success);">${todayMin}/${st.settings.dailyGoalMin}</div>
          <div class="kpi-lbl">Bugün (dk)</div>
        </div>
      </div>

      <div class="section-header">
        <h2 class="section-title">Bugünün Akışı</h2>
        <span class="text-sm text-muted">${doneCount}/${totalCount} tamamlandı</span>
      </div>

      <div class="plan-list">
        ${plan.items.map((item, idx) => {
          const drill = window.RP_DATA.DRILLS.find(d => d.id === item.drillId);
          if (!drill) return "";
          const lvl = window.RP_CORE.getDrillLevel(drill.id);
          return `
            <div class="plan-item ${item.done ? "done" : ""}" data-drill="${drill.id}">
              <div class="plan-icon">${item.done ? "✓" : drill.icon}</div>
              <div class="plan-meta">
                <div class="plan-name">${idx + 1}. ${escapeHtml(drill.name)}</div>
                <div class="plan-sub">${escapeHtml(drill.catLabel)} • Seviye ${lvl}</div>
              </div>
              <span class="plan-tag">${item.done ? `+${item.xp} XP` : "Başla"}</span>
            </div>
          `;
        }).join("")}
      </div>

      <div class="section-header">
        <h2 class="section-title">Hızlı Okuma Stüdyosu</h2>
      </div>
      <div class="card row-between" id="card-goto-reader" style="cursor:pointer;">
        <div>
          <div style="font-size:15.5px;font-weight:800;">RSVP, Biyonik & KDK Hız Testi</div>
          <div class="text-sm text-muted mt-8">8 Türkçe makale veya kendi .txt / .epub kitabınla oku</div>
        </div>
        <button class="btn btn-secondary btn-sm">Aç →</button>
      </div>
    `;

    document.getElementById("btn-start-daily").addEventListener("click", () => {
      SFX.ok();
      window.RP_DRILLS.startDailySequence();
    });

    container.querySelectorAll(".plan-item").forEach(el => {
      el.addEventListener("click", () => {
        SFX.tap();
        window.RP_DRILLS.launchDrill(el.dataset.drill, false);
      });
    });

    document.getElementById("card-goto-reader").addEventListener("click", () => {
      SFX.tap();
      switchTab("reader");
    });
  }

  function renderDrills() {
    const st = window.RP_CORE.getState();
    const drills = window.RP_DATA.DRILLS;
    const filtered = activeCategory === "all" ? drills : drills.filter(d => d.category === activeCategory);
    const cats = [
      { id: "all", label: "Tümü (12)" },
      { id: "vision", label: "Görüş Alanı" },
      { id: "speed", label: "Hız" },
      { id: "memory", label: "Hafıza" },
      { id: "focus", label: "Odak" }
    ];

    const container = document.getElementById("view-drills");
    container.innerHTML = `
      <div class="chip-row" id="drill-chips">
        ${cats.map(c => `<button class="chip ${activeCategory === c.id ? "active" : ""}" data-cat="${c.id}">${c.label}</button>`).join("")}
      </div>
      <div class="drill-grid">
        ${filtered.map(d => {
          const lvl = window.RP_CORE.getDrillLevel(d.id);
          const best = st.drillBest[d.id];
          return `
            <div class="drill-card cat-${d.category}" data-id="${d.id}">
              <div class="drill-card-top">
                <div class="drill-icon">${d.icon}</div>
                <span class="drill-lvl">Sv.${lvl}</span>
              </div>
              <div class="drill-name">${escapeHtml(d.name)}</div>
              <div class="drill-desc">${escapeHtml(d.shortDesc)}</div>
              <div class="drill-best">${best ? `Rekor: ${escapeHtml(best.label)}` : "Henüz oynanmadı"}</div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    document.getElementById("drill-chips").addEventListener("click", (e) => {
      const b = e.target.closest(".chip");
      if (!b) return;
      SFX.tap();
      activeCategory = b.dataset.cat;
      renderDrills();
    });

    container.querySelectorAll(".drill-card").forEach(card => {
      card.addEventListener("click", () => {
        SFX.tap();
        window.RP_DRILLS.launchDrill(card.dataset.id, false);
      });
    });
  }

  function refreshAll() {
    refreshTopbar();
    if (currentTab === "today") renderToday();
    else if (currentTab === "drills") renderDrills();
    else if (currentTab === "reader") window.RP_READER.render();
    else if (currentTab === "stats") window.RP_STATS.render();
  }

  return { init, switchTab, refreshAll, refreshTopbar };
})();

document.addEventListener("DOMContentLoaded", () => window.RP_APP.init());
