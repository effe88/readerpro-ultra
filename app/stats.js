// ReaderPro Ultra — İstatistik Grafikleri (SVG), Bilişsel Profil, Rekorlar ve Ayarlar

window.RP_STATS = (() => {
  const { escapeHtml, showToast, SFX } = window.RP_CORE;

  function last7Days() {
    const days = [];
    const trDays = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      days.push({ iso, label: trDays[d.getDay()] });
    }
    return days;
  }

  function renderWeeklyBarSvg(state) {
    const days = last7Days();
    const vals = days.map(d => Math.round((state.dailyMinutesMap[d.iso] || 0) / 60 * 10) / 10);
    const goal = state.settings.dailyGoalMin || 10;
    const maxVal = Math.max(goal, ...vals, 5);
    const W = 320, H = 150, padB = 26, padT = 18;
    const barW = 24;
    const gap = (W - 24) / 7;
    const goalY = padT + (H - padT - padB) * (1 - goal / maxVal);

    return `
      <svg viewBox="0 0 ${W} ${H}" width="100%" height="100%" style="display:block;">
        <line x1="8" y1="${goalY}" x2="${W - 8}" y2="${goalY}" stroke="var(--warning)" stroke-dasharray="4 4" stroke-opacity="0.55" stroke-width="1.2"/>
        <text x="${W - 10}" y="${goalY - 4}" text-anchor="end" fill="var(--warning)" font-size="9.5" font-weight="700">Hedef ${goal} dk</text>
        ${days.map((d, i) => {
          const v = vals[i];
          const barH = Math.max(4, ((H - padT - padB) * v) / maxVal);
          const x = 12 + i * gap + (gap - barW) / 2;
          const y = H - padB - barH;
          const met = v >= goal;
          return `
            <rect x="${x}" y="${y}" width="${barW}" height="${barH}" rx="6" fill="${met ? 'var(--success)' : v > 0 ? 'var(--accent)' : 'var(--bg-soft)'}"/>
            ${v > 0 ? `<text x="${x + barW / 2}" y="${y - 4}" text-anchor="middle" fill="var(--text-secondary)" font-size="9.5" font-weight="700">${v}</text>` : ""}
            <text x="${x + barW / 2}" y="${H - 8}" text-anchor="middle" fill="var(--text-muted)" font-size="10.5" font-weight="600">${d.label}</text>
          `;
        }).join("")}
      </svg>
    `;
  }

  function renderWpmLineSvg(logs) {
    if (!logs || logs.length === 0) {
      return `<div class="text-center text-sm text-muted" style="padding:46px 12px;">Henüz okuma hızı testi yapılmadı.<br><strong>Okuyucu → Hız Testi</strong> sekmesinden ilk ölçümünü yap!</div>`;
    }
    const recent = logs.slice(-8);
    const W = 320, H = 150, padX = 24, padT = 22, padB = 26;
    const vals = recent.map(r => r.effectiveWpm ?? r.rawWpm);
    const maxV = Math.max(...vals, 300) * 1.1;
    const minV = Math.max(0, Math.min(...vals) * 0.7);
    const stepX = recent.length > 1 ? (W - padX * 2) / (recent.length - 1) : 0;

    const pts = recent.map((r, i) => {
      const v = r.effectiveWpm ?? r.rawWpm;
      const x = recent.length > 1 ? padX + i * stepX : W / 2;
      const y = padT + (H - padT - padB) * (1 - (v - minV) / Math.max(1, maxV - minV));
      return { x, y, v, d: r.date.slice(5) };
    });

    const polyline = pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

    return `
      <svg viewBox="0 0 ${W} ${H}" width="100%" height="100%" style="display:block;">
        ${pts.length > 1 ? `<polyline fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${polyline}"/>` : ""}
        ${pts.map(p => `
          <circle cx="${p.x}" cy="${p.y}" r="4.5" fill="var(--accent)" stroke="var(--bg-card)" stroke-width="2"/>
          <text x="${p.x}" y="${p.y - 9}" text-anchor="middle" fill="var(--text)" font-size="10" font-weight="800">${p.v}</text>
          <text x="${p.x}" y="${H - 7}" text-anchor="middle" fill="var(--text-muted)" font-size="9.5">${p.d}</text>
        `).join("")}
      </svg>
    `;
  }

  function render() {
    const container = document.getElementById("view-stats");
    const st = window.RP_CORE.getState();
    const lvl = window.RP_CORE.getLevelInfo();
    const totalSessions = st.sessions.length;
    const totalMin = Math.round(Object.values(st.dailyMinutesMap).reduce((a, b) => a + b, 0) / 60);
    const bestWpm = st.readingLogs.length ? Math.max(...st.readingLogs.map(r => r.effectiveWpm ?? r.rawWpm)) : 0;

    // 4 Bilişsel kategori skoru
    const cats = [
      { key: "vision", name: "Görüş Alanı & Sakkad", color: "#4c8dff" },
      { key: "speed", name: "Okuma & Algı Hızı", color: "#f59e0b" },
      { key: "memory", name: "Çalışma Belleği", color: "#22c55e" },
      { key: "focus", name: "Seçici Odak", color: "#ec4899" }
    ];

    const catStats = cats.map(c => {
      const list = st.sessions.filter(s => s.category === c.key);
      const avgAcc = list.length ? Math.round(list.reduce((a, b) => a + (b.accuracy || 0), 0) / list.length) : 0;
      const pct = Math.min(100, Math.round(list.length * 8 + avgAcc * 0.45));
      return { ...c, count: list.length, pct };
    });

    container.innerHTML = `
      <div class="card">
        <div class="row-between">
          <div>
            <div style="font-size:19px;font-weight:800;">Seviye ${lvl.level} • ${escapeHtml(lvl.title)}</div>
            <div class="text-sm text-muted">${lvl.xp} / ${lvl.nextBase} XP • ${st.streak} günlük seri</div>
          </div>
          <span class="pill pill-xp">${lvl.pct}%</span>
        </div>
        <div class="daily-progress-bar mt-12" style="margin-bottom:0;">
          <div class="daily-progress-fill" style="width:${lvl.pct}%"></div>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-val">${totalSessions}</div><div class="kpi-lbl">Egzersiz</div></div>
        <div class="kpi-card"><div class="kpi-val">${totalMin} dk</div><div class="kpi-lbl">Toplam Süre</div></div>
        <div class="kpi-card"><div class="kpi-val" style="color:var(--accent);">${bestWpm || "--"}</div><div class="kpi-lbl">Rekor KDK</div></div>
      </div>

      <div class="section-header"><h2 class="section-title">Son 7 Gün Aktivite (Dakika)</h2></div>
      <div class="card">
        <div class="chart-box">${renderWeeklyBarSvg(st)}</div>
      </div>

      <div class="section-header"><h2 class="section-title">Efektif Okuma Hızı Gelişimi (KDK)</h2></div>
      <div class="card">
        <div class="chart-box">${renderWpmLineSvg(st.readingLogs)}</div>
      </div>

      <div class="section-header"><h2 class="section-title">Bilişsel Beceri Profili</h2></div>
      <div class="card">
        ${catStats.map(c => `
          <div class="skill-bar-wrap">
            <div class="skill-bar-head">
              <span>${c.name}</span>
              <span class="text-muted">${c.count} oturum • %${c.pct}</span>
            </div>
            <div class="skill-bar-track">
              <div class="skill-bar-fill" style="width:${Math.max(4, c.pct)}%;background:${c.color};"></div>
            </div>
          </div>
        `).join("")}
      </div>

      <div class="section-header"><h2 class="section-title">Ayarlar & Görünüm</h2></div>
      <div class="card">
        <div class="control-label">Uygulama Teması</div>
        <div class="theme-grid" id="set-themes">
          <button class="theme-opt theme-dark-prev ${st.settings.theme === "dark" ? "active" : ""}" data-t="dark">Obsidyen</button>
          <button class="theme-opt theme-light-prev ${st.settings.theme === "light" ? "active" : ""}" data-t="light">Kâğıt</button>
          <button class="theme-opt theme-sepia-prev ${st.settings.theme === "sepia" ? "active" : ""}" data-t="sepia">Sepya</button>
        </div>

        <div class="control-row mt-12">
          <div><div class="control-label">Günlük Hedef</div><div class="control-sub">Günlük antrenman süresi</div></div>
          <div class="option-pills" style="margin-top:0;" id="set-goal">
            ${[5, 10, 15, 20].map(m => `<button class="opt-pill ${st.settings.dailyGoalMin === m ? "selected" : ""}" data-m="${m}">${m}dk</button>`).join("")}
          </div>
        </div>

        <div class="control-row">
          <div><div class="control-label">Ses Efektleri</div><div class="control-sub">Doğru/yanlış sesli geri bildirim</div></div>
          <label class="switch"><input type="checkbox" id="set-sound" ${st.settings.sound ? "checked" : ""}><span class="switch-slider"></span></label>
        </div>

        <div class="control-row">
          <div><div class="control-label">Dokunmatik Titreşim</div><div class="control-sub">Haptik geri bildirim</div></div>
          <label class="switch"><input type="checkbox" id="set-haptic" ${st.settings.haptic ? "checked" : ""}><span class="switch-slider"></span></label>
        </div>

        <div class="control-row">
          <div><div class="control-label">Ekranı Açık Tut</div><div class="control-sub">Okuma ve egzersiz sırasında ekran kapanmaz</div></div>
          <label class="switch"><input type="checkbox" id="set-awake" ${st.settings.keepAwake ? "checked" : ""}><span class="switch-slider"></span></label>
        </div>
      </div>

      <div class="section-header"><h2 class="section-title">Yedekleme & Veri</h2></div>
      <div class="card">
        <div class="row">
          <button class="btn btn-secondary" id="btn-export" style="flex:1;">Yedeği İndir</button>
          <button class="btn btn-secondary" id="btn-import" style="flex:1;">Yedek Yükle</button>
        </div>
        <input type="file" id="import-file" accept=".json,application/json" style="display:none;">
        <button class="btn btn-danger btn-block mt-12" id="btn-reset-all">Tüm İlerlemeyi Sıfırla</button>
      </div>
    `;

    // Bind Settings
    document.getElementById("set-themes").addEventListener("click", (e) => {
      const b = e.target.closest(".theme-opt");
      if (!b) return;
      SFX.tap();
      window.RP_CORE.updateSetting("theme", b.dataset.t);
      render();
    });

    document.getElementById("set-goal").addEventListener("click", (e) => {
      const b = e.target.closest(".opt-pill");
      if (!b) return;
      SFX.tap();
      window.RP_CORE.updateSetting("dailyGoalMin", parseInt(b.dataset.m, 10));
      render();
    });

    document.getElementById("set-sound").addEventListener("change", (e) => {
      window.RP_CORE.updateSetting("sound", e.target.checked);
      if (e.target.checked) SFX.ok();
    });

    document.getElementById("set-haptic").addEventListener("change", (e) => {
      window.RP_CORE.updateSetting("haptic", e.target.checked);
    });

    document.getElementById("set-awake").addEventListener("change", (e) => {
      window.RP_CORE.updateSetting("keepAwake", e.target.checked);
    });

    document.getElementById("btn-export").addEventListener("click", () => {
      const jsonStr = window.RP_CORE.exportJson();
      if (window.AndroidBridge && typeof window.AndroidBridge.shareText === "function") {
        window.AndroidBridge.shareText("ReaderPro Ultra Yedek", jsonStr);
        showToast("Yedek paylaşım menüsü açıldı.");
        return;
      }
      const blob = new Blob([jsonStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ReaderPro_Ultra_Yedek_${window.RP_CORE.todayStr()}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("Yedek indirildi.");
    });

    const impIn = document.getElementById("import-file");
    document.getElementById("btn-import").addEventListener("click", () => impIn.click());
    impIn.addEventListener("change", async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      try {
        window.RP_CORE.importJson(await f.text());
        SFX.win();
        showToast("Yedek başarıyla yüklendi!");
        if (window.RP_APP) window.RP_APP.refreshAll();
      } catch (err) {
        SFX.err();
        showToast("Yedek yüklenemedi: " + err.message);
      }
    });

    let resetConfirm = false;
    document.getElementById("btn-reset-all").addEventListener("click", (e) => {
      if (!resetConfirm) {
        resetConfirm = true;
        e.target.textContent = "Emin misin? Tekrar dokun!";
        setTimeout(() => { resetConfirm = false; if (e.target) e.target.textContent = "Tüm İlerlemeyi Sıfırla"; }, 3500);
        return;
      }
      window.RP_CORE.resetAll();
      showToast("Tüm veriler sıfırlandı.");
      if (window.RP_APP) window.RP_APP.refreshAll();
    });
  }

  return { render };
})();
