let OWNER_EDIT_MODE = false;
let draftStoreData = null;

function buildInitialData() {
  return {
    storeName: "My Store",
    address: {
      state: "",
      city: "",
      pinCode: "",
      streetOrLandmark: "",
      houseNumber: "",
      gpsLocation: null
    },
    payment: {
      enabledMethods: ["COD"],
      selectedMethod: "COD"
    },
    deliveryDays: [],
    deliveryTime: {
      startTime: "",
      endTime: ""
    },
    profileVisuals: {
      showPhoto: Boolean(DEFAULT_CONFIG.profileVisuals.showPhoto),
      showAvatar: Boolean(DEFAULT_CONFIG.profileVisuals.showAvatar)
    },
    user: {
      phone: "",
      isVerified: false,
      photo: ""
    }
  };
}

function normalizeStoreData(raw) {
  const base = buildInitialData();
  const src = raw && typeof raw === "object" ? raw : {};
  const addr = src.address && typeof src.address === "object" ? src.address : {};
  const pay = src.payment && typeof src.payment === "object" ? src.payment : {};
  const dTime = src.deliveryTime && typeof src.deliveryTime === "object" ? src.deliveryTime : {};
  const vis = src.profileVisuals && typeof src.profileVisuals === "object" ? src.profileVisuals : {};
  const usr = src.user && typeof src.user === "object" ? src.user : {};

  const enabledMethods = Array.isArray(pay.enabledMethods) && pay.enabledMethods.length
    ? pay.enabledMethods.map((m) => String(m))
    : ["COD"];
  const selectedMethod = enabledMethods.includes(String(pay.selectedMethod))
    ? String(pay.selectedMethod)
    : enabledMethods[0];

  return {
    storeName: typeof src.storeName === "string" && src.storeName.trim() ? src.storeName : base.storeName,
    address: {
      state: String(addr.state ?? ""),
      city: String(addr.city ?? ""),
      pinCode: String(addr.pinCode ?? ""),
      streetOrLandmark: String(addr.streetOrLandmark ?? ""),
      houseNumber: String(addr.houseNumber ?? ""),
      gpsLocation: addr.gpsLocation ?? null
    },
    payment: {
      enabledMethods,
      selectedMethod
    },
    deliveryDays: Array.isArray(src.deliveryDays) ? src.deliveryDays.map((d) => String(d)) : [],
    deliveryTime: {
      startTime: String(dTime.startTime ?? ""),
      endTime: String(dTime.endTime ?? "")
    },
    profileVisuals: {
      showPhoto: Boolean(vis.showPhoto),
      showAvatar: Boolean(vis.showAvatar)
    },
    user: {
      phone: String(usr.phone ?? ""),
      isVerified: Boolean(usr.isVerified),
      photo: String(usr.photo ?? "")
    }
  };
}

let storeData = buildInitialData();

function getActiveData() {
  if (OWNER_EDIT_MODE && draftStoreData) return draftStoreData;
  return storeData;
}

function loadStoreData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      storeData = buildInitialData();
      return storeData;
    }
    storeData = normalizeStoreData(JSON.parse(raw));
  } catch (err) {
    storeData = buildInitialData();
  }
  return storeData;
}

function saveData(targetData) {
  const dataToSave = normalizeStoreData(targetData || getActiveData());
  if (OWNER_EDIT_MODE && draftStoreData && !targetData) {
    draftStoreData = dataToSave;
    return draftStoreData;
  }
  storeData = dataToSave;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(storeData));
  return storeData;
}
