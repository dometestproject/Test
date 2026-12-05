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
    { id: "store", name: "Name", isCustom: false, entries: [], bigLeftLabel: "Name", bigRightLabel: "Name", customName: "" },
    { id: "users", name: "Name", isCustom: false, entries: [], bigLeftLabel: "Name", bigRightLabel: "Name", customName: "" },
    { id: "sales", name: "Name", isCustom: false, entries: [], bigLeftLabel: "Name", bigRightLabel: "Name", customName: "" },
    { id: "buyers", name: "Name", isCustom: false, entries: [], bigLeftLabel: "Name", bigRightLabel: "Name", customName: "" }
  ];
  for (let i = 1; i <= 10; i++) {
    ownerFolders.push({
      id: `custom-${i}`,
      name: "Name",
      isCustom: true,
      entries: [],
      bigLeftLabel: "Name",
      bigRightLabel: "Name",
      customName: ""
    });
  }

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
    ownerBoxLimit: MAX_OWNER_BOXES,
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

  if (!Array.isArray(data.ownerFolders) || data.ownerFolders.length < 14) {
    data.ownerFolders = base.ownerFolders;
  }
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
  if (!data.ownerBoxLimit) data.ownerBoxLimit = MAX_OWNER_BOXES;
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

// Owner Reporting & File Box Helpers
function getOwnerRegisteredUsersReport() {
  const list = Array.isArray(storeData.activeUsers) ? [...storeData.activeUsers] : [];
  const cur = storeData.userProfile || {};
  if (cur.otpVerified && cur.phone) {
    const exists = list.some((u) => formatIndianPhoneWithPrefix(u.phone || "") === cur.phone);
    if (!exists) {
      list.unshift({ ...cur });
    }
  }
  const onlineCount = list.filter((u) => {
    const isCurOnline = Boolean(cur.isLoggedIn && cur.phone && formatIndianPhoneWithPrefix(u.phone || "") === cur.phone);
    return Boolean(u.isLoggedIn || isCurOnline);
  }).length;

  return {
    totalRegistered: list.length,
    onlineCount,
    users: list
  };
}

function getOwnerOrdersAndSalesReport() {
  const orders = Array.isArray(storeData.orders) ? [...storeData.orders] : [];
  const todayKey = new Date().toISOString().slice(0, 10);

  let totalUnits = 0;
  let totalSales = 0;
  let todayUnits = 0;
  let todaySales = 0;

  orders.forEach((ord) => {
    const qty = Math.max(1, Number(ord.qty || 1));
    const total = Number(ord.total || ord.amount || 0);
    totalUnits += qty;
    totalSales += total;

    const createdAt = ord.createdAt || ord.time || "";
    const orderDateKey = String(createdAt).slice(0, 10);
    const isToday = orderDateKey === todayKey || (ord.createdAt && new Date(ord.createdAt).toISOString().slice(0, 10) === todayKey);
    if (isToday) {
      todayUnits += qty;
      todaySales += total;
    }
  });

  return {
    totalOrders: orders.length,
    totalUnits,
    totalSales,
    todayUnits,
    todaySales,
    orders
  };
}

function getOwnerAllStoreItems() {
  const result = [];
  const sections = Array.isArray(storeData.sections) ? storeData.sections : [];
  sections.forEach((sec, sIdx) => {
    const items = Array.isArray(sec.items) ? sec.items : [];
    items.forEach((it, iIdx) => {
      result.push({
        sIdx,
        iIdx,
        id: it.id,
        sectionTitle: sec.title || `Row ${sIdx + 1}`,
        name: it.name || "Item",
        price: Number(it.price || 0),
        priceText: formatItemPriceDisplay(it),
        inStock: it.inStock !== false
      });
    });
  });
  return result;
}

function updateOwnerStoreItemStockAndInfo(sIdx, itemId, { name, priceText, inStock }) {
  const sec = storeData.sections && storeData.sections[sIdx];
  if (!sec || !Array.isArray(sec.items)) return false;
  const item = sec.items.find((i) => i.id === itemId);
  if (!item) return false;

  if (typeof name === "string" && name.trim()) {
    item.name = name.trim();
  }
  if (typeof priceText === "string" && priceText.trim()) {
    item.priceText = priceText.trim();
    const numMatch = item.priceText.match(/(\d+(?:\.\d+)?)/);
    item.price = numMatch ? Number(numMatch[1]) : 0;
  }
  if (typeof inStock === "boolean") {
    item.inStock = inStock;
  }

  saveData();
  return true;
}

function getOwnerFileSummaryText(folder, idx) {
  const uRep = getOwnerRegisteredUsersReport();
  const oRep = getOwnerOrdersAndSalesReport();
  const items = getOwnerAllStoreItems();

  if (folder && folder.id === "users") {
    return `Registered: ${uRep.totalRegistered} | Online: ${uRep.onlineCount}`;
  }
  if (folder && folder.id === "sales") {
    return `Today: ₹${oRep.todaySales} | Total: ₹${oRep.totalSales}`;
  }
  if (folder && folder.id === "buyers") {
    const lastOrd = oRep.orders[oRep.orders.length - 1];
    return lastOrd
      ? `Orders: ${oRep.totalOrders} | Last: ${lastOrd.customer || "Customer"} (${lastOrd.orderTime || ""})`
      : `Orders: ${oRep.totalOrders} | No orders yet`;
  }
  if (folder && folder.id === "store") {
    const outCount = items.filter((i) => !i.inStock).length;
    return `Items: ${items.length} | Out of Stock: ${outCount}`;
  }
  const entriesCount = Array.isArray(folder && folder.entries) ? folder.entries.length : 0;
  const latestEntry = entriesCount > 0 ? folder.entries[entriesCount - 1] : "No records";
  return `Records (${idx + 1}): ${entriesCount} | ${latestEntry}`;
}

function renderOwnerFileBoxesBelowTopButtons() {
  const grid = document.getElementById("ownerFoldersGrid");
  if (!grid || typeof storeData === "undefined") return;

  const folders = Array.isArray(storeData.ownerFolders) ? storeData.ownerFolders : [];
  const limit = Math.max(1, Math.min(50, Number(storeData.ownerBoxLimit || folders.length || 6)));
  const visibleFolders = folders.slice(0, limit);

  const defaultNames = {
    store: "Store Record",
    users: "Users Record",
    sales: "Sales Record",
    buyers: "Orders Record"
  };

  grid.innerHTML = "";
  visibleFolders.forEach((folder, idx) => {
    const fileName = (folder && folder.customName && folder.customName.trim())
      || (folder && folder.name && folder.name !== "Name" ? folder.name.trim() : "")
      || defaultNames[folder && folder.id]
      || `File ${idx + 1}`;

    const card = document.createElement("div");
    card.className = "folder-card";

    const topRow = document.createElement("div");
    topRow.className = "owner-file-box-top";

    const nameSpan = document.createElement("span");
    nameSpan.textContent = fileName;

    const renameBtn = document.createElement("button");
    renameBtn.type = "button";
    renameBtn.className = "btn-secondary btn-compact owner-file-rename-btn";
    renameBtn.textContent = "Rename";
    renameBtn.onclick = (e) => {
      e.stopPropagation();
      const nextName = prompt("File Name:", fileName);
      if (nextName && nextName.trim()) {
        folder.name = nextName.trim();
        folder.customName = nextName.trim();
        saveData();
        renderOwnerFileBoxesBelowTopButtons();
      }
    };

    topRow.appendChild(nameSpan);
    topRow.appendChild(renameBtn);

    const recBox = document.createElement("div");
    recBox.className = "owner-file-box-record";
    recBox.textContent = getOwnerFileSummaryText(folder, idx);

    card.onclick = () => {
      const heading = document.getElementById("activeFolderHeading");
      const detailBox = document.getElementById("ownerSelectedFileRecordBox");
      if (heading) heading.textContent = fileName;
      if (detailBox) detailBox.textContent = getOwnerFileSummaryText(folder, idx);
      if (typeof selectOwnerFolder === "function") {
        selectOwnerFolder(idx);
      }
    };

    card.appendChild(topRow);
    card.appendChild(recBox);
    grid.appendChild(card);
  });
}

function renderOwnerFullReportAndStock() {
  renderOwnerFileBoxesBelowTopButtons();

  const uRep = getOwnerRegisteredUsersReport();
  const regEl = document.getElementById("reportRegisteredCount");
  const onEl = document.getElementById("reportOnlineCount");
  const listEl = document.getElementById("reportUsersList");
  if (regEl) regEl.textContent = String(uRep.totalRegistered);
  if (onEl) onEl.textContent = String(uRep.onlineCount);
  if (listEl) {
    listEl.innerHTML = "";
    if (uRep.users.length === 0) {
      listEl.innerHTML = `<div class="report-empty-msg">No registered users yet.</div>`;
    } else {
      uRep.users.forEach((u) => {
        const name = [u.firstName, u.surname].filter(Boolean).join(" ") || "User";
        const isOn = Boolean(u.isLoggedIn || (storeData.userProfile && storeData.userProfile.isLoggedIn && storeData.userProfile.phone === u.phone));
        const row = document.createElement("div");
        row.className = "report-row-card report-user-row";
        row.innerHTML = `
          <div>
            <strong>${name}</strong> (${u.phone || "-"})<br/>
            <span>Address: ${u.deliveryAddress || "-"}</span>
          </div>
          <span class="${isOn ? "report-status-online" : "report-status-offline"}">${isOn ? "ONLINE" : "OFFLINE"}</span>
        `;
        listEl.appendChild(row);
      });
    }
  }

  const oRep = getOwnerOrdersAndSalesReport();
  const todaySalesEl = document.getElementById("reportTodaySales");
  const todayUnitsEl = document.getElementById("reportTodayUnits");
  const totalSalesEl = document.getElementById("reportTotalSales");
  const totalOrdersEl = document.getElementById("reportTotalOrders");
  const ordersListEl = document.getElementById("reportOrdersList");

  if (todaySalesEl) todaySalesEl.textContent = `₹${oRep.todaySales}`;
  if (todayUnitsEl) todayUnitsEl.textContent = String(oRep.todayUnits);
  if (totalSalesEl) totalSalesEl.textContent = `₹${oRep.totalSales}`;
  if (totalOrdersEl) totalOrdersEl.textContent = String(oRep.totalOrders);

  if (ordersListEl) {
    ordersListEl.innerHTML = "";
    if (oRep.orders.length === 0) {
      ordersListEl.innerHTML = `<div class="report-empty-msg">No orders placed yet.</div>`;
    } else {
      [...oRep.orders].reverse().forEach((ord) => {
        const row = document.createElement("div");
        row.className = "report-row-card";
        row.innerHTML = `
          <div><strong>${ord.customer || "Customer"}</strong> (${ord.customerPhone || "-"}) — <strong>${ord.itemName}</strong> x${ord.qty || 1} = <strong>₹${ord.amount || ord.total || 0}</strong></div>
          <div>Time: ${ord.orderDate || ""} ${ord.orderTime || ""} | Day: ${ord.deliveryDay || "-"} | Slot: ${ord.deliveryTimeSlot || "-"} | Pay: ${ord.paymentMethod || "-"}</div>
          <div>Address: ${ord.deliveryAddress || "-"}</div>
        `;
        ordersListEl.appendChild(row);
      });
    }
  }

  const stockListEl = document.getElementById("reportStoreItemsStockList");
  if (stockListEl) {
    stockListEl.innerHTML = "";
    const items = getOwnerAllStoreItems();
    items.forEach((it) => {
      const row = document.createElement("div");
      row.className = "report-row-card report-user-row";
      row.innerHTML = `
        <div>
          <strong>${it.name}</strong> (${it.sectionTitle}) — <span>${it.priceText || "₹" + it.price}</span>
        </div>
        <span class="${it.inStock ? "report-status-online" : "report-status-out"}">${it.inStock ? "In Stock" : "Out of Stock"}</span>
      `;
      stockListEl.appendChild(row);
    });
  }
}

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
