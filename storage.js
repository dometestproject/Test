function getSafeOwnerEditMode() {
  return typeof OWNER_EDIT_MODE !== "undefined" ? Boolean(OWNER_EDIT_MODE) : false;
}

function getSafeDefaultBoxSizes() {
  if (typeof DEFAULT_BOX_SIZES !== "undefined" && DEFAULT_BOX_SIZES) {
    return DEFAULT_BOX_SIZES;
  }
  if (typeof FALLBACK_BOX_SIZES !== "undefined" && FALLBACK_BOX_SIZES) {
    return FALLBACK_BOX_SIZES;
  }
  return {
    miniBox: {
      width: 92,
      height: 120,
      imgHeight: 74,
      fontSize: 12,
      priceFontSize: 12,
      priceColor: "#111827",
      bgColor: "#ffffff",
      textBgTransparent: false
    },
    productBox: {
      width: 150,
      height: 210,
      imgHeight: 125,
      fontSize: 13,
      priceFontSize: 13,
      priceColor: "#111827",
      bgColor: "#ffffff",
      textBgTransparent: false
    }
  };
}

function getSafeStorageKey() {
  return typeof STORAGE_KEY !== "undefined" && STORAGE_KEY
    ? STORAGE_KEY
    : "modern_store_app_data_v1";
}

function getSafeThemeColor() {
  return typeof DEFAULT_THEME_COLOR !== "undefined" && DEFAULT_THEME_COLOR
    ? DEFAULT_THEME_COLOR
    : "#0f766e";
}

function getSafeTitlePalette() {
  if (typeof STORE_NAME_COLORS !== "undefined" && Array.isArray(STORE_NAME_COLORS) && STORE_NAME_COLORS.length > 0) {
    return STORE_NAME_COLORS;
  }
  return ["#ffffff", "#f8fafc", "#fde047", "#fdba74", "#7dd3fc"];
}

function getSafeFontList() {
  if (typeof STORE_FONT_OPTIONS !== "undefined" && Array.isArray(STORE_FONT_OPTIONS) && STORE_FONT_OPTIONS.length > 0) {
    return STORE_FONT_OPTIONS;
  }
  return [{ label: "System Sans", value: "system-ui, -apple-system, sans-serif", weight: 700, letterSpacing: 0 }];
}

function getSafeSectionTitles() {
  if (typeof DEFAULT_SECTION_TITLES !== "undefined" && Array.isArray(DEFAULT_SECTION_TITLES) && DEFAULT_SECTION_TITLES.length > 0) {
    return DEFAULT_SECTION_TITLES;
  }
  return ["Featured", "Popular", "New Arrivals"];
}

function getSafeLimits() {
  return {
    maxCoverSlots: typeof MAX_COVER_SLOTS !== "undefined" ? Number(MAX_COVER_SLOTS) || 10 : 10,
    maxOwnerBoxes: typeof MAX_OWNER_BOXES !== "undefined" ? Number(MAX_OWNER_BOXES) || 50 : 50,
    maxIndexBoxes: typeof MAX_INDEX_BOXES !== "undefined" ? Number(MAX_INDEX_BOXES) || 50 : 50,
    forgotCooldownMs: typeof FORGOT_COOLDOWN_MS !== "undefined" ? Number(FORGOT_COOLDOWN_MS) || 86400000 : 86400000
  };
}

function createFallbackTextStyle(overrides = {}) {
  const fonts = getSafeFontList();
  return {
    fontFamily: overrides.fontFamily || fonts[0].value,
    fontStyle: overrides.fontStyle || "normal",
    fontWeight: overrides.fontWeight || 700,
    fontSize: Number(overrides.fontSize) || 30,
    color: overrides.color || "#ffffff",
    letterSpacing: Number(overrides.letterSpacing) || 0,
    textTransform: overrides.textTransform || "none",
    glowEnabled: Boolean(overrides.glowEnabled),
    glowColor: overrides.glowColor || "#38bdf8",
    glowSize: Number(overrides.glowSize) || 12,
    borderEnabled: Boolean(overrides.borderEnabled),
    borderColor: overrides.borderColor || "#0f172a",
    borderWidth: Number(overrides.borderWidth) || 1,
    bgEnabled: Boolean(overrides.bgEnabled),
    bgColor: overrides.bgColor || "#0f172a",
    bgOpacity: overrides.bgOpacity !== undefined ? Number(overrides.bgOpacity) : 0.7,
    bgRadius: Number(overrides.bgRadius) || 8
  };
}

function buildInitialData() {
  const limits = getSafeLimits();
  const fonts = getSafeFontList();
  const palette = getSafeTitlePalette();
  const sectionTitles = getSafeSectionTitles();
  const defaultBoxSizes = getSafeDefaultBoxSizes();

  const sections = sectionTitles.map((title, idx) => {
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
        nameStyle: null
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
      barShapeSize: 16,
      barShapeSizes: { default: 16, square: 16, round: 20, triangle: 18 },
      barSize: 100,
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

  const defaultTitleStyle = typeof createDefaultTextStyle === "function"
    ? createDefaultTextStyle({ fontSize: 30, fontWeight: 700, color: palette[0] })
    : createFallbackTextStyle({ fontSize: 30, fontWeight: 700, color: palette[0] });

  const defaultBoxConfig = typeof normalizeBoxSizes === "function"
    ? normalizeBoxSizes(defaultBoxSizes)
    : defaultBoxSizes;

  const defaultAuthConfig = typeof normalizeAuthServicesConfig === "function"
    ? normalizeAuthServicesConfig(typeof DEFAULT_AUTH_SERVICES_CONFIG !== "undefined" ? DEFAULT_AUTH_SERVICES_CONFIG : null)
    : {
        registrationEnabled: true,
        loginEnabled: true,
        forgotPasswordEnabled: true,
        otpVerificationEnabled: true,
        photoUploadEnabled: true,
        avatarSelectionEnabled: true,
        googleLoginEnabled: true,
        facebookLoginEnabled: true
      };

  return {
    storeTitle: "Store Name",
    storeSubtitle: "",
    titlePos: { x: 0, y: 0 },
    titlePosNorm: { rx: 0, ry: 0 },
    titlePosMovedByUser: false,
    titleFont: fonts[0].value,
    titleFontStyle: "normal",
    titleSize: 30,
    titleColor: palette[0],
    titleStyle: defaultTitleStyle,
    boxSizes: defaultBoxConfig,
    authServices: defaultAuthConfig,
    themeColor: getSafeThemeColor(),
    coverImg: "",
    coverSlots: [""],
    coverHeight: null,
    coverSlotsLimit: limits.maxCoverSlots,
    ownerBoxLimit: limits.maxOwnerBoxes,
    indexBoxLimit: limits.maxIndexBoxes,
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
  const data = raw && typeof raw === "object" ? { ...base, ...raw } : base;
  const limits = getSafeLimits();
  const fonts = getSafeFontList();
  const palette = getSafeTitlePalette();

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
  data.userProfile.age = typeof normalizeValidAgeValue === "function"
    ? normalizeValidAgeValue(data.userProfile.age || "")
    : String(data.userProfile.age || "");

  data.authServices = typeof normalizeAuthServicesConfig === "function"
    ? normalizeAuthServicesConfig(data.authServices)
    : { ...base.authServices, ...(data.authServices || {}) };

  if (!Array.isArray(data.ownerFolders) || data.ownerFolders.length < 14) {
    data.ownerFolders = base.ownerFolders;
  }
  if (!Array.isArray(data.activeUsers)) data.activeUsers = [];
  if (!Array.isArray(data.orders)) data.orders = [];
  if (!Array.isArray(data.sections) || data.sections.length === 0) data.sections = base.sections;
  if (!data.themeColor) data.themeColor = getSafeThemeColor();

  if (!data.titlePos || typeof data.titlePos.x !== "number" || typeof data.titlePos.y !== "number") {
    data.titlePos = { x: 0, y: 0 };
  }
  if (!data.titlePosNorm || typeof data.titlePosNorm.rx !== "number" || typeof data.titlePosNorm.ry !== "number") {
    data.titlePosNorm = { rx: 0, ry: 0 };
  }
  if (typeof data.titlePosMovedByUser !== "boolean") {
    data.titlePosMovedByUser = false;
  }

  if (!data.titleFont) data.titleFont = fonts[0].value;
  if (!data.titleFontStyle) data.titleFontStyle = "normal";
  if (!data.titleSize || Number.isNaN(Number(data.titleSize))) data.titleSize = 30;
  if (!data.titleColor) data.titleColor = palette[0];

  data.boxSizes = typeof normalizeBoxSizes === "function"
    ? normalizeBoxSizes(data.boxSizes)
    : data.boxSizes;

  const styleFallback = {
    fontFamily: data.titleFont,
    fontStyle: data.titleFontStyle,
    fontSize: data.titleSize,
    color: data.titleColor
  };
  data.titleStyle = typeof normalizeTextStyle === "function"
    ? normalizeTextStyle(data.titleStyle, styleFallback)
    : createFallbackTextStyle({ ...styleFallback, ...(data.titleStyle || {}) });

  data.titleFont = data.titleStyle.fontFamily;
  data.titleFontStyle = data.titleStyle.fontStyle;
  data.titleSize = data.titleStyle.fontSize;
  data.titleColor = data.titleStyle.color;

  if (!Array.isArray(data.coverSlots) || data.coverSlots.length === 0) {
    data.coverSlots = [data.coverImg || ""];
  }
  if (!data.coverSlotsLimit) data.coverSlotsLimit = limits.maxCoverSlots;
  if (!data.ownerBoxLimit) data.ownerBoxLimit = limits.maxOwnerBoxes;
  if (!data.indexBoxLimit) data.indexBoxLimit = limits.maxIndexBoxes;
  if (!Array.isArray(data.ownerExtraBoxes)) data.ownerExtraBoxes = [];
  if (!Array.isArray(data.ownerUserBoxes)) data.ownerUserBoxes = [];
  if (!Array.isArray(data.ownerBuyerBoxes)) data.ownerBuyerBoxes = [];

  return data;
}

let storeData;
try {
  storeData = normalizeStoreData(JSON.parse(localStorage.getItem(getSafeStorageKey())));
} catch (err) {
  storeData = buildInitialData();
}

let draftStoreData = null;

function getWorkingStoreData() {
  return getSafeOwnerEditMode() && draftStoreData ? draftStoreData : storeData;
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
    localStorage.setItem(getSafeStorageKey(), JSON.stringify(storeData));
    triggerExternalStorageSync(storeData);
  } catch (err) {
    alert("Storage full. Remove some photos or items.");
  }
}

function getForgotQuotaKey(phoneRaw) {
  const digits = typeof extractIndianTenDigits === "function"
    ? extractIndianTenDigits(phoneRaw)
    : String(phoneRaw || "").replace(/\D/g, "").slice(-10);
  return `forgotQuota_${digits || "unknown"}`;
}

function readForgotQuotaRecord(phoneRaw) {
  const key = getForgotQuotaKey(phoneRaw);
  const { forgotCooldownMs } = getSafeLimits();
  const now = Date.now();
  try {
    const raw = JSON.parse(localStorage.getItem(key) || "null");
    if (!raw || typeof raw !== "object") {
      return { count: 0, windowStart: now };
    }
    const start = Number(raw.windowStart) || now;
    if (now - start >= forgotCooldownMs) {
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
  const { forgotCooldownMs } = getSafeLimits();
  const elapsed = Date.now() - (Number(windowStart) || Date.now());
  const leftMs = Math.max(1000, forgotCooldownMs - elapsed);
  const totalMins = Math.ceil(leftMs / (60 * 1000));
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hrs > 0 && mins > 0) return `${hrs}h ${mins}m`;
  if (hrs > 0) return `${hrs}h`;
  return `${mins}m`;
}
