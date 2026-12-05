const CLIENT_SERVICES_CONFIG = Object.freeze({
  locationService: {
    enabled: false,
    apiKey: "",
    provider: ""
  },
  otpSms: {
    enabled: false,
    apiKey: "",
    senderId: ""
  },
  whatsapp: {
    enabled: false,
    apiKey: "",
    phoneNumberId: ""
  },
  email: {
    enabled: false,
    apiKey: "",
    senderEmail: ""
  },
  googleAd: {
    enabled: false,
    publisherId: "",
    slotId: ""
  },
  otherAd: {
    enabled: false,
    adKey: "",
    zoneId: ""
  },
  dataStorage: {
    enabled: false,
    apiKey: "",
    projectUrlOrId: ""
  },
  liveService: {
    enabled: false,
    liveApiUrl: "",
    liveKey: ""
  },
  payment: {
    enabled: false,
    publicKey: ""
  }
});

function getOwnerClientServiceOverride(serviceName) {
  try {
    const data = typeof getWorkingStoreData === "function"
      ? getWorkingStoreData()
      : (typeof storeData !== "undefined" ? storeData : null);
    if (data && data.clientServicesOverride && typeof data.clientServicesOverride === "object") {
      return data.clientServicesOverride[serviceName] || null;
    }
  } catch (e) {}
  return null;
}

function getServiceConfig(serviceName) {
  const raw = CLIENT_SERVICES_CONFIG && CLIENT_SERVICES_CONFIG[serviceName];
  if (!raw || typeof raw !== "object") {
    return { active: false, config: {} };
  }

  const override = getOwnerClientServiceOverride(serviceName);
  const normalized = {};
  let hasValue = false;

  Object.keys(raw).forEach((key) => {
    if (key === "enabled") {
      normalized.enabled = override && typeof override.enabled === "boolean"
        ? override.enabled
        : Boolean(raw.enabled);
    } else {
      const hasOverrideKey = Boolean(override && Object.prototype.hasOwnProperty.call(override, key));
      const overrideVal = hasOverrideKey && typeof override[key] === "string" ? override[key].trim() : "";
      const rawVal = typeof raw[key] === "string" ? raw[key].trim() : "";
      const val = hasOverrideKey ? overrideVal : rawVal;
      normalized[key] = val;
      if (val.length > 0) {
        hasValue = true;
      }
    }
  });

  const enabled = Boolean(normalized.enabled);
  const allowToggleWithoutKey = Boolean(override && override.enabled === true);
  return {
    active: enabled && (hasValue || allowToggleWithoutKey),
    config: normalized
  };
}

function isServiceActive(serviceName) {
  return getServiceConfig(serviceName).active;
}

function getAllServicesStatus() {
  const status = {};
  Object.keys(CLIENT_SERVICES_CONFIG).forEach((serviceName) => {
    status[serviceName] = isServiceActive(serviceName) ? "ACTIVE" : "DEMO";
  });
  return status;
}
