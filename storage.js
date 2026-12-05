function buildInitialData() {
  const sections = DEFAULT_SECTION_TITLES.map((title, idx) => {
    const count = idx === 0 ? 4 : 5;
    const items = [];
    for (let i = 1; i <= count; i++) {
      items.push({
        id: `${idx}-${i}`,
        name: "Item",
        price: 0,
        priceText: "0",
        priceFontSize: null,
        priceColor: null,
        img: "",
        nameStyle: null,
        inStock: true
      });
    }
    return {
      title,
      items,
      titleStyle: null,
      barBgColor: "",
      barGradTop: "",
      barGradBottom: "",
      barShape: "default",
      barSpacing: null,
      barHidden: false,
      barHeight: 36,
      customBoxSizes: null,
      customAd: null
    };
  });

  const ownerFolders = [
    { id: "orders", name: "Orders & Buyers", isCustom: false, entries: [], bigLeftLabel: "Name", bigRightLabel: "Name", customName: "" },
    { id: "sold", name: "Sold Items", isCustom: false, entries: [], bigLeftLabel: "Name", bigRightLabel: "Name", customName: "" },
    { id: "dailySales", name: "Daily Sales", isCustom: false, entries: [], bigLeftLabel: "Name", bigRightLabel: "Name", customName: "" },
    { id: "newUsers", name: "New Users", isCustom: false, entries: [], bigLeftLabel: "Name", bigRightLabel: "Name", customName: "" },
    { id: "registeredUsers", name: "Registered Users", isCustom: false, entries: [], bigLeftLabel: "Name", bigRightLabel: "Name", customName: "" }
  ];

  return {
    storeTitle: "Store Name",
    storeSubtitle: "",
    titlePos: { x: 0, y: 0 },
    titlePosNorm: { rx: 0, ry: 0 },
    titleFont: STORE_FONT_OPTIONS[0].value,
    titleFontStyle: "normal",
    titleSize: 30,
    titleColor: STORE_NAME_COLORS[0],
    titleStyle: createDefaultTextStyle({ fontSize: 30, fontWeight: 700, color: STORE_NAME_COLORS[0] }),
    boxSizes: normalizeBoxSizes(DEFAULT_BOX_SIZES),
    authServices: normalizeAuthServicesConfig(DEFAULT_AUTH_SERVICES_CONFIG),
    paymentConfig: {
      enabled: true,
      methods: ["UPI", "Card", "COD"],
      selectedMethod: "UPI"
    },
    addressConfig: {
      enabled: true,
      serviceArea: "",
      userAddress: ""
    },
    deliveryTimeConfig: {
      enabled: true,
      slots: ["09:00 - 12:00", "12:00 - 16:00", "16:00 - 20:00"],
      selectedSlot: "09:00 - 12:00"
    },
    deliveryDaysConfig: {
      enabled: true,
      activeDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      selectedDay: "Mon"
    },
    themeColor: DEFAULT_THEME_COLOR,
    coverImg: "",
    coverSlots: [""],
    coverHeight: null,
    coverSlotsLimit: MAX_COVER_SLOTS,
    ownerBoxLimit: 5,
    indexBoxLimit: MAX_INDEX_BOXES,
    ownerExtraBoxes: [],
    ownerUserBoxes: [],
    ownerBuyerBoxes: [],
    sections,
    orders: [],
    activeUsers: [],
    ownerFolders,
    mediaPermissionGranted: false,
    userProfile: {
      fixedRegistration: true,
      isLoggedIn: false,
      photo: "",
      firstName: "",
      surname: "",
      age: "",
      gender: "",
      phone: "",
      password: "",
      otpVerified: false,
      provider: "",
      linkedProviders: []
    }
  };
}

function normalizeStoreData(raw) {
  const base = buildInitialData();
  const data = raw && typeof raw === "object" ? raw : base;

  data.userProfile =
    data.userProfile && typeof data.userProfile === "object"
      ? { ...base.userProfile, ...data.userProfile }
      : { ...base.userProfile };

  if (!Array.isArray(data.userProfile.linkedProviders)) {
    data.userProfile.linkedProviders = data.userProfile.provider ? [data.userProfile.provider] : [];
  }
  if (typeof data.userProfile.isLoggedIn !== "boolean") {
    data.userProfile.isLoggedIn = Boolean(data.userProfile.otpVerified && data.userProfile.phone);
  }
  data.userProfile.age = normalizeValidAgeValue(data.userProfile.age || "");

  data.authServices = normalizeAuthServicesConfig(data.authServices);

  data.paymentConfig =
    data.paymentConfig && typeof data.paymentConfig === "object"
      ? {
          enabled: typeof data.paymentConfig.enabled === "boolean" ? data.paymentConfig.enabled : base.paymentConfig.enabled,
          methods: Array.isArray(data.paymentConfig.methods) && data.paymentConfig.methods.length > 0
            ? [...data.paymentConfig.methods]
            : [...base.paymentConfig.methods],
          selectedMethod: typeof data.paymentConfig.selectedMethod === "string" && data.paymentConfig.selectedMethod
            ? data.paymentConfig.selectedMethod
            : base.paymentConfig.selectedMethod
        }
      : { ...base.paymentConfig, methods: [...base.paymentConfig.methods] };

  data.addressConfig =
    data.addressConfig && typeof data.addressConfig === "object"
      ? {
          enabled: typeof data.addressConfig.enabled === "boolean" ? data.addressConfig.enabled : base.addressConfig.enabled,
          serviceArea: typeof data.addressConfig.serviceArea === "string" ? data.addressConfig.serviceArea : "",
          userAddress: typeof data.addressConfig.userAddress === "string" ? data.addressConfig.userAddress : ""
        }
      : { ...base.addressConfig };

  data.deliveryTimeConfig =
    data.deliveryTimeConfig && typeof data.deliveryTimeConfig === "object"
      ? {
          enabled: typeof data.deliveryTimeConfig.enabled === "boolean" ? data.deliveryTimeConfig.enabled : base.deliveryTimeConfig.enabled,
          slots: Array.isArray(data.deliveryTimeConfig.slots) && data.deliveryTimeConfig.slots.length > 0
            ? [...data.deliveryTimeConfig.slots]
            : [...base.deliveryTimeConfig.slots],
          selectedSlot: typeof data.deliveryTimeConfig.selectedSlot === "string" && data.deliveryTimeConfig.selectedSlot
            ? data.deliveryTimeConfig.selectedSlot
            : base.deliveryTimeConfig.selectedSlot
        }
      : { ...base.deliveryTimeConfig, slots: [...base.deliveryTimeConfig.slots] };

  data.deliveryDaysConfig =
    data.deliveryDaysConfig && typeof data.deliveryDaysConfig === "object"
      ? {
          enabled: typeof data.deliveryDaysConfig.enabled === "boolean" ? data.deliveryDaysConfig.enabled : base.deliveryDaysConfig.enabled,
          activeDays: Array.isArray(data.deliveryDaysConfig.activeDays)
            ? [...data.deliveryDaysConfig.activeDays]
            : [...base.deliveryDaysConfig.activeDays],
          selectedDay: typeof data.deliveryDaysConfig.selectedDay === "string" && data.deliveryDaysConfig.selectedDay
            ? data.deliveryDaysConfig.selectedDay
            : base.deliveryDaysConfig.selectedDay
        }
      : { ...base.deliveryDaysConfig, activeDays: [...base.deliveryDaysConfig.activeDays] };

  data.ownerFolders = base.ownerFolders;
  if (!Array.isArray(data.activeUsers)) data.activeUsers = [];
  if (!Array.isArray(data.orders)) data.orders = [];
  if (!Array.isArray(data.sections) || data.sections.length === 0) data.sections = base.sections;
  data.sections.forEach((sec) => {
    if (!sec || !Array.isArray(sec.items)) return;
    sec.items.forEach((it) => {
      if (typeof it.inStock !== "boolean") {
        it.inStock = true;
      }
    });
  });
  if (!data.themeColor) data.themeColor = DEFAULT_THEME_COLOR;
  if (!data.titlePos || typeof data.titlePos.x !== "number" || typeof data.titlePos.y !== "number") {
    data.titlePos = { x: 0, y: 0 };
  }
  if (!data.titlePosNorm || typeof data.titlePosNorm.rx !== "number" || typeof data.titlePosNorm.ry !== "number") {
    data.titlePosNorm = { rx: 0, ry: 0 };
  }
  if (!data.titleFont) data.titleFont = STORE_FONT_OPTIONS[0].value;
  if (!data.titleFontStyle) data.titleFontStyle = "normal";
  if (!data.titleSize || Number.isNaN(Number(data.titleSize))) data.titleSize = 30;
  if (!data.titleColor) data.titleColor = STORE_NAME_COLORS[0];

  data.boxSizes = normalizeBoxSizes(data.boxSizes);

  data.titleStyle = normalizeTextStyle(data.titleStyle, {
    fontFamily: data.titleFont,
    fontStyle: data.titleFontStyle,
    fontSize: data.titleSize,
    color: data.titleColor
  });
  data.titleFont = data.titleStyle.fontFamily;
  data.titleFontStyle = data.titleStyle.fontStyle;
  data.titleSize = data.titleStyle.fontSize;
  data.titleColor = data.titleStyle.color;

  if (!Array.isArray(data.coverSlots) || data.coverSlots.length === 0) {
    data.coverSlots = [data.coverImg || ""];
  }
  if (!data.coverSlotsLimit) data.coverSlotsLimit = MAX_COVER_SLOTS;
  data.ownerBoxLimit = 5;
  if (!data.indexBoxLimit) data.indexBoxLimit = MAX_INDEX_BOXES;
  if (!Array.isArray(data.ownerExtraBoxes)) data.ownerExtraBoxes = [];
  if (!Array.isArray(data.ownerUserBoxes)) data.ownerUserBoxes = [];
  if (!Array.isArray(data.ownerBuyerBoxes)) data.ownerBuyerBoxes = [];

  return data;
}

let storeData;
try {
  storeData = normalizeStoreData(JSON.parse(localStorage.getItem(STORAGE_KEY)));
} catch (err) {
  storeData = buildInitialData();
}

let draftStoreData = null;

function getWorkingStoreData() {
  return OWNER_EDIT_MODE && draftStoreData ? draftStoreData : storeData;
}

function initDraftStoreData() {
  draftStoreData = JSON.parse(JSON.stringify(storeData));
}

function commitDraftStoreData() {
  if (!draftStoreData) return;
  storeData = normalizeStoreData(JSON.parse(JSON.stringify(draftStoreData)));
  saveData();
}

function triggerExternalStorageSync(snapshotData) {
  if (typeof isServiceActive === "function" && isServiceActive("dataStorage")) {
    const dbCfg = getServiceConfig("dataStorage").config;
    void dbCfg;
    void snapshotData;
  }

  if (typeof isServiceActive === "function" && isServiceActive("liveService")) {
    const liveCfg = getServiceConfig("liveService").config;
    void liveCfg;
    void snapshotData;
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(storeData));
    triggerExternalStorageSync(storeData);
  } catch (err) {
    alert("Storage full. Remove some photos or items.");
  }
}

// Owner Automatic Sync & Read-Only View Helpers
function syncOwnerBigBoxesColorWithTheme() {
  const data = typeof getWorkingStoreData === "function" ? getWorkingStoreData() : storeData;
  const activeColor = (data && data.themeColor) || DEFAULT_THEME_COLOR;
  document.documentElement.style.setProperty("--owner-big-box-color", activeColor);
}

function openOwnerReadOnlyModal(titleText, contentNodesOrHtml) {
  const modal = document.getElementById("ownerReadOnlyModal");
  const titleEl = document.getElementById("ownerReadOnlyTitle");
  const bodyEl = document.getElementById("ownerReadOnlyBody");
  if (!modal || !titleEl || !bodyEl) return;

  titleEl.textContent = titleText || "Details";
  bodyEl.innerHTML = "";
  if (typeof contentNodesOrHtml === "string") {
    bodyEl.innerHTML = contentNodesOrHtml;
  } else if (contentNodesOrHtml) {
    bodyEl.appendChild(contentNodesOrHtml);
  }
  modal.classList.add("active");
}

function closeOwnerReadOnlyModal() {
  const modal = document.getElementById("ownerReadOnlyModal");
  if (modal) modal.classList.remove("active");
}

function getAllRegisteredUsersAuto() {
  const users = Array.isArray(storeData.activeUsers) ? [...storeData.activeUsers] : [];
  const cur = storeData.userProfile || {};
  if (cur.otpVerified && cur.phone) {
    const exists = users.some((u) => formatIndianPhoneWithPrefix(u.phone || "") === formatIndianPhoneWithPrefix(cur.phone || ""));
    if (!exists) {
      users.unshift({ ...cur });
    }
  }
  return users;
}

function isUserCurrentlyOnlineAuto(u) {
  const cur = storeData.userProfile || {};
  const isCurrentLoggedIn = Boolean(
    cur.isLoggedIn &&
    cur.phone &&
    formatIndianPhoneWithPrefix(cur.phone || "") === formatIndianPhoneWithPrefix(u.phone || "")
  );
  return Boolean(u.isLoggedIn || isCurrentLoggedIn);
}

function openOnlineUsersModal() {
  const allUsers = getAllRegisteredUsersAuto();
  const onlineUsers = allUsers.filter((u) => isUserCurrentlyOnlineAuto(u));
  const wrap = document.createElement("div");
  wrap.style.display = "flex";
  wrap.style.flexDirection = "column";
  wrap.style.gap = "8px";

  if (onlineUsers.length === 0) {
    wrap.innerHTML = `<div class="owner-empty-text">No users online right now.</div>`;
  } else {
    onlineUsers.forEach((u) => {
      const name = [u.firstName, u.surname].filter(Boolean).join(" ") || "User";
      const row = document.createElement("div");
      row.className = "owner-list-item";

      const left = document.createElement("div");
      left.style.display = "flex";
      left.style.alignItems = "center";
      left.style.gap = "8px";

      const avatar = document.createElement("div");
      avatar.className = "owner-mini-avatar";
      if (u.photo) {
        avatar.innerHTML = `<img src="${u.photo}" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover;" />`;
        avatar.onclick = () => {
          openOwnerReadOnlyModal(name, `<img src="${u.photo}" alt="" class="readonly-photo-view" />`);
        };
      } else {
        avatar.textContent = name.charAt(0).toUpperCase();
      }

      const nameSpan = document.createElement("span");
      nameSpan.textContent = name;
      nameSpan.style.fontWeight = "700";

      left.appendChild(avatar);
      left.appendChild(nameSpan);

      const dot = document.createElement("span");
      dot.className = "owner-online-dot";
      dot.title = "Online";

      row.appendChild(left);
      row.appendChild(dot);
      wrap.appendChild(row);
    });
  }

  openOwnerReadOnlyModal("Online Users", wrap);
}

function jumpToStoreItemPopup(itemId) {
  if (!itemId) return;
  try {
    localStorage.setItem("ownerInspectItemId", String(itemId));
  } catch (err) {}
  window.location.href = `index.html?inspectItem=${encodeURIComponent(String(itemId))}`;
}

function renderOwnerFiveBoxesAuto() {
  syncOwnerBigBoxesColorWithTheme();

  const orders = Array.isArray(storeData.orders) ? [...storeData.orders] : [];
  const allUsers = getAllRegisteredUsersAuto();

  // 1. Orders & Buyers
  const ordersBox = document.getElementById("ownerBoxOrdersList");
  if (ordersBox) {
    ordersBox.innerHTML = "";
    if (orders.length === 0) {
      ordersBox.innerHTML = `<div class="owner-empty-text">No orders yet.</div>`;
    } else {
      [...orders].reverse().forEach((ord) => {
        const row = document.createElement("div");
        row.className = "owner-list-item";
        const span = document.createElement("span");
        span.className = "owner-click-link";
        span.textContent = `${ord.customer || "Customer"} — ${ord.itemName || "Item"}`;
        span.onclick = () => {
          openOwnerReadOnlyModal(
            "Order Details (View Only)",
            `
              <div><strong>Buyer:</strong> ${ord.customer || "Customer"}</div>
              <div><strong>Phone:</strong> ${ord.customerPhone || "-"}</div>
              <div><strong>Item:</strong> ${ord.itemName || "Item"} (Qty: ${ord.qty || 1})</div>
              <div><strong>Amount:</strong> ₹${ord.amount || ord.total || 0}</div>
              <div><strong>Time:</strong> ${ord.orderDate || ""} ${ord.orderTime || ""}</div>
              <div><strong>Address:</strong> ${ord.deliveryAddress || "-"}</div>
            `
          );
        };
        row.appendChild(span);
        ordersBox.appendChild(row);
      });
    }
  }

  // 2. Sold Items
  const soldBox = document.getElementById("ownerBoxSoldList");
  if (soldBox) {
    soldBox.innerHTML = "";
    if (orders.length === 0) {
      soldBox.innerHTML = `<div class="owner-empty-text">No sold items yet.</div>`;
    } else {
      [...orders].reverse().forEach((ord) => {
        const row = document.createElement("div");
        row.className = "owner-list-item";

        const left = document.createElement("div");
        left.style.display = "flex";
        left.style.alignItems = "center";
        left.style.gap = "6px";

        if (ord.itemImg) {
          const img = document.createElement("img");
          img.src = ord.itemImg;
          img.alt = "";
          img.className = "owner-mini-thumb";
          left.appendChild(img);
        }

        const info = document.createElement("div");
        const itemLink = document.createElement("div");
        itemLink.className = "owner-click-link";
        itemLink.textContent = ord.itemName || "Item";
        itemLink.onclick = () => jumpToStoreItemPopup(ord.itemId);

        const meta = document.createElement("div");
        meta.textContent = `₹${ord.amount || ord.total || 0} • ${ord.orderDate || ""} ${ord.orderTime || ""}`;
        meta.style.fontSize = "0.7rem";
        meta.style.color = "#64748b";

        info.appendChild(itemLink);
        info.appendChild(meta);
        left.appendChild(info);

        const viewBtn = document.createElement("button");
        viewBtn.type = "button";
        viewBtn.className = "btn-secondary btn-compact";
        viewBtn.textContent = "List";
        viewBtn.style.padding = "2px 6px";
        viewBtn.style.fontSize = "0.68rem";
        viewBtn.onclick = () => {
          openOwnerReadOnlyModal(
            "Sold Item Details",
            `
              <div><strong>Item:</strong> ${ord.itemName || "Item"}</div>
              <div><strong>Price / Total:</strong> ₹${ord.amount || ord.total || 0}</div>
              <div><strong>Date &amp; Time:</strong> ${ord.orderDate || ""} ${ord.orderTime || ""}</div>
              <div><button type="button" class="btn-primary btn-compact" onclick="jumpToStoreItemPopup('${ord.itemId || ""}')">Open Item Popup</button></div>
            `
          );
        };

        row.appendChild(left);
        row.appendChild(viewBtn);
        soldBox.appendChild(row);
      });
    }
  }

  // 3. Daily Sales (Every 24h day bucket list)
  const dailyBox = document.getElementById("ownerBoxDailySalesList");
  if (dailyBox) {
    dailyBox.innerHTML = "";
    const dayMap = new Map();
    orders.forEach((ord) => {
      const ts = ord.createdAt ? new Date(ord.createdAt).getTime() : Date.now();
      const bucketIdx = Math.floor(ts / (24 * 60 * 60 * 1000));
      const dateLabel = ord.orderDate || new Date(ts).toLocaleDateString("en-IN");
      const key = `${bucketIdx}-${dateLabel}`;
      const amt = Number(ord.amount || ord.total || 0);
      dayMap.set(key, {
        dateLabel,
        totalAmount: (dayMap.get(key)?.totalAmount || 0) + amt
      });
    });

    const dayEntries = Array.from(dayMap.values()).reverse();
    if (dayEntries.length === 0) {
      dailyBox.innerHTML = `<div class="owner-empty-text">No daily sales yet.</div>`;
    } else {
      dayEntries.forEach((d) => {
        const row = document.createElement("div");
        row.className = "owner-list-item";
        row.innerHTML = `<span>${d.dateLabel}</span><strong>₹${d.totalAmount}</strong>`;
        dailyBox.appendChild(row);
      });
    }
  }

  // 4. New Users (Photo, Name, Phone, Address -> Small Read-Only Popup)
  const newUsersBox = document.getElementById("ownerBoxNewUsersList");
  if (newUsersBox) {
    newUsersBox.innerHTML = "";
    const recentUsers = allUsers.slice(0, 10);
    if (recentUsers.length === 0) {
      newUsersBox.innerHTML = `<div class="owner-empty-text">No new users yet.</div>`;
    } else {
      recentUsers.forEach((u) => {
        const name = [u.firstName, u.surname].filter(Boolean).join(" ") || "User";
        const row = document.createElement("div");
        row.className = "owner-list-item owner-click-link";
        row.innerHTML = `
          <div style="display:flex;align-items:center;gap:6px;">
            ${u.photo ? `<img src="${u.photo}" alt="" class="owner-mini-avatar" />` : `<span class="owner-mini-avatar">${name.charAt(0).toUpperCase()}</span>`}
            <span>${name}</span>
          </div>
        `;
        row.onclick = () => {
          openOwnerReadOnlyModal(
            "New User Details (View Only)",
            `
              ${u.photo ? `<img src="${u.photo}" alt="" class="readonly-photo-view" />` : ""}
              <div><strong>Name:</strong> ${name}</div>
              <div><strong>Phone:</strong> ${u.phone || "-"}</div>
              <div><strong>Address:</strong> ${u.deliveryAddress || "-"}</div>
            `
          );
        };
        newUsersBox.appendChild(row);
      });
    }
  }

  // 5. Registered Users (Initially Photo + Name -> Click opens small Read-Only Popup with account, date & time)
  const regUsersBox = document.getElementById("ownerBoxRegisteredUsersList");
  if (regUsersBox) {
    regUsersBox.innerHTML = "";
    if (allUsers.length === 0) {
      regUsersBox.innerHTML = `<div class="owner-empty-text">No registered users yet.</div>`;
    } else {
      allUsers.forEach((u) => {
        const name = [u.firstName, u.surname].filter(Boolean).join(" ") || "User";
        const row = document.createElement("div");
        row.className = "owner-list-item owner-click-link";
        row.innerHTML = `
          <div style="display:flex;align-items:center;gap:6px;">
            ${u.photo ? `<img src="${u.photo}" alt="" class="owner-mini-avatar" />` : `<span class="owner-mini-avatar">${name.charAt(0).toUpperCase()}</span>`}
            <span>${name}</span>
          </div>
        `;
        row.onclick = () => {
          const accType = Array.isArray(u.linkedProviders) && u.linkedProviders.length > 0
            ? u.linkedProviders.join(", ")
            : (u.provider || "Mobile OTP");
          openOwnerReadOnlyModal(
            "Registered User Details (View Only)",
            `
              ${u.photo ? `<img src="${u.photo}" alt="" class="readonly-photo-view" />` : ""}
              <div><strong>Name:</strong> ${name}</div>
              <div><strong>Phone:</strong> ${u.phone || "-"}</div>
              <div><strong>Account:</strong> ${accType}</div>
              <div><strong>Date &amp; Time:</strong> ${u.registeredAt || u.createdAt || "-"}</div>
            `
          );
        };
        regUsersBox.appendChild(row);
      });
    }
  }
}

window.addEventListener("DOMContentLoaded", function () {
  if (document.body && document.body.getAttribute("data-page") === "owner") {
    renderOwnerFiveBoxesAuto();
  }
});

window.addEventListener("storage", function (event) {
  if (event.key && event.key !== STORAGE_KEY) return;
  try {
    storeData = normalizeStoreData(JSON.parse(localStorage.getItem(STORAGE_KEY)));
  } catch (err) {}
  if (document.body && document.body.getAttribute("data-page") === "owner") {
    renderOwnerFiveBoxesAuto();
  }
});

function getForgotQuotaKey(phoneRaw) {
  const digits = extractIndianTenDigits(phoneRaw);
  return `forgotQuota_${digits || "unknown"}`;
}

function readForgotQuotaRecord(phoneRaw) {
  const key = getForgotQuotaKey(phoneRaw);
  const now = Date.now();
  try {
    const raw = JSON.parse(localStorage.getItem(key) || "null");
    if (!raw || typeof raw !== "object") {
      return { count: 0, windowStart: now };
    }
    const start = Number(raw.windowStart) || now;
    if (now - start >= FORGOT_COOLDOWN_MS) {
      const fresh = { count: 0, windowStart: now };
      localStorage.setItem(key, JSON.stringify(fresh));
      return fresh;
    }
    return { count: Number(raw.count) || 0, windowStart: start };
  } catch (err) {
    return { count: 0, windowStart: now };
  }
}

function consumeForgotAttempt(phoneRaw) {
  const key = getForgotQuotaKey(phoneRaw);
  const rec = readForgotQuotaRecord(phoneRaw);
  const next = {
    count: rec.count + 1,
    windowStart: rec.windowStart || Date.now()
  };
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch (err) {}
  return next;
}

function formatRemainingCooldown(windowStart) {
  const elapsed = Date.now() - (Number(windowStart) || Date.now());
  const leftMs = Math.max(1000, FORGOT_COOLDOWN_MS - elapsed);
  const totalMins = Math.ceil(leftMs / (60 * 1000));
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hrs > 0 && mins > 0) return `${hrs}h ${mins}m`;
  if (hrs > 0) return `${hrs}h`;
  return `${mins}m`;
}
