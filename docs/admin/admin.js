(function () {
  const $ = (id) => document.getElementById(id);
  const TOKEN_KEY = "nooshdaroo_admin_token_v6";

  let state = {
    token: sessionStorage.getItem(TOKEN_KEY) || "",
    settings: {},
    announcements: [],
    resources: [],
    registrations: [],
    comments: []
  };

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

  function showToast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.style.display = "block";
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => (t.style.display = "none"), 3600);
  }

  function closeReceiptModal() {
    $("receiptModal").style.display = "none";
  }

  // بستن مودال با کلیک روی پس‌زمینه یا کلید Escape
  $("receiptModal").addEventListener("click", (e) => {
    if (e.target === $("receiptModal")) closeReceiptModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && $("receiptModal").style.display === "grid") {
      closeReceiptModal();
    }
  });

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-pane").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      $(btn.dataset.tab).classList.add("active");
    });
  });

  async function loadAllData() {
    try {
      const data = await window.NooshdarooAPI.request("adminGetAll", { token: state.token });
      state.settings = data.settings || {};
      state.announcements = data.announcements || [];
      state.resources = data.resources || [];
      state.registrations = data.registrations || [];
      state.comments = data.comments || [];

      $("loginView").style.display = "none";
      $("adminShell").style.display = "block";
      renderAll();
    } catch (err) {
      sessionStorage.removeItem(TOKEN_KEY);
      state.token = "";
      $("loginView").style.display = "grid";
      $("adminShell").style.display = "none";
    }
  }

  function renderAll() {
    renderRegistrations();
    renderSettingsForms();
    renderAnnouncements();
    renderResources();
    renderComments();
  }

  function renderRegistrations() {
    const regs = state.registrations;
    $("kpiTotal").textContent = toFaDigits(regs.length);
    $("kpiApproved").textContent = toFaDigits(regs.filter((r) => r.status === "approved").length);
    $("kpiPending").textContent = toFaDigits(regs.filter((r) => r.status === "pending").length);
    $("kpiRejected").textContent = toFaDigits(regs.filter((r) => r.status === "rejected").length);

    const q = (window.NooshdarooAPI.normalizeDigits($("searchInput").value.trim())).toLowerCase();
    const filter = $("statusFilter").value;

    const filtered = regs.filter((r) => {
      if (filter !== "all" && r.status !== filter) return false;
      if (!q) return true;
      return window.NooshdarooAPI.normalizeDigits(
        [r.trackingCode, r.fullName, r.studentId, r.university, r.major, r.phone, r.email].join(" ")
      )
        .toLowerCase()
        .includes(q);
    });

    const statusBadge = {
      pending: `<span class="status-pill status-pending">در انتظار</span>`,
      approved: `<span class="status-pill status-approved">تأییدشده</span>`,
      rejected: `<span class="status-pill status-rejected">رد شده</span>`
    };

    const tbody = $("regsTableBody");
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--ink-500);padding:26px;">موردی یافت نشد.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map(
        (r) => `
      <tr>
        <td style="font-weight:800;color:var(--orange);font-family:var(--font-mono);direction:ltr;">${escapeHTML(r.trackingCode)}</td>
        <td><strong>${escapeHTML(r.fullName)}</strong></td>
        <td>${escapeHTML(r.university)}<br><small style="color:var(--ink-500)">${escapeHTML(r.major)}</small></td>
        <td dir="ltr">${escapeHTML(r.studentId)}</td>
        <td dir="ltr">${escapeHTML(r.phone)}<br><small style="color:var(--ink-500)">${escapeHTML(r.email)}</small></td>
        <td>${escapeHTML(r.createdAt)}</td>
        <td>${statusBadge[r.status] || statusBadge.pending}</td>
        <td>
          <div class="action-btns">
            <button class="btn-xs view" data-reg-action="view" data-code="${escapeHTML(r.trackingCode)}">فیش</button>
            <button class="btn-xs ok" data-reg-action="approve" data-code="${escapeHTML(r.trackingCode)}">تأیید</button>
            <button class="btn-xs bad" data-reg-action="reject" data-code="${escapeHTML(r.trackingCode)}">رد</button>
            <button class="btn-xs" data-reg-action="delete" data-code="${escapeHTML(r.trackingCode)}">حذف</button>
          </div>
        </td>
      </tr>`
      )
      .join("");
  }

  function viewReceipt(code) {
    const r = state.registrations.find((x) => x.trackingCode === code);
    if (!r) return;
    $("modalTitle").textContent = `فیش واریزی — ${r.fullName} (${r.trackingCode})`;
    let body = `<div style="margin-top:10px;font-size:0.86rem;color:var(--ink-500);">
      دانشگاه: ${escapeHTML(r.university)} | رشته: ${escapeHTML(r.major)} | شماره دانشجویی: ${escapeHTML(r.studentId)}
    </div>`;
    if (r.receiptUrl) {
      if (r.receiptUrl.startsWith("data:image")) {
        body += `<img src="${r.receiptUrl}" alt="فیش واریزی" />`;
      } else {
        body += `<div style="margin:16px 0;">
          <a href="${escapeHTML(r.receiptUrl)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">باز کردن تصویر فیش در Google Drive ←</a>
        </div>`;
      }
    } else {
      body += `<p style="margin:20px 0;color:var(--danger);">تصویر فیشی برای این رکورد ثبت نشده است.</p>`;
    }
    body += `<div style="display:flex;gap:10px;margin-top:14px;">
      <button class="btn btn-primary btn-sm" data-modal-action="approve" data-code="${escapeHTML(r.trackingCode)}">تأیید و ارسال ایمیل</button>
      <button class="btn btn-outline btn-sm" data-modal-action="reject" data-code="${escapeHTML(r.trackingCode)}">رد با توضیح</button>
    </div>`;
    $("modalContent").innerHTML = body;
    $("receiptModal").style.display = "grid";
  }

  async function setStatus(code, status) {
    let adminNote = "";
    if (status === "rejected") {
      const reason = prompt(
        "دلیل رد یا نیاز به اصلاح فیش را بنویسید (برای دانشجو ایمیل می‌شود):",
        "تصویر فیش واضح نیست یا مبلغ واریزی مطابقت ندارد."
      );
      if (reason === null) return;
      adminNote = reason.trim();
    } else if (status === "approved") {
      adminNote = "فیش واریزی بررسی و تأیید شد.";
    }
    try {
      const res = await window.NooshdarooAPI.request("adminUpdateStatus", {
        token: state.token,
        trackingCode: code,
        status,
        adminNote
      });
      if (res.emailError) {
        showToast("وضعیت به‌روزرسانی شد، اما ارسال ایمیل با خطا روبه‌رو شد.");
      } else {
        showToast(res.emailSent ? "وضعیت به‌روزرسانی شد و ایمیل خودکار ارسال گردید." : "وضعیت با موفقیت به‌روزرسانی شد.");
      }
      await loadAllData();
    } catch (err) {
      showToast(err.message || "خطا در به‌روزرسانی وضعیت");
    }
  }

  async function deleteReg(code) {
    if (!confirm(`آیا از حذف ثبت‌نام ${code} اطمینان دارید؟`)) return;
    try {
      await window.NooshdarooAPI.request("adminDeleteRegistration", { token: state.token, trackingCode: code });
      showToast("رکورد حذف شد.");
      await loadAllData();
    } catch (err) {
      showToast(err.message || "خطا در حذف رکورد");
    }
  }

  // Event Delegation امن برای جدول ثبت‌نامی‌ها و مودال
  $("regsTableBody").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-reg-action]");
    if (!btn) return;
    const { regAction, code } = btn.dataset;
    if (regAction === "view") viewReceipt(code);
    else if (regAction === "approve") setStatus(code, "approved");
    else if (regAction === "reject") setStatus(code, "rejected");
    else if (regAction === "delete") deleteReg(code);
  });

  $("modalContent").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-modal-action]");
    if (!btn) return;
    const { modalAction, code } = btn.dataset;
    closeReceiptModal();
    if (modalAction === "approve") setStatus(code, "approved");
    else if (modalAction === "reject") setStatus(code, "rejected");
  });

  function exportToExcel(onlyApproved) {
    const list = onlyApproved
      ? state.registrations.filter((r) => r.status === "approved")
      : state.registrations;

    if (!list.length) {
      showToast("داده‌ای برای خروجی گرفتن وجود ندارد.");
      return;
    }

    const headers = [
      "کد پیگیری", "نام و نام خانوادگی", "دانشگاه", "شماره دانشجویی",
      "رشته", "شماره تماس", "ایمیل", "وضعیت", "یادداشت مدیر", "تاریخ ثبت", "لینک فیش"
    ];
    const statusFa = { pending: "در انتظار", approved: "تأییدشده", rejected: "رد شده" };

    const safeCsvCell = (val, forceText = false) => {
      let s = String(val ?? "");
      if (forceText && s) {
        return `="${s.replace(/"/g, '""')}"`;
      }
      if (/^[=+\-@\t\r]/.test(s)) {
        s = "'" + s;
      }
      return `"${s.replace(/"/g, '""')}"`;
    };

    const rows = list.map((r) => [
      safeCsvCell(r.trackingCode),
      safeCsvCell(r.fullName),
      safeCsvCell(r.university),
      safeCsvCell(r.studentId, true),
      safeCsvCell(r.major),
      safeCsvCell(r.phone, true),
      safeCsvCell(r.email),
      safeCsvCell(statusFa[r.status] || r.status),
      safeCsvCell(r.adminNote || ""),
      safeCsvCell(r.createdAt),
      safeCsvCell(r.receiptUrl && !r.receiptUrl.startsWith("data:") ? r.receiptUrl : "تصویر محلی")
    ]);

    const csv =
      "\uFEFF" +
      [headers.map((h) => safeCsvCell(h)).join(","), ...rows.map((row) => row.join(","))].join("\r\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = onlyApproved ? "nooshdaroo-approved.csv" : "nooshdaroo-all.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast("فایل اکسل (CSV فارسی) آماده و دانلود شد.");
  }

  function renderSettingsForms() {
    const s = state.settings;
    $("setClassLink").value = s.classLink || "";
    $("setClassNote").value = s.classNote || "";
    $("setGroupLink").value = s.groupLink || "";
    $("setRegOpen").checked = Boolean(s.registrationOpen);
    $("setCapacity").value = s.capacity || 50;
    $("setSessions").value = s.sessionsCount || "";
    $("setTuition").value = s.tuitionText || "";
    $("setCardNumber").value = s.cardNumber || "";
    $("setCardOwner").value = s.cardOwner || "";
    $("setAutoEmail").checked = Boolean(s.autoSendEmail);
    $("setApproveSubj").value = s.emailApproveSubject || "";
    $("setApproveBody").value = s.emailApproveBody || "";
    $("setRejectSubj").value = s.emailRejectSubject || "";
    $("setRejectBody").value = s.emailRejectBody || "";
    $("setAutoApproveComments").checked = Boolean(s.autoApproveComments);
  }

  function renderAnnouncements() {
    const el = $("adminAnnList");
    if (!state.announcements.length) {
      el.innerHTML = `<p style="color:var(--ink-500);font-size:0.85rem;">اطلاعیه‌ای ثبت نشده است.</p>`;
      return;
    }
    el.innerHTML = state.announcements
      .map(
        (a, idx) => `
      <div class="item-row">
        <div>
          <strong>${escapeHTML(a.title)}</strong> <small style="color:var(--orange);">(${escapeHTML(a.date)})</small>
          <div style="font-size:0.84rem;color:var(--ink-500);">${escapeHTML(a.text)}</div>
        </div>
        <div class="action-btns">
          <button class="btn-xs ${a.active ? "ok" : ""}" data-ann-action="toggle" data-idx="${idx}">${a.active ? "فعال" : "مخفی"}</button>
          <button class="btn-xs bad" data-ann-action="delete" data-idx="${idx}">حذف</button>
        </div>
      </div>`
      )
      .join("");
  }

  async function saveAnnouncements() {
    try {
      await window.NooshdarooAPI.request("adminSaveAnnouncements", {
        token: state.token,
        announcements: state.announcements
      });
      showToast("اطلاعیه‌ها ذخیره شد.");
      renderAnnouncements();
    } catch (err) {
      showToast(err.message || "خطا در ذخیره اطلاعیه‌ها");
    }
  }

  $("adminAnnList").addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-ann-action]");
    if (!btn) return;
    const idx = Number(btn.dataset.idx);
    if (btn.dataset.annAction === "toggle") {
      state.announcements[idx].active = !state.announcements[idx].active;
      await saveAnnouncements();
    } else if (btn.dataset.annAction === "delete") {
      state.announcements.splice(idx, 1);
      await saveAnnouncements();
    }
  });

  function renderResources() {
    const el = $("adminResourcesList");
    if (!state.resources.length) {
      el.innerHTML = `<p style="color:var(--ink-500);font-size:0.85rem;">فایلی ثبت نشده است.</p>`;
      return;
    }
    el.innerHTML = state.resources
      .map(
        (r, idx) => `
      <div class="item-row">
        <div>
          <strong>${escapeHTML(r.title)}</strong>
          <div style="font-size:0.82rem;color:var(--ink-500);">${escapeHTML(r.description)}</div>
        </div>
        <div class="action-btns">
          <a href="${escapeHTML(r.url)}" target="_blank" rel="noopener" class="btn-xs view">لینک</a>
          <button class="btn-xs bad" data-res-delete="${idx}">حذف</button>
        </div>
      </div>`
      )
      .join("");
  }

  $("adminResourcesList").addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-res-delete]");
    if (!btn) return;
    const idx = Number(btn.dataset.resDelete);
    state.resources.splice(idx, 1);
    try {
      await window.NooshdarooAPI.request("adminSaveResources", {
        token: state.token,
        resources: state.resources
      });
      showToast("فایل از لیست حذف شد.");
      renderResources();
    } catch (err) {
      showToast(err.message || "خطا در حذف فایل");
    }
  });

  function renderComments() {
    const el = $("adminCommentsList");
    if (!state.comments.length) {
      el.innerHTML = `<p style="color:var(--ink-500);font-size:0.85rem;">دیدگاهی ثبت نشده است.</p>`;
      return;
    }
    el.innerHTML = state.comments
      .map(
        (c) => `
      <div class="item-row">
        <div>
          <strong style="color:var(--ink-950);">${escapeHTML(c.alias)}</strong>
          <small style="color:var(--ink-500);margin-right:8px;">${escapeHTML(c.date)}</small>
          <span class="status-pill ${c.approved ? "status-approved" : "status-pending"}" style="margin-right:8px;">
            ${c.approved ? "منتشر شده" : "در انتظار تأیید"}
          </span>
          <div style="margin-top:6px;font-size:0.88rem;color:var(--ink-700);">${escapeHTML(c.text)}</div>
        </div>
        <div class="action-btns">
          <button class="btn-xs ok" data-cmt-action="toggle" data-id="${escapeHTML(c.id)}" data-next="${!c.approved}">
            ${c.approved ? "مخفی کردن" : "تأیید انتشار"}
          </button>
          <button class="btn-xs bad" data-cmt-action="delete" data-id="${escapeHTML(c.id)}">حذف</button>
        </div>
      </div>`
      )
      .join("");
  }

  $("adminCommentsList").addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-cmt-action]");
    if (!btn) return;
    const { cmtAction, id, next } = btn.dataset;
    try {
      if (cmtAction === "toggle") {
        const approved = next === "true";
        await window.NooshdarooAPI.request("adminUpdateComment", { token: state.token, id, approved });
        showToast(approved ? "دیدگاه روی سامانه منتشر شد." : "دیدگاه مخفی شد.");
      } else if (cmtAction === "delete") {
        await window.NooshdarooAPI.request("adminUpdateComment", { token: state.token, id, delete: true });
        showToast("دیدگاه حذف شد.");
      }
      await loadAllData();
    } catch (err) {
      showToast(err.message || "خطا در به‌روزرسانی دیدگاه");
    }
  });

  $("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errBox = $("loginError");
    errBox.style.display = "none";
    try {
      const res = await window.NooshdarooAPI.request("adminLogin", {
        password: $("adminPassword").value
      });
      state.token = res.token;
      sessionStorage.setItem(TOKEN_KEY, res.token);
      await loadAllData();
    } catch (err) {
      errBox.textContent = err.message;
      errBox.style.display = "block";
    }
  });

  $("logoutBtn").addEventListener("click", () => {
    sessionStorage.removeItem(TOKEN_KEY);
    location.reload();
  });

  $("refreshBtn").addEventListener("click", () => {
    loadAllData().then(() => showToast("داده‌ها به‌روزرسانی شد."));
  });
  $("searchInput").addEventListener("input", renderRegistrations);
  $("statusFilter").addEventListener("change", renderRegistrations);
  $("exportAllBtn").addEventListener("click", () => exportToExcel(false));
  $("exportApprovedBtn").addEventListener("click", () => exportToExcel(true));
  $("closeModalBtn").addEventListener("click", closeReceiptModal);

  $("saveClassBtn").addEventListener("click", async () => {
    try {
      await window.NooshdarooAPI.request("adminSaveSettings", {
        token: state.token,
        settings: {
          classLink: $("setClassLink").value.trim(),
          classNote: $("setClassNote").value.trim(),
          groupLink: $("setGroupLink").value.trim()
        }
      });
      showToast("تنظیمات لینک کلاس و گروه ذخیره شد.");
    } catch (err) {
      showToast(err.message || "خطا در ذخیره تنظیمات");
    }
  });

  $("addResourceBtn").addEventListener("click", async () => {
    const title = $("resTitle").value.trim();
    const url = $("resUrl").value.trim();
    if (!title || !url) return showToast("عنوان و لینک فایل الزامی است.");
    state.resources.push({
      id: "res-" + Date.now(),
      title,
      description: $("resDesc").value.trim(),
      url
    });
    try {
      await window.NooshdarooAPI.request("adminSaveResources", {
        token: state.token,
        resources: state.resources
      });
      $("resTitle").value = "";
      $("resDesc").value = "";
      $("resUrl").value = "";
      showToast("فایل پیش‌نیاز اضافه شد.");
      renderResources();
    } catch (err) {
      state.resources.pop();
      showToast(err.message || "خطا در افزودن فایل");
    }
  });

  $("addAnnBtn").addEventListener("click", async () => {
    const title = $("annTitle").value.trim();
    const text = $("annText").value.trim();
    if (!title || !text) return showToast("عنوان و متن اطلاعیه الزامی است.");
    const date = new Intl.DateTimeFormat("fa-IR").format(new Date());
    state.announcements.unshift({ id: "ann-" + Date.now(), title, text, date, active: true });
    $("annTitle").value = "";
    $("annText").value = "";
    await saveAnnouncements();
  });

  $("saveGeneralBtn").addEventListener("click", async () => {
    try {
      await window.NooshdarooAPI.request("adminSaveSettings", {
        token: state.token,
        settings: {
          registrationOpen: $("setRegOpen").checked,
          capacity: Number($("setCapacity").value) || 50,
          sessionsCount: $("setSessions").value.trim(),
          tuitionText: $("setTuition").value.trim(),
          cardNumber: $("setCardNumber").value.trim(),
          cardOwner: $("setCardOwner").value.trim()
        }
      });
      showToast("تنظیمات عمومی ذخیره شد.");
    } catch (err) {
      showToast(err.message || "خطا در ذخیره تنظیمات عمومی");
    }
  });

  $("saveEmailBtn").addEventListener("click", async () => {
    try {
      await window.NooshdarooAPI.request("adminSaveSettings", {
        token: state.token,
        settings: {
          autoSendEmail: $("setAutoEmail").checked,
          emailApproveSubject: $("setApproveSubj").value.trim(),
          emailApproveBody: $("setApproveBody").value,
          emailRejectSubject: $("setRejectSubj").value.trim(),
          emailRejectBody: $("setRejectBody").value
        }
      });
      showToast("قالب‌های ایمیل با موفقیت ذخیره شد.");
    } catch (err) {
      showToast(err.message || "خطا در ذخیره قالب‌های ایمیل");
    }
  });

  $("setAutoApproveComments").addEventListener("change", async () => {
    try {
      await window.NooshdarooAPI.request("adminSaveSettings", {
        token: state.token,
        settings: { autoApproveComments: $("setAutoApproveComments").checked }
      });
      showToast("تنظیم انتشار دیدگاه‌ها به‌روزرسانی شد.");
    } catch (err) {
      showToast(err.message || "خطا در ذخیره تنظیم دیدگاه‌ها");
    }
  });

  if (!window.NooshdarooAPI.isLive() && $("adminDemoBanner")) {
    $("adminDemoBanner").style.display = "block";
  }
  if (state.token) {
    loadAllData();
  }
})();
