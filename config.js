const STORAGE_KEY = "storeOwnerModularV3";
const KEYS_STORAGE_KEY = "storeOwnerKeysV1";

const DEFAULT_KEYS = {
  firebaseApiKey: "",
  firebaseAuthDomain: "",
  firebaseProjectId: "",
  firebaseDatabaseUrl: "",
  firebaseAppId: "",
  paymentKey: "",
  otherApiKey: ""
};

const DEFAULT_CONFIG = {
  optionalGps: true,
  addressFields: ["state", "city", "pinCode", "streetOrLandmark", "houseNumber"],
  profileVisuals: {
    showPhoto: false,
    showAvatar: false,
    hideFrameWhenBothOff: true
  },
  singlePhonePerAccount: true
};

function loadAppKeys() {
  try {
    const raw = localStorage.getItem(KEYS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_KEYS };
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_KEYS, ...(parsed && typeof parsed === "object" ? parsed : {}) };
  } catch (err) {
    return { ...DEFAULT_KEYS };
  }
}

function saveAppKeys(newKeys) {
  const merged = { ...loadAppKeys(), ...(newKeys && typeof newKeys === "object" ? newKeys : {}) };
  localStorage.setItem(KEYS_STORAGE_KEY, JSON.stringify(merged));
  APP_KEYS = merged;
  return APP_KEYS;
}

let APP_KEYS = loadAppKeys();
