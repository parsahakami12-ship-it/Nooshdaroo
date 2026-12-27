/**
 * لایه ارتباطی یکپارچه با Google Apps Script
 * اگر API_URL خالی باشد، به‌صورت خودکار در حالت پیش‌نمایش محلی (LocalStorage) کار می‌کند.
 */
(function () {
  const STORAGE_KEY = "nooshdaroo_demo_db_v6";

  function normalizeDigits(str) {
    return String(str ?? "")
      .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
      .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
  }

  // تصویر نمونه سبک فیش واریزی برای حالت پیش‌نمایش محلی
  const SAMPLE_RECEIPT_SVG =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="300" viewBox="0 0 520 300">
        <rect width="520" height="300" fill="#f4f6f8"/>
        <rect x="20" y="20" width="480" height="260" fill="#ffffff" stroke="#111318" stroke-width="2"/>
        <rect x="20" y="20" width="480" height="46" fill="#111318"/>
        <text x="480" y="49" fill="#ffffff" font-family="Tahoma, sans-serif" font-size="16" font-weight="bold" text-anchor="end">رسید نمونه واریز وجه (حالت پیش‌نمایش)</text>
        <line x1="40" y1="108" x2="480" y2="108" stroke="#e5e7eb"/>
        <line x1="40" y1="152" x2="480" y2="152" stroke="#e5e7eb"/>
        <line x1="40" y1="196" x2="480" y2="196" stroke="#e5e7eb"/>
        <text x="470" y="96" fill="#374151" font-family="Tahoma, sans-serif" font-size="14" text-anchor="end">مبلغ واریزی: ۱۵۰٬۰۰۰ تومان</text>
        <text x="470" y="140" fill="#374151" font-family="Tahoma, sans-serif" font-size="14" text-anchor="end">بابت: دوره مفهومی نوشدارو قبل مرگ سهراب</text>
        <text x="470" y="184" fill="#374151" font-family="Tahoma, sans-serif" font-size="14" text-anchor="end">شماره پیگیری بانکی: ۸۹۴۵۱۲۰۳</text>
        <rect x="40" y="218" width="150" height="34" fill="#0d9468"/>
        <text x="115" y="240" fill="#ffffff" font-family="Tahoma, sans-serif" font-size="13" font-weight="bold" text-anchor="middle">تراکنش موفق</text>
      </svg>`
    );

  function isLive() {
    return Boolean(
      window.NOOSHDAROO_CONFIG &&
      window.NOOSHDAROO_CONFIG.API_URL &&
      window.NOOSHDAROO_CONFIG.API_URL.trim().startsWith("http")
    );
  }

  function defaultDemoDB() {
    return {
      settings: {
        registrationOpen: true,
        capacity: 50,
        tuitionText: "۱۵۰٬۰۰۰ تومان",
        cardNumber: "۶۰۳۷-۹۹۷۵-۰۰۰۰-۱۲۳۴",
        cardOwner: "به نام برگزارکننده دوره",
        sessionsCount: "۴ نشست تعاملی",
        classLink: "",
        classNote: "ثبت‌نام شما تأیید شده است. لینک ورود به نشست مجازی، چند ساعت پیش از آغاز کلاس در همین بخش فعال می‌شود.",
        groupLink: "https://t.me/example_nooshdaroo",
        autoApproveComments: false,
        autoSendEmail: true,
        emailApproveSubject: "تأیید نام‌نویسی شما در دوره نوشدارو قبل مرگ سهراب",
        emailApproveBody:
          "سلام {{نام}} عزیز،\n\nنام‌نویسی شما در دوره مفهومی انتگرال «نوشدارو قبل مرگ سهراب» با موفقیت تأیید شد.\nکد پیگیری شما: {{کد_پیگیری}}\n\nلینک گروه دوره: {{لینک_گروه}}\nبرای دریافت جزوه‌های پیش‌نیاز و لینک ورود به کلاس مجازی (چند ساعت پیش از شروع نشست)، کافی است کد پیگیری خود را در بخش «پیگیری وضعیت» سامانه وارد کنید.\n\nبه امید دیدار در کلاس!",
        emailRejectSubject: "نیاز به بررسی مجدد فیش واریزی — دوره نوشدارو قبل مرگ سهراب",
        emailRejectBody:
          "سلام {{نام}} عزیز،\n\nفیش واریزی شما برای ثبت‌نام با کد پیگیری {{کد_پیگیری}} بررسی شد اما تأیید نگردید.\nتوضیح بررسی‌کننده: {{دلیل}}\n\nلطفاً در صورت نیاز با پشتیبانی دوره در ارتباط باشید."
      },
      announcements: [
        {
          id: "ann-1",
          title: "آغاز نام‌نویسی نوبت جدید",
          text: "ظرفیت نشست نخست محدود به ۵۰ نفر است. پس از تأیید فیش، جزوه‌های پیش‌نیاز و محل دریافت لینک کلاس در بخش پیگیری برایتان باز می‌شود.",
          date: "۱۴۰۵/۱۰/۰۶",
          active: true
        },
        {
          id: "ann-2",
          title: "پیش‌نیاز نشست نخست",
          text: "نیازی به حفظ بودن جدول فرمول‌های انتگرال نیست؛ تنها کاغذ، قلم و کنجکاوی مهندسی همراه داشته باشید.",
          date: "۱۴۰۵/۱۰/۰۵",
          active: true
        }
      ],
      resources: [
        {
          id: "res-1",
          title: "جزوه پیش‌نیاز ۱: شهود هندسی مشتق و دیفرانسیل",
          description: "مرور تصویری خط مماس و تقریب خطی در مسائل حرکت‌شناسی (نسخه سبک PDF)",
          url: "https://drive.google.com/"
        },
        {
          id: "res-2",
          title: "برگه تمرین: از جمع ریمانی تا مساحت و کار فیزیکی",
          description: "۵ پرسش مفهومی بدون محاسبات سنگین برای آمادگی پیش از نشست",
          url: "https://drive.google.com/"
        }
      ],
      registrations: [
        {
          trackingCode: "NSH-10421",
          fullName: "آرش کاظمی",
          university: "دانشگاه صنعتی شریف",
          studentId: "40510234",
          major: "مهندسی مکانیک",
          phone: "09120001122",
          email: "arash.sample@example.com",
          receiptUrl: SAMPLE_RECEIPT_SVG,
          status: "approved",
          adminNote: "فیش واریزی بررسی و تأیید شد.",
          createdAt: "۱۴۰۵/۱۰/۰۴ - ۱۴:۲۰"
        },
        {
          trackingCode: "NSH-10422",
          fullName: "سارا محمدی",
          university: "دانشگاه تهران",
          studentId: "40520891",
          major: "مهندسی برق",
          phone: "09190003344",
          email: "sara.sample@example.com",
          receiptUrl: SAMPLE_RECEIPT_SVG,
          status: "pending",
          adminNote: "",
          createdAt: "۱۴۰۵/۱۰/۰۶ - ۰۹:۱۵"
        }
      ],
      comments: [
        {
          id: "cmt-1",
          alias: "ترم‌اولیِ مکانیک",
          text: "همیشه انتگرال را فقط مثل یک جدول فرمول حفظ می‌کردم، ولی وقتی دیدم حجم مخروط از روی هم گذاشتن دیسک‌های بی‌نهایت نازک به دست می‌آید، کل فیزیک ۱ برایم روشن شد.",
          date: "۱۴۰۵/۱۰/۰۳",
          approved: true
        },
        {
          id: "cmt-2",
          alias: "عاشقِ نمودار",
          text: "کاش پیش از میان‌ترم ریاضی ۱ چنین نشستی داشتیم. واقعاً نام «نوشدارو قبل مرگ سهراب» برازنده‌اش است.",
          date: "۱۴۰۵/۱۰/۰۵",
          approved: true
        }
      ]
    };
  }

  function loadDB() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const db = defaultDemoDB();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
        return db;
      }
      return JSON.parse(raw);
    } catch (e) {
      return defaultDemoDB();
    }
  }

  function saveDB(db) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }

  function nowPersian() {
    try {
      return new Intl.DateTimeFormat("fa-IR", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      }).format(new Date());
    } catch {
      return new Date().toLocaleString("fa-IR");
    }
  }

  function todayPersian() {
    try {
      return new Intl.DateTimeFormat("fa-IR", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      }).format(new Date());
    } catch {
      return new Date().toLocaleDateString("fa-IR");
    }
  }

  async function request(action, payload = {}) {
    if (isLive()) {
      const res = await fetch(window.NOOSHDAROO_CONFIG.API_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action, ...payload })
      });
      if (!res.ok) throw new Error("خطا در برقراری ارتباط با سرور");
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "عملیات ناموفق بود");
      return data;
    }

    await new Promise((r) => setTimeout(r, 140));
    const db = loadDB();
    const adminPass = window.NOOSHDAROO_CONFIG.DEFAULT_DEMO_ADMIN_PASS || "admin1234";

    switch (action) {
      case "getPublicData": {
        const approvedCount = db.registrations.filter((r) => r.status === "approved").length;
        const totalCount = db.registrations.length;
        return {
          ok: true,
          demo: true,
          settings: {
            registrationOpen: db.settings.registrationOpen,
            capacity: db.settings.capacity,
            tuitionText: db.settings.tuitionText,
            cardNumber: db.settings.cardNumber,
            cardOwner: db.settings.cardOwner,
            sessionsCount: db.settings.sessionsCount
          },
          stats: {
            approvedCount,
            totalCount,
            remaining: Math.max(0, Number(db.settings.capacity || 0) - approvedCount)
          },
          announcements: db.announcements.filter((a) => a.active),
          comments: db.comments.filter((c) => c.approved)
        };
      }

      case "register": {
        const approvedCount = db.registrations.filter((r) => r.status === "approved").length;
        if (!db.settings.registrationOpen || approvedCount >= Number(db.settings.capacity || 9999)) {
          throw new Error("ظرفیت ثبت‌نام تکمیل شده یا نام‌نویسی در حال حاضر بسته است.");
        }
        const cleanSid = normalizeDigits(payload.studentId || "").trim().toLowerCase();
        const dup = db.registrations.find(
          (r) => normalizeDigits(r.studentId).trim().toLowerCase() === cleanSid && r.status !== "rejected"
        );
        if (dup) {
          throw new Error("شماره دانشجویی شما پیش‌تر ثبت شده است. لطفاً وضعیت خود را از تب «پیگیری وضعیت» استعلام بگیرید.");
        }
        let code = "";
        const existingCodes = new Set(db.registrations.map((r) => r.trackingCode));
        do {
          code = "NSH-" + Math.floor(10000 + Math.random() * 90000);
        } while (existingCodes.has(code));

        const rec = {
          trackingCode: code,
          fullName: payload.fullName,
          university: payload.university,
          studentId: normalizeDigits(payload.studentId),
          major: payload.major,
          phone: normalizeDigits(payload.phone),
          email: payload.email,
          receiptUrl: payload.receiptBase64 || SAMPLE_RECEIPT_SVG,
          status: "pending",
          adminNote: "",
          createdAt: nowPersian()
        };
        db.registrations.unshift(rec);
        saveDB(db);
        return { ok: true, trackingCode: code };
      }

      case "track": {
        const q = normalizeDigits(payload.query || "").trim().toLowerCase();
        const found = db.registrations.find(
          (r) =>
            normalizeDigits(r.trackingCode).toLowerCase() === q ||
            normalizeDigits(r.studentId).toLowerCase() === q
        );
        if (!found) throw new Error("ثبت‌نامی با این کد پیگیری یا شماره دانشجویی یافت نشد.");
        const res = {
          ok: true,
          record: {
            trackingCode: found.trackingCode,
            fullName: found.fullName,
            university: found.university,
            major: found.major,
            status: found.status,
            adminNote: found.adminNote,
            createdAt: found.createdAt
          }
        };
        if (found.status === "approved") {
          res.classInfo = {
            classLink: db.settings.classLink,
            classNote: db.settings.classNote,
            groupLink: db.settings.groupLink
          };
          res.resources = db.resources;
        }
        return res;
      }

      case "addComment": {
        const cmt = {
          id: "cmt-" + Date.now(),
          alias: payload.alias,
          text: payload.text,
          date: todayPersian(),
          approved: Boolean(db.settings.autoApproveComments)
        };
        db.comments.unshift(cmt);
        saveDB(db);
        return {
          ok: true,
          approved: cmt.approved,
          message: cmt.approved
            ? "دیدگاه شما با موفقیت ثبت و منتشر شد."
            : "دیدگاه شما ثبت شد و پس از تأیید مدیر روی سامانه نمایش داده می‌شود."
        };
      }

      case "adminLogin": {
        if (payload.password !== adminPass) {
          throw new Error("رمز عبور نادرست است. (رمز پیش‌فرض حالت پیش‌نمایش: admin1234)");
        }
        return { ok: true, token: "demo-token-" + adminPass };
      }

      case "adminGetAll": {
        if (payload.token !== "demo-token-" + adminPass) throw new Error("نشست شما منقضی شده است.");
        return {
          ok: true,
          demo: true,
          settings: db.settings,
          announcements: db.announcements,
          resources: db.resources,
          registrations: db.registrations,
          comments: db.comments
        };
      }

      case "adminUpdateStatus": {
        if (payload.token !== "demo-token-" + adminPass) throw new Error("دسترسی غیرمجاز");
        const rec = db.registrations.find((r) => r.trackingCode === payload.trackingCode);
        if (!rec) throw new Error("رکورد یافت نشد.");
        rec.status = payload.status;
        rec.adminNote = payload.adminNote || "";
        saveDB(db);
        return {
          ok: true,
          emailSent: Boolean(db.settings.autoSendEmail && (payload.status === "approved" || payload.status === "rejected"))
        };
      }

      case "adminDeleteRegistration": {
        if (payload.token !== "demo-token-" + adminPass) throw new Error("دسترسی غیرمجاز");
        db.registrations = db.registrations.filter((r) => r.trackingCode !== payload.trackingCode);
        saveDB(db);
        return { ok: true };
      }

      case "adminSaveSettings": {
        if (payload.token !== "demo-token-" + adminPass) throw new Error("دسترسی غیرمجاز");
        db.settings = { ...db.settings, ...payload.settings };
        saveDB(db);
        return { ok: true };
      }

      case "adminSaveAnnouncements": {
        if (payload.token !== "demo-token-" + adminPass) throw new Error("دسترسی غیرمجاز");
        db.announcements = payload.announcements || [];
        saveDB(db);
        return { ok: true };
      }

      case "adminSaveResources": {
        if (payload.token !== "demo-token-" + adminPass) throw new Error("دسترسی غیرمجاز");
        db.resources = payload.resources || [];
        saveDB(db);
        return { ok: true };
      }

      case "adminUpdateComment": {
        if (payload.token !== "demo-token-" + adminPass) throw new Error("دسترسی غیرمجاز");
        if (payload.delete) {
          db.comments = db.comments.filter((c) => c.id !== payload.id);
        } else {
          const c = db.comments.find((x) => x.id === payload.id);
          if (c) c.approved = Boolean(payload.approved);
        }
        saveDB(db);
        return { ok: true };
      }

      default:
        throw new Error("درخواست ناشناخته");
    }
  }

  window.NooshdarooAPI = { request, isLive, normalizeDigits };
})();
