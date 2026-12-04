const CLIENT_SERVICES_CONFIG = Object.freeze({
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

function getServiceConfig(serviceName) {
  const raw = CLIENT_SERVICES_CONFIG && CLIENT_SERVICES_CONFIG[serviceName];
  if (!raw || typeof raw !== "object") {
    return { active: false, config: {} };
  }

  const normalized = {};
  let hasValue = false;

  Object.keys(raw).forEach((key) => {
    if (key === "enabled") {
      normalized.enabled = Boolean(raw.enabled);
    } else {
      const val = typeof raw[key] === "string" ? raw[key].trim() : "";
      normalized[key] = val;
      if (val.length > 0) {
        hasValue = true;
      }
    }
  });

  const enabled = Boolean(normalized.enabled);
  return {
    active: enabled && hasValue,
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
