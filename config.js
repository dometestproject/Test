const STORAGE_KEY = "storeOwnerModularV3";
const OWNER_PIN = "1234";

const MAX_OWNER_BOXES = 50;
const MAX_INDEX_BOXES = 50;
const MAX_COVER_SLOTS = 10;
const MAX_TOP_ROW_BOXES = 30;
const USER_VISIBLE_ITEMS_BEFORE_PROFILE = 3;
const MAX_PASSWORD_CHARS = 8;
const MIN_USER_AGE = 10;
const MAX_USER_AGE = 99;
const MAX_FORGOT_ATTEMPTS_PER_DAY = 3;
const FORGOT_COOLDOWN_MS = 24 * 60 * 60 * 1000;

/* Bottom Dock & Partner Shop Limits */
const DEFAULT_BOTTOM_DOCK_COUNT = 4;
const MIN_BOTTOM_DOCK_EXPANDED = 6;
const DEFAULT_PARTNER_SHOP_COUNT = 20;
const MAX_PARTNER_SHOP_ITEMS = 50;

const DEFAULT_THEME_COLOR = "#FF631C";
const DEFAULT_STRIP_BG_COLOR = "#FFEDE5";
const DEFAULT_STRIP_TEXT_COLOR = "#9A3412";

const FIXED_EDITOR_COLOR = "#FF631C";
const SOFT_POPUP_BTN_BG = "#FFEDE5";
const SOFT_POPUP_BTN_TEXT = "#9A3412";
const SOFT_POPUP_BTN_BORDER = "#FDBA74";

const DEFAULT_PAYMENT_CONFIG = {
  enabled: true,
  methods: ["UPI", "Card", "COD"],
  selectedMethod: "UPI"
};

const DEFAULT_ADDRESS_CONFIG = {
  enabled: true,
  serviceArea: "",
  userAddress: ""
};

const DEFAULT_DELIVERY_TIME_CONFIG = {
  enabled: true,
  slots: ["09:00 - 12:00", "12:00 - 16:00", "16:00 - 20:00"],
  selectedSlot: "09:00 - 12:00"
};

const DEFAULT_DELIVERY_DAYS_CONFIG = {
  enabled: true,
  activeDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  selectedDay: "Mon"
};

const DEFAULT_AUTH_SERVICES_CONFIG = {
  registrationEnabled: true,
  loginEnabled: true,
  forgotPasswordEnabled: true,
  otpVerificationEnabled: true,
  googleLoginEnabled: true,
  facebookLoginEnabled: true,
  photoUploadEnabled: true,
  avatarSelectionEnabled: true
};

const DEFAULT_OWNER_AUTH_OPTIONS = {
  registrationEnabled: true,
  loginEnabled: true,
  forgotPasswordEnabled: true,
  otpVerificationEnabled: true,
  photoUploadEnabled: true,
  avatarSelectionEnabled: true,
  googleLoginEnabled: true,
  facebookLoginEnabled: true
};

/* Bottom Dock Default Config:
   1: Account (userHub)
   2: More Shop (partnerShop - old #4)
   3: Empty slot (emptySlot)
   4: Help & Settings combined (helpAndSettings)
*/
const DEFAULT_BOTTOM_DOCK_CONFIG = {
  enabled: true,
  optionCount: 4,
  options: [
    { id: "userHub", key: "userHub", label: "Account", icon: "👤", enabled: true },
    { id: "partnerShop", key: "partnerShop", label: "More Shop", icon: "🏪", enabled: true },
    { id: "emptySlot", key: "emptySlot", label: "", icon: "", enabled: true },
    { id: "helpAndSettings", key: "helpAndSettings", label: "Help & Set", icon: "🛠️", enabled: true },
    { id: "custom5", key: "custom5", label: "Offers", icon: "🏷️", enabled: false },
    { id: "custom6", key: "custom6", label: "Support+", icon: "💬", enabled: false }
  ]
};

/* Shop Info & Help Config */
const DEFAULT_SHOP_HELP_CONFIG = {
  shopName: "Store Help Desk",
  address: "",
  email: "",
  phone: "",
  helpNote: "Send your message or item photo for assistance."
};

/* User Preferences Config */
const DEFAULT_USER_PREFERENCES = {
  theme: "light",
  defaultAddress: "",
  compactCards: false
};

/* Partner / Other Shop Items (Default 20, Max 50, Mixed Circle & Square) */
const DEFAULT_PARTNER_SHOP_CONFIG = {
  title: "Other Shop Items",
  visibleCount: 20,
  items: Array.from({ length: 50 }, (_, idx) => ({
    id: `partner-item-${idx + 1}`,
    name: `Partner Item ${idx + 1}`,
    image: "",
    shape: idx % 2 === 0 ? "circle" : "square"
  }))
};

const DEFAULT_BOX_SIZES = {
  miniBox: {
    width: 92,
    height: 122,
    imgHeight: 74,
    fontSize: 12,
    bgColor: "#ffffff",
    priceFontSize: 11,
    priceColor: "#111827",
    textBgTransparent: false
  },
  productBox: {
    width: 118,
    height: 168,
    imgHeight: 96,
    fontSize: 13,
    bgColor: "#ffffff",
    priceFontSize: 12,
    priceColor: "#111827",
    textBgTransparent: false
  }
};

const FALLBACK_BOX_SIZES = {
  miniBox: { width: 92, height: 122, imgHeight: 74, fontSize: 12, bgColor: "#ffffff", priceFontSize: 11, priceColor: "#111827", textBgTransparent: false },
  productBox: { width: 150, height: 215, imgHeight: 125, fontSize: 14, bgColor: "#ffffff", priceFontSize: 13, priceColor: "#111827", textBgTransparent: false }
};

const BASE_FONT_FAMILIES = [
  "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  "'Trebuchet MS', 'Segoe UI', sans-serif",
  "Georgia, 'Times New Roman', serif",
  "'Rockwell', 'Courier New', Georgia, serif",
  "'Arial Narrow', 'Impact', sans-serif",
  "'Segoe UI', Roboto, sans-serif",
  "'Brush Script MT', 'Segoe Script', cursive",
  "'Courier New', monospace",
  "Verdana, Geneva, sans-serif",
  "Tahoma, Geneva, sans-serif",
  "'Palatino Linotype', 'Book Antiqua', Palatino, serif",
  "'Lucida Sans Unicode', 'Lucida Grande', sans-serif",
  "Garamond, Baskerville, 'Times New Roman', serif",
  "'Gill Sans', 'Gill Sans MT', Calibri, sans-serif",
  "'Century Gothic', 'AppleGothic', sans-serif",
  "Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif",
  "'Lucida Console', Monaco, monospace",
  "Cambria, Cochin, Georgia, Times, 'Times New Roman', serif",
  "Candara, Calibri, Segoe, 'Segoe UI', Optima, sans-serif",
  "Consolas, 'Andale Mono', 'Lucida Console', monospace"
];

const STYLE_TAG_WORDS = [
  "Classic",
  "Modern",
  "Bold",
  "Soft",
  "Crisp",
  "Retro",
  "Tall",
  "Wide",
  "Script",
  "Mono"
];

const STORE_FONT_OPTIONS = Array.from({ length: 100 }, (_, idx) => {
  const num = idx + 1;
  const family = BASE_FONT_FAMILIES[idx % BASE_FONT_FAMILIES.length];
  const isItalic = idx % 3 === 1;
  const weight = 300 + ((idx * 73) % 650);
  const letterSpacing = Number((((idx % 7) - 2) * 0.35).toFixed(2));
  const textTransform = idx % 5 === 0 ? "uppercase" : idx % 5 === 2 ? "capitalize" : "none";
  const tagWord = STYLE_TAG_WORDS[idx % STYLE_TAG_WORDS.length];
  return {
    label: `${num}. ${tagWord} ${family.split(",")[0].replace(/['"]/g, "")}`,
    value: family,
    italic: isItalic,
    weight,
    letterSpacing,
    textTransform
  };
});

const STORE_NAME_COLORS = [
  "#ffffff",
  "#fde047",
  "#67e8f9",
  "#86efac",
  "#fda4af",
  "#fdba74",
  "#111827"
];

const CARTOON_AVATARS = [
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='60' fill='%23dbeafe'/><circle cx='60' cy='46' r='22' fill='%23f59e0b'/><path d='M36 44c0-15 11-26 24-26s24 11 24 26c-6-6-14-9-24-9s-18 3-24 9z' fill='%231e293b'/><circle cx='52' cy='46' r='3' fill='%23111827'/><circle cx='68' cy='46' r='3' fill='%23111827'/><path d='M52 56q8 7 16 0' stroke='%23111827' stroke-width='3' fill='none' stroke-linecap='round'/><path d='M26 110c4-22 18-32 34-32s30 10 34 32' fill='%230f766e'/></svg>",
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='60' fill='%23fce7f3'/><circle cx='60' cy='48' r='21' fill='%23fed7aa'/><path d='M34 52c0-20 12-32 26-32s26 12 26 32c-4-12-12-18-26-18s-22 6-26 18z' fill='%237c2d12'/><circle cx='52' cy='48' r='3' fill='%23111827'/><circle cx='68' cy='48' r='3' fill='%23111827'/><path d='M53 57q7 6 14 0' stroke='%23be123c' stroke-width='3' fill='none' stroke-linecap='round'/><path d='M28 110c4-21 17-31 32-31s28 10 32 31' fill='%23db2777'/></svg>",
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='60' fill='%23fef3c7'/><circle cx='60' cy='48' r='22' fill='%23fdba74'/><rect x='43' y='42' width='14' height='10' rx='3' fill='none' stroke='%23111827' stroke-width='2.5'/><rect x='63' y='42' width='14' height='10' rx='3' fill='none' stroke='%23111827' stroke-width='2.5'/><line x1='57' y1='47' x2='63' y2='47' stroke='%23111827' stroke-width='2.5'/><path d='M52 59q8 6 16 0' stroke='%23111827' stroke-width='3' fill='none' stroke-linecap='round'/><path d='M26 110c5-22 18-32 34-32s29 10 34 32' fill='%232563eb'/></svg>",
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='60' fill='%23dcfce7'/><circle cx='60' cy='52' r='24' fill='%23fb923c'/><polygon points='38,36 46,18 56,32' fill='%23fb923c'/><polygon points='82,36 74,18 64,32' fill='%23fb923c'/><circle cx='51' cy='49' r='3.5' fill='%23111827'/><circle cx='69' cy='49' r='3.5' fill='%23111827'/><polygon points='60,54 56,59 64,59' fill='%23111827'/><path d='M51 64q9 7 18 0' stroke='%23111827' stroke-width='2.5' fill='none' stroke-linecap='round'/><path d='M30 110c5-20 16-28 30-28s25 8 30 28' fill='%2315803d'/></svg>",
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='60' fill='%23e0e7ff'/><rect x='36' y='28' width='48' height='42' rx='12' fill='%2364748b'/><line x1='60' y1='16' x2='60' y2='28' stroke='%23475569' stroke-width='4'/><circle cx='60' cy='14' r='5' fill='%23ef4444'/><circle cx='50' cy='47' r='5' fill='%2338bdf8'/><circle cx='70' cy='47' r='5' fill='%2338bdf8'/><rect x='47' y='58' width='26' height='5' rx='2.5' fill='%23e2e8f0'/><path d='M30 110c4-22 16-32 30-32s26 10 30 32' fill='%234f46e5'/></svg>",
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='60' fill='%23ffedd5'/><circle cx='60' cy='48' r='22' fill='%23d97706'/><path d='M38 38c4-14 40-14 44 0' fill='%23111827'/><circle cx='52' cy='48' r='3' fill='%23111827'/><circle cx='68' cy='48' r='3' fill='%23111827'/><path d='M50 58c4 6 16 6 20 0' stroke='%23ffffff' stroke-width='3' fill='none' stroke-linecap='round'/><path d='M26 110c4-22 18-32 34-32s30 10 34 32' fill='%23ea580c'/></svg>",
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='60' fill='%23f3e8ff'/><circle cx='60' cy='49' r='21' fill='%23fed7aa'/><circle cx='60' cy='23' r='9' fill='%23312e81'/><path d='M39 45c0-14 9-23 21-23s21 9 21 23' fill='%23312e81'/><circle cx='52' cy='49' r='3' fill='%23111827'/><circle cx='68' cy='49' r='3' fill='%23111827'/><path d='M53 58q7 6 14 0' stroke='%237e22ce' stroke-width='3' fill='none' stroke-linecap='round'/><path d='M28 110c4-21 17-31 32-31s28 10 32 31' fill='%239333ea'/></svg>",
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='60' fill='%23ccfbf1'/><circle cx='40' cy='34' r='10' fill='%2378350f'/><circle cx='80' cy='34' r='10' fill='%2378350f'/><circle cx='60' cy='52' r='23' fill='%2392400e'/><circle cx='60' cy='57' r='10' fill='%23fde68a'/><circle cx='51' cy='47' r='3' fill='%23111827'/><circle cx='69' cy='47' r='3' fill='%23111827'/><circle cx='60' cy='54' r='3' fill='%23111827'/><path d='M30 110c5-20 16-28 30-28s25 8 30 28' fill='%230d9488'/></svg>",
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='60' fill='%23fee2e2'/><circle cx='60' cy='48' r='22' fill='%23fdba74'/><path d='M36 40h48l-6-16H42z' fill='%23dc2626'/><circle cx='52' cy='49' r='3' fill='%23111827'/><circle cx='68' cy='49' r='3' fill='%23111827'/><path d='M52 59q8 6 16 0' stroke='%23111827' stroke-width='3' fill='none' stroke-linecap='round'/><path d='M26 110c4-22 18-32 34-32s30 10 34 32' fill='%231f2937'/></svg>",
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='60' fill='%23e0f2fe'/><ellipse cx='46' cy='24' rx='6' ry='16' fill='%23ffffff'/><ellipse cx='74' cy='24' rx='6' ry='16' fill='%23ffffff'/><circle cx='60' cy='54' r='23' fill='%23ffffff'/><circle cx='51' cy='51' r='3' fill='%23111827'/><circle cx='69' cy='51' r='3' fill='%23111827'/><circle cx='60' cy='57' r='3' fill='%23f43f5e'/><path d='M52 64q8 6 16 0' stroke='%23111827' stroke-width='2.5' fill='none' stroke-linecap='round'/><path d='M30 110c5-20 16-28 30-28s25 8 30 28' fill='%230284c7'/></svg>"
];

const DEFAULT_SECTION_TITLES = Array.from({ length: 15 }, () => "Name");
