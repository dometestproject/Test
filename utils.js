function clampNum(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function normalizeHexColor(val, fallback) {
  if (typeof val === "string" && /^#[0-9a-fA-F]{6}$/.test(val.trim())) {
    return val.trim();
  }
  return fallback;
}

function hexToRgba(hex, alpha = 1) {
  const clean = String(hex || "#000000").replace("#", "");
  const full = clean.length === 3
    ? clean.split("").map((c) => c + c).join("")
    : clean.padEnd(6, "0").slice(0, 6);
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const a = Math.max(0, Math.min(1, Number(alpha)));
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function hsvToHex(h, s, v) {
  const f = (n, k = (n + h / 60) % 6) =>
    v - v * s * Math.max(Math.min(k, 4 - k, 1), 0);
  const toHex = (x) =>
    Math.round(x * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(f(5))}${toHex(f(3))}${toHex(f(1))}`;
}

function getColorNameFromHsv(h, s, v) {
  if (v < 0.14) return "Black";
  if (s < 0.12 && v > 0.88) return "White";
  if (s < 0.14) return v > 0.55 ? "Light Gray" : "Gray";

  let base = "Red";
  if (h >= 15 && h < 42) base = "Orange";
  else if (h >= 42 && h < 70) base = "Yellow";
  else if (h >= 70 && h < 160) base = "Green";
  else if (h >= 160 && h < 200) base = "Teal";
  else if (h >= 200 && h < 255) base = "Blue";
  else if (h >= 255 && h < 295) base = "Purple";
  else if (h >= 295 && h < 340) base = "Pink";

  if (v < 0.45) return `Dark ${base}`;
  if (s < 0.45 && v > 0.82) return `Light ${base}`;
  return base;
}

function formatAvatarForStoreBox(src) {
  if (!src) return "";
  const str = String(src);
  if (str.startsWith("data:image/svg+xml")) {
    return str.replace(/rx='60'/g, "rx='0'").replace(/rx="60"/g, 'rx="0"');
  }
  return str;
}

function normalizeAuthServicesConfig(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  return {
    registrationEnabled: src.registrationEnabled !== undefined ? Boolean(src.registrationEnabled) : true,
    loginEnabled: src.loginEnabled !== undefined ? Boolean(src.loginEnabled) : true,
    forgotPasswordEnabled: src.forgotPasswordEnabled !== undefined ? Boolean(src.forgotPasswordEnabled) : true,
    otpVerificationEnabled: src.otpVerificationEnabled !== undefined ? Boolean(src.otpVerificationEnabled) : true,
    googleLoginEnabled: src.googleLoginEnabled !== undefined ? Boolean(src.googleLoginEnabled) : true,
    facebookLoginEnabled: src.facebookLoginEnabled !== undefined ? Boolean(src.facebookLoginEnabled) : true,
    photoUploadEnabled: src.photoUploadEnabled !== undefined ? Boolean(src.photoUploadEnabled) : true,
    avatarSelectionEnabled: src.avatarSelectionEnabled !== undefined ? Boolean(src.avatarSelectionEnabled) : true
  };
}

function normalizeBoxSizes(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const mini = src.miniBox && typeof src.miniBox === "object" ? src.miniBox : {};
  const prod = src.productBox && typeof src.productBox === "object" ? src.productBox : {};

  return {
    miniBox: {
      width: clampNum(mini.width, 64, 180, DEFAULT_BOX_SIZES.miniBox.width),
      height: clampNum(mini.height, 90, 240, DEFAULT_BOX_SIZES.miniBox.height),
      imgHeight: clampNum(mini.imgHeight, 44, 160, DEFAULT_BOX_SIZES.miniBox.imgHeight),
      fontSize: clampNum(mini.fontSize, 9, 26, DEFAULT_BOX_SIZES.miniBox.fontSize),
      bgColor: normalizeHexColor(mini.bgColor, DEFAULT_BOX_SIZES.miniBox.bgColor),
      priceFontSize: clampNum(mini.priceFontSize, 9, 26, DEFAULT_BOX_SIZES.miniBox.priceFontSize),
      priceColor: normalizeHexColor(mini.priceColor, DEFAULT_BOX_SIZES.miniBox.priceColor),
      textBgTransparent: Boolean(mini.textBgTransparent)
    },
    productBox: {
      width: clampNum(prod.width, 110, 320, DEFAULT_BOX_SIZES.productBox.width),
      height: clampNum(prod.height, 165, 420, DEFAULT_BOX_SIZES.productBox.height),
      imgHeight: clampNum(prod.imgHeight, 80, 260, DEFAULT_BOX_SIZES.productBox.imgHeight),
      fontSize: clampNum(prod.fontSize, 10, 30, DEFAULT_BOX_SIZES.productBox.fontSize),
      bgColor: normalizeHexColor(prod.bgColor, DEFAULT_BOX_SIZES.productBox.bgColor),
      priceFontSize: clampNum(prod.priceFontSize, 10, 28, DEFAULT_BOX_SIZES.productBox.priceFontSize),
      priceColor: normalizeHexColor(prod.priceColor, DEFAULT_BOX_SIZES.productBox.priceColor),
      textBgTransparent: Boolean(prod.textBgTransparent)
    }
  };
}

function createDefaultTextStyle(overrides = {}) {
  return {
    fontFamily: STORE_FONT_OPTIONS[0].value,
    fontStyle: "normal",
    fontSize: 30,
    fontWeight: 700,
    letterSpacing: 0,
    textTransform: "none",
    color: "#ffffff",
    glowEnabled: false,
    glowColor: "#38bdf8",
    glowSize: 12,
    borderEnabled: false,
    borderColor: "#0f172a",
    borderWidth: 1.2,
    bgEnabled: false,
    bgColor: DEFAULT_THEME_COLOR,
    bgOpacity: 0.65,
    bgRadius: 8,
    ...overrides
  };
}

function getSafeThinBorderWidth(fontSize, requestedWidth) {
  const size = Math.max(10, Number(fontSize) || 14);
  const maxClearAllowed = Math.max(1.0, Math.min(2.6, Number((size * 0.08).toFixed(1))));
  const req = Number(requestedWidth);
  if (!Number.isFinite(req) || req <= 0) return 1.2;
  return Number(Math.max(0.8, Math.min(maxClearAllowed, req)).toFixed(1));
}

function normalizeTextStyle(raw, defaults = {}) {
  const base = createDefaultTextStyle(defaults);
  const s = raw && typeof raw === "object" ? raw : {};
  const fontSize = Number.isFinite(Number(s.fontSize)) ? Number(s.fontSize) : base.fontSize;
  const rawBorder = Number.isFinite(Number(s.borderWidth)) ? Number(s.borderWidth) : base.borderWidth;
  return {
    ...base,
    ...s,
    fontSize,
    fontWeight: Number.isFinite(Number(s.fontWeight)) ? Number(s.fontWeight) : base.fontWeight,
    letterSpacing: Number.isFinite(Number(s.letterSpacing)) ? Number(s.letterSpacing) : base.letterSpacing,
    textTransform: s.textTransform || base.textTransform,
    glowSize: Number.isFinite(Number(s.glowSize)) ? Number(s.glowSize) : base.glowSize,
    borderWidth: getSafeThinBorderWidth(fontSize, rawBorder),
    bgOpacity: Number.isFinite(Number(s.bgOpacity)) ? Number(s.bgOpacity) : base.bgOpacity,
    bgRadius: Number.isFinite(Number(s.bgRadius)) ? Number(s.bgRadius) : base.bgRadius
  };
}

function normalizeValidAgeValue(rawAge) {
  const num = parseInt(String(rawAge || "").trim(), 10);
  if (!Number.isFinite(num)) return "";
  if (num < MIN_USER_AGE || num > MAX_USER_AGE) return "";
  return String(num);
}

function normalizePasswordValue(rawPass) {
  return String(rawPass ?? "").slice(0, MAX_PASSWORD_CHARS);
}

function extractIndianTenDigits(rawPhone) {
  const trimmed = String(rawPhone || "").trim();
  if (/^\+0(\D|$)/.test(trimmed)) return "";
  let digits = trimmed.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  }
  return digits;
}

function isValidIndianMobileNumber(rawPhone) {
  const digits = extractIndianTenDigits(rawPhone);
  if (digits.length !== 10) return false;
  if (/^0+$/.test(digits)) return false;
  return true;
}

function formatIndianPhoneWithPrefix(rawPhone) {
  const digits = extractIndianTenDigits(rawPhone);
  return digits.length === 10 ? `+91 ${digits}` : "";
}

function formatItemPriceDisplay(item) {
  if (!item) return "₹0";
  if (item.priceText !== undefined && item.priceText !== null && String(item.priceText).trim() !== "") {
    const raw = String(item.priceText).trim();
    return raw.startsWith("$") || raw.startsWith("₹") ? raw : `₹${raw}`;
  }
  const numVal = Number(item.price || 0);
  return `₹${Number.isFinite(numVal) ? numVal : 0}`;
}

function getNumericItemPrice(item) {
  if (!item) return 0;
  if (typeof item.price === "number" && Number.isFinite(item.price)) return item.price;
  const source = item.priceText !== undefined && item.priceText !== null ? String(item.priceText) : String(item.price || "0");
  const match = source.match(/(\d+(?:\.\d+)?)/);
  return match ? Number(match[1]) : 0;
}

function buildOrderCheckoutMeta() {
  const payCfg = typeof getPaymentSettings === "function" ? getPaymentSettings() : null;
  const addrCfg = typeof getAddressSettings === "function" ? getAddressSettings() : null;
  const timeCfg = typeof getDeliveryTimeSettings === "function" ? getDeliveryTimeSettings() : null;
  const daysCfg = typeof getDeliveryDaysSettings === "function" ? getDeliveryDaysSettings() : null;

  return {
    paymentMethod: payCfg && payCfg.enabled ? (payCfg.selectedMethod || "") : "",
    deliveryAddress: addrCfg && addrCfg.enabled ? (addrCfg.userAddress || "") : "",
    serviceArea: addrCfg && addrCfg.enabled ? (addrCfg.serviceArea || "") : "",
    deliveryDay: daysCfg && daysCfg.enabled ? (daysCfg.selectedDay || "") : "",
    deliveryTimeSlot: timeCfg && timeCfg.enabled ? (timeCfg.selectedSlot || "") : ""
  };
}

function readImageAsDataURL(file, maxWidth = 600) {
  return new Promise((resolve) => {
    if (!file) return resolve(null);
    const reader = new FileReader();
    reader.onerror = () => resolve(null);
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => resolve(null);
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, maxWidth / (img.width || 1));
        canvas.width = Math.max(1, Math.round((img.width || 1) * scale));
        canvas.height = Math.max(1, Math.round((img.height || 1) * scale));
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}
