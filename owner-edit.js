console.log("OWNER_EDIT_COMPLETE_V101");

let pendingOwnerEditSlot = null;

function ensureCoverTitleAtBottom(coverWrap) {
  if (!coverWrap) return;
  const overlayEl = typeof ensureCoverStoreTitleElements === "function"
    ? ensureCoverStoreTitleElements(coverWrap).overlayEl
    : coverWrap.querySelector(".cover-overlay");
  const titleEl = document.getElementById("storeTitle");
  if (!overlayEl || !titleEl) return;

  overlayEl.style.setProperty("z-index", "22", "important");
  overlayEl.style.setProperty("display", "inline-flex", "important");

  if (typeof applyTitlePositionStyle === "function") {
    applyTitlePositionStyle();
  }
  if (typeof enableStoreNameDragOnCover === "function") {
    enableStoreNameDragOnCover(coverWrap, overlayEl);
  }
}

function safeGetStoreDataRef() {
  try {
    if (typeof draftStoreData !== "undefined" && draftStoreData && typeof draftStoreData === "object") {
      return draftStoreData;
    }
    if (typeof storeData !== "undefined" && storeData && typeof storeData === "object") {
      return storeData;
    }
    if (typeof getWorkingStoreData === "function") {
      const wd = getWorkingStoreData();
      if (wd && typeof wd === "object") return wd;
    }
  } catch (e) {}
  return {};
}

function getOwnerAuthOptions(data) {
  const src = data && typeof data === "object" && data.authServices && typeof data.authServices === "object"
    ? data.authServices
    : {};
  const legacyPhoto = src.photoUploadEnabled !== undefined ? Boolean(src.photoUploadEnabled) : true;
  return {
    registrationEnabled: src.registrationEnabled !== undefined ? Boolean(src.registrationEnabled) : true,
    loginEnabled: src.loginEnabled !== undefined ? Boolean(src.loginEnabled) : true,
    forgotPasswordEnabled: src.forgotPasswordEnabled !== undefined ? Boolean(src.forgotPasswordEnabled) : true,
    otpVerificationEnabled: src.otpVerificationEnabled !== undefined ? Boolean(src.otpVerificationEnabled) : true,
    photoUploadEnabled: legacyPhoto,
    avatarSelectionEnabled: src.avatarSelectionEnabled !== undefined ? Boolean(src.avatarSelectionEnabled) : legacyPhoto,
    googleLoginEnabled: src.googleLoginEnabled !== undefined ? Boolean(src.googleLoginEnabled) : true,
    facebookLoginEnabled: src.facebookLoginEnabled !== undefined ? Boolean(src.facebookLoginEnabled) : true
  };
}

function applyPhotoAndAvatarVisibilityInProfile(authCfg) {
  try {
    const cfg = authCfg || getOwnerAuthOptions(safeGetStoreDataRef());
    const photoOn = Boolean(cfg.photoUploadEnabled);
    const avatarOn = Boolean(cfg.avatarSelectionEnabled);
    const bothOff = !photoOn && !avatarOn;

    const avatarCircle = document.getElementById("avatarCircleTrigger");
    if (avatarCircle) {
      if (bothOff) {
        avatarCircle.style.setProperty("display", "none", "important");
      } else {
        avatarCircle.style.removeProperty("display");
      }
    }

    const photoMgrModal = document.getElementById("photoManagerModal");
    if (photoMgrModal) {
      photoMgrModal.querySelectorAll("button, label").forEach((el) => {
        if (el.closest("#cartoonAvatarsGrid") || el.closest("#photoManagerPreview")) return;
        const txt = (el.textContent || "").trim().toLowerCase();
        const onclickAttr = (el.getAttribute("onclick") || "").toLowerCase();
        if (txt.includes("upload") || txt.includes("photo") || onclickAttr.includes("userphotoinput")) {
          if (photoOn) el.style.removeProperty("display");
          else el.style.setProperty("display", "none", "important");
        }
      });

      const avatarGrid = photoMgrModal.querySelector("#cartoonAvatarsGrid");
      if (avatarGrid) {
        if (avatarOn) avatarGrid.style.removeProperty("display");
        else avatarGrid.style.setProperty("display", "none", "important");
        const prevSibling = avatarGrid.previousElementSibling;
        if (prevSibling && prevSibling.children.length === 0) {
          if (avatarOn) prevSibling.style.removeProperty("display");
          else prevSibling.style.setProperty("display", "none", "important");
        }
      }
    }
  } catch (e) {}
}

let isSyncingPhotoVisibility = false;
(function watchProfilePhotoVisibility() {
  const runSync = () => {
    if (isSyncingPhotoVisibility) return;
    isSyncingPhotoVisibility = true;
    try {
      applyPhotoAndAvatarVisibilityInProfile();
    } finally {
      isSyncingPhotoVisibility = false;
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runSync, { once: true });
  } else {
    runSync();
  }

  const startObserver = () => {
    if (!document.body || typeof MutationObserver !== "function") return;
    const observer = new MutationObserver(() => {
      runSync();
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style"]
    });
  };

  if (document.body) {
    startObserver();
  } else {
    document.addEventListener("DOMContentLoaded", startObserver, { once: true });
  }
})();

function getEditorFixedColor() {
  return FIXED_EDITOR_COLOR;
}

function setButtonSoftIdleStyle(btn) {
  if (!btn) return;
  btn.style.background = SOFT_POPUP_BTN_BG;
  btn.style.backgroundColor = SOFT_POPUP_BTN_BG;
  btn.style.color = SOFT_POPUP_BTN_TEXT;
  btn.style.border = `1px solid ${SOFT_POPUP_BTN_BORDER}`;
}

function setButtonActiveAccentStyle(btn, hexColor = getEditorFixedColor()) {
  if (!btn) return;
  const activeHex = hexColor || getEditorFixedColor();
  btn.style.background = activeHex;
  btn.style.backgroundColor = activeHex;
  btn.style.color = "#ffffff";
  btn.style.border = `1px solid ${activeHex}`;
}

function bindSoftToAccentButton(btn, { isSelected = false, onBeforeClick = null, onAfterClick = null } = {}) {
  if (!btn) return;

  const syncVisualState = () => {
    if (isSelected) {
      setButtonActiveAccentStyle(btn);
    } else {
      setButtonSoftIdleStyle(btn);
    }
  };

  syncVisualState();

  btn.addEventListener("pointerdown", () => {
    setButtonActiveAccentStyle(btn);
  });

  const releasePress = () => {
    syncVisualState();
  };

  btn.addEventListener("pointerup", releasePress);
  btn.addEventListener("pointerleave", releasePress);
  btn.addEventListener("pointercancel", releasePress);

  const originalOnClick = btn.onclick;
  btn.onclick = (e) => {
    if (typeof onBeforeClick === "function") onBeforeClick(e);
    setButtonActiveAccentStyle(btn);
    if (typeof originalOnClick === "function") originalOnClick(e);
    if (typeof onAfterClick === "function") onAfterClick(e);
  };

  return {
    setSelected: (val) => {
      isSelected = Boolean(val);
      syncVisualState();
    },
    refresh: syncVisualState
  };
}

function removeOwnerSelectionModalIfExists() {
  const existing = document.getElementById("ownerChoicesSelectionModal");
  if (existing) existing.remove();
}

function openOwnerChoicesSelectionModal() {
  removeOwnerSelectionModalIfExists();
  const data = safeGetStoreDataRef();

  const authOpts = getOwnerAuthOptions(data);
  const authState = { ...authOpts };

  const payCur = typeof getPaymentSettings === "function"
    ? getPaymentSettings()
    : { enabled: true, methods: ["UPI", "Card", "COD"] };
  const addrCur = typeof getAddressSettings === "function"
    ? getAddressSettings()
    : { enabled: true, serviceArea: "" };
  const timeCur = typeof getDeliveryTimeSettings === "function"
    ? getDeliveryTimeSettings()
    : { enabled: true, slots: ["09:00 - 12:00", "12:00 - 16:00", "16:00 - 20:00"] };
  const daysCur = typeof getDeliveryDaysSettings === "function"
    ? getDeliveryDaysSettings()
    : { enabled: true, activeDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] };

  const modal = document.createElement("div");
  modal.id = "ownerChoicesSelectionModal";
  modal.style.cssText =
    "position:fixed;inset:0;z-index:165;background:rgba(15,23,42,0.58);display:flex;align-items:center;justify-content:center;padding:12px;";

  const card = document.createElement("div");
  card.style.cssText =
    "width:100%;max-width:420px;max-height:84vh;overflow-y:auto;background:#ffffff;border-radius:14px;padding:14px 16px;box-shadow:0 14px 34px rgba(15,23,42,0.3);display:flex;flex-direction:column;gap:12px;color:#111827;";

  const header = document.createElement("div");
  header.style.cssText =
    "display:flex;justify-content:space-between;align-items:center;padding-bottom:8px;border-bottom:1px solid #e2e8f0;";

  const title = document.createElement("span");
  title.textContent = "Store Options (Selection)";
  title.style.cssText = "font-size:0.98rem;font-weight:800;color:#111827;";

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "X";
  closeBtn.style.cssText =
    "border:none;background:#f8fafc;border-radius:8px;min-width:32px;min-height:32px;font-weight:700;color:#334155;cursor:pointer;";
  closeBtn.onclick = () => modal.remove();

  header.appendChild(title);
  header.appendChild(closeBtn);

  // Payment, Address, Time & Days Owner Controls (connected to the 4 module files)
  const checkoutBox = document.createElement("div");
  checkoutBox.style.cssText =
    "border:1px solid #e2e8f0;background:#f8fafc;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:10px;";

  const checkoutHead = document.createElement("span");
  checkoutHead.textContent = "Payment, Address, Time & Days";
  checkoutHead.style.cssText = `font-size:0.86rem;font-weight:800;color:${SOFT_POPUP_BTN_TEXT};`;
  checkoutBox.appendChild(checkoutHead);

  function makeOwnerModuleBlock(labelTxt, initialEnabled, extraInputs = []) {
    let enabledFlag = Boolean(initialEnabled);
    const wrap = document.createElement("div");
    wrap.style.cssText =
      "border:1px solid #e2e8f0;background:#ffffff;border-radius:10px;padding:8px 10px;display:flex;flex-direction:column;gap:6px;";

    const topRow = document.createElement("div");
    topRow.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;";

    const lbl = document.createElement("span");
    lbl.textContent = labelTxt;
    lbl.style.cssText = "font-size:0.82rem;font-weight:700;color:#1e293b;";

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.style.cssText =
      "min-width:74px;padding:5px 10px;border-radius:8px;font-size:0.76rem;font-weight:800;cursor:pointer;";

    const syncBtn = () => {
      toggleBtn.textContent = enabledFlag ? "Keep (ON)" : "Off";
      if (enabledFlag) setButtonActiveAccentStyle(toggleBtn);
      else setButtonSoftIdleStyle(toggleBtn);
    };

    toggleBtn.onclick = () => {
      enabledFlag = !enabledFlag;
      syncBtn();
    };

    syncBtn();
    topRow.appendChild(lbl);
    topRow.appendChild(toggleBtn);
    wrap.appendChild(topRow);

    extraInputs.forEach((inp) => wrap.appendChild(inp));

    return {
      wrap,
      isEnabled: () => enabledFlag
    };
  }

  const payMethodsInput = document.createElement("input");
  payMethodsInput.type = "text";
  payMethodsInput.value = (payCur.methods || []).join(", ");
  payMethodsInput.placeholder = "Methods (e.g. UPI, Card, COD)";
  payMethodsInput.style.cssText =
    "width:100%;min-height:32px;padding:5px 8px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.78rem;color:#111827;box-sizing:border-box;";
  const payBlock = makeOwnerModuleBlock("Payment", payCur.enabled, [payMethodsInput]);

  const addrAreaInput = document.createElement("input");
  addrAreaInput.type = "text";
  addrAreaInput.value = addrCur.serviceArea || "";
  addrAreaInput.placeholder = "Service Area / Location note";
  addrAreaInput.style.cssText =
    "width:100%;min-height:32px;padding:5px 8px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.78rem;color:#111827;box-sizing:border-box;";
  const addrBlock = makeOwnerModuleBlock("Address", addrCur.enabled, [addrAreaInput]);

  const timeSlotsInput = document.createElement("input");
  timeSlotsInput.type = "text";
  timeSlotsInput.value = (timeCur.slots || []).join(", ");
  timeSlotsInput.placeholder = "Time slots (e.g. 09:00 - 12:00, 16:00 - 20:00)";
  timeSlotsInput.style.cssText =
    "width:100%;min-height:32px;padding:5px 8px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.78rem;color:#111827;box-sizing:border-box;";
  const timeBlock = makeOwnerModuleBlock("Delivery Time", timeCur.enabled, [timeSlotsInput]);

  const daysListInput = document.createElement("input");
  daysListInput.type = "text";
  daysListInput.value = (daysCur.activeDays || []).join(", ");
  daysListInput.placeholder = "Days (e.g. Mon, Tue, Wed, Thu, Fri, Sat)";
  daysListInput.style.cssText =
    "width:100%;min-height:32px;padding:5px 8px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.78rem;color:#111827;box-sizing:border-box;";
  const daysBlock = makeOwnerModuleBlock("Delivery Days", daysCur.enabled, [daysListInput]);

  checkoutBox.appendChild(payBlock.wrap);
  checkoutBox.appendChild(addrBlock.wrap);
  checkoutBox.appendChild(timeBlock.wrap);
  checkoutBox.appendChild(daysBlock.wrap);

  const authBox = document.createElement("div");
  authBox.style.cssText =
    "border:1px solid #e2e8f0;background:#f8fafc;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:8px;";

  const authHead = document.createElement("span");
  authHead.textContent = "Registration & Login Choices";
  authHead.style.cssText = `font-size:0.86rem;font-weight:800;color:${SOFT_POPUP_BTN_TEXT};`;
  authBox.appendChild(authHead);

  const authItems = [
    ["registrationEnabled", "Registration"],
    ["loginEnabled", "Login"],
    ["forgotPasswordEnabled", "Forgot Password"],
    ["otpVerificationEnabled", "OTP Verification"],
    ["photoUploadEnabled", "Photo"],
    ["avatarSelectionEnabled", "Avatar"],
    ["googleLoginEnabled", "Google"],
    ["facebookLoginEnabled", "Facebook"]
  ];

  authItems.forEach(([key, lblText]) => {
    const row = document.createElement("div");
    row.style.cssText =
      "display:flex;justify-content:space-between;align-items:center;gap:8px;padding:4px 2px;";

    const lbl = document.createElement("span");
    lbl.textContent = lblText;
    lbl.style.cssText = "font-size:0.82rem;font-weight:700;color:#1e293b;";

    const choiceBtn = document.createElement("button");
    choiceBtn.type = "button";
    choiceBtn.style.cssText =
      "min-width:74px;padding:5px 10px;border-radius:8px;font-size:0.76rem;font-weight:800;cursor:pointer;";

    const syncChoiceBtn = () => {
      const on = Boolean(authState[key]);
      choiceBtn.textContent = on ? "Keep (ON)" : "Off";
      if (on) {
        setButtonActiveAccentStyle(choiceBtn);
      } else {
        setButtonSoftIdleStyle(choiceBtn);
      }
    };

    choiceBtn.onclick = () => {
      authState[key] = !authState[key];
      syncChoiceBtn();
    };

    syncChoiceBtn();
    row.appendChild(lbl);
    row.appendChild(choiceBtn);
    authBox.appendChild(row);
  });

  const footer = document.createElement("div");
  footer.style.cssText = "display:flex;justify-content:flex-end;gap:8px;margin-top:4px;";

  const applyBtn = document.createElement("button");
  applyBtn.type = "button";
  applyBtn.textContent = "Apply Choices";
  applyBtn.style.cssText =
    "padding:8px 16px;border-radius:10px;font-size:0.84rem;font-weight:800;cursor:pointer;";
  applyBtn.onclick = () => {
    data.authServices = { ...authState };

    const parsedMethods = payMethodsInput.value.split(",").map((s) => s.trim()).filter(Boolean);
    if (typeof setOwnerPaymentSettings === "function") {
      setOwnerPaymentSettings({
        enabled: payBlock.isEnabled(),
        methods: parsedMethods.length > 0 ? parsedMethods : payCur.methods
      });
    }

    if (typeof setOwnerAddressSettings === "function") {
      setOwnerAddressSettings({
        enabled: addrBlock.isEnabled(),
        serviceArea: addrAreaInput.value.trim()
      });
    }

    const parsedSlots = timeSlotsInput.value.split(",").map((s) => s.trim()).filter(Boolean);
    if (typeof setOwnerDeliveryTimeSettings === "function") {
      setOwnerDeliveryTimeSettings({
        enabled: timeBlock.isEnabled(),
        slots: parsedSlots.length > 0 ? parsedSlots : timeCur.slots
      });
    }

    const parsedDays = daysListInput.value.split(",").map((s) => s.trim()).filter(Boolean);
    if (typeof setOwnerDeliveryDaysSettings === "function") {
      setOwnerDeliveryDaysSettings({
        enabled: daysBlock.isEnabled(),
        activeDays: parsedDays
      });
    }

    applyPhotoAndAvatarVisibilityInProfile(data.authServices);
    if (typeof isServiceActive === "function" && isServiceActive("liveService")) {
      const liveCfg = getServiceConfig("liveService").config;
      void liveCfg;
    }
    modal.remove();
  };
  bindSoftToAccentButton(applyBtn);

  footer.appendChild(applyBtn);

  card.appendChild(header);
  card.appendChild(checkoutBox);
  card.appendChild(authBox);
  card.appendChild(footer);
  modal.appendChild(card);
  document.body.appendChild(modal);
}
