(function () {
  const $ = (id) => document.getElementById(id);

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toFaDigits(val) {
    return String(val ?? "").replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  }

  function normalizeDigits(str) {
    return window.NooshdarooAPI
      ? window.NooshdarooAPI.normalizeDigits(str)
      : String(str ?? "");
  }

  function safeUrl(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    if (/^https?:\/\//i.test(s)) return s;
    if (/^(javascript|data|vbscript):/i.test(s)) return "";
    return "https://" + s;
  }

  function copyTextSafe(text, btn) {
    const done = () => {
      if (!btn) return;
      const prev = btn.textContent;
      btn.textContent = "کپی شد!";
      setTimeout(() => (btn.textContent = prev), 1800);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, cb) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      if (cb) cb();
    } finally {
      document.body.removeChild(ta);
    }
  }

  // ---------- ۰. منوی موبایل ----------
  const mobileBtn = $("mobileMenuBtn");
  const mobileDrawer = $("mobileDrawer");
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener("click", () => {
      const open = mobileDrawer.classList.toggle("open");
      mobileBtn.setAttribute("aria-expanded", String(open));
      mobileBtn.textContent = open ? "✕" : "☰";
    });
    mobileDrawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileDrawer.classList.remove("open");
        mobileBtn.setAttribute("aria-expanded", "false");
        mobileBtn.textContent = "☰";
      });
    });
  }

  // ---------- ۱. جابه‌جایی تب‌های درگاه ثبت‌نام و پیگیری ----------
  function activatePortalTab(tabId) {
    document.querySelectorAll(".portal-tab-btn").forEach((b) => {
      const isAct = b.dataset.portalTab === tabId;
      b.classList.toggle("active", isAct);
      b.setAttribute("aria-selected", String(isAct));
    });
    document.querySelectorAll(".portal-pane").forEach((p) => {
      p.classList.toggle("active", p.id === tabId);
    });
  }

  document.querySelectorAll(".portal-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => activatePortalTab(btn.dataset.portalTab));
  });

  document.querySelectorAll("[data-open-tab]").forEach((link) => {
    link.addEventListener("click", () => activatePortalTab(link.dataset.openTab));
  });

  // ---------- ۲. انیمیشن بسیار سبک ورود هنگام اسکرول ----------
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    document.querySelectorAll(".reveal").forEach((el) => obs.observe(el));
  } else {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in-view"));
  }

  // ---------- ۳. آزمایشگاه زنده مشتق و انتگرال (HiDPI Canvas 2D فوق‌سبک) ----------
  const canvas = $("calculusCanvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    const rSlider = $("riemannSlider");
    const tSlider = $("tangentSlider");

    const baseW = 640;
    const baseH = 390;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = baseW * dpr;
    canvas.height = baseH * dpr;
    ctx.scale(dpr, dpr);

    const f = (x) => 0.22 * x * x * x - 1.5 * x * x + 2.8 * x + 1.2;
    const df = (x) => 0.66 * x * x - 3.0 * x + 2.8;
    const F = (x) => 0.055 * Math.pow(x, 4) - 0.5 * Math.pow(x, 3) + 1.4 * x * x + 1.2 * x;

    const a = 0.8;
    const b = 5.0;
    const exactArea = F(b) - F(a);

    function drawLab() {
      const n = Number(rSlider.value);
      const x0 = Number(tSlider.value) / 10;
      const W = baseW;
      const H = baseH;
      const padL = 52, padR = 26, padT = 26, padB = 38;
      const xMin = 0, xMax = 5.6, yMin = 0, yMax = 6.8;

      const toX = (x) => padL + ((x - xMin) / (xMax - xMin)) * (W - padL - padR);
      const toY = (y) => H - padB - ((y - yMin) / (yMax - yMin)) * (H - padT - padB);

      ctx.clearRect(0, 0, W, H);

      // شبکه پس‌زمینه
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= 5; gx++) {
        const px = toX(gx);
        ctx.beginPath(); ctx.moveTo(px, padT); ctx.lineTo(px, H - padB); ctx.stroke();
      }
      for (let gy = 0; gy <= 6; gy++) {
        const py = toY(gy);
        ctx.beginPath(); ctx.moveTo(padL, py); ctx.lineTo(W - padR, py); ctx.stroke();
      }

      // محورهای مختصات
      ctx.strokeStyle = "rgba(255,255,255,0.42)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(padL, H - padB); ctx.lineTo(W - padR, H - padB);
      ctx.moveTo(padL, H - padB); ctx.lineTo(padL, padT);
      ctx.stroke();

      // مستطیل‌های ریمان
      const dx = (b - a) / n;
      let approxArea = 0;
      for (let i = 0; i < n; i++) {
        const xi = a + i * dx;
        const yi = f(xi);
        approxArea += yi * dx;

        const rx = toX(xi);
        const rw = toX(xi + dx) - rx;
        const ry = toY(yi);
        const rh = toY(0) - ry;

        ctx.fillStyle = "rgba(255, 77, 0, 0.24)";
        ctx.fillRect(rx, ry, rw, rh);
        ctx.strokeStyle = "rgba(255, 77, 0, 0.72)";
        ctx.lineWidth = n > 35 ? 0.5 : 1;
        ctx.strokeRect(rx, ry, rw, rh);
      }

      // برش ایمن محدوده رسم برای جلوگیری از خروج منحنی و خط مماس از کادر نمودار
      ctx.save();
      ctx.beginPath();
      ctx.rect(padL, padT, W - padL - padR, H - padT - padB);
      ctx.clip();

      // منحنی پیوسته f(x)
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let px = 0; px <= 220; px++) {
        const x = 0.2 + (px / 220) * 5.05;
        const y = f(x);
        if (px === 0) ctx.moveTo(toX(x), toY(y));
        else ctx.lineTo(toX(x), toY(y));
      }
      ctx.stroke();

      // خط مماس و مثلث دیفرانسیل در x0
      const y0 = f(x0);
      const slope = df(x0);
      const span = 1.0;
      ctx.strokeStyle = "#ff4d00";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(toX(x0 - span), toY(y0 - slope * span));
      ctx.lineTo(toX(x0 + span), toY(y0 + slope * span));
      ctx.stroke();
      ctx.setLineDash([]);

      // مثلث دیفرانسیل (dx, dy)
      const stepDx = x0 > 4.4 ? -0.55 : 0.6;
      const stepDy = slope * stepDx;
      ctx.strokeStyle = "#ffd2bf";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(toX(x0), toY(y0));
      ctx.lineTo(toX(x0 + stepDx), toY(y0));
      ctx.lineTo(toX(x0 + stepDx), toY(y0 + stepDy));
      ctx.stroke();

      ctx.restore();

      // نقطه تماس (خارج از clip تا حاشیه سفید نقطه همیشه کامل باشد)
      ctx.fillStyle = "#ff4d00";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(toX(x0), toY(y0), 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // برچسب حدود و محورها
      ctx.fillStyle = "#ff4d00";
      ctx.font = "italic 13px Georgia, serif";
      ctx.fillText("a", toX(a) - 3, H - padB + 18);
      ctx.fillText("b", toX(b) - 3, H - padB + 18);
      ctx.fillStyle = "#9ca3af";
      ctx.fillText("x", W - padR - 4, H - padB + 18);
      ctx.fillText("f(x)", 14, padT + 6);

      // به‌روزرسانی اعداد
      $("riemannVal").textContent = `n = ${n}`;
      $("tangentVal").textContent = `x₀ = ${x0.toFixed(1)}`;
      $("areaApprox").textContent = approxArea.toFixed(3);
      $("areaExact").textContent = exactArea.toFixed(3);
      $("slopeReadout").textContent = slope.toFixed(2);
    }

    rSlider.addEventListener("input", drawLab);
    tSlider.addEventListener("input", drawLab);
    drawLab();
  }

  // ---------- ۴. فشرده‌سازی سبک تصویر فیش در سمت کاربر ----------
  function compressImage(file, maxWidth = 1100, quality = 0.78) {
    return new Promise((resolve, reject) => {
      if (file.size > 8 * 1024 * 1024) {
        return reject(new Error("حجم تصویر بیش از ۸ مگابایت است. لطفاً تصویر کم‌حجم‌تری انتخاب کنید."));
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          let { width, height } = img;
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
          const c = document.createElement("canvas");
          c.width = width;
          c.height = height;
          c.getContext("2d").drawImage(img, 0, 0, width, height);
          resolve(c.toDataURL("image/jpeg", quality));
        };
        img.onerror = () => reject(new Error("فایل انتخاب‌شده تصویر معتبری نیست."));
        img.src = e.target.result;
      };
      reader.onerror = () => reject(new Error("خطا در خواندن فایل تصویر."));
      reader.readAsDataURL(file);
    });
  }

  let compressedReceiptBase64 = "";

  // ---------- ۵. بارگذاری داده‌های عمومی ----------
  async function initPublicData() {
    if (!window.NooshdarooAPI.isLive()) {
      $("demoBanner").style.display = "block";
    }
    try {
      const data = await window.NooshdarooAPI.request("getPublicData");
      const s = data.settings || {};
      const st = data.stats || {};

      $("heroSessions").textContent = s.sessionsCount || "۴ نشست تعاملی";
      $("heroTuition").textContent = s.tuitionText || "—";
      $("heroApproved").textContent = toFaDigits(st.approvedCount ?? 0);
      $("heroCapacity").textContent = toFaDigits(s.capacity ?? 50);
      $("headerRemaining").textContent = toFaDigits(st.remaining ?? 0) + " نفر";
      $("formTuition").textContent = s.tuitionText || "—";
      $("formCardNumber").textContent = s.cardNumber || "—";
      $("formCardOwner").textContent = s.cardOwner || "";

      const isClosed = !s.registrationOpen || (st.remaining !== undefined && st.remaining <= 0);
      $("regClosedNotice").style.display = isClosed ? "block" : "none";
      $("registerBtn").disabled = isClosed;
      $("registerBtn").style.opacity = isClosed ? "0.5" : "1";
      $("registerBtn").textContent = isClosed ? "نام‌نویسی بسته است" : "ثبت نهایی و دریافت کد پیگیری";

      const annList = $("announcementsList");
      if (!data.announcements || data.announcements.length === 0) {
        $("announcementsSection").style.display = "none";
      } else {
        $("announcementsSection").style.display = "block";
        annList.innerHTML = data.announcements
          .map(
            (a) => `
          <div class="ann-item">
            <div class="ann-item-head">
              <strong>${escapeHTML(a.title)}</strong>
              <span>${escapeHTML(a.date)}</span>
            </div>
            <p>${escapeHTML(a.text)}</p>
          </div>`
          )
          .join("");
      }

      renderComments(data.comments || []);
    } catch (err) {
      console.error(err);
    }
  }

  function renderComments(comments) {
    const el = $("commentsList");
    if (!comments.length) {
      el.innerHTML = `<div class="comment-card"><p style="color:var(--ink-500)">هنوز دیدگاهی ثبت نشده است. نخستین نفر باشید!</p></div>`;
      return;
    }
    el.innerHTML = comments
      .map(
        (c) => `
      <div class="comment-card">
        <p>«${escapeHTML(c.text)}»</p>
        <div class="comment-meta">
          <span class="comment-alias">${escapeHTML(c.alias)}</span>
          <span>${escapeHTML(c.date)}</span>
        </div>
      </div>`
      )
      .join("");
  }

  const copyCardBtn = $("copyCardBtn");
  if (copyCardBtn) {
    copyCardBtn.addEventListener("click", () => {
      const rawCard = normalizeDigits($("formCardNumber").textContent || "").replace(/[^0-9]/g, "");
      if (rawCard) copyTextSafe(rawCard, copyCardBtn);
    });
  }

  async function handleReceiptSelection(file) {
    if (!file) return;
    $("fileDropText").textContent = "در حال بهینه‌سازی تصویر فیش...";
    try {
      compressedReceiptBase64 = await compressImage(file);
      $("fileDropText").textContent = `تصویر انتخاب شد: ${file.name} (برای تغییر دوباره کلیک کنید)`;
      $("receiptPreview").src = compressedReceiptBase64;
      $("receiptPreview").style.display = "inline-block";
    } catch (err) {
      $("fileDropText").textContent = err.message;
      $("receiptPreview").style.display = "none";
      compressedReceiptBase64 = "";
    }
  }

  $("receiptFile").addEventListener("change", (e) => handleReceiptSelection(e.target.files[0]));

  const fileDropZone = document.querySelector(".file-drop");
  if (fileDropZone) {
    ["dragenter", "dragover"].forEach((ev) => {
      fileDropZone.addEventListener(ev, (e) => {
        e.preventDefault();
        fileDropZone.classList.add("drag-over");
      });
    });
    ["dragleave", "drop"].forEach((ev) => {
      fileDropZone.addEventListener(ev, (e) => {
        e.preventDefault();
        fileDropZone.classList.remove("drag-over");
      });
    });
    fileDropZone.addEventListener("drop", (e) => {
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) handleReceiptSelection(file);
    });
  }

  $("registerForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("registerBtn");
    const errBox = $("registerError");
    const okBox = $("registerSuccess");
    errBox.style.display = "none";
    okBox.style.display = "none";

    const phoneClean = normalizeDigits($("phone").value.trim()).replace(/[\s-]/g, "");
    const studentIdClean = normalizeDigits($("studentId").value.trim());

    if (!/^09\d{9}$/.test(phoneClean) && phoneClean.length < 10) {
      errBox.textContent = "لطفاً شماره تماس معتبر وارد کنید (مثلاً 09123456789).";
      errBox.style.display = "block";
      return;
    }

    if (!compressedReceiptBase64) {
      errBox.textContent = "لطفاً تصویر فیش واریزی را انتخاب کنید.";
      errBox.style.display = "block";
      return;
    }

    btn.disabled = true;
    btn.textContent = "در حال ثبت اطلاعات و ارسال فیش...";

    try {
      const res = await window.NooshdarooAPI.request("register", {
        fullName: $("fullName").value.trim(),
        university: $("university").value.trim(),
        studentId: studentIdClean,
        major: $("major").value.trim(),
        phone: phoneClean,
        email: $("email").value.trim(),
        receiptBase64: compressedReceiptBase64
      });

      okBox.innerHTML = `
        <div><strong>ثبت‌نام شما با موفقیت ثبت شد!</strong></div>
        <div style="margin-top:6px;">کد پیگیری زیر را یادداشت کنید. پس از تأیید فیش، ایمیل تأییدیه ارسال می‌شود و لینک کلاس در تب «پیگیری وضعیت» فعال خواهد شد:</div>
        <div class="tracking-code-badge">
          <span>${escapeHTML(res.trackingCode)}</span>
          <button type="button" id="copyTrackingBtn" class="btn btn-sm btn-outline-light">کپی</button>
        </div>`;
      okBox.style.display = "block";
      const copyBtn = $("copyTrackingBtn");
      if (copyBtn) {
        copyBtn.addEventListener("click", () => copyTextSafe(res.trackingCode, copyBtn));
      }

      $("registerForm").reset();
      $("receiptPreview").style.display = "none";
      $("fileDropText").textContent = "برای انتخاب تصویر فیش واریزی کلیک کنید (JPG / PNG — حداکثر ۸ مگابایت)";
      compressedReceiptBase64 = "";
      initPublicData();
    } catch (err) {
      errBox.textContent = err.message || "خطا در ثبت اطلاعات";
      errBox.style.display = "block";
    } finally {
      btn.disabled = false;
      btn.textContent = "ثبت نهایی و دریافت کد پیگیری";
    }
  });

  $("trackForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("trackBtn");
    const errBox = $("trackError");
    const resBox = $("trackResult");
    errBox.style.display = "none";
    resBox.style.display = "none";

    btn.disabled = true;
    btn.textContent = "در حال استعلام...";

    try {
      const data = await window.NooshdarooAPI.request("track", {
        query: normalizeDigits($("trackQuery").value.trim())
      });
      const rec = data.record;
      const statusMap = {
        pending: { cls: "status-pending", label: "در انتظار بررسی فیش واریزی" },
        approved: { cls: "status-approved", label: "ثبت‌نام تأییدشده ✓" },
        rejected: { cls: "status-rejected", label: "تأیید نشده / نیازمند اصلاح" }
      };
      const st = statusMap[rec.status] || statusMap.pending;

      let html = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:10px;">
          <div>
            <strong style="font-size:1.1rem;color:var(--ink-950);">${escapeHTML(rec.fullName)}</strong>
            <div style="font-size:0.84rem;color:var(--ink-500);">${escapeHTML(rec.university)} — ${escapeHTML(rec.major)}</div>
          </div>
          <span class="status-pill ${st.cls}">${st.label}</span>
        </div>
        <div style="font-size:0.83rem;color:var(--ink-500);">
          کد پیگیری: <strong style="color:var(--ink-950);font-family:var(--font-mono);direction:ltr;display:inline-block;">${escapeHTML(rec.trackingCode)}</strong> | تاریخ ثبت: ${escapeHTML(rec.createdAt)}
        </div>
      `;

      if (rec.adminNote) {
        html += `<div style="margin-top:12px;font-size:0.86rem;background:var(--bg-soft);padding:10px 14px;border-right:3px solid var(--orange);">یادداشت مدیر: ${escapeHTML(rec.adminNote)}</div>`;
      }

      if (rec.status === "approved" && data.classInfo) {
        const ci = data.classInfo;
        html += `<div class="class-link-card">
          <h4>محل دریافت لینک کلاس مجازی</h4>`;
        const safeClass = safeUrl(ci.classLink);
        if (safeClass) {
          html += `
            <p style="font-size:0.88rem;color:#d1d5db;margin-bottom:14px;">${escapeHTML(ci.classNote || "لینک ورود به نشست مجازی فعال شده است:")}</p>
            <a href="${escapeHTML(safeClass)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">ورود مستقیم به کلاس مجازی ←</a>
          `;
        } else {
          html += `<p style="font-size:0.88rem;color:#ffd2bf;">${escapeHTML(ci.classNote || "ثبت‌نام شما تأیید شده است. لینک ورود به کلاس چند ساعت پیش از شروع نشست در همین بخش قرار خواهد گرفت.")}</p>`;
        }
        const safeGroup = safeUrl(ci.groupLink);
        if (safeGroup) {
          html += `<div style="margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.12);font-size:0.85rem;color:#d1d5db;">
            گروه ارتباطی دوره: <a href="${escapeHTML(safeGroup)}" target="_blank" rel="noopener noreferrer" style="color:var(--orange);font-weight:800;text-decoration:underline;">عضویت در گروه دوره</a>
          </div>`;
        }
        html += `</div>`;

        if (data.resources && data.resources.length) {
          html += `<div style="margin-top:20px;">
            <strong style="font-size:0.95rem;color:var(--ink-950);">جزوه‌ها و فایل‌های پیش‌نیاز</strong>
            <div class="resources-list">
              ${data.resources
                .map(
                  (r) => `
                <div class="resource-item">
                  <div>
                    <strong>${escapeHTML(r.title)}</strong>
                    <small>${escapeHTML(r.description)}</small>
                  </div>
                  <a href="${escapeHTML(safeUrl(r.url) || "#")}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">دریافت</a>
                </div>`
                )
                .join("")}
            </div>
          </div>`;
        }
      }

      resBox.innerHTML = html;
      resBox.style.display = "block";
    } catch (err) {
      errBox.textContent = err.message || "خطا در استعلام وضعیت";
      errBox.style.display = "block";
    } finally {
      btn.disabled = false;
      btn.textContent = "استعلام وضعیت";
    }
  });

  $("commentForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("commentBtn");
    const fb = $("commentFeedback");
    fb.style.display = "none";
    btn.disabled = true;
    btn.textContent = "در حال ارسال...";

    try {
      const res = await window.NooshdarooAPI.request("addComment", {
        alias: $("commentAlias").value.trim(),
        text: $("commentText").value.trim()
      });
      fb.className = "alert-box alert-success";
      fb.textContent = res.message;
      fb.style.display = "block";
      $("commentForm").reset();
      if (res.approved) initPublicData();
    } catch (err) {
      fb.className = "alert-box alert-error";
      fb.textContent = err.message || "خطا در ثبت دیدگاه";
      fb.style.display = "block";
    } finally {
      btn.disabled = false;
      btn.textContent = "ارسال دیدگاه";
    }
  });

  initPublicData();
})();
