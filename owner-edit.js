console.log("OWNER_EDIT_COMPLETE_V111");

let pendingOwnerEditSlot = null;
let partnerSwapSectionsOrder = false;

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

function lockBackgroundScrollOnBottomSheet(modalEl, cardEl) {
  if (!modalEl || !cardEl) return;

  cardEl.addEventListener("touchmove", (e) => {
    e.stopPropagation();
  }, { passive: true });

  cardEl.addEventListener("wheel", (e) => {
    e.stopPropagation();
  }, { passive: true });

  let backdropTouchY = null;
  modalEl.addEventListener("touchstart", (e) => {
    if (cardEl.contains(e.target)) {
      backdropTouchY = null;
      return;
    }
    if (e.touches && e.touches.length === 1) {
      backdropTouchY = e.touches[0].clientY;
    }
  }, { passive: true });

  modalEl.addEventListener("touchmove", (e) => {
    if (cardEl.contains(e.target) || backdropTouchY === null) return;
    if (e.touches && e.touches.length === 1) {
      const curY = e.touches[0].clientY;
      const dy = backdropTouchY - curY;
      backdropTouchY = curY;
      window.scrollBy(0, dy);
      e.preventDefault();
    }
  }, { passive: false });

  modalEl.addEventListener("touchend", () => {
    backdropTouchY = null;
  }, { passive: true });

  modalEl.addEventListener("wheel", (e) => {
    if (cardEl.contains(e.target)) return;
    window.scrollBy(0, e.deltaY);
    e.preventDefault();
  }, { passive: false });
}

function applyThemeModeClass(mode) {
  const isDark = mode === "dark";
  document.documentElement.setAttribute("data-theme-mode", isDark ? "dark" : "light");
  document.body.classList.toggle("dark-mode", isDark);
  document.body.classList.toggle("light-mode", !isDark);
}

function removeTopStoreOptionsModalIfExists() {
  const existing = document.getElementById("ownerChoicesSelectionModal");
  if (existing) existing.remove();
}

function removeBottomMoreOptionsModalIfExists() {
  const existing = document.getElementById("ownerBottomMoreOptionsModal");
  if (existing) existing.remove();
}

function removeBottomDockEditorBarIfExists() {
  const existing = document.getElementById("ownerBottomDockEditorBar");
  if (existing) existing.remove();
}

function removeDockOptionEditModalIfExists() {
  const existing = document.getElementById("ownerDockOptionEditModal");
  if (existing) existing.remove();
}

function removePartnerCardEditModalIfExists() {
  const existing = document.getElementById("ownerPartnerCardEditModal");
  if (existing) existing.remove();
}

function removeTopBoxEditModalIfExists() {
  const existing = document.getElementById("ownerTopBoxEditModal");
  if (existing) existing.remove();
}

function removeCustomPickerIfExists() {
  const existing = document.getElementById("ownerCustomColorPickerModal");
  if (existing) existing.remove();
}

function removeBoxSizePanelIfExists() {
  if (typeof clearBoxPreviewHighlights === "function") clearBoxPreviewHighlights();
  const existing = document.getElementById("ownerBoxSizePanelModal");
  if (existing) existing.remove();
}

function removePriceEditorModalIfExists() {
  const existing = document.getElementById("ownerItemPriceEditorModal");
  if (existing) existing.remove();
}

function removeStripHeightModalIfExists() {
  const existing = document.getElementById("ownerStripHeightEditorModal");
  if (existing) existing.remove();
}

function removeCustomAdModalIfExists() {
  const existing = document.getElementById("ownerCustomAdEditorModal");
  if (existing) existing.remove();
}

function removeCoverHeightModalIfExists() {
  const existing = document.getElementById("ownerCoverHeightEditorModal");
  if (existing) existing.remove();
}

function removeCoverManagerModalIfExists() {
  const existing = document.getElementById("ownerCoverManagerModal");
  if (existing) existing.remove();
}

function showBottomSavedPopup(message = "Saved Successfully") {
  const existing = document.getElementById("ownerBottomSavedToast");
  if (existing) existing.remove();

  const toast = document.createElement("div");
  toast.id = "ownerBottomSavedToast";
  toast.textContent = message;
  toast.style.cssText =
    `position:fixed;bottom:54px;left:50%;transform:translateX(-50%);z-index:99999;background:#ffffff;color:#111827;border:1px solid ${SOFT_POPUP_BTN_BORDER};padding:9px 18px;border-radius:999px;font-size:0.84rem;font-weight:700;box-shadow:0 8px 24px rgba(15,23,42,0.16);pointer-events:none;`;

  document.body.appendChild(toast);
  setTimeout(() => {
    const el = document.getElementById("ownerBottomSavedToast");
    if (el) el.remove();
  }, 1800);
}

function removeOwnerStoreEditUI() {
  const bar = document.getElementById("ownerLiveSaveBar");
  if (bar) bar.remove();
  const bottomBar = document.getElementById("ownerBottomRowControls");
  if (bottomBar) bottomBar.remove();
  removeBottomDockEditorBarIfExists();
  removeDockOptionEditModalIfExists();
  removePartnerCardEditModalIfExists();
  removeTopBoxEditModalIfExists();
  removeBottomMoreOptionsModalIfExists();
  const dockEl = document.getElementById("storeBottomDock");
  if (dockEl) {
    dockEl.style.bottom = "0px";
    dockEl.style.display = "";
  }
  const nameModal = document.getElementById("ownerStoreNameModal");
  if (nameModal) nameModal.remove();
  const editorScreen = document.getElementById("screenPhotoEditor");
  if (editorScreen) {
    editorScreen.remove();
    coverEditorEventsBound = false;
  }
  removeCustomPickerIfExists();
  removeBoxSizePanelIfExists();
  removePriceEditorModalIfExists();
  removeStripHeightModalIfExists();
  removeCustomAdModalIfExists();
  removeCoverHeightModalIfExists();
  removeCoverManagerModalIfExists();
  removeTopStoreOptionsModalIfExists();
  document.querySelectorAll(".owner-inline-edit-btn, .owner-dock-circle-edit-btn").forEach((btn) => btn.remove());
  document.querySelectorAll(".owner-square-side-mark").forEach((el) => el.remove());
}

function formatPartnerPriceDisplay(item) {
  if (!item) return "₹0";
  if (item.priceText !== undefined && item.priceText !== null && String(item.priceText).trim() !== "") {
    const raw = String(item.priceText).trim();
    return raw.startsWith("₹") || raw.startsWith("$") ? raw : `₹${raw}`;
  }
  const numVal = Number(item.price || 0);
  return numVal > 0 ? `₹${numVal}` : "₹0";
}

function ensurePartnerItemsSeeded(partnerCfg, desiredCount) {
  if (!Array.isArray(partnerCfg.items)) partnerCfg.items = [];
  const totalNeeded = Math.max(desiredCount, 6);
  for (let i = 0; i < totalNeeded; i++) {
    if (!partnerCfg.items[i]) {
      partnerCfg.items[i] = {
        id: `partner-item-${i + 1}`,
        name: "Item",
        price: 0,
        priceText: "0",
        image: "",
        shape: i % 2 === 0 ? "circle" : "square"
      };
    } else if (!partnerCfg.items[i].shape) {
      partnerCfg.items[i].shape = i % 2 === 0 ? "circle" : "square";
    }
  }
}

function openTopProfileBoxEditPopup(data) {
  removeTopBoxEditModalIfExists();
  const fileInput = ensureOwnerInlineFileInput();
  const topBoxCur = data.topProfileBoxConfig || {
    mode: "profile",
    item: { id: "top-profile-item", name: "Item", price: 0, priceText: "0", img: "" }
  };
  let draftMode = topBoxCur.mode === "item" ? "item" : "profile";
  const itemDraft = topBoxCur.item
    ? { ...topBoxCur.item }
    : { id: "top-profile-item", name: "Item", price: 0, priceText: "0", img: "" };

  const modal = document.createElement("div");
  modal.id = "ownerTopBoxEditModal";
  modal.style.cssText =
    "position:fixed;inset:0;z-index:180;background:rgba(15,23,42,0.6);display:flex;align-items:flex-end;justify-content:center;padding:0;touch-action:none;";

  const card = document.createElement("div");
  card.style.cssText =
    "width:100%;max-width:480px;background:#ffffff;border-radius:16px 16px 0 0;padding:14px 16px 20px;box-shadow:0 -10px 30px rgba(15,23,42,0.28);display:flex;flex-direction:column;gap:10px;color:#111827;touch-action:pan-y;";
  lockBackgroundScrollOnBottomSheet(modal, card);

  const head = document.createElement("div");
  head.style.cssText = "display:flex;justify-content:space-between;align-items:center;padding-bottom:6px;border-bottom:1px solid #e2e8f0;";
  const title = document.createElement("span");
  title.textContent = "Top Box Settings";
  title.style.cssText = "font-size:0.95rem;font-weight:800;color:#111827;";
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "X";
  closeBtn.style.cssText = "border:none;background:#f8fafc;border-radius:8px;min-width:30px;min-height:30px;font-weight:700;cursor:pointer;";
  closeBtn.onclick = () => modal.remove();
  head.appendChild(title);
  head.appendChild(closeBtn);

  const modeRow = document.createElement("div");
  modeRow.style.cssText = "display:flex;gap:8px;";
  const profBtn = document.createElement("button");
  profBtn.type = "button";
  profBtn.textContent = "Profile Box";
  profBtn.style.cssText = "flex:1;padding:6px 10px;border-radius:8px;font-size:0.78rem;font-weight:800;cursor:pointer;";
  const itemBtn = document.createElement("button");
  itemBtn.type = "button";
  itemBtn.textContent = "Selling Item";
  itemBtn.style.cssText = "flex:1;padding:6px 10px;border-radius:8px;font-size:0.78rem;font-weight:800;cursor:pointer;";
  const pCtrl = bindSoftToAccentButton(profBtn, { isSelected: draftMode === "profile" });
  const iCtrl = bindSoftToAccentButton(itemBtn, { isSelected: draftMode === "item" });

  const itemFields = document.createElement("div");
  itemFields.style.cssText = `display:${draftMode === "item" ? "flex" : "none"};flex-direction:column;gap:8px;`;

  const photoRow = document.createElement("div");
  photoRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;";
  const photoStatus = document.createElement("span");
  photoStatus.textContent = itemDraft.img ? "Photo Set" : "No Photo";
  photoStatus.style.cssText = "font-size:0.78rem;font-weight:700;color:#475569;";
  const photoBtn = document.createElement("button");
  photoBtn.type = "button";
  photoBtn.textContent = "Choose Photo";
  photoBtn.style.cssText = "padding:5px 10px;border-radius:8px;font-size:0.76rem;font-weight:700;cursor:pointer;";
  bindSoftToAccentButton(photoBtn);
  photoBtn.onclick = () => {
    pendingOwnerEditSlot = {
      type: "topProfileItem",
      onDonePhoto: (croppedUrl) => {
        itemDraft.img = croppedUrl;
        photoStatus.textContent = "Photo Set";
      }
    };
    fileInput.value = "";
    fileInput.click();
  };
  photoRow.appendChild(photoStatus);
  photoRow.appendChild(photoBtn);

  const nameInp = document.createElement("input");
  nameInp.type = "text";
  nameInp.value = itemDraft.name || "Item";
  nameInp.placeholder = "Item Name";
  nameInp.style.cssText = "width:100%;padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.84rem;color:#111827;";

  const priceInp = document.createElement("input");
  priceInp.type = "text";
  priceInp.value = itemDraft.priceText !== undefined && itemDraft.priceText !== null
    ? String(itemDraft.priceText)
    : String(itemDraft.price ?? 0);
  priceInp.placeholder = "Price";
  priceInp.style.cssText = "width:100%;padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.84rem;color:#111827;";

  itemFields.appendChild(photoRow);
  itemFields.appendChild(nameInp);
  itemFields.appendChild(priceInp);

  profBtn.onclick = () => {
    draftMode = "profile";
    pCtrl.setSelected(true);
    iCtrl.setSelected(false);
    itemFields.style.display = "none";
  };
  itemBtn.onclick = () => {
    draftMode = "item";
    pCtrl.setSelected(false);
    iCtrl.setSelected(true);
    itemFields.style.display = "flex";
  };
  modeRow.appendChild(profBtn);
  modeRow.appendChild(itemBtn);

  const footer = document.createElement("div");
  footer.style.cssText = "display:flex;justify-content:flex-end;gap:8px;margin-top:4px;";
  const applyBtn = document.createElement("button");
  applyBtn.type = "button";
  applyBtn.textContent = "Apply";
  applyBtn.style.cssText = "padding:7px 16px;border-radius:8px;font-size:0.82rem;font-weight:800;cursor:pointer;";
  bindSoftToAccentButton(applyBtn);
  applyBtn.onclick = () => {
    const cleanPrice = (priceInp.value || "0").trim();
    const numMatch = cleanPrice.match(/(\d+(?:\.\d+)?)/);
    data.topProfileBoxConfig = {
      mode: draftMode,
      item: {
        ...itemDraft,
        id: itemDraft.id || "top-profile-item",
        name: (nameInp.value || "").trim() || "Item",
        priceText: cleanPrice || "0",
        price: numMatch ? Number(numMatch[1]) : 0
      }
    };
    modal.remove();
    renderSections();
    attachOwnerStoreEditHandlers();
  };
  footer.appendChild(applyBtn);

  card.appendChild(head);
  card.appendChild(modeRow);
  card.appendChild(itemFields);
  card.appendChild(footer);
  modal.appendChild(card);
  document.body.appendChild(modal);
}

function openPartnerCardEditPopup(data, item, idx) {
  removePartnerCardEditModalIfExists();
  const fileInput = ensureOwnerInlineFileInput();
  let draftName = item.name || "Item";
  let draftPriceText = item.priceText !== undefined && item.priceText !== null && String(item.priceText).trim() !== ""
    ? String(item.priceText)
    : String(item.price ?? 0);
  let draftImage = item.image || "";
  let draftShape = item.shape === "square" ? "square" : "circle";

  const modal = document.createElement("div");
  modal.id = "ownerPartnerCardEditModal";
  modal.style.cssText =
    "position:fixed;inset:0;z-index:180;background:rgba(15,23,42,0.6);display:flex;align-items:flex-end;justify-content:center;padding:0;touch-action:none;";

  const card = document.createElement("div");
  card.style.cssText =
    "width:100%;max-width:480px;background:#ffffff;border-radius:16px 16px 0 0;padding:14px 16px 20px;box-shadow:0 -10px 30px rgba(15,23,42,0.28);display:flex;flex-direction:column;gap:10px;color:#111827;touch-action:pan-y;";
  lockBackgroundScrollOnBottomSheet(modal, card);

  const head = document.createElement("div");
  head.style.cssText = "display:flex;justify-content:space-between;align-items:center;padding-bottom:6px;border-bottom:1px solid #e2e8f0;";
  const title = document.createElement("span");
  title.textContent = "Edit Item";
  title.style.cssText = "font-size:0.95rem;font-weight:800;color:#111827;";
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "X";
  closeBtn.style.cssText = "border:none;background:#f8fafc;border-radius:8px;min-width:30px;min-height:30px;font-weight:700;cursor:pointer;";
  closeBtn.onclick = () => modal.remove();
  head.appendChild(title);
  head.appendChild(closeBtn);

  const previewRow = document.createElement("div");
  previewRow.style.cssText = "display:flex;align-items:center;gap:10px;";
  const previewThumb = document.createElement("div");
  const syncPreviewThumb = () => {
    previewThumb.className = `partner-item-thumb ${draftShape === "square" ? "shape-square" : "shape-circle"}`;
    previewThumb.style.width = "64px";
    previewThumb.style.height = "64px";
    if (draftImage) {
      previewThumb.innerHTML = `<img src="${draftImage}" alt="" style="width:100%;height:100%;object-fit:cover;" />`;
    } else {
      previewThumb.innerHTML = "";
    }
  };
  syncPreviewThumb();

  const photoBtn = document.createElement("button");
  photoBtn.type = "button";
  photoBtn.textContent = "Choose Photo";
  photoBtn.style.cssText = "padding:6px 12px;border-radius:8px;font-size:0.78rem;font-weight:700;cursor:pointer;";
  bindSoftToAccentButton(photoBtn);
  photoBtn.onclick = () => {
    pendingOwnerEditSlot = {
      type: "partnerItem",
      partnerIdx: idx,
      reopenPartnerModal: true,
      onPartnerPhotoCropped: (croppedUrl) => {
        draftImage = croppedUrl;
        syncPreviewThumb();
      }
    };
    fileInput.value = "";
    fileInput.click();
  };

  const removePhotoBtn = document.createElement("button");
  removePhotoBtn.type = "button";
  removePhotoBtn.textContent = "Remove Photo";
  removePhotoBtn.style.cssText = "padding:6px 10px;border:1px solid #fecaca;border-radius:8px;background:#fff5f5;color:#b91c1c;font-size:0.76rem;font-weight:700;cursor:pointer;";
  removePhotoBtn.onclick = () => {
    draftImage = "";
    syncPreviewThumb();
  };

  previewRow.appendChild(previewThumb);
  previewRow.appendChild(photoBtn);
  previewRow.appendChild(removePhotoBtn);

  const nameInp = document.createElement("input");
  nameInp.type = "text";
  nameInp.value = draftName;
  nameInp.placeholder = "Item Name";
  nameInp.style.cssText = "width:100%;padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.84rem;color:#111827;";

  const priceInp = document.createElement("input");
  priceInp.type = "text";
  priceInp.value = draftPriceText;
  priceInp.placeholder = "Price";
  priceInp.style.cssText = "width:100%;padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.84rem;color:#111827;";

  const shapeRow = document.createElement("div");
  shapeRow.style.cssText = "display:flex;gap:8px;";
  const circleBtn = document.createElement("button");
  circleBtn.type = "button";
  circleBtn.textContent = "Circle";
  circleBtn.style.cssText = "flex:1;padding:6px 10px;border-radius:8px;font-size:0.78rem;font-weight:700;cursor:pointer;";
  const squareBtn = document.createElement("button");
  squareBtn.type = "button";
  squareBtn.textContent = "Square";
  squareBtn.style.cssText = "flex:1;padding:6px 10px;border-radius:8px;font-size:0.78rem;font-weight:700;cursor:pointer;";
  const cCtrl = bindSoftToAccentButton(circleBtn, { isSelected: draftShape === "circle" });
  const sCtrl = bindSoftToAccentButton(squareBtn, { isSelected: draftShape === "square" });
  circleBtn.onclick = () => {
    draftShape = "circle";
    cCtrl.setSelected(true);
    sCtrl.setSelected(false);
    syncPreviewThumb();
  };
  squareBtn.onclick = () => {
    draftShape = "square";
    cCtrl.setSelected(false);
    sCtrl.setSelected(true);
    syncPreviewThumb();
  };
  shapeRow.appendChild(circleBtn);
  shapeRow.appendChild(squareBtn);

  const footer = document.createElement("div");
  footer.style.cssText = "display:flex;justify-content:flex-end;gap:8px;margin-top:4px;";
  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.textContent = "Apply";
  saveBtn.style.cssText = "padding:7px 16px;border-radius:8px;font-size:0.82rem;font-weight:800;cursor:pointer;";
  bindSoftToAccentButton(saveBtn);
  saveBtn.onclick = () => {
    const cleanPrice = (priceInp.value || "0").trim();
    const numMatch = cleanPrice.match(/(\d+(?:\.\d+)?)/);
    item.name = (nameInp.value || "").trim() || "Item";
    item.priceText = cleanPrice || "0";
    item.price = numMatch ? Number(numMatch[1]) : 0;
    item.image = draftImage;
    item.shape = draftShape;
    modal.remove();
    renderGroupedPartnerShopPopup(data);
  };
  footer.appendChild(saveBtn);

  card.appendChild(head);
  card.appendChild(previewRow);
  card.appendChild(nameInp);
  card.appendChild(priceInp);
  card.appendChild(shapeRow);
  card.appendChild(footer);
  modal.appendChild(card);
  document.body.appendChild(modal);
}

function renderGroupedPartnerShopPopup(data) {
  const curData = data || safeGetStoreDataRef();
  const modal = document.getElementById("bottomPartnerShopModal");
  if (!modal) return;
  if (!curData.partnerShopConfig || typeof curData.partnerShopConfig !== "object") {
    curData.partnerShopConfig = { title: "Other Shop Items", visibleCount: 20, items: [] };
  }
  const partnerCfg = curData.partnerShopConfig;
  const titleEl = document.getElementById("partnerShopModalTitle");
  const countTagEl = document.getElementById("partnerShopCountTag");
  const gridEl = document.getElementById("partnerShopMixedGrid");
  if (!gridEl) return;

  const maxLimit = typeof MAX_PARTNER_SHOP_ITEMS === "number" ? MAX_PARTNER_SHOP_ITEMS : 50;
  const rawCount = Number(partnerCfg.visibleCount);
  const count = Number.isFinite(rawCount) && rawCount > 0 ? Math.min(maxLimit, rawCount) : 6;
  ensurePartnerItemsSeeded(partnerCfg, count);
  const visibleItems = partnerCfg.items.slice(0, count);

  if (titleEl) titleEl.textContent = partnerCfg.title || "Other Shop Items";
  if (countTagEl) countTagEl.textContent = `${visibleItems.length} items`;

  gridEl.innerHTML = "";
  gridEl.style.display = "flex";
  gridEl.style.flexDirection = "column";
  gridEl.style.gap = "12px";

  const circles = visibleItems
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => item.shape !== "square");
  const squares = visibleItems
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => item.shape === "square");

  function buildCardsGrid(listArr, shapeClass) {
    const subGrid = document.createElement("div");
    subGrid.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:10px;";

    listArr.forEach(({ item, idx }) => {
      const card = document.createElement("div");
      card.className = "partner-item-card";
      card.style.position = "relative";

      const thumb = document.createElement("div");
      thumb.className = `partner-item-thumb ${shapeClass}`;
      if (item.image) {
        thumb.innerHTML = `<img src="${item.image}" alt="${item.name || "Item"}" />`;
      } else {
        thumb.innerHTML = "";
      }

      const itemNameText = item.name || "Item";
      const priceTextDisp = formatPartnerPriceDisplay(item);

      const nameEl = document.createElement("div");
      nameEl.className = "partner-item-name";
      nameEl.textContent = itemNameText;
      nameEl.title = itemNameText;

      const priceEl = document.createElement("div");
      priceEl.textContent = priceTextDisp;
      priceEl.style.cssText = "font-size:0.74rem;font-weight:700;color:var(--primary);line-height:1.1;";

      card.appendChild(thumb);
      card.appendChild(nameEl);
      card.appendChild(priceEl);

      if (OWNER_EDIT_MODE) {
        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "owner-inline-edit-btn";
        editBtn.textContent = "Edit";
        editBtn.style.cssText =
          `position:absolute;top:6px;right:6px;z-index:4;padding:2px 7px;border:1px solid ${SOFT_POPUP_BTN_BORDER};border-radius:5px;background:${SOFT_POPUP_BTN_BG};color:${SOFT_POPUP_BTN_TEXT};font-size:0.68rem;font-weight:700;cursor:pointer;`;
        editBtn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          openPartnerCardEditPopup(curData, item, idx);
        };
        card.appendChild(editBtn);
      }

      subGrid.appendChild(card);
    });

    return subGrid;
  }

  const circleGrid = buildCardsGrid(circles, "shape-circle");
  const squareGrid = buildCardsGrid(squares, "shape-square");

  if (OWNER_EDIT_MODE) {
    const swapBar = document.createElement("div");
    swapBar.style.cssText =
      "display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 8px;background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;";
    const swapLbl = document.createElement("span");
    swapLbl.textContent = partnerSwapSectionsOrder ? "Squares First" : "Circles First";
    swapLbl.style.cssText = "font-size:0.76rem;font-weight:800;color:#9a3412;";

    const swapBtn = document.createElement("button");
    swapBtn.type = "button";
    swapBtn.textContent = partnerSwapSectionsOrder ? "Circles First" : "Squares First";
    swapBtn.style.cssText =
      "padding:4px 10px;border-radius:8px;font-size:0.74rem;font-weight:800;cursor:pointer;";
    bindSoftToAccentButton(swapBtn);
    swapBtn.onclick = () => {
      partnerSwapSectionsOrder = !partnerSwapSectionsOrder;
      renderGroupedPartnerShopPopup(curData);
    };

    swapBar.appendChild(swapLbl);
    swapBar.appendChild(swapBtn);
    gridEl.appendChild(swapBar);
  }

  if (partnerSwapSectionsOrder) {
    gridEl.appendChild(squareGrid);
    gridEl.appendChild(circleGrid);
  } else {
    gridEl.appendChild(circleGrid);
    gridEl.appendChild(squareGrid);
  }
}

function openDockOptionEditPopup(data, dockCfg, optIdx) {
  removeDockOptionEditModalIfExists();
  if (!Array.isArray(dockCfg.options) || !dockCfg.options[optIdx]) return;
  const opt = dockCfg.options[optIdx];
  let draftLabel = opt.label || "";
  let draftIcon = opt.icon || "⭐";
  let draftEnabled = opt.enabled !== false;

  const modal = document.createElement("div");
  modal.id = "ownerDockOptionEditModal";
  modal.style.cssText =
    "position:fixed;inset:0;z-index:180;background:rgba(15,23,42,0.6);display:flex;align-items:flex-end;justify-content:center;padding:0;touch-action:none;";

  const card = document.createElement("div");
  card.style.cssText =
    "width:100%;max-width:480px;background:#ffffff;border-radius:16px 16px 0 0;padding:14px 16px 20px;box-shadow:0 -10px 30px rgba(15,23,42,0.28);display:flex;flex-direction:column;gap:10px;color:#111827;touch-action:pan-y;";
  lockBackgroundScrollOnBottomSheet(modal, card);

  const head = document.createElement("div");
  head.style.cssText = "display:flex;justify-content:space-between;align-items:center;padding-bottom:6px;border-bottom:1px solid #e2e8f0;";
  const title = document.createElement("span");
  title.textContent = optIdx === 0 ? "First Circle Option" : "Edit Option";
  title.style.cssText = "font-size:0.95rem;font-weight:800;color:#111827;";
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "X";
  closeBtn.style.cssText = "border:none;background:#f8fafc;border-radius:8px;min-width:30px;min-height:30px;font-weight:700;cursor:pointer;";
  closeBtn.onclick = () => modal.remove();
  head.appendChild(title);
  head.appendChild(closeBtn);

  const labelInp = document.createElement("input");
  labelInp.type = "text";
  labelInp.value = draftLabel;
  labelInp.placeholder = "Option Name";
  labelInp.style.cssText = "width:100%;padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.84rem;color:#111827;";

  const iconInp = document.createElement("input");
  iconInp.type = "text";
  iconInp.value = draftIcon;
  iconInp.placeholder = "Icon / Emoji";
  iconInp.style.cssText = "width:100%;padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.84rem;color:#111827;";

  const statusRow = document.createElement("div");
  statusRow.style.cssText = "display:flex;justify-content:space-between;align-items:center;";
  const statusLbl = document.createElement("span");
  statusLbl.textContent = optIdx === 0 ? "User Visibility" : "Status";
  statusLbl.style.cssText = "font-size:0.82rem;font-weight:700;color:#1e293b;";
  const statusBtn = document.createElement("button");
  statusBtn.type = "button";
  statusBtn.style.cssText = "min-width:74px;padding:4px 10px;border-radius:8px;font-size:0.76rem;font-weight:800;cursor:pointer;";
  const syncStatusBtn = () => {
    statusBtn.textContent = draftEnabled ? "ON" : "OFF";
    if (draftEnabled) setButtonActiveAccentStyle(statusBtn);
    else setButtonSoftIdleStyle(statusBtn);
  };
  statusBtn.onclick = () => {
    draftEnabled = !draftEnabled;
    syncStatusBtn();
  };
  syncStatusBtn();
  statusRow.appendChild(statusLbl);
  statusRow.appendChild(statusBtn);

  const footer = document.createElement("div");
  footer.style.cssText = "display:flex;justify-content:flex-end;gap:8px;margin-top:4px;";
  const applyBtn = document.createElement("button");
  applyBtn.type = "button";
  applyBtn.textContent = "Apply";
  applyBtn.style.cssText = "padding:7px 16px;border-radius:8px;font-size:0.82rem;font-weight:800;cursor:pointer;";
  bindSoftToAccentButton(applyBtn);
  applyBtn.onclick = () => {
    opt.label = (labelInp.value || "").trim();
    opt.icon = (iconInp.value || "").trim() || "⭐";
    opt.enabled = draftEnabled;
    modal.remove();
    renderSections();
    attachOwnerStoreEditHandlers();
  };
  footer.appendChild(applyBtn);

  card.appendChild(head);
  card.appendChild(labelInp);
  card.appendChild(iconInp);
  card.appendChild(statusRow);
  card.appendChild(footer);
  modal.appendChild(card);
  document.body.appendChild(modal);
}

function syncFirstBottomCircleVisibility(data) {
  const dockCfg = data && data.bottomDockConfig;
  if (!dockCfg || !Array.isArray(dockCfg.options)) return;
  const firstOpt = dockCfg.options[0];
  const firstBtn = document.querySelector("#bottomDockOptionsRow .dock-circle-btn[data-dock-index='0']");
  if (!firstBtn || !firstOpt) return;
  if (firstOpt.enabled === false && !OWNER_EDIT_MODE) {
    firstBtn.style.setProperty("display", "none", "important");
  } else {
    firstBtn.style.removeProperty("display");
    firstBtn.style.opacity = firstOpt.enabled === false && OWNER_EDIT_MODE ? "0.45" : "1";
  }
}

function syncTopProfileBoxMode(data) {
  const curData = data || safeGetStoreDataRef();
  const topBoxCfg = curData.topProfileBoxConfig || {
    mode: "profile",
    item: { id: "top-profile-item", name: "Item", price: 0, priceText: "0", img: "" }
  };
  const topProfileBox = document.querySelector("#sectionsContainer .mini-box.user-photo-only-box");
  if (!topProfileBox) return;

  if (topBoxCfg.mode === "item") {
    const itemObj = topBoxCfg.item || { id: "top-profile-item", name: "Item", price: 0, priceText: "0", img: "" };
    const priceDisp = typeof formatItemPriceDisplay === "function"
      ? formatItemPriceDisplay(itemObj)
      : `₹${itemObj.price || 0}`;
    topProfileBox.classList.remove("has-photo");
    topProfileBox.style.padding = "0";
    topProfileBox.innerHTML = `
      ${itemObj.img ? `<img src="${itemObj.img}" alt="${itemObj.name || "Item"}" style="width:100%;height:74px;object-fit:cover;display:block;" />` : `<div style="width:100%;height:74px;background:#e5e7eb;"></div>`}
      <div class="mini-box-body" style="padding:6px;text-align:left;width:100%;">
        <div class="mini-box-name">${itemObj.name || "Item"}</div>
        <div class="mini-box-price">${priceDisp}</div>
      </div>
    `;
    topProfileBox.onclick = () => {
      if (OWNER_EDIT_MODE) return;
      if (typeof openOrderModal === "function") {
        const sec0 = curData.sections && curData.sections[0];
        if (sec0 && Array.isArray(sec0.items) && !sec0.items.some((i) => i.id === itemObj.id)) {
          sec0.items.push(itemObj);
        }
        openOrderModal(0, itemObj.id);
      }
    };
  }
}

function patchStorePopupsAndTopProfileForOwner(data) {
  const curData = data || safeGetStoreDataRef();

  if (typeof window.handleBottomDockOptionClick === "function" && !window.__ownerDockProfilePatched) {
    window.__ownerDockProfilePatched = true;
    const origDockHandler = window.handleBottomDockOptionClick;
    window.handleBottomDockOptionClick = function (optionKey, optionObj) {
      if (optionKey === "userHub" || optionKey === "profile") {
        if (typeof openRegistrationPopup === "function") {
          openRegistrationPopup();
          return;
        }
      }
      return origDockHandler.call(this, optionKey, optionObj);
    };
  }

  if (typeof window.openBottomPartnerShopModal === "function" && !window.__ownerPartnerGroupedPatched) {
    window.__ownerPartnerGroupedPatched = true;
    const origPartnerOpen = window.openBottomPartnerShopModal;
    window.openBottomPartnerShopModal = function () {
      origPartnerOpen.call(this);
      renderGroupedPartnerShopPopup(safeGetStoreDataRef());
    };
  }

  if (typeof window.renderBottomDockBar === "function" && !window.__ownerRenderDockPatched) {
    window.__ownerRenderDockPatched = true;
    const origRenderDock = window.renderBottomDockBar;
    window.renderBottomDockBar = function () {
      const res = origRenderDock.apply(this, arguments);
      if (OWNER_EDIT_MODE && document.body.getAttribute("data-page") !== "owner") {
        attachBottomDockOwnerControls(safeGetStoreDataRef());
      } else {
        syncFirstBottomCircleVisibility(safeGetStoreDataRef());
      }
      return res;
    };
  }

  if (curData.themeMode === "dark" || curData.themeMode === "light") {
    applyThemeModeClass(curData.themeMode);
  }

  syncFirstBottomCircleVisibility(curData);
  syncTopProfileBoxMode(curData);
}

// 1. TOP OPTIONS POPUP (opens from bottom, holds Payment, Address, Time, Days, Services & Auth choices)
function openTopStoreOptionsModal() {
  removeTopStoreOptionsModalIfExists();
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
    "position:fixed;inset:0;z-index:165;background:rgba(15,23,42,0.58);display:flex;align-items:flex-end;justify-content:center;padding:0;touch-action:none;";

  const card = document.createElement("div");
  card.style.cssText =
    "width:100%;max-width:480px;max-height:76vh;overflow-y:auto;background:#ffffff;border-radius:16px 16px 0 0;padding:14px 16px 20px;box-shadow:0 -10px 30px rgba(15,23,42,0.28);display:flex;flex-direction:column;gap:12px;color:#111827;touch-action:pan-y;";
  lockBackgroundScrollOnBottomSheet(modal, card);

  const header = document.createElement("div");
  header.style.cssText =
    "display:flex;justify-content:space-between;align-items:center;padding-bottom:8px;border-bottom:1px solid #e2e8f0;";

  const title = document.createElement("span");
  title.textContent = "Store Options";
  title.style.cssText = "font-size:0.98rem;font-weight:800;color:#111827;";

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "X";
  closeBtn.style.cssText =
    "border:none;background:#f8fafc;border-radius:8px;min-width:32px;min-height:32px;font-weight:700;color:#334155;cursor:pointer;";
  closeBtn.onclick = () => modal.remove();

  header.appendChild(title);
  header.appendChild(closeBtn);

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

  const servicesBox = document.createElement("div");
  servicesBox.style.cssText =
    "border:1px solid #e2e8f0;background:#f8fafc;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:8px;";

  const servicesHead = document.createElement("span");
  servicesHead.textContent = "Services & Keys (ON / OFF & Edit)";
  servicesHead.style.cssText = `font-size:0.86rem;font-weight:800;color:${SOFT_POPUP_BTN_TEXT};`;
  servicesBox.appendChild(servicesHead);

  const serviceLabels = {
    locationService: "Location Service",
    otpSms: "OTP / SMS",
    whatsapp: "WhatsApp",
    email: "Email",
    googleAd: "Google Ad",
    otherAd: "Other Ad",
    dataStorage: "Data Storage",
    liveService: "Live Service",
    payment: "Payment Gateway"
  };

  const existingOverride = data.clientServicesOverride && typeof data.clientServicesOverride === "object"
    ? data.clientServicesOverride
    : {};
  const draftServices = {};
  const serviceInputRefs = {};

  if (typeof CLIENT_SERVICES_CONFIG === "object" && CLIENT_SERVICES_CONFIG) {
    Object.keys(CLIENT_SERVICES_CONFIG).forEach((svcName) => {
      const baseCfg = CLIENT_SERVICES_CONFIG[svcName] || {};
      const ovCfg = existingOverride[svcName] || {};
      const curState = typeof getServiceConfig === "function"
        ? getServiceConfig(svcName).config
        : { ...baseCfg, ...ovCfg };

      draftServices[svcName] = {
        enabled: typeof ovCfg.enabled === "boolean" ? ovCfg.enabled : Boolean(baseCfg.enabled)
      };
      serviceInputRefs[svcName] = {};

      const svcCard = document.createElement("div");
      svcCard.style.cssText =
        "border:1px solid #e2e8f0;background:#ffffff;border-radius:10px;padding:8px 10px;display:flex;flex-direction:column;gap:6px;";

      const topRow = document.createElement("div");
      topRow.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;";

      const lbl = document.createElement("span");
      lbl.textContent = serviceLabels[svcName] || svcName;
      lbl.style.cssText = "font-size:0.82rem;font-weight:700;color:#1e293b;";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.style.cssText =
        "min-width:74px;padding:5px 10px;border-radius:8px;font-size:0.76rem;font-weight:800;cursor:pointer;";

      const syncSvcBtn = () => {
        const on = Boolean(draftServices[svcName].enabled);
        btn.textContent = on ? "Keep (ON)" : "Off";
        if (on) setButtonActiveAccentStyle(btn);
        else setButtonSoftIdleStyle(btn);
      };

      btn.onclick = () => {
        draftServices[svcName].enabled = !draftServices[svcName].enabled;
        syncSvcBtn();
      };

      syncSvcBtn();
      topRow.appendChild(lbl);
      topRow.appendChild(btn);
      svcCard.appendChild(topRow);

      Object.keys(baseCfg).forEach((fieldKey) => {
        if (fieldKey === "enabled") return;
        const inp = document.createElement("input");
        inp.type = "text";
        inp.value = curState[fieldKey] || "";
        inp.placeholder = `${serviceLabels[svcName] || svcName} - ${fieldKey}`;
        inp.style.cssText =
          "width:100%;min-height:30px;padding:4px 8px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.76rem;color:#111827;box-sizing:border-box;";
        serviceInputRefs[svcName][fieldKey] = inp;
        svcCard.appendChild(inp);
      });

      servicesBox.appendChild(svcCard);
    });
  }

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

    const nextOverrides = {};
    Object.keys(draftServices).forEach((svcName) => {
      nextOverrides[svcName] = {
        enabled: Boolean(draftServices[svcName].enabled)
      };
      const refs = serviceInputRefs[svcName] || {};
      Object.keys(refs).forEach((fKey) => {
        nextOverrides[svcName][fKey] = (refs[fKey].value || "").trim();
      });
    });
    data.clientServicesOverride = nextOverrides;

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
    if (typeof saveData === "function") {
      saveData();
    }
    if (typeof window.renderUserCheckoutOptionsOnStorePage === "function") {
      window.renderUserCheckoutOptionsOnStorePage();
    }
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
  card.appendChild(servicesBox);
  card.appendChild(authBox);
  card.appendChild(footer);
  modal.appendChild(card);
  document.body.appendChild(modal);
}

// 2. SEPARATE BOTTOM "MORE OPTIONS" POPUP (only bottom dock circles count + Message, Contact, Dark/Light Mode, Photo Complaint)
function openBottomDockMoreOptionsModal() {
  removeBottomMoreOptionsModalIfExists();
  const data = safeGetStoreDataRef();

  const dockCur = data.bottomDockConfig || {
    enabled: true,
    optionCount: 4,
    options: []
  };
  let dockEnabledFlag = Boolean(dockCur.enabled);
  let dockOptionCountVal = Math.max(0, Math.min(6, Number(dockCur.optionCount ?? 4)));
  const dockOptionsDraft = Array.isArray(dockCur.options)
    ? JSON.parse(JSON.stringify(dockCur.options))
    : [];

  const settingsCur = data.storeSettingsConfig && typeof data.storeSettingsConfig === "object"
    ? data.storeSettingsConfig
    : {};
  let messageEnabled = settingsCur.messageEnabled !== undefined ? Boolean(settingsCur.messageEnabled) : true;
  let contactEnabled = settingsCur.contactEnabled !== undefined ? Boolean(settingsCur.contactEnabled) : true;
  let photoComplaintEnabled = settingsCur.photoComplaintEnabled !== undefined ? Boolean(settingsCur.photoComplaintEnabled) : true;
  let draftThemeMode = data.themeMode === "dark" ? "dark" : "light";

  const modal = document.createElement("div");
  modal.id = "ownerBottomMoreOptionsModal";
  modal.style.cssText =
    "position:fixed;inset:0;z-index:170;background:rgba(15,23,42,0.58);display:flex;align-items:flex-end;justify-content:center;padding:0;touch-action:none;";

  const card = document.createElement("div");
  card.style.cssText =
    "width:100%;max-width:480px;max-height:76vh;overflow-y:auto;background:#ffffff;border-radius:16px 16px 0 0;padding:14px 16px 20px;box-shadow:0 -10px 30px rgba(15,23,42,0.28);display:flex;flex-direction:column;gap:12px;color:#111827;touch-action:pan-y;";
  lockBackgroundScrollOnBottomSheet(modal, card);

  const header = document.createElement("div");
  header.style.cssText =
    "display:flex;justify-content:space-between;align-items:center;padding-bottom:8px;border-bottom:1px solid #e2e8f0;";
  const title = document.createElement("span");
  title.textContent = "Bottom More Options";
  title.style.cssText = "font-size:0.98rem;font-weight:800;color:#111827;";
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "X";
  closeBtn.style.cssText =
    "border:none;background:#f8fafc;border-radius:8px;min-width:32px;min-height:32px;font-weight:700;color:#334155;cursor:pointer;";
  closeBtn.onclick = () => modal.remove();
  header.appendChild(title);
  header.appendChild(closeBtn);

  const dockBox = document.createElement("div");
  dockBox.style.cssText =
    "border:1px solid #e2e8f0;background:#f8fafc;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:8px;";
  const dockHead = document.createElement("div");
  dockHead.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;";
  const dockTitle = document.createElement("span");
  dockTitle.textContent = "Bottom Bar";
  dockTitle.style.cssText = `font-size:0.86rem;font-weight:800;color:${SOFT_POPUP_BTN_TEXT};`;
  const dockToggleBtn = document.createElement("button");
  dockToggleBtn.type = "button";
  dockToggleBtn.style.cssText =
    "min-width:74px;padding:5px 10px;border-radius:8px;font-size:0.76rem;font-weight:800;cursor:pointer;";
  const syncDockToggleBtn = () => {
    dockToggleBtn.textContent = dockEnabledFlag ? "ON" : "OFF";
    if (dockEnabledFlag) setButtonActiveAccentStyle(dockToggleBtn);
    else setButtonSoftIdleStyle(dockToggleBtn);
  };
  dockToggleBtn.onclick = () => {
    dockEnabledFlag = !dockEnabledFlag;
    syncDockToggleBtn();
  };
  syncDockToggleBtn();
  dockHead.appendChild(dockTitle);
  dockHead.appendChild(dockToggleBtn);
  dockBox.appendChild(dockHead);

  const countControlRow = document.createElement("div");
  countControlRow.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;";
  const countLbl = document.createElement("span");
  countLbl.textContent = `Circles Count: ${dockOptionCountVal} / 6`;
  countLbl.style.cssText = "font-size:0.78rem;font-weight:700;color:#334155;";
  const countBtnGroup = document.createElement("div");
  countBtnGroup.style.cssText = "display:flex;gap:6px;align-items:center;";
  const minusOptBtn = document.createElement("button");
  minusOptBtn.type = "button";
  minusOptBtn.textContent = "-";
  minusOptBtn.style.cssText =
    "width:30px;height:30px;border-radius:8px;border:1px solid #cbd5e1;background:#ffffff;font-weight:800;cursor:pointer;";
  const plusOptBtn = document.createElement("button");
  plusOptBtn.type = "button";
  plusOptBtn.textContent = "+";
  plusOptBtn.style.cssText =
    "width:30px;height:30px;border-radius:8px;border:1px solid #cbd5e1;background:#ffffff;font-weight:800;cursor:pointer;";
  const syncDockCountText = () => {
    countLbl.textContent = `Circles Count: ${dockOptionCountVal} / 6`;
  };
  minusOptBtn.onclick = () => {
    dockOptionCountVal = Math.max(0, dockOptionCountVal - 1);
    syncDockCountText();
  };
  plusOptBtn.onclick = () => {
    if (dockOptionCountVal >= 6) return;
    while (dockOptionsDraft.length <= dockOptionCountVal) {
      const n = dockOptionsDraft.length + 1;
      dockOptionsDraft.push({
        id: `custom${n}`,
        key: `custom${n}`,
        label: `Option ${n}`,
        icon: "⭐",
        enabled: true
      });
    }
    dockOptionCountVal = Math.min(6, dockOptionCountVal + 1);
    syncDockCountText();
  };
  countBtnGroup.appendChild(minusOptBtn);
  countBtnGroup.appendChild(plusOptBtn);
  countControlRow.appendChild(countLbl);
  countControlRow.appendChild(countBtnGroup);
  dockBox.appendChild(countControlRow);

  const extraSettingsBox = document.createElement("div");
  extraSettingsBox.style.cssText =
    "border:1px solid #e2e8f0;background:#f8fafc;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:8px;";
  const extraSettingsHead = document.createElement("span");
  extraSettingsHead.textContent = "Settings";
  extraSettingsHead.style.cssText = `font-size:0.86rem;font-weight:800;color:${SOFT_POPUP_BTN_TEXT};`;
  extraSettingsBox.appendChild(extraSettingsHead);

  function addSimpleToggleRow(labelTxt, getVal, setVal) {
    const row = document.createElement("div");
    row.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;";
    const lbl = document.createElement("span");
    lbl.textContent = labelTxt;
    lbl.style.cssText = "font-size:0.8rem;font-weight:700;color:#1e293b;";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.style.cssText = "min-width:74px;padding:4px 10px;border-radius:8px;font-size:0.74rem;font-weight:800;cursor:pointer;";
    const sync = () => {
      const on = Boolean(getVal());
      btn.textContent = on ? "ON" : "OFF";
      if (on) setButtonActiveAccentStyle(btn);
      else setButtonSoftIdleStyle(btn);
    };
    btn.onclick = () => {
      setVal(!getVal());
      sync();
    };
    sync();
    row.appendChild(lbl);
    row.appendChild(btn);
    extraSettingsBox.appendChild(row);
  }

  addSimpleToggleRow("Message", () => messageEnabled, (v) => { messageEnabled = v; });
  addSimpleToggleRow("Contact", () => contactEnabled, (v) => { contactEnabled = v; });
  addSimpleToggleRow("Photo Complaint", () => photoComplaintEnabled, (v) => { photoComplaintEnabled = v; });

  const modeRow = document.createElement("div");
  modeRow.style.cssText = "display:flex;gap:8px;padding-top:4px;";
  const lightBtn = document.createElement("button");
  lightBtn.type = "button";
  lightBtn.textContent = "Light Mode";
  lightBtn.style.cssText = "flex:1;padding:6px 10px;border-radius:8px;font-size:0.76rem;font-weight:800;cursor:pointer;";
  const darkBtn = document.createElement("button");
  darkBtn.type = "button";
  darkBtn.textContent = "Dark Mode";
  darkBtn.style.cssText = "flex:1;padding:6px 10px;border-radius:8px;font-size:0.76rem;font-weight:800;cursor:pointer;";
  const lCtrl = bindSoftToAccentButton(lightBtn, { isSelected: draftThemeMode === "light" });
  const dCtrl = bindSoftToAccentButton(darkBtn, { isSelected: draftThemeMode === "dark" });
  lightBtn.onclick = () => {
    draftThemeMode = "light";
    lCtrl.setSelected(true);
    dCtrl.setSelected(false);
    applyThemeModeClass("light");
  };
  darkBtn.onclick = () => {
    draftThemeMode = "dark";
    lCtrl.setSelected(false);
    dCtrl.setSelected(true);
    applyThemeModeClass("dark");
  };
  modeRow.appendChild(lightBtn);
  modeRow.appendChild(darkBtn);
  extraSettingsBox.appendChild(modeRow);

  const footer = document.createElement("div");
  footer.style.cssText = "display:flex;justify-content:flex-end;gap:8px;margin-top:4px;";
  const applyBtn = document.createElement("button");
  applyBtn.type = "button";
  applyBtn.textContent = "Apply";
  applyBtn.style.cssText =
    "padding:8px 16px;border-radius:10px;font-size:0.84rem;font-weight:800;cursor:pointer;";
  applyBtn.onclick = () => {
    data.bottomDockConfig = {
      enabled: dockEnabledFlag,
      optionCount: Math.max(0, Math.min(6, dockOptionCountVal)),
      options: dockOptionsDraft
    };
    data.storeSettingsConfig = {
      ...settingsCur,
      messageEnabled,
      contactEnabled,
      photoComplaintEnabled
    };
    data.themeMode = draftThemeMode;
    applyThemeModeClass(draftThemeMode);

    if (typeof renderBottomDockBar === "function") {
      renderBottomDockBar();
    }
    if (typeof saveData === "function") {
      saveData();
    }
    modal.remove();
    attachOwnerStoreEditHandlers();
  };
  bindSoftToAccentButton(applyBtn);
  footer.appendChild(applyBtn);

  card.appendChild(header);
  card.appendChild(dockBox);
  card.appendChild(extraSettingsBox);
  card.appendChild(footer);
  modal.appendChild(card);
  document.body.appendChild(modal);
}

function attachBottomDockOwnerControls(data) {
  const curData = data || safeGetStoreDataRef();
  removeBottomDockEditorBarIfExists();

  if (!curData.bottomDockConfig || typeof curData.bottomDockConfig !== "object") {
    curData.bottomDockConfig = { enabled: true, optionCount: 4, options: [] };
  }
  const dockCfg = curData.bottomDockConfig;
  if (!Array.isArray(dockCfg.options)) dockCfg.options = [];
  const isDockOn = dockCfg.enabled !== false;
  const curCount = Math.max(0, Math.min(6, Number(dockCfg.optionCount ?? 4)));
  dockCfg.optionCount = curCount;

  const dockEl = document.getElementById("storeBottomDock");
  if (dockEl) {
    dockEl.classList.remove("collapsed");
    dockEl.classList.remove("hidden-by-owner");
    dockEl.style.display = isDockOn ? "" : "none";
  }

  const circleBtns = document.querySelectorAll("#bottomDockOptionsRow .dock-circle-btn");
  circleBtns.forEach((btn, idx) => {
    const existingEditBtn = btn.querySelector(".owner-dock-circle-edit-btn");
    if (existingEditBtn) existingEditBtn.remove();

    const editTagBtn = document.createElement("button");
    editTagBtn.type = "button";
    editTagBtn.className = "owner-dock-circle-edit-btn";
    editTagBtn.textContent = "Edit";
    editTagBtn.style.cssText =
      "margin-top:2px;padding:1px 6px;border-radius:6px;font-size:0.62rem;font-weight:800;cursor:pointer;";
    bindSoftToAccentButton(editTagBtn);
    editTagBtn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      openDockOptionEditPopup(curData, dockCfg, idx);
    };
    btn.appendChild(editTagBtn);
  });

  const ctrlStrip = document.createElement("div");
  ctrlStrip.id = "ownerBottomDockEditorBar";
  ctrlStrip.style.cssText =
    "position:fixed;left:0;right:0;bottom:0;z-index:95;background:#ffffff;border-top:2px solid #fdba74;box-shadow:0 -4px 16px rgba(15,23,42,0.14);display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 10px;";

  const toggleOnOffBtn = document.createElement("button");
  toggleOnOffBtn.type = "button";
  toggleOnOffBtn.textContent = isDockOn ? "Bottom: ON" : "Bottom: OFF";
  toggleOnOffBtn.style.cssText =
    "padding:4px 9px;border-radius:8px;font-size:0.72rem;font-weight:800;cursor:pointer;";
  if (isDockOn) setButtonActiveAccentStyle(toggleOnOffBtn);
  else setButtonSoftIdleStyle(toggleOnOffBtn);
  toggleOnOffBtn.onclick = (e) => {
    e.stopPropagation();
    dockCfg.enabled = !isDockOn;
    if (typeof renderBottomDockBar === "function") {
      renderBottomDockBar();
    }
    attachBottomDockOwnerControls(curData);
  };

  const moreOptsBtn = document.createElement("button");
  moreOptsBtn.type = "button";
  moreOptsBtn.textContent = "More Options";
  moreOptsBtn.style.cssText =
    "padding:4px 10px;border-radius:8px;font-size:0.72rem;font-weight:800;cursor:pointer;";
  bindSoftToAccentButton(moreOptsBtn);
  moreOptsBtn.onclick = (e) => {
    e.stopPropagation();
    openBottomDockMoreOptionsModal();
  };

  ctrlStrip.appendChild(toggleOnOffBtn);
  ctrlStrip.appendChild(moreOptsBtn);
  document.body.appendChild(ctrlStrip);

  if (dockEl && isDockOn) {
    dockEl.style.bottom = "42px";
  } else if (dockEl) {
    dockEl.style.bottom = "0px";
  }
}

function openOwnerStoreEditView() {
  window.location.href = "index.html?ownerEdit=1";
}

function syncCoverOnlyEditState() {
  if (typeof renderHeader === "function") {
    renderHeader();
  }
  const coverWrap = document.querySelector(".cover-wrapper");
  if (coverWrap) {
    coverWrap.style.position = "relative";
    coverWrap.style.overflow = "hidden";
    ensureCoverTitleAtBottom(coverWrap);
  }
}

function applyDraftThemeColor(hexColor) {
  const data = getWorkingStoreData();
  if (!hexColor) return;
  data.themeColor = hexColor;
  document.documentElement.style.setProperty("--primary", hexColor);
  if (typeof syncStripBarCornerDesign === "function") {
    syncStripBarCornerDesign();
  }
}

function openStandaloneColorPicker(initialColor, onChooseColor, onCancelRestore, options = {}) {
  removeCustomPickerIfExists();
  const previousColor = initialColor || getEditorFixedColor();
  let hue = 0;
  let sat = 0.85;
  let val = 0.85;

  const modal = document.createElement("div");
  modal.id = "ownerCustomColorPickerModal";
  modal.style.cssText =
    "position:fixed;inset:0;z-index:160;background:rgba(15,23,42,0.55);display:flex;align-items:flex-end;justify-content:center;padding:0;touch-action:none;";

  const card = document.createElement("div");
  card.style.cssText =
    "width:100%;max-width:480px;background:#ffffff;border-radius:16px 16px 0 0;overflow:hidden;box-shadow:0 -10px 30px rgba(15,23,42,0.28);touch-action:pan-y;";
  lockBackgroundScrollOnBottomSheet(modal, card);

  const header = document.createElement("div");
  header.style.cssText =
    "display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid #e2e8f0;gap:10px;";

  const leftHead = document.createElement("div");
  leftHead.style.cssText = "display:flex;align-items:center;gap:10px;flex-wrap:wrap;";

  const title = document.createElement("span");
  title.textContent = "Color Picker";
  title.style.cssText = "font-size:1.05rem;font-weight:700;color:#111827;";

  const colorNameBadge = document.createElement("span");
  colorNameBadge.textContent = "Red";
  colorNameBadge.style.cssText =
    "font-size:0.82rem;font-weight:700;padding:3px 10px;border-radius:999px;background:#f8fafc;border:1px solid #e2e8f0;color:#111827;";

  leftHead.appendChild(title);
  leftHead.appendChild(colorNameBadge);

  const closeModalAndRestore = () => {
    if (typeof onCancelRestore === "function") {
      onCancelRestore(previousColor);
    }
    modal.remove();
  };

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "X";
  closeBtn.style.cssText =
    "border:none;background:transparent;font-size:1.05rem;font-weight:700;color:#475569;cursor:pointer;padding:6px 10px;min-width:36px;min-height:36px;";
  closeBtn.onclick = closeModalAndRestore;

  header.appendChild(leftHead);
  header.appendChild(closeBtn);

  const body = document.createElement("div");
  body.style.cssText = "display:flex;height:190px;width:100%;";

  const leftSwatch = document.createElement("div");
  leftSwatch.style.cssText = `flex:0 0 36%;background:${previousColor};`;

  const shadeArea = document.createElement("div");
  shadeArea.style.cssText =
    "position:relative;flex:1;touch-action:none;cursor:crosshair;overflow:hidden;";

  const satOverlay = document.createElement("div");
  satOverlay.style.cssText =
    "position:absolute;inset:0;background:linear-gradient(to right,#ffffff,rgba(255,255,255,0));";

  const valOverlay = document.createElement("div");
  valOverlay.style.cssText =
    "position:absolute;inset:0;background:linear-gradient(to top,#000000,rgba(0,0,0,0));";

  const thumbRing = document.createElement("div");
  thumbRing.style.cssText =
    "position:absolute;width:26px;height:26px;border:3px solid #ffffff;border-radius:50%;box-shadow:0 0 4px rgba(0,0,0,0.65);transform:translate(-50%,-50%);pointer-events:none;left:85%;top:15%;";

  shadeArea.appendChild(satOverlay);
  shadeArea.appendChild(valOverlay);
  shadeArea.appendChild(thumbRing);

  body.appendChild(leftSwatch);
  body.appendChild(shadeArea);

  const sliderWrap = document.createElement("div");
  sliderWrap.style.cssText = "padding:16px;background:#ffffff;";

  const hueTrackWrap = document.createElement("div");
  hueTrackWrap.style.cssText =
    "position:relative;height:16px;border-radius:999px;background:linear-gradient(to right,#ff0000,#ffff00,#00ff00,#00ffff,#0000ff,#ff00ff,#ff0000);touch-action:none;cursor:pointer;";

  const hueKnob = document.createElement("div");
  hueKnob.style.cssText =
    "position:absolute;top:50%;left:0%;width:26px;height:26px;border-radius:50%;background:#ff0000;border:2px solid #ffffff;box-shadow:0 1px 5px rgba(0,0,0,0.45);transform:translate(-50%,-50%);pointer-events:none;";

  hueTrackWrap.appendChild(hueKnob);

  const footer = document.createElement("div");
  footer.style.cssText =
    "display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:14px;flex-wrap:wrap;";

  const selectedNameText = document.createElement("span");
  selectedNameText.style.cssText = "font-size:0.9rem;font-weight:700;color:#111827;";

  const btnGroup = document.createElement("div");
  btnGroup.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;";

  const applyBtn = document.createElement("button");
  applyBtn.type = "button";
  applyBtn.textContent = options.applyLabel || "Apply";
  applyBtn.style.cssText =
    "padding:9px 16px;min-height:40px;border-radius:8px;font-weight:700;cursor:pointer;";

  let applyAllBtn = null;
  if (typeof options.onApplyAll === "function") {
    applyAllBtn = document.createElement("button");
    applyAllBtn.type = "button";
    applyAllBtn.textContent = options.applyAllLabel || "Apply to All";
    applyAllBtn.style.cssText =
      "padding:9px 14px;min-height:40px;border-radius:8px;font-weight:700;cursor:pointer;";
  }

  function syncColorUI() {
    const pureHueHex = hsvToHex(hue, 1, 1);
    shadeArea.style.background = pureHueHex;
    hueKnob.style.left = `${(hue / 360) * 100}%`;
    hueKnob.style.background = pureHueHex;

    const chosenHex = hsvToHex(hue, sat, val);
    const cname = getColorNameFromHsv(hue, sat, val);
    leftSwatch.style.background = chosenHex;
    thumbRing.style.left = `${sat * 100}%`;
    thumbRing.style.top = `${(1 - val) * 100}%`;
    colorNameBadge.textContent = cname;
    selectedNameText.textContent = cname;
    return chosenHex;
  }

  function updateShadeFromPointer(clientX, clientY) {
    const rect = shadeArea.getBoundingClientRect();
    const x = Math.min(Math.max(0, clientX - rect.left), rect.width || 1);
    const y = Math.min(Math.max(0, clientY - rect.top), rect.height || 1);
    sat = rect.width ? x / rect.width : 0.85;
    val = rect.height ? 1 - y / rect.height : 0.85;
    const hex = syncColorUI();
    if (typeof onChooseColor === "function") onChooseColor(hex, false);
  }

  function updateHueFromPointer(clientX) {
    const rect = hueTrackWrap.getBoundingClientRect();
    const x = Math.min(Math.max(0, clientX - rect.left), rect.width || 1);
    hue = rect.width ? (x / rect.width) * 360 : 0;
    const hex = syncColorUI();
    if (typeof onChooseColor === "function") onChooseColor(hex, false);
  }

  let draggingShade = false;
  shadeArea.addEventListener("pointerdown", (e) => {
    draggingShade = true;
    shadeArea.setPointerCapture(e.pointerId);
    updateShadeFromPointer(e.clientX, e.clientY);
  });
  shadeArea.addEventListener("pointermove", (e) => {
    if (draggingShade) updateShadeFromPointer(e.clientX, e.clientY);
  });
  shadeArea.addEventListener("pointerup", () => {
    draggingShade = false;
  });

  let draggingHue = false;
  hueTrackWrap.addEventListener("pointerdown", (e) => {
    draggingHue = true;
    hueTrackWrap.setPointerCapture(e.pointerId);
    updateHueFromPointer(e.clientX);
  });
  hueTrackWrap.addEventListener("pointermove", (e) => {
    if (draggingHue) updateHueFromPointer(e.clientX);
  });
  hueTrackWrap.addEventListener("pointerup", () => {
    draggingHue = false;
  });

  applyBtn.onclick = () => {
    const finalHex = syncColorUI();
    if (typeof onChooseColor === "function") onChooseColor(finalHex, true);
    modal.remove();
  };

  if (applyAllBtn) {
    applyAllBtn.onclick = () => {
      const finalHex = syncColorUI();
      options.onApplyAll(finalHex);
      modal.remove();
    };
  }

  bindSoftToAccentButton(applyBtn);
  if (applyAllBtn) bindSoftToAccentButton(applyAllBtn);

  sliderWrap.appendChild(hueTrackWrap);
  btnGroup.appendChild(applyBtn);
  if (applyAllBtn) btnGroup.appendChild(applyAllBtn);
  footer.appendChild(selectedNameText);
  footer.appendChild(btnGroup);
  sliderWrap.appendChild(footer);

  card.appendChild(header);
  card.appendChild(body);
  card.appendChild(sliderWrap);
  modal.appendChild(card);
  document.body.appendChild(modal);

  syncColorUI();
}

function openCustomColourPickerModal() {
  const data = getWorkingStoreData();
  const previousColor = data.themeColor || getEditorFixedColor();
  openStandaloneColorPicker(
    previousColor,
    (hex, isFinal) => {
      applyDraftThemeColor(hex);
      if (isFinal) attachOwnerStoreEditHandlers();
    },
    (restoreHex) => {
      applyDraftThemeColor(restoreHex);
    }
  );
}

function createBlueKnobSlider(min, max, step, initialVal, onValueChange) {
  const minNum = Number(min);
  const maxNum = Number(max);
  const stepNum = Number(step) || 1;
  const knobColor = getEditorFixedColor();
  const knobSize = 26;

  const container = document.createElement("div");
  container.style.cssText =
    `position:relative;width:100%;height:${knobSize + 8}px;display:flex;align-items:center;user-select:none;-webkit-user-select:none;`;

  const trackLine = document.createElement("div");
  trackLine.style.cssText =
    "position:relative;width:100%;height:7px;border-radius:999px;background:#e2e8f0;overflow:hidden;pointer-events:none;";

  const activeFill = document.createElement("div");
  activeFill.style.cssText =
    `position:absolute;left:0;top:0;bottom:0;width:0%;background:${knobColor};border-radius:999px;`;
  trackLine.appendChild(activeFill);

  const knob = document.createElement("button");
  knob.type = "button";
  knob.setAttribute("aria-label", "Adjust slider");
  knob.style.cssText =
    `position:absolute;top:50%;left:0%;width:${knobSize}px;height:${knobSize}px;border-radius:50%;background:${knobColor};border:3px solid #ffffff;box-shadow:0 2px 7px rgba(15,23,42,0.28);transform:translate(-50%,-50%);cursor:grab;touch-action:none;padding:0;z-index:2;`;

  let currentVal = Number(initialVal);

  function snapAndClamp(val) {
    const raw = Number(val);
    if (!Number.isFinite(raw)) return minNum;
    const steps = Math.round((raw - minNum) / stepNum);
    const snapped = minNum + steps * stepNum;
    const clamped = Math.max(minNum, Math.min(maxNum, snapped));
    return stepNum < 1 ? Number(clamped.toFixed(2)) : Math.round(clamped);
  }

  function renderKnobPosition(val) {
    currentVal = snapAndClamp(val);
    const span = maxNum - minNum;
    const pct = span > 0 ? ((currentVal - minNum) / span) * 100 : 0;
    const safePct = Math.max(0, Math.min(100, pct));
    activeFill.style.width = `${safePct}%`;
    knob.style.left = `${safePct}%`;
  }

  let isDraggingKnob = false;

  const updateFromClientX = (clientX) => {
    const rect = container.getBoundingClientRect();
    const usableWidth = Math.max(1, rect.width - knobSize);
    const relX = clientX - rect.left - knobSize / 2;
    const ratio = Math.max(0, Math.min(1, relX / usableWidth));
    const nextVal = snapAndClamp(minNum + ratio * (maxNum - minNum));
    if (nextVal !== currentVal) {
      renderKnobPosition(nextVal);
      if (typeof onValueChange === "function") {
        onValueChange(currentVal);
      }
    }
  };

  knob.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    isDraggingKnob = true;
    knob.style.cursor = "grabbing";
    try {
      knob.setPointerCapture(e.pointerId);
    } catch (err) {}
    updateFromClientX(e.clientX);
    e.preventDefault();
  });

  knob.addEventListener("pointermove", (e) => {
    if (!isDraggingKnob) return;
    e.stopPropagation();
    updateFromClientX(e.clientX);
    e.preventDefault();
  });

  const stopKnobDrag = (e) => {
    if (!isDraggingKnob) return;
    isDraggingKnob = false;
    knob.style.cursor = "grab";
    if (e && typeof e.pointerId === "number") {
      try {
        knob.releasePointerCapture(e.pointerId);
      } catch (err) {}
    }
  };

  knob.addEventListener("pointerup", stopKnobDrag);
  knob.addEventListener("pointercancel", stopKnobDrag);

  container.appendChild(trackLine);
  container.appendChild(knob);
  renderKnobPosition(initialVal);

  return {
    element: container,
    setValue: (v) => renderKnobPosition(v),
    getValue: () => currentVal
  };
}

function makeLabeledSlider(labelText, min, max, step, initialVal, unitSuffix, accentHex, onChange) {
  const wrap = document.createElement("div");
  wrap.style.cssText = "display:flex;flex-direction:column;gap:6px;";

  const top = document.createElement("div");
  top.style.cssText = "display:flex;justify-content:space-between;align-items:center;";

  const lbl = document.createElement("span");
  lbl.textContent = labelText;
  lbl.style.cssText = "font-size:0.84rem;font-weight:700;color:#334155;";

  const valBadge = document.createElement("span");
  valBadge.textContent = `${initialVal}${unitSuffix}`;
  valBadge.style.cssText = `font-size:0.84rem;font-weight:700;color:${SOFT_POPUP_BTN_TEXT};`;

  const knobSlider = createBlueKnobSlider(min, max, step, initialVal, (num) => {
    valBadge.textContent = `${num}${unitSuffix}`;
    onChange(num);
  });

  top.appendChild(lbl);
  top.appendChild(valBadge);
  wrap.appendChild(top);
  wrap.appendChild(knobSlider.element);

  wrap.setSliderValue = (num) => {
    knobSlider.setValue(num);
    valBadge.textContent = `${knobSlider.getValue()}${unitSuffix}`;
  };

  return wrap;
}

const INITIAL_OWNER_COVER_HEIGHT = (() => {
  const wrap = document.querySelector(".cover-wrapper");
  const measured = wrap ? Math.round(wrap.getBoundingClientRect().height) : 0;
  return measured >= 110 && measured <= 380 ? measured : 170;
})();

function openCoverManagerModal() {
  removeCoverManagerModalIfExists();
  const data = getWorkingStoreData();
  const coverWrap = document.querySelector(".cover-wrapper");
  const fileInput = ensureOwnerInlineFileInput();
  const accentHex = getEditorFixedColor();

  const ownerDefaultCoverH = INITIAL_OWNER_COVER_HEIGHT;
  const savedCoverHeight = data.coverHeight ?? null;
  let draftH = Number.isFinite(Number(savedCoverHeight)) && Number(savedCoverHeight) > 0
    ? clampNum(savedCoverHeight, 110, 380, ownerDefaultCoverH)
    : ownerDefaultCoverH;

  const setVisualCoverHeight = (hVal) => {
    if (!coverWrap) return;
    const ch = clampNum(hVal, 110, 380, ownerDefaultCoverH);
    coverWrap.style.setProperty("height", `${ch}px`, "important");
    coverWrap.style.setProperty("min-height", `${ch}px`, "important");
    coverWrap.style.setProperty("max-height", `${ch}px`, "important");
    if (typeof applyTitlePositionStyle === "function") {
      applyTitlePositionStyle();
    }
  };

  const modal = document.createElement("div");
  modal.id = "ownerCoverManagerModal";
  modal.style.cssText =
    "position:fixed;inset:0;z-index:145;background:transparent;display:flex;align-items:flex-end;justify-content:center;padding:0;pointer-events:auto;touch-action:none;";

  const card = document.createElement("div");
  card.style.cssText =
    "width:100%;max-width:480px;max-height:52vh;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;background:#ffffff;border-top:2px solid #e2e8f0;border-radius:16px 16px 0 0;padding:12px 16px 18px;box-shadow:0 -10px 28px rgba(15,23,42,0.18);display:flex;flex-direction:column;gap:12px;color:#111827;pointer-events:auto;";

  lockBackgroundScrollOnBottomSheet(modal, card);

  const header = document.createElement("div");
  header.style.cssText =
    "display:flex;justify-content:space-between;align-items:center;padding-bottom:8px;border-bottom:1px solid #e2e8f0;";

  const title = document.createElement("span");
  title.textContent = "Cover Settings";
  title.style.cssText = "font-size:0.96rem;font-weight:800;color:#111827;";

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "X";
  closeBtn.style.cssText =
    "border:none;background:#f8fafc;border-radius:8px;min-width:32px;min-height:32px;font-weight:700;color:#334155;cursor:pointer;";
  closeBtn.onclick = () => {
    data.coverHeight = savedCoverHeight;
    setVisualCoverHeight(savedCoverHeight ?? ownerDefaultCoverH);
    modal.remove();
  };

  header.appendChild(title);
  header.appendChild(closeBtn);

  const hSlider = makeLabeledSlider("Cover Height", 110, 380, 2, draftH, "px", accentHex, (val) => {
    draftH = val;
    setVisualCoverHeight(val);
  });

  const slidesBox = document.createElement("div");
  slidesBox.style.cssText =
    "border:1px solid #e2e8f0;background:#f8fafc;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:8px;";

  const slidesTop = document.createElement("div");
  slidesTop.style.cssText = "display:flex;justify-content:space-between;align-items:center;";

  const slidesLbl = document.createElement("span");
  slidesLbl.textContent = "Cover Slides";
  slidesLbl.style.cssText = "font-size:0.84rem;font-weight:800;color:#111827;";

  const addSlideBtn = document.createElement("button");
  addSlideBtn.type = "button";
  addSlideBtn.textContent = "+ Add Slide";
  addSlideBtn.style.cssText =
    "padding:5px 10px;border-radius:8px;font-size:0.76rem;font-weight:700;cursor:pointer;";
  addSlideBtn.onclick = () => {
    addCoverInEditMode();
    openCoverManagerModal();
  };
  bindSoftToAccentButton(addSlideBtn);

  slidesTop.appendChild(slidesLbl);
  slidesTop.appendChild(addSlideBtn);
  slidesBox.appendChild(slidesTop);

  const slots = Array.isArray(data.coverSlots) && data.coverSlots.length > 0 ? data.coverSlots : [""];
  slots.forEach((src, idx) => {
    const row = document.createElement("div");
    row.style.cssText =
      "display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 8px;background:#ffffff;border:1px solid #e2e8f0;border-radius:8px;";

    const sName = document.createElement("span");
    sName.textContent = src ? `Slide ${idx + 1} (Photo Set)` : `Slide ${idx + 1} (Empty)`;
    sName.style.cssText = "font-size:0.8rem;font-weight:700;color:#334155;";

    const rowBtns = document.createElement("div");
    rowBtns.style.cssText = "display:flex;gap:6px;";

    const uploadBtn = document.createElement("button");
    uploadBtn.type = "button";
    uploadBtn.textContent = "Upload Photo";
    uploadBtn.style.cssText =
      "padding:4px 9px;border-radius:6px;font-size:0.74rem;font-weight:700;cursor:pointer;";
    uploadBtn.onclick = () => {
      pendingOwnerEditSlot = { type: "cover", slotIdx: idx, reopenCoverModal: true };
      fileInput.value = "";
      fileInput.click();
    };
    bindSoftToAccentButton(uploadBtn);

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.textContent = "Remove";
    delBtn.style.cssText =
      "padding:4px 8px;border:1px solid #fecaca;border-radius:6px;background:#fff5f5;color:#b91c1c;font-size:0.74rem;font-weight:700;cursor:pointer;";
    delBtn.onclick = () => {
      removeCoverSlotAt(idx);
      openCoverManagerModal();
    };

    rowBtns.appendChild(uploadBtn);
    rowBtns.appendChild(delBtn);
    row.appendChild(sName);
    row.appendChild(rowBtns);
    slidesBox.appendChild(row);
  });

  const footer = document.createElement("div");
  footer.style.cssText = "display:flex;gap:8px;margin-top:2px;";

  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.textContent = "Reset Height";
  resetBtn.style.cssText =
    "min-height:38px;padding:7px 12px;border-radius:8px;font-size:0.82rem;font-weight:700;cursor:pointer;";
  resetBtn.onclick = () => {
    draftH = ownerDefaultCoverH;
    data.coverHeight = null;
    if (typeof hSlider.setSliderValue === "function") {
      hSlider.setSliderValue(ownerDefaultCoverH);
    }
    setVisualCoverHeight(ownerDefaultCoverH);
  };
  bindSoftToAccentButton(resetBtn);

  const applyBtn = document.createElement("button");
  applyBtn.type = "button";
  applyBtn.textContent = "Apply";
  applyBtn.style.cssText =
    "flex:1;min-height:38px;padding:7px 14px;border-radius:8px;font-size:0.84rem;font-weight:700;cursor:pointer;";
  applyBtn.onclick = () => {
    data.coverHeight = draftH;
    setVisualCoverHeight(draftH);
    modal.remove();
  };
  bindSoftToAccentButton(applyBtn);

  footer.appendChild(resetBtn);
  footer.appendChild(applyBtn);

  card.appendChild(header);
  card.appendChild(hSlider);
  card.appendChild(slidesBox);
  card.appendChild(footer);
  modal.appendChild(card);
  document.body.appendChild(modal);
}

function getShapeSizeForSec(sec, shapeKey) {
  const map = sec && sec.barShapeSizes && typeof sec.barShapeSizes === "object" ? sec.barShapeSizes : {};
  const defaults = { default: 16, square: 16, round: 20, triangle: 18 };
  const raw = map[shapeKey] ?? (shapeKey === (sec && sec.barShape) ? sec.barShapeSize : null) ?? defaults[shapeKey] ?? 16;
  return Math.max(8, Math.min(36, Math.round(Number(raw) || 16)));
}

function getStripSizePctForSec(sec) {
  const raw = sec && Number.isFinite(Number(sec.barSize)) ? Number(sec.barSize) : 100;
  return Math.max(75, Math.min(125, Math.round(raw)));
}

function applyLiveStripOnlyPreview(sIdx, stripEl, sec) {
  if (!sec) return;
  const shape = sec.barShape || "default";
  const sz = getShapeSizeForSec(sec, shape);
  const stripPct = getStripSizePctForSec(sec);
  const scaleRatio = stripPct / 100;

  const secEl = document.querySelector(`#sectionsContainer .row-section[data-section-index="${sIdx}"]`);
  if (secEl) {
    secEl.style.overflow = "visible";
  }
  const targetStrip = (secEl && secEl.querySelector(".strip-bar")) || stripEl;

  if (targetStrip) {
    targetStrip.querySelectorAll(".owner-square-side-mark").forEach((el) => el.remove());

    if (typeof applyStripBarStyle === "function") {
      applyStripBarStyle(targetStrip, sec);
    }

    if (sec.barBgColor === "" && !sec.barGradTop && !sec.barGradBottom) {
      targetStrip.style.background = "transparent";
      targetStrip.style.backgroundColor = "transparent";
    }

    targetStrip.style.setProperty("--strip-shape-size", `${sz}px`);
    targetStrip.style.setProperty("--strip-size-pct", `${stripPct}%`);
    targetStrip.dataset.stripShape = shape;

    targetStrip.style.transformOrigin = "center center";
    targetStrip.style.transform = scaleRatio === 1 ? "" : `scale(${scaleRatio})`;

    if (shape === "square") {
      const bracketArmW = Math.max(8, Math.min(26, Math.round(sz * 0.7)));
      const strokeW = Math.max(2, Math.min(4, Math.round(sz / 8)));
      const themeCol = typeof getActiveThemeColor === "function"
        ? getActiveThemeColor(getWorkingStoreData())
        : "#0f766e";
      const bracketCol = sec.barGradTop || sec.barBgColor || themeCol;

      targetStrip.style.position = "relative";
      targetStrip.style.clipPath = "none";
      targetStrip.style.boxShadow = "none";
      targetStrip.style.borderRadius = "0px";
      targetStrip.style.border = "none";
      targetStrip.style.overflow = "visible";

      const leftBracket = document.createElement("span");
      leftBracket.className = "owner-square-side-mark";
      leftBracket.style.cssText = `position:absolute;left:0px;top:0;bottom:0;width:${bracketArmW}px;background:transparent !important;background-color:transparent !important;background-image:none !important;box-shadow:none !important;border-left:${strokeW}px solid ${bracketCol};border-top:${strokeW}px solid ${bracketCol};border-bottom:${strokeW}px solid ${bracketCol};pointer-events:none;z-index:5;`;

      const rightBracket = document.createElement("span");
      rightBracket.className = "owner-square-side-mark";
      rightBracket.style.cssText = `position:absolute;right:0px;top:0;bottom:0;width:${bracketArmW}px;background:transparent !important;background-color:transparent !important;background-image:none !important;box-shadow:none !important;border-right:${strokeW}px solid ${bracketCol};border-top:${strokeW}px solid ${bracketCol};border-bottom:${strokeW}px solid ${bracketCol};pointer-events:none;z-index:5;`;

      targetStrip.appendChild(leftBracket);
      targetStrip.appendChild(rightBracket);
    } else if (shape === "round") {
      targetStrip.style.clipPath = "none";
      targetStrip.style.boxShadow = "";
      targetStrip.style.borderRadius = `${Math.max(10, Math.round(sz * 0.9))}px`;
    } else if (shape === "triangle") {
      const hReach = Math.max(6, Math.min(44, Math.round(sz * 1.25)));
      targetStrip.style.borderRadius = "0px";
      targetStrip.style.boxShadow = "";
      targetStrip.style.clipPath = `polygon(${hReach}px 0%, calc(100% - ${hReach}px) 0%, 100% 50%, calc(100% - ${hReach}px) 100%, ${hReach}px 100%, 0% 50%)`;
    } else {
      targetStrip.style.clipPath = "none";
      targetStrip.style.boxShadow = "";
      targetStrip.style.borderRadius = `${Math.max(4, Math.round(sz * 0.35))}px`;
    }
  }
}

function openStripHeightEditorModal(sIdx, stripEl) {
  removeStripHeightModalIfExists();
  const data = getWorkingStoreData();
  const sec = data.sections && data.sections[sIdx];
  if (!sec) return;

  const accentHex = getEditorFixedColor();
  const themeDefaultCol = typeof getActiveThemeColor === "function" ? getActiveThemeColor(data) : "#0f766e";
  const prevBarHeight = Number.isFinite(Number(sec.barHeight)) && Number(sec.barHeight) > 0
    ? Number(sec.barHeight)
    : 36;
  const prevStripSize = getStripSizePctForSec(sec);
  const prevShape = sec.barShape || "default";
  const prevShapeSizes = {
    default: getShapeSizeForSec(sec, "default"),
    square: getShapeSizeForSec(sec, "square"),
    round: getShapeSizeForSec(sec, "round"),
    triangle: getShapeSizeForSec(sec, "triangle")
  };
  const prevTopCol = sec.barGradTop || "";
  const prevBotCol = sec.barGradBottom || "";
  const prevSingleCol = sec.barBgColor || "";
  const prevSpacing = sec.barSpacing ? { ...sec.barSpacing } : null;

  let draftHeight = prevBarHeight;
  let draftStripSize = prevStripSize;
  let draftShape = prevShape;
  const draftShapeSizes = { ...prevShapeSizes };
  let draftSingleCol = prevSingleCol || "";
  let draftTopCol = prevTopCol || prevSingleCol || themeDefaultCol;
  let draftBotCol = prevBotCol || themeDefaultCol;
  let useTwoColors = Boolean(prevTopCol && prevBotCol);
  const spObj = {
    top: prevSpacing && Number.isFinite(Number(prevSpacing.top)) ? Number(prevSpacing.top) : 6,
    bottom: prevSpacing && Number.isFinite(Number(prevSpacing.bottom)) ? Number(prevSpacing.bottom) : 6,
    left: prevSpacing && Number.isFinite(Number(prevSpacing.left)) ? Number(prevSpacing.left) : 12,
    right: prevSpacing && Number.isFinite(Number(prevSpacing.right)) ? Number(prevSpacing.right) : 12
  };

  const modal = document.createElement("div");
  modal.id = "ownerStripHeightEditorModal";
  modal.style.cssText =
    "position:fixed;inset:0;z-index:145;background:transparent;display:flex;align-items:flex-end;justify-content:center;padding:0;pointer-events:auto;touch-action:none;";

  const card = document.createElement("div");
  card.style.cssText =
    "width:100%;max-width:480px;height:48vh;max-height:50vh;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;background:#ffffff;border-top:2px solid #e2e8f0;border-radius:16px 16px 0 0;padding:10px 14px 18px;box-shadow:0 -10px 28px rgba(15,23,42,0.18);display:flex;flex-direction:column;gap:10px;color:#111827;pointer-events:auto;";

  lockBackgroundScrollOnBottomSheet(modal, card);

  const header = document.createElement("div");
  header.style.cssText =
    "position:sticky;top:-10px;z-index:5;background:#ffffff;display:flex;justify-content:space-between;align-items:center;padding:6px 0 8px;border-bottom:1px solid #e2e8f0;";

  const title = document.createElement("span");
  title.textContent = `Row ${sIdx + 1} Strip Settings`;
  title.style.cssText = "font-size:0.96rem;font-weight:800;color:#111827;";

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "X";
  closeBtn.style.cssText =
    "border:none;background:#f8fafc;border-radius:8px;min-width:32px;min-height:32px;font-weight:700;color:#334155;cursor:pointer;";

  const syncLiveStrip = () => {
    sec.barHeight = draftHeight;
    sec.barSize = draftStripSize;
    sec.barShape = draftShape;
    sec.barShapeSizes = { ...draftShapeSizes };
    sec.barShapeSize = draftShapeSizes[draftShape] ?? 16;
    sec.barSpacing = { ...spObj };
    sec.barBgColor = draftSingleCol;
    if (useTwoColors) {
      sec.barGradTop = draftTopCol;
      sec.barGradBottom = draftBotCol;
    } else {
      sec.barGradTop = "";
      sec.barGradBottom = "";
    }
    applyLiveStripOnlyPreview(sIdx, stripEl, sec);
  };

  closeBtn.onclick = () => {
    sec.barHeight = prevBarHeight;
    sec.barSize = prevStripSize;
    sec.barShape = prevShape;
    sec.barShapeSizes = { ...prevShapeSizes };
    sec.barShapeSize = prevShapeSizes[prevShape] ?? 16;
    sec.barBgColor = prevSingleCol;
    sec.barGradTop = prevTopCol;
    sec.barGradBottom = prevBotCol;
    sec.barSpacing = prevSpacing;
    modal.remove();
    renderSections();
    attachOwnerStoreEditHandlers();
  };

  header.appendChild(title);
  header.appendChild(closeBtn);

  const singleColRow = document.createElement("div");
  singleColRow.style.cssText =
    "display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border:1px solid #e2e8f0;border-radius:10px;background:#f8fafc;gap:8px;";

  const singleColLbl = document.createElement("span");
  singleColLbl.textContent = "Strip Background Color";
  singleColLbl.style.cssText = "font-size:0.82rem;font-weight:700;color:#334155;flex:1;";

  const singleColBtns = document.createElement("div");
  singleColBtns.style.cssText = "display:flex;gap:6px;";

  const singleColBtn = document.createElement("button");
  singleColBtn.type = "button";
  singleColBtn.textContent = "Pick Color";
  singleColBtn.style.cssText =
    "min-height:32px;padding:4px 10px;border-radius:8px;font-size:0.76rem;font-weight:700;cursor:pointer;";
  singleColBtn.onclick = () => {
    openStandaloneColorPicker(draftSingleCol || "#f1f5f9", (hex) => {
      draftSingleCol = hex;
      useTwoColors = false;
      twoColChk.checked = false;
      syncLiveStrip();
    });
  };
  bindSoftToAccentButton(singleColBtn);

  const clearBgBtn = document.createElement("button");
  clearBgBtn.type = "button";
  clearBgBtn.textContent = "No BG";
  clearBgBtn.style.cssText =
    "min-height:32px;padding:4px 9px;border:1px solid #fecaca;border-radius:8px;background:#fff5f5;color:#b91c1c;font-size:0.76rem;font-weight:700;cursor:pointer;";
  clearBgBtn.onclick = () => {
    draftSingleCol = "";
    useTwoColors = false;
    twoColChk.checked = false;
    syncLiveStrip();
  };

  singleColBtns.appendChild(singleColBtn);
  singleColBtns.appendChild(clearBgBtn);
  singleColRow.appendChild(singleColLbl);
  singleColRow.appendChild(singleColBtns);

  const stripSizeSlider = makeLabeledSlider("Strip Size", 75, 125, 1, draftStripSize, "%", accentHex, (val) => {
    draftStripSize = val;
    syncLiveStrip();
  });

  const heightSlider = makeLabeledSlider("Strip Height", 24, 76, 1, draftHeight, "px", accentHex, (val) => {
    draftHeight = val;
    syncLiveStrip();
  });

  const sTop = makeLabeledSlider("Top Space", 0, 28, 1, spObj.top, "px", accentHex, (val) => {
    spObj.top = val;
    syncLiveStrip();
  });
  const sBot = makeLabeledSlider("Bottom Space", 0, 28, 1, spObj.bottom, "px", accentHex, (val) => {
    spObj.bottom = val;
    syncLiveStrip();
  });
  const sLeft = makeLabeledSlider("Left Space", 0, 32, 1, spObj.left, "px", accentHex, (val) => {
    spObj.left = val;
    syncLiveStrip();
  });
  const sRight = makeLabeledSlider("Right Space", 0, 32, 1, spObj.right, "px", accentHex, (val) => {
    spObj.right = val;
    syncLiveStrip();
  });

  const shapeLabel = document.createElement("span");
  shapeLabel.textContent = "Strip Edge Shape";
  shapeLabel.style.cssText = "font-size:0.82rem;font-weight:700;color:#334155;";

  const shapeGrid = document.createElement("div");
  shapeGrid.style.cssText =
    "display:grid;grid-template-columns:repeat(2,1fr);gap:8px;background:none;border:none;padding:0;";

  const shapes = [
    { id: "default", label: "Default", mode: "clean" },
    { id: "square", label: "[   ]", mode: "clean" },
    { id: "round", label: "( Round )", mode: "round" },
    { id: "triangle", label: "< Triangle >", mode: "clean" }
  ];

  const shapeButtons = [];
  let shapeSizeSlider = null;

  const syncShapeButtons = () => {
    shapeButtons.forEach(({ btn, sh }) => {
      const selected = sh.id === draftShape;
      btn.style.background = "none";
      btn.style.backgroundColor = "transparent";
      btn.style.border = "none";
      btn.style.outline = "none";
      btn.style.boxShadow = "none";
      btn.style.color = selected ? accentHex : "#334155";
      btn.style.fontWeight = selected ? "900" : "700";
    });
  };

  shapes.forEach((sh) => {
    const b = document.createElement("button");
    b.type = "button";
    b.style.cssText =
      "min-height:34px;padding:4px 8px;font-size:0.8rem;cursor:pointer;background:none;background-color:transparent;border:none;outline:none;box-shadow:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;";
    b.textContent = sh.label;
    b.onclick = () => {
      draftShape = sh.id;
      const curSz = draftShapeSizes[draftShape] ?? 16;
      if (shapeSizeSlider && typeof shapeSizeSlider.setSliderValue === "function") {
        shapeSizeSlider.setSliderValue(curSz);
      }
      syncShapeButtons();
      syncLiveStrip();
    };
    shapeButtons.push({ btn: b, sh });
    shapeGrid.appendChild(b);
  });

  shapeSizeSlider = makeLabeledSlider(
    "Shape Size",
    8,
    36,
    1,
    draftShapeSizes[draftShape] ?? 16,
    "px",
    accentHex,
    (val) => {
      draftShapeSizes[draftShape] = val;
      syncShapeButtons();
      syncLiveStrip();
    }
  );

  syncShapeButtons();
  syncLiveStrip();

  const twoColBox = document.createElement("div");
  twoColBox.style.cssText =
    "border:1px solid #e2e8f0;background:#f8fafc;border-radius:10px;padding:8px 10px;display:flex;flex-direction:column;gap:8px;";

  const twoColHead = document.createElement("label");
  twoColHead.style.cssText =
    "display:flex;align-items:center;gap:6px;font-size:0.82rem;font-weight:700;color:#111827;cursor:pointer;";

  const twoColChk = document.createElement("input");
  twoColChk.type = "checkbox";
  twoColChk.checked = useTwoColors;
  twoColChk.style.cssText = "width:18px;height:18px;cursor:pointer;";
  twoColChk.onchange = () => {
    useTwoColors = twoColChk.checked;
    syncLiveStrip();
  };

  const twoColTxt = document.createElement("span");
  twoColTxt.textContent = "Two-Color Gradient (Top + Bottom)";

  twoColHead.appendChild(twoColChk);
  twoColHead.appendChild(twoColTxt);

  const pickersRow = document.createElement("div");
  pickersRow.style.cssText = "display:flex;gap:8px;";

  const topColBtn = document.createElement("button");
  topColBtn.type = "button";
  topColBtn.textContent = "Top Color";
  topColBtn.style.cssText =
    "flex:1;min-height:34px;padding:4px 8px;border-radius:8px;font-size:0.78rem;font-weight:700;cursor:pointer;";
  topColBtn.onclick = () => {
    openStandaloneColorPicker(draftTopCol, (hex) => {
      draftTopCol = hex;
      useTwoColors = true;
      twoColChk.checked = true;
      syncLiveStrip();
    });
  };
  bindSoftToAccentButton(topColBtn);

  const botColBtn = document.createElement("button");
  botColBtn.type = "button";
  botColBtn.textContent = "Bottom Color";
  botColBtn.style.cssText =
    "flex:1;min-height:34px;padding:4px 8px;border-radius:8px;font-size:0.78rem;font-weight:700;cursor:pointer;";
  botColBtn.onclick = () => {
    openStandaloneColorPicker(draftBotCol, (hex) => {
      draftBotCol = hex;
      useTwoColors = true;
      twoColChk.checked = true;
      syncLiveStrip();
    });
  };
  bindSoftToAccentButton(botColBtn);

  pickersRow.appendChild(topColBtn);
  pickersRow.appendChild(botColBtn);
  twoColBox.appendChild(twoColHead);
  twoColBox.appendChild(pickersRow);

  const footer = document.createElement("div");
  footer.style.cssText = "display:flex;gap:8px;margin-top:4px;flex-wrap:wrap;";

  const applyBtn = document.createElement("button");
  applyBtn.type = "button";
  applyBtn.textContent = "Apply";
  applyBtn.style.cssText =
    "flex:1;min-height:38px;padding:7px 12px;border-radius:10px;font-weight:700;cursor:pointer;";
  applyBtn.onclick = () => {
    syncLiveStrip();
    modal.remove();
    renderSections();
    attachOwnerStoreEditHandlers();
  };
  bindSoftToAccentButton(applyBtn);

  const applyAllBtn = document.createElement("button");
  applyAllBtn.type = "button";
  applyAllBtn.textContent = "Apply to All";
  applyAllBtn.style.cssText =
    "flex:1;min-height:38px;padding:7px 12px;border-radius:10px;font-weight:700;cursor:pointer;";
  applyAllBtn.onclick = () => {
    const nextShapeSizes = { ...draftShapeSizes };
    const nextShapeSize = nextShapeSizes[draftShape] ?? 16;
    (data.sections || []).forEach((s) => {
      s.barHeight = draftHeight;
      s.barSize = draftStripSize;
      s.barShape = draftShape;
      s.barShapeSizes = { ...nextShapeSizes };
      s.barShapeSize = nextShapeSize;
      s.barBgColor = draftSingleCol;
      s.barSpacing = { ...spObj };
      s.barGradTop = useTwoColors ? draftTopCol : "";
      s.barGradBottom = useTwoColors ? draftBotCol : "";
    });
    modal.remove();
    renderSections();
    attachOwnerStoreEditHandlers();
    (data.sections || []).forEach((s, idx) => {
      const sEl = document.querySelector(`#sectionsContainer .row-section[data-section-index="${idx}"] .strip-bar`);
      applyLiveStripOnlyPreview(idx, sEl, s);
    });
  };
  bindSoftToAccentButton(applyAllBtn);

  footer.appendChild(applyBtn);
  footer.appendChild(applyAllBtn);

  card.appendChild(header);
  card.appendChild(singleColRow);
  card.appendChild(stripSizeSlider);
  card.appendChild(heightSlider);
  card.appendChild(sTop);
  card.appendChild(sBot);
  card.appendChild(sLeft);
  card.appendChild(sRight);
  card.appendChild(shapeLabel);
  card.appendChild(shapeGrid);
  card.appendChild(shapeSizeSlider);
  card.appendChild(twoColBox);
  card.appendChild(footer);
  modal.appendChild(card);
  document.body.appendChild(modal);
}

function openCustomAdEditorModal(sIdx) {
  removeCustomAdModalIfExists();
  const data = getWorkingStoreData();
  const sec = data.sections && data.sections[sIdx];
  if (!sec) return;

  const existingAd = sec.customAd && typeof sec.customAd === "object" ? sec.customAd : {};

  let draftWidth = existingAd.width || "100%";
  let draftHeight = existingAd.height || "70px";
  let draftMoveMode = existingAd.moveMode || "static";

  const modal = document.createElement("div");
  modal.id = "ownerCustomAdEditorModal";
  modal.style.cssText =
    "position:fixed;inset:0;z-index:150;background:rgba(15,23,42,0.55);display:flex;align-items:center;justify-content:center;padding:12px;";

  const card = document.createElement("div");
  card.style.cssText =
    "width:100%;max-width:400px;background:#ffffff;border-radius:14px;padding:14px 16px;box-shadow:0 12px 30px rgba(15,23,42,0.28);display:flex;flex-direction:column;gap:10px;color:#111827;";

  const header = document.createElement("div");
  header.style.cssText =
    "display:flex;justify-content:space-between;align-items:center;padding-bottom:8px;border-bottom:1px solid #e2e8f0;";

  const title = document.createElement("span");
  title.textContent = `Row ${sIdx + 1} Ad Banner`;
  title.style.cssText = "font-size:0.96rem;font-weight:800;color:#111827;";

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "X";
  closeBtn.style.cssText =
    "border:none;background:#f8fafc;border-radius:8px;min-width:32px;min-height:32px;font-weight:700;color:#334155;cursor:pointer;";
  closeBtn.onclick = () => modal.remove();

  header.appendChild(title);
  header.appendChild(closeBtn);

  const labelInput = document.createElement("input");
  labelInput.type = "text";
  labelInput.value = existingAd.label || "";
  labelInput.placeholder = "Ad Title (optional)";
  labelInput.style.cssText =
    "width:100%;min-height:36px;padding:6px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.88rem;color:#111827;box-sizing:border-box;";

  const codeInput = document.createElement("textarea");
  codeInput.rows = 4;
  codeInput.value = existingAd.code || "";
  codeInput.placeholder = "Paste Google Ad / HTML / Script or Image URL";
  codeInput.style.cssText =
    "width:100%;min-height:80px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.84rem;color:#111827;box-sizing:border-box;font-family:monospace;";

  const dimRow = document.createElement("div");
  dimRow.style.cssText = "display:flex;gap:8px;";

  const widthInput = document.createElement("input");
  widthInput.type = "text";
  widthInput.value = draftWidth;
  widthInput.placeholder = "Width (e.g. 100% or 300px)";
  widthInput.style.cssText =
    "flex:1;min-height:36px;padding:6px 8px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.84rem;color:#111827;box-sizing:border-box;";

  const heightInput = document.createElement("input");
  heightInput.type = "text";
  heightInput.value = draftHeight;
  heightInput.placeholder = "Height (e.g. 70px or 180px)";
  heightInput.style.cssText =
    "flex:1;min-height:36px;padding:6px 8px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.84rem;color:#111827;box-sizing:border-box;";

  dimRow.appendChild(widthInput);
  dimRow.appendChild(heightInput);

  const moveRow = document.createElement("div");
  moveRow.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;";

  const modes = [
    { id: "static", label: "Fixed" },
    { id: "marquee", label: "Sliding" },
    { id: "float", label: "Floating" }
  ];

  const modeControllers = [];
  modes.forEach((m) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = m.label;
    b.style.cssText = "flex:1;min-height:34px;padding:5px 8px;border-radius:8px;font-size:0.78rem;font-weight:800;cursor:pointer;";
    const ctrl = bindSoftToAccentButton(b, { isSelected: m.id === draftMoveMode });
    modeControllers.push(ctrl);
    b.onclick = () => {
      draftMoveMode = m.id;
      modeControllers.forEach((c, idx) => c.setSelected(modes[idx].id === draftMoveMode));
    };
    moveRow.appendChild(b);
  });

  const footer = document.createElement("div");
  footer.style.cssText = "display:flex;gap:8px;margin-top:4px;flex-wrap:wrap;";

  const clearAdBtn = document.createElement("button");
  clearAdBtn.type = "button";
  clearAdBtn.textContent = "Remove Ad";
  clearAdBtn.style.cssText =
    "min-height:38px;padding:7px 10px;border:1px solid #fecaca;border-radius:8px;background:#fff5f5;color:#b91c1c;font-size:0.82rem;font-weight:700;cursor:pointer;";
  clearAdBtn.onclick = () => {
    sec.customAd = null;
    modal.remove();
    renderSections();
    attachOwnerStoreEditHandlers();
  };

  const applyBtn = document.createElement("button");
  applyBtn.type = "button";
  applyBtn.textContent = "Apply Ad";
  applyBtn.style.cssText =
    "flex:1;min-height:38px;padding:7px 12px;border-radius:8px;font-size:0.84rem;font-weight:700;cursor:pointer;";
  applyBtn.onclick = () => {
    const cleanCode = codeInput.value.trim();
    const cleanLbl = labelInput.value.trim();
    if (!cleanCode && !cleanLbl) {
      sec.customAd = null;
    } else {
      sec.barHidden = true;
      sec.customAd = {
        label: cleanLbl || "Ad",
        code: cleanCode,
        width: (widthInput.value || "").trim() || "100%",
        height: (heightInput.value || "").trim() || "70px",
        moveMode: draftMoveMode
      };
    }
    modal.remove();
    renderSections();
    attachOwnerStoreEditHandlers();
  };
  bindSoftToAccentButton(applyBtn);

  footer.appendChild(clearAdBtn);
  footer.appendChild(applyBtn);

  card.appendChild(header);
  card.appendChild(labelInput);
  card.appendChild(codeInput);
  card.appendChild(dimRow);
  card.appendChild(moveRow);
  card.appendChild(footer);
  modal.appendChild(card);
  document.body.appendChild(modal);
}

function getCurrentBoxSizesForEdit() {
  const data = getWorkingStoreData();
  if (typeof normalizeBoxSizes === "function") {
    data.boxSizes = normalizeBoxSizes(data.boxSizes);
    return data.boxSizes;
  }
  if (!data.boxSizes || typeof data.boxSizes !== "object") {
    data.boxSizes = JSON.parse(JSON.stringify(FALLBACK_BOX_SIZES));
  }
  data.boxSizes.miniBox = { ...FALLBACK_BOX_SIZES.miniBox, ...(data.boxSizes.miniBox || {}) };
  data.boxSizes.productBox = { ...FALLBACK_BOX_SIZES.productBox, ...(data.boxSizes.productBox || {}) };
  return data.boxSizes;
}

function highlightBoxPreview(selector, widthPx, heightPx, accentHex) {
  document.querySelectorAll(selector).forEach((box) => {
    box.style.outline = `2px dashed ${accentHex}`;
    box.style.outlineOffset = "2px";
    box.dataset.previewSize = `${widthPx}x${heightPx}px`;
  });
}

function clearBoxPreviewHighlights() {
  document.querySelectorAll(".mini-box, .item-box").forEach((box) => {
    box.style.outline = "";
    box.style.outlineOffset = "";
    delete box.dataset.previewSize;
  });
}

function applyBoxSizePanelToDom(sizes) {
  const data = getWorkingStoreData();
  data.boxSizes = {
    miniBox: { ...sizes.miniBox },
    productBox: { ...sizes.productBox }
  };
  if (typeof window.applyBoxSizeStyles === "function") {
    window.applyBoxSizeStyles();
  }
}

function resetBoxItemsNameAndPrice(dataObj) {
  if (!dataObj || !Array.isArray(dataObj.sections)) return;
  dataObj.sections.forEach((sec) => {
    if (!sec || !Array.isArray(sec.items)) return;
    sec.items.forEach((it) => {
      it.name = "Item";
      it.price = 0;
      it.priceText = "0";
      it.priceFontSize = null;
      it.priceColor = null;
      it.nameStyle = null;
      it.img = "";
    });
  });
}

function openBoxSizePanelModal(targetRowIdx = null) {
  removeBoxSizePanelIfExists();

  const data = getWorkingStoreData();
  const accentHex = getEditorFixedColor();
  const sizes = getCurrentBoxSizesForEdit();
  const snapshotGlobalSizes = JSON.parse(JSON.stringify(data.boxSizes));
  const snapshotRowCustomSizes = (data.sections || []).map((s) =>
    s && s.customBoxSizes ? JSON.parse(JSON.stringify(s.customBoxSizes)) : null
  );
  const snapshotSectionsItems = JSON.parse(JSON.stringify((data.sections || []).map((s) => s.items || [])));

  const modal = document.createElement("div");
  modal.id = "ownerBoxSizePanelModal";
  modal.style.cssText =
    "position:fixed;inset:0;z-index:135;background:transparent;display:flex;align-items:flex-end;justify-content:center;padding:0;pointer-events:auto;touch-action:none;";

  const card = document.createElement("div");
  card.style.cssText =
    "width:100%;max-width:480px;height:46vh;max-height:48vh;background:#ffffff;border-top:2px solid #e2e8f0;border-radius:16px 16px 0 0;padding:10px 14px 18px;box-shadow:0 -10px 28px rgba(15,23,42,0.18);display:flex;flex-direction:column;gap:10px;color:#111827;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;pointer-events:auto;";

  lockBackgroundScrollOnBottomSheet(modal, card);

  const header = document.createElement("div");
  header.style.cssText =
    "position:sticky;top:-10px;z-index:5;background:#ffffff;display:flex;justify-content:space-between;align-items:center;padding:6px 0 8px;border-bottom:1px solid #e2e8f0;";

  const title = document.createElement("span");
  title.textContent = typeof targetRowIdx === "number" ? `Row ${targetRowIdx + 1} Box Settings` : "Box Settings";
  title.style.cssText = "font-size:0.94rem;font-weight:800;color:#111827;";

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "X";
  closeBtn.style.cssText =
    "border:none;background:#f8fafc;border-radius:8px;min-width:32px;min-height:32px;font-size:0.95rem;font-weight:700;color:#334155;cursor:pointer;";

  const restoreSnapshot = () => {
    clearBoxPreviewHighlights();
    data.boxSizes = JSON.parse(JSON.stringify(snapshotGlobalSizes));
    (data.sections || []).forEach((s, idx) => {
      if (s) {
        s.customBoxSizes = snapshotRowCustomSizes[idx] ? JSON.parse(JSON.stringify(snapshotRowCustomSizes[idx])) : null;
      }
      if (snapshotSectionsItems[idx]) {
        s.items = JSON.parse(JSON.stringify(snapshotSectionsItems[idx]));
      }
    });
    if (typeof window.applyBoxSizeStyles === "function") {
      window.applyBoxSizeStyles();
    }
    modal.remove();
    renderSections();
    attachOwnerStoreEditHandlers();
  };

  closeBtn.onclick = restoreSnapshot;
  header.appendChild(title);
  header.appendChild(closeBtn);

  function buildBoxSection(sectionLabel, targetObj, selector, limits) {
    const secWrap = document.createElement("div");
    secWrap.style.cssText =
      "border:1px solid #e2e8f0;background:#f8fafc;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:8px;flex-shrink:0;";

    const secHead = document.createElement("div");
    secHead.style.cssText = "display:flex;justify-content:space-between;align-items:center;";

    const secTitle = document.createElement("span");
    secTitle.textContent = sectionLabel;
    secTitle.style.cssText = `font-size:0.86rem;font-weight:800;color:${SOFT_POPUP_BTN_TEXT};`;

    const badge = document.createElement("span");
    badge.style.cssText = "font-size:0.74rem;font-weight:700;color:#475569;";

    const updateBadge = () => {
      badge.textContent = `${targetObj.width}x${targetObj.height}px | Price ${targetObj.priceFontSize}px`;
    };
    updateBadge();

    secHead.appendChild(secTitle);
    secHead.appendChild(badge);
    secWrap.appendChild(secHead);

    const rows = [];

    const addControlRow = (labelTxt, propKey, minV, maxV, stepV) => {
      const row = document.createElement("div");
      row.style.cssText = "display:flex;flex-direction:column;gap:3px;";

      const topLine = document.createElement("div");
      topLine.style.cssText = "display:flex;justify-content:space-between;align-items:center;";

      const lbl = document.createElement("span");
      lbl.textContent = labelTxt;
      lbl.style.cssText = "font-size:0.78rem;font-weight:700;color:#334155;";

      const numInput = document.createElement("input");
      numInput.type = "number";
      numInput.min = String(minV);
      numInput.max = String(maxV);
      numInput.step = String(stepV);
      numInput.value = String(targetObj[propKey]);
      numInput.style.cssText =
        "width:64px;padding:3px 6px;border:1px solid #cbd5e1;border-radius:7px;font-size:0.8rem;font-weight:700;color:#111827;text-align:right;background:#ffffff;";

      const applyValue = (rawVal) => {
        const parsed = Number(rawVal);
        if (!Number.isFinite(parsed)) return;
        const clamped = Math.max(minV, Math.min(maxV, Math.round(parsed)));
        targetObj[propKey] = clamped;
        knobSlider.setValue(clamped);
        numInput.value = String(clamped);
        updateBadge();
        applyBoxSizePanelToDom(sizes);
        highlightBoxPreview(selector, targetObj.width, targetObj.height, accentHex);
      };

      const knobSlider = createBlueKnobSlider(minV, maxV, stepV, targetObj[propKey], (nextVal) => {
        applyValue(nextVal);
      });

      numInput.onchange = () => applyValue(numInput.value);

      topLine.appendChild(lbl);
      topLine.appendChild(numInput);
      row.appendChild(topLine);
      row.appendChild(knobSlider.element);
      secWrap.appendChild(row);

      rows.push({
        propKey,
        sync: () => {
          knobSlider.setValue(targetObj[propKey]);
          numInput.value = String(targetObj[propKey]);
          updateBadge();
        }
      });
    };

    addControlRow("Width", "width", limits.wMin, limits.wMax, 1);
    addControlRow("Height", "height", limits.hMin, limits.hMax, 1);
    addControlRow("Image Height", "imgHeight", limits.imgMin, limits.imgMax, 1);
    addControlRow("Name Size", "fontSize", limits.fontMin, limits.fontMax, 1);
    addControlRow("Price Size", "priceFontSize", limits.priceMin, limits.priceMax, 1);

    const bgRow = document.createElement("div");
    bgRow.style.cssText =
      "display:flex;justify-content:space-between;align-items:center;gap:8px;padding-top:4px;border-top:1px dashed #e2e8f0;";

    const bgLbl = document.createElement("span");
    bgLbl.textContent = `Box Background Color (${sectionLabel})`;
    bgLbl.style.cssText = "font-size:0.78rem;font-weight:700;color:#334155;";

    const bgColorBtn = document.createElement("button");
    bgColorBtn.type = "button";
    bgColorBtn.textContent = "Pick Color";
    bgColorBtn.style.cssText =
      "min-height:32px;padding:4px 10px;border-radius:8px;font-size:0.76rem;font-weight:700;cursor:pointer;";
    bgColorBtn.onclick = () => {
      openStandaloneColorPicker(targetObj.bgColor || "#ffffff", (hex) => {
        targetObj.bgColor = hex;
        targetObj.textBgTransparent = false;
        noBgChk.checked = false;
        syncNoBgToggleActive();
        applyBoxSizePanelToDom(sizes);
        highlightBoxPreview(selector, targetObj.width, targetObj.height, accentHex);
      });
    };
    bindSoftToAccentButton(bgColorBtn);

    bgRow.appendChild(bgLbl);
    bgRow.appendChild(bgColorBtn);
    secWrap.appendChild(bgRow);

    const noBgRow = document.createElement("div");
    noBgRow.style.cssText =
      "display:flex;justify-content:space-between;align-items:center;gap:8px;padding-top:4px;border-top:1px dashed #e2e8f0;";

    const noBgLabel = document.createElement("label");
    noBgLabel.style.cssText =
      "display:flex;align-items:center;gap:6px;font-size:0.78rem;font-weight:700;color:#334155;cursor:pointer;";

    const noBgChk = document.createElement("input");
    noBgChk.type = "checkbox";
    noBgChk.checked = Boolean(targetObj.textBgTransparent);
    noBgChk.style.cssText = "width:18px;height:18px;cursor:pointer;";

    const noBgTxt = document.createElement("span");
    noBgTxt.textContent = `Transparent Box (No BG) — ${sectionLabel}`;

    const syncNoBgToggleActive = () => {
      const active = Boolean(noBgChk.checked);
      noBgRow.style.background = active ? SOFT_POPUP_BTN_BG : "transparent";
      noBgRow.style.borderRadius = "8px";
      noBgRow.style.padding = active ? "6px" : "4px 0 0 0";
      noBgTxt.style.color = active ? SOFT_POPUP_BTN_TEXT : "#334155";
      noBgTxt.style.fontWeight = active ? "800" : "700";
    };

    noBgChk.onchange = () => {
      targetObj.textBgTransparent = Boolean(noBgChk.checked);
      syncNoBgToggleActive();
      applyBoxSizePanelToDom(sizes);
      highlightBoxPreview(selector, targetObj.width, targetObj.height, accentHex);
    };

    noBgLabel.appendChild(noBgChk);
    noBgLabel.appendChild(noBgTxt);
    noBgRow.appendChild(noBgLabel);
    secWrap.appendChild(noBgRow);
    syncNoBgToggleActive();

    const priceColorRow = document.createElement("div");
    priceColorRow.style.cssText =
      "display:flex;justify-content:space-between;align-items:center;gap:8px;padding-top:4px;border-top:1px dashed #e2e8f0;";

    const priceColorLbl = document.createElement("span");
    priceColorLbl.textContent = `Price Color (${sectionLabel})`;
    priceColorLbl.style.cssText = "font-size:0.78rem;font-weight:700;color:#334155;";

    const priceColorBtn = document.createElement("button");
    priceColorBtn.type = "button";
    priceColorBtn.textContent = "Pick Color";
    priceColorBtn.style.cssText =
      "min-height:32px;padding:4px 10px;border-radius:8px;font-size:0.76rem;font-weight:700;cursor:pointer;";
    priceColorBtn.onclick = () => {
      openStandaloneColorPicker(targetObj.priceColor || "#111827", (hex) => {
        targetObj.priceColor = hex;
        applyBoxSizePanelToDom(sizes);
        highlightBoxPreview(selector, targetObj.width, targetObj.height, accentHex);
      });
    };
    bindSoftToAccentButton(priceColorBtn);

    priceColorRow.appendChild(priceColorLbl);
    priceColorRow.appendChild(priceColorBtn);
    secWrap.appendChild(priceColorRow);

    return {
      secWrap,
      syncAll: () => {
        rows.forEach((r) => r.sync());
        noBgChk.checked = Boolean(targetObj.textBgTransparent);
        syncNoBgToggleActive();
      }
    };
  }

  const miniSec = buildBoxSection("Mini Box", sizes.miniBox, ".mini-box", {
    wMin: 64,
    wMax: 180,
    hMin: 90,
    hMax: 240,
    imgMin: 44,
    imgMax: 160,
    fontMin: 9,
    fontMax: 26,
    priceMin: 9,
    priceMax: 26
  });

  const prodSec = buildBoxSection("Product Box", sizes.productBox, ".item-box", {
    wMin: 110,
    wMax: 320,
    hMin: 165,
    hMax: 420,
    imgMin: 80,
    imgMax: 260,
    fontMin: 10,
    fontMax: 30,
    priceMin: 10,
    priceMax: 28
  });

  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.textContent = "Reset Default";
  resetBtn.style.cssText =
    "min-height:40px;padding:8px 10px;border-radius:10px;font-size:0.8rem;font-weight:700;cursor:pointer;flex-shrink:0;";
  resetBtn.onclick = () => {
    sizes.miniBox = { ...FALLBACK_BOX_SIZES.miniBox };
    sizes.productBox = { ...FALLBACK_BOX_SIZES.productBox };
    (data.sections || []).forEach((s) => {
      if (s) s.customBoxSizes = null;
    });
    miniSec.syncAll();
    prodSec.syncAll();
    resetBoxItemsNameAndPrice(data);
    applyBoxSizePanelToDom(sizes);
    renderSections();
    attachOwnerStoreEditHandlers();
    highlightBoxPreview(".mini-box", sizes.miniBox.width, sizes.miniBox.height, accentHex);
    highlightBoxPreview(".item-box", sizes.productBox.width, sizes.productBox.height, accentHex);
  };
  bindSoftToAccentButton(resetBtn);

  const commitBoxChanges = () => {
    (data.sections || []).forEach((s) => {
      if (s) s.customBoxSizes = null;
    });
    applyBoxSizePanelToDom(sizes);
    clearBoxPreviewHighlights();
    modal.remove();
    renderSections();
    attachOwnerStoreEditHandlers();
  };

  const footer = document.createElement("div");
  footer.style.cssText = "display:flex;gap:6px;margin-top:2px;flex-shrink:0;flex-wrap:wrap;";

  const applyBtn = document.createElement("button");
  applyBtn.type = "button";
  applyBtn.textContent = "Apply";
  applyBtn.style.cssText =
    "flex:1;min-height:40px;padding:8px 12px;border-radius:10px;font-size:0.82rem;font-weight:700;cursor:pointer;";
  applyBtn.onclick = commitBoxChanges;
  bindSoftToAccentButton(applyBtn);

  footer.appendChild(resetBtn);
  footer.appendChild(applyBtn);

  card.appendChild(header);
  if (targetRowIdx === 0) {
    card.appendChild(miniSec.secWrap);
    card.appendChild(prodSec.secWrap);
  } else {
    card.appendChild(prodSec.secWrap);
    card.appendChild(miniSec.secWrap);
  }
  card.appendChild(footer);
  modal.appendChild(card);
  document.body.appendChild(modal);
}

function makeToggleColorBox(titleText, enabledVal, colorVal, accentHex, onToggle, onColorChange) {
  const box = document.createElement("div");
  box.style.cssText =
    "border:1px solid #e2e8f0;background:#f8fafc;border-radius:12px;padding:11px;display:flex;flex-direction:column;gap:10px;";

  const head = document.createElement("div");
  head.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;";

  const toggleLabel = document.createElement("label");
  toggleLabel.style.cssText =
    "display:flex;align-items:center;gap:8px;min-height:36px;font-size:0.88rem;font-weight:700;color:#111827;cursor:pointer;flex:1;";

  const chk = document.createElement("input");
  chk.type = "checkbox";
  chk.checked = Boolean(enabledVal);
  chk.style.cssText = "width:20px;height:20px;cursor:pointer;flex-shrink:0;";

  const txt = document.createElement("span");
  txt.textContent = titleText;

  const syncToggleHighlight = () => {
    const isChecked = Boolean(chk.checked);
    box.style.borderColor = isChecked ? SOFT_POPUP_BTN_BORDER : "#e2e8f0";
    box.style.background = isChecked ? SOFT_POPUP_BTN_BG : "#f8fafc";
    txt.style.color = isChecked ? SOFT_POPUP_BTN_TEXT : "#111827";
  };

  chk.onchange = () => {
    syncToggleHighlight();
    onToggle(chk.checked);
  };

  toggleLabel.appendChild(chk);
  toggleLabel.appendChild(txt);

  const colorBtn = document.createElement("button");
  colorBtn.type = "button";
  colorBtn.textContent = "Color";
  colorBtn.style.cssText =
    "min-height:34px;padding:4px 10px;border-radius:8px;font-size:0.78rem;font-weight:700;cursor:pointer;flex-shrink:0;";
  colorBtn.onclick = () => {
    openStandaloneColorPicker(colorVal || "#38bdf8", (hex) => {
      onColorChange(hex);
    });
  };
  bindSoftToAccentButton(colorBtn);

  head.appendChild(toggleLabel);
  head.appendChild(colorBtn);
  box.appendChild(head);

  const extraWrap = document.createElement("div");
  extraWrap.style.cssText = "display:flex;flex-direction:column;gap:8px;";
  box.appendChild(extraWrap);

  syncToggleHighlight();

  return { box, extraWrap, chk, colorBtn, syncToggleHighlight };
}

function openCustomTextStylePopup(config) {
  const existing = document.getElementById("ownerStoreNameModal");
  if (existing) existing.remove();

  const data = getWorkingStoreData();
  const accentHex = getEditorFixedColor();

  const isStore = config.targetType === "store";
  const isSection = config.targetType === "section";
  const secObj = isSection || config.targetType === "item" ? data.sections[config.sIdx] : null;
  const itemObj = config.targetType === "item" ? secObj?.items?.find((i) => i.id === config.itemId) : null;
  const isItemBox = Boolean(itemObj && typeof config.sIdx === "number");

  let currentText = "";
  let defaultSize = 14;
  let minSize = 10;
  let maxSize = 28;
  let defaultColor = "#111827";
  let currentStyleSource = null;

  if (isStore) {
    currentText = data.storeTitle !== undefined && data.storeTitle !== null ? String(data.storeTitle) : "Store Name";
    defaultSize = 30;
    minSize = 16;
    maxSize = 56;
    defaultColor = STORE_NAME_COLORS[0];
    currentStyleSource = data.titleStyle || {
      fontFamily: data.titleFont,
      fontStyle: data.titleFontStyle,
      fontSize: data.titleSize,
      color: data.titleColor
    };
  } else if (isSection && secObj) {
    currentText = secObj.title !== undefined && secObj.title !== null ? String(secObj.title) : "Name";
    defaultSize = 16;
    minSize = 12;
    maxSize = 30;
    defaultColor = "#111827";
    currentStyleSource = secObj.titleStyle;
  } else if (itemObj) {
    currentText = itemObj.name !== undefined && itemObj.name !== null ? String(itemObj.name) : "Item";
    defaultSize = 13;
    minSize = 10;
    maxSize = 24;
    defaultColor = "#111827";
    currentStyleSource = itemObj.nameStyle;
  } else {
    return;
  }

  const st = normalizeTextStyle(currentStyleSource, {
    fontSize: defaultSize,
    fontWeight: isStore ? 700 : 600,
    color: defaultColor
  });
  st.fontSize = Math.max(minSize, Math.min(maxSize, st.fontSize));
  st.borderWidth = getSafeThinBorderWidth(st.fontSize, st.borderWidth);

  const boxDefaults = isItemBox ? getEffectiveBoxSizesForSection(data, config.sIdx) : null;
  const basePriceDefaults = isItemBox
    ? (config.sIdx === 0 ? boxDefaults.miniBox : boxDefaults.productBox)
    : null;

  let draftPriceText = isItemBox
    ? (itemObj.priceText !== undefined && itemObj.priceText !== null && String(itemObj.priceText).trim() !== ""
      ? String(itemObj.priceText)
      : String(itemObj.price ?? 0))
    : "";
  let draftPriceSize = isItemBox
    ? (Number.isFinite(Number(itemObj.priceFontSize)) && Number(itemObj.priceFontSize) > 0
      ? Number(itemObj.priceFontSize)
      : basePriceDefaults.priceFontSize)
    : 13;
  let draftPriceColor = isItemBox
    ? (itemObj.priceColor || basePriceDefaults.priceColor || "#111827")
    : "#111827";
  let draftItemImg = isItemBox ? (itemObj.img || "") : "";

  const isBottomSheet = true;
  const modal = document.createElement("div");
  modal.id = "ownerStoreNameModal";
  modal.style.cssText =
    "position:fixed;inset:0;z-index:125;background:transparent;display:flex;align-items:flex-end;justify-content:center;padding:0;pointer-events:auto;touch-action:none;";

  const card = document.createElement("div");
  card.style.cssText =
    "width:100%;max-width:480px;height:54vh;max-height:54vh;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;background:#ffffff;border-top:2px solid #e2e8f0;border-radius:16px 16px 0 0;padding:10px 14px 18px;box-shadow:0 -10px 28px rgba(15,23,42,0.22);display:flex;flex-direction:column;gap:12px;pointer-events:auto;";

  lockBackgroundScrollOnBottomSheet(modal, card);

  const stickyHeader = document.createElement("div");
  stickyHeader.style.cssText =
    `position:sticky;top:${isBottomSheet ? "-10px" : "0"};z-index:20;background:#ffffff;padding-bottom:8px;border-bottom:1px solid #e2e8f0;display:flex;flex-direction:column;gap:6px;`;

  const topBar = document.createElement("div");
  topBar.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;";

  const heading = document.createElement("div");
  heading.textContent = config.modalTitle || "Edit";
  heading.style.cssText = "font-size:0.98rem;font-weight:800;color:#111827;";

  const topCloseBtn = document.createElement("button");
  topCloseBtn.type = "button";
  topCloseBtn.textContent = "X";
  topCloseBtn.style.cssText =
    "border:none;background:#f8fafc;border-radius:8px;min-width:34px;min-height:34px;font-size:1rem;font-weight:700;color:#334155;cursor:pointer;";
  topCloseBtn.onclick = () => modal.remove();

  topBar.appendChild(heading);
  topBar.appendChild(topCloseBtn);

  const previewBox = document.createElement("div");
  previewBox.style.cssText =
    `padding:8px 12px;border-radius:10px;background:${isStore ? "#1e293b" : "#f8fafc"};border:1px solid #e2e8f0;min-height:42px;max-height:105px;overflow:auto;display:flex;align-items:center;justify-content:center;text-align:center;`;

  const previewText = document.createElement("span");
  previewText.style.cssText = "display:inline-block;line-height:1.2;white-space:pre-line;word-break:normal;";
  previewBox.appendChild(previewText);

  stickyHeader.appendChild(topBar);
  stickyHeader.appendChild(previewBox);

  let glowCtrl;
  let borderCtrl;
  let bgCtrl;
  let textColorTriggerBtn;
  let renderFontScrollList;
  let selectedPresetIdx = -1;

  function syncAllControlsFromState() {
    if (glowCtrl) {
      glowCtrl.chk.checked = Boolean(st.glowEnabled);
      if (glowCtrl.syncToggleHighlight) glowCtrl.syncToggleHighlight();
    }
    if (borderCtrl) {
      borderCtrl.chk.checked = Boolean(st.borderEnabled);
      if (borderCtrl.syncToggleHighlight) borderCtrl.syncToggleHighlight();
    }
    if (bgCtrl) {
      bgCtrl.chk.checked = Boolean(st.bgEnabled);
      if (bgCtrl.syncToggleHighlight) bgCtrl.syncToggleHighlight();
    }
    if (renderFontScrollList) {
      renderFontScrollList();
    }
  }

  function syncPreview() {
    previewText.textContent = textInput.value.length > 0
      ? textInput.value
      : (isStore ? "Store Name" : isSection ? "Name" : "Item");
    applyTextStyleToElement(previewText, st);
    previewText.style.lineHeight = "1.2";
    previewText.style.whiteSpace = "pre-line";
    previewText.style.overflow = "visible";
    if (!st.bgEnabled) {
      previewText.style.padding = "0px";
      previewText.style.borderRadius = "0px";
    }
  }

  const nameSectionBox = document.createElement("div");
  nameSectionBox.style.cssText =
    "border:1px solid #e2e8f0;background:#ffffff;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:10px;";

  const nameSecHead = document.createElement("span");
  nameSecHead.textContent = "Name & Style";
  nameSecHead.style.cssText = `font-size:0.86rem;font-weight:800;color:${SOFT_POPUP_BTN_TEXT};`;

  const textInput = document.createElement("textarea");
  textInput.rows = 2;
  textInput.value = currentText;
  textInput.placeholder = "Enter name (Press Enter for a new line)";
  textInput.style.cssText =
    "width:100%;min-height:52px;max-height:110px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:10px;font-size:0.92rem;line-height:1.35;color:#111827;box-sizing:border-box;resize:vertical;overflow:auto;font-family:inherit;";
  textInput.oninput = syncPreview;

  const presetWrap = document.createElement("div");
  presetWrap.style.cssText = "display:grid;grid-template-columns:repeat(2,1fr);gap:8px;";

  const presets = [
    {
      label: "Clean",
      apply: () => {
        st.glowEnabled = false;
        st.borderEnabled = false;
        st.bgEnabled = false;
        st.fontWeight = isStore ? 700 : 600;
      }
    },
    {
      label: "Neon Glow",
      apply: () => {
        st.glowEnabled = true;
        st.glowColor = "#38bdf8";
        st.glowSize = 14;
        st.borderEnabled = false;
        st.fontWeight = 800;
      }
    },
    {
      label: "Clear Border",
      apply: () => {
        st.glowEnabled = false;
        st.borderEnabled = true;
        st.borderColor = "#0f172a";
        st.borderWidth = getSafeThinBorderWidth(st.fontSize, 1.4);
        st.fontWeight = 700;
      }
    },
    {
      label: "Badge Box",
      apply: () => {
        st.bgEnabled = true;
        st.bgColor = "#0f172a";
        st.bgOpacity = 0.72;
        st.bgRadius = 10;
        st.color = "#ffffff";
      }
    }
  ];

  const presetControllers = [];
  presets.forEach((p, pIdx) => {
    const pBtn = document.createElement("button");
    pBtn.type = "button";
    pBtn.textContent = p.label;
    pBtn.style.cssText =
      "min-height:36px;padding:6px 10px;border-radius:10px;font-size:0.82rem;font-weight:700;cursor:pointer;";
    const ctrl = bindSoftToAccentButton(pBtn, { isSelected: false });
    presetControllers.push(ctrl);
    pBtn.onclick = () => {
      selectedPresetIdx = pIdx;
      p.apply();
      presetControllers.forEach((c, idx) => c.setSelected(idx === selectedPresetIdx));
      syncAllControlsFromState();
      syncPreview();
    };
    presetWrap.appendChild(pBtn);
  });

  const mainColorRow = document.createElement("div");
  mainColorRow.style.cssText =
    "display:flex;justify-content:space-between;align-items:center;gap:10px;border:1px solid #e2e8f0;background:#f8fafc;border-radius:10px;padding:8px 10px;";

  const mainColorLbl = document.createElement("span");
  mainColorLbl.textContent = "Text Color";
  mainColorLbl.style.cssText = "font-size:0.84rem;font-weight:700;color:#111827;cursor:pointer;flex:1;";

  textColorTriggerBtn = document.createElement("button");
  textColorTriggerBtn.type = "button";
  textColorTriggerBtn.textContent = "Pick Color";
  textColorTriggerBtn.style.cssText =
    "min-height:34px;padding:5px 12px;border-radius:8px;font-size:0.78rem;font-weight:700;cursor:pointer;";

  const triggerTextColorPicker = () => {
    openStandaloneColorPicker(st.color || "#ffffff", (hex) => {
      st.color = hex;
      syncPreview();
    });
  };

  mainColorLbl.onclick = triggerTextColorPicker;
  textColorTriggerBtn.onclick = triggerTextColorPicker;
  bindSoftToAccentButton(textColorTriggerBtn);

  mainColorRow.appendChild(mainColorLbl);
  mainColorRow.appendChild(textColorTriggerBtn);

  const fontWrap = document.createElement("div");
  fontWrap.style.cssText =
    "display:flex;flex-direction:column;gap:8px;border:1px solid #e2e8f0;background:#f8fafc;border-radius:10px;padding:8px 10px;";

  const fontHeader = document.createElement("div");
  fontHeader.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;";

  const fontLbl = document.createElement("span");
  fontLbl.textContent = "Font Style (100)";
  fontLbl.style.cssText = "font-size:0.84rem;font-weight:700;color:#111827;";

  const toggleFontListBtn = document.createElement("button");
  toggleFontListBtn.type = "button";
  toggleFontListBtn.textContent = "Choose Font";
  toggleFontListBtn.style.cssText =
    "padding:5px 10px;min-height:32px;border-radius:8px;font-size:0.76rem;font-weight:700;cursor:pointer;max-width:62%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;";
  const fontToggleCtrl = bindSoftToAccentButton(toggleFontListBtn);

  fontHeader.appendChild(fontLbl);
  fontHeader.appendChild(toggleFontListBtn);

  const fontScrollBox = document.createElement("div");
  fontScrollBox.style.cssText =
    "display:none;flex-direction:column;gap:4px;max-height:155px;overflow-y:auto;padding:6px;border:1px solid #e2e8f0;border-radius:10px;background:#ffffff;";

  const syncChooseFontBtnLabel = () => {
    const matched = STORE_FONT_OPTIONS.find(
      (o) =>
        o.value === st.fontFamily &&
        (o.italic ? "italic" : "normal") === st.fontStyle &&
        Number(o.weight) === Number(st.fontWeight) &&
        Number(o.letterSpacing) === Number(st.letterSpacing)
    );
    toggleFontListBtn.textContent = matched ? matched.label : "Choose Font";
  };

  toggleFontListBtn.onclick = () => {
    const isHidden = fontScrollBox.style.display === "none";
    fontScrollBox.style.display = isHidden ? "flex" : "none";
    fontToggleCtrl.setSelected(isHidden);
  };

  const fontItemControllers = [];
  STORE_FONT_OPTIONS.forEach((opt) => {
    const itemBtn = document.createElement("button");
    itemBtn.type = "button";
    itemBtn.textContent = opt.label;
    itemBtn.style.cssText =
      `width:100%;text-align:left;padding:7px 9px;min-height:34px;border-radius:8px;font-family:${opt.value};font-style:${opt.italic ? "italic" : "normal"};font-weight:${opt.weight || 600};letter-spacing:${opt.letterSpacing || 0}px;text-transform:${opt.textTransform || "none"};font-size:0.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;flex-shrink:0;`;
    const ctrl = bindSoftToAccentButton(itemBtn, { isSelected: false });
    fontItemControllers.push(ctrl);
    itemBtn.onclick = () => {
      st.fontFamily = opt.value;
      st.fontStyle = opt.italic ? "italic" : "normal";
      st.fontWeight = opt.weight || st.fontWeight;
      st.letterSpacing = opt.letterSpacing ?? 0;
      st.textTransform = opt.textTransform || "none";
      renderFontScrollList();
      syncChooseFontBtnLabel();
      syncPreview();
      fontScrollBox.style.display = "none";
      fontToggleCtrl.setSelected(false);
    };
    fontScrollBox.appendChild(itemBtn);
  });

  renderFontScrollList = () => {
    fontItemControllers.forEach((ctrl, idx) => {
      const opt = STORE_FONT_OPTIONS[idx];
      const active =
        opt.value === st.fontFamily &&
        (opt.italic ? "italic" : "normal") === st.fontStyle &&
        Number(opt.weight) === Number(st.fontWeight) &&
        Number(opt.letterSpacing) === Number(st.letterSpacing);
      ctrl.setSelected(active);
    });
    syncChooseFontBtnLabel();
  };

  fontWrap.appendChild(fontHeader);
  fontWrap.appendChild(fontScrollBox);

  const sizeSlider = makeLabeledSlider("Size", minSize, maxSize, 1, st.fontSize, "px", accentHex, (val) => {
    st.fontSize = val;
    st.borderWidth = getSafeThinBorderWidth(st.fontSize, st.borderWidth);
    syncPreview();
  });

  const weightSlider = makeLabeledSlider("Thickness (Thin / Bold)", 300, 900, 50, st.fontWeight, "", accentHex, (val) => {
    st.fontWeight = val;
    syncPreview();
  });

  glowCtrl = makeToggleColorBox(
    "Glow",
    st.glowEnabled,
    st.glowColor,
    accentHex,
    (checked) => {
      st.glowEnabled = checked;
      syncPreview();
    },
    (hex) => {
      st.glowColor = hex;
      syncPreview();
    }
  );
  glowCtrl.extraWrap.appendChild(
    makeLabeledSlider("Glow Spread", 2, 28, 1, st.glowSize, "px", accentHex, (val) => {
      st.glowSize = val;
      syncPreview();
    })
  );

  const maxClearSlider = Math.max(1.2, Math.min(2.6, Number((st.fontSize * 0.08).toFixed(1))));
  borderCtrl = makeToggleColorBox(
    "Clear Border",
    st.borderEnabled,
    st.borderColor,
    accentHex,
    (checked) => {
      st.borderEnabled = checked;
      syncPreview();
    },
    (hex) => {
      st.borderColor = hex;
      syncPreview();
    }
  );
  borderCtrl.extraWrap.appendChild(
    makeLabeledSlider("Border Width", 0.8, maxClearSlider, 0.1, st.borderWidth, "px", accentHex, (val) => {
      st.borderWidth = getSafeThinBorderWidth(st.fontSize, val);
      syncPreview();
    })
  );

  bgCtrl = makeToggleColorBox(
    "Background",
    st.bgEnabled,
    st.bgColor,
    accentHex,
    (checked) => {
      st.bgEnabled = checked;
      syncPreview();
    },
    (hex) => {
      st.bgColor = hex;
      syncPreview();
    }
  );
  bgCtrl.extraWrap.appendChild(
    makeLabeledSlider("Background Opacity", 0.1, 1, 0.05, st.bgOpacity, "", accentHex, (val) => {
      st.bgOpacity = val;
      syncPreview();
    })
  );
  bgCtrl.extraWrap.appendChild(
    makeLabeledSlider("Corner Roundness", 0, 20, 1, st.bgRadius, "px", accentHex, (val) => {
      st.bgRadius = val;
      syncPreview();
    })
  );

  nameSectionBox.appendChild(nameSecHead);
  nameSectionBox.appendChild(textInput);
  nameSectionBox.appendChild(presetWrap);
  nameSectionBox.appendChild(mainColorRow);
  nameSectionBox.appendChild(fontWrap);
  nameSectionBox.appendChild(sizeSlider);
  nameSectionBox.appendChild(weightSlider);
  nameSectionBox.appendChild(glowCtrl.box);
  nameSectionBox.appendChild(borderCtrl.box);
  nameSectionBox.appendChild(bgCtrl.box);

  let boxPhotoWrap = null;
  let photoStatusBadge = null;
  if (isItemBox) {
    boxPhotoWrap = document.createElement("div");
    boxPhotoWrap.style.cssText =
      "border:1px solid #e2e8f0;background:#ffffff;border-radius:12px;padding:10px;display:flex;justify-content:space-between;align-items:center;gap:8px;";

    const photoLeft = document.createElement("div");
    photoLeft.style.cssText = "display:flex;flex-direction:column;gap:2px;";

    const photoTitle = document.createElement("span");
    photoTitle.textContent = "Photo";
    photoTitle.style.cssText = `font-size:0.86rem;font-weight:800;color:${SOFT_POPUP_BTN_TEXT};`;

    photoStatusBadge = document.createElement("span");
    photoStatusBadge.textContent = draftItemImg ? "Photo Set" : "No Photo";
    photoStatusBadge.style.cssText = "font-size:0.76rem;font-weight:700;color:#475569;";

    photoLeft.appendChild(photoTitle);
    photoLeft.appendChild(photoStatusBadge);

    const pBtnGroup = document.createElement("div");
    pBtnGroup.style.cssText = "display:flex;gap:6px;align-items:center;";

    const pickPhotoBtn = document.createElement("button");
    pickPhotoBtn.type = "button";
    pickPhotoBtn.textContent = "Choose Photo";
    pickPhotoBtn.style.cssText =
      "min-height:34px;padding:5px 11px;border-radius:8px;font-size:0.78rem;font-weight:700;cursor:pointer;";
    pickPhotoBtn.onclick = () => {
      const fileInput = ensureOwnerInlineFileInput();
      pendingOwnerEditSlot = {
        type: "item",
        sIdx: config.sIdx,
        itemId: config.itemId,
        reopenBoxEditModal: true,
        modalTitle: config.modalTitle,
        modalScrollTop: card.scrollTop || 0
      };
      fileInput.value = "";
      fileInput.click();
    };
    bindSoftToAccentButton(pickPhotoBtn);

    const removePhotoBtn = document.createElement("button");
    removePhotoBtn.type = "button";
    removePhotoBtn.textContent = "Remove Photo";
    removePhotoBtn.style.cssText =
      "min-height:34px;padding:5px 10px;border:1px solid #fecaca;border-radius:8px;background:#fff5f5;color:#b91c1c;font-size:0.78rem;font-weight:700;cursor:pointer;";
    removePhotoBtn.onclick = () => {
      draftItemImg = "";
      itemObj.img = "";
      if (photoStatusBadge) photoStatusBadge.textContent = "No Photo";
      syncTargetBoxPhotoOnScreen(config.sIdx, config.itemId, "");
    };

    pBtnGroup.appendChild(pickPhotoBtn);
    pBtnGroup.appendChild(removePhotoBtn);
    boxPhotoWrap.appendChild(photoLeft);
    boxPhotoWrap.appendChild(pBtnGroup);
  }

  let boxPriceWrap = null;
  let priceInput = null;
  let priceLiveBadge = null;
  let pSizeSlider = null;
  if (isItemBox) {
    boxPriceWrap = document.createElement("div");
    boxPriceWrap.style.cssText =
      "border:1px solid #e2e8f0;background:#ffffff;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:8px;";

    const priceTopRow = document.createElement("div");
    priceTopRow.style.cssText = "display:flex;justify-content:space-between;align-items:center;";

    const priceTopLbl = document.createElement("span");
    priceTopLbl.textContent = "Price & Size";
    priceTopLbl.style.cssText = `font-size:0.86rem;font-weight:800;color:${SOFT_POPUP_BTN_TEXT};`;

    priceLiveBadge = document.createElement("span");
    priceLiveBadge.style.cssText = "display:inline-block;font-weight:700;line-height:1.1;";

    priceTopRow.appendChild(priceTopLbl);
    priceTopRow.appendChild(priceLiveBadge);

    const syncPriceLivePreview = () => {
      const raw = (priceInput ? priceInput.value : draftPriceText).trim();
      const disp = raw.length > 0 ? (raw.startsWith("₹") || raw.startsWith("$") ? raw : `₹${raw}`) : "₹0";
      if (priceLiveBadge) {
        priceLiveBadge.textContent = disp;
        priceLiveBadge.style.fontSize = `${draftPriceSize}px`;
        priceLiveBadge.style.color = draftPriceColor;
      }
      const domPriceEl = getTargetBoxPriceElement(config.sIdx, config.itemId);
      if (domPriceEl) {
        domPriceEl.textContent = disp;
        domPriceEl.style.setProperty("font-size", `${draftPriceSize}px`, "important");
        domPriceEl.style.setProperty("color", draftPriceColor, "important");
      }
    };

    priceInput = document.createElement("input");
    priceInput.type = "text";
    priceInput.value = draftPriceText;
    priceInput.placeholder = "Enter price (e.g. 99 or 150/-)";
    priceInput.style.cssText =
      "width:100%;min-height:36px;padding:6px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.9rem;font-weight:700;color:#111827;background:#f8fafc;box-sizing:border-box;";
    priceInput.oninput = () => {
      draftPriceText = priceInput.value;
      syncPriceLivePreview();
    };

    pSizeSlider = makeLabeledSlider("Price Size", 9, 28, 1, draftPriceSize, "px", accentHex, (val) => {
      draftPriceSize = val;
      syncPriceLivePreview();
    });

    const pColorRow = document.createElement("div");
    pColorRow.style.cssText =
      "display:flex;justify-content:space-between;align-items:center;gap:8px;border:1px solid #e2e8f0;background:#f8fafc;border-radius:10px;padding:8px 10px;";

    const pColorLbl = document.createElement("span");
    pColorLbl.textContent = "Price Color";
    pColorLbl.style.cssText = "font-size:0.82rem;font-weight:700;color:#111827;";

    const pColorBtn = document.createElement("button");
    pColorBtn.type = "button";
    pColorBtn.textContent = "Pick Color";
    pColorBtn.style.cssText =
      "min-height:32px;padding:4px 10px;border-radius:8px;font-size:0.76rem;font-weight:700;cursor:pointer;";
    pColorBtn.onclick = () => {
      openStandaloneColorPicker(draftPriceColor, (hex) => {
        draftPriceColor = hex;
        syncPriceLivePreview();
      });
    };
    bindSoftToAccentButton(pColorBtn);

    pColorRow.appendChild(pColorLbl);
    pColorRow.appendChild(pColorBtn);

    boxPriceWrap.appendChild(priceTopRow);
    boxPriceWrap.appendChild(priceInput);
    boxPriceWrap.appendChild(pSizeSlider);
    boxPriceWrap.appendChild(pColorRow);

    syncPriceLivePreview();
  }

  const footer = document.createElement("div");
  footer.style.cssText = "display:flex;gap:6px;margin-top:4px;flex-wrap:wrap;";

  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.textContent = "Reset";
  resetBtn.style.cssText =
    "min-height:42px;padding:8px 12px;border-radius:10px;font-size:0.82rem;font-weight:700;cursor:pointer;";
  resetBtn.onclick = () => {
    const freshStyle = normalizeTextStyle(null, {
      fontSize: defaultSize,
      fontWeight: isStore ? 700 : 600,
      color: defaultColor
    });
    Object.assign(st, freshStyle);
    st.fontSize = Math.max(minSize, Math.min(maxSize, st.fontSize));
    st.borderWidth = getSafeThinBorderWidth(st.fontSize, st.borderWidth);

    const resetText = isStore ? "Store Name" : isSection ? "Name" : "Item";
    textInput.value = resetText;
    selectedPresetIdx = 0;
    presetControllers.forEach((c, idx) => c.setSelected(idx === 0));
    syncAllControlsFromState();
    syncPreview();

    if (isItemBox) {
      draftItemImg = "";
      itemObj.img = "";
      syncTargetBoxPhotoOnScreen(config.sIdx, config.itemId, "");
      if (photoStatusBadge) photoStatusBadge.textContent = "No Photo";
      draftPriceText = "0";
      if (priceInput) priceInput.value = "0";
      draftPriceSize = basePriceDefaults.priceFontSize;
      draftPriceColor = basePriceDefaults.priceColor || "#111827";
      if (pSizeSlider && typeof pSizeSlider.setSliderValue === "function") {
        pSizeSlider.setSliderValue(draftPriceSize);
      }
      if (priceLiveBadge) {
        priceLiveBadge.textContent = "₹0";
        priceLiveBadge.style.fontSize = `${draftPriceSize}px`;
        priceLiveBadge.style.color = draftPriceColor;
      }
      const domPriceEl = getTargetBoxPriceElement(config.sIdx, config.itemId);
      if (domPriceEl) {
        domPriceEl.textContent = "₹0";
        domPriceEl.style.setProperty("font-size", `${draftPriceSize}px`, "important");
        domPriceEl.style.setProperty("color", draftPriceColor, "important");
      }
    }
  };
  bindSoftToAccentButton(resetBtn);

  const applyBtn = document.createElement("button");
  applyBtn.type = "button";
  applyBtn.textContent = "Apply";
  applyBtn.style.cssText =
    "flex:1;min-height:42px;padding:8px 14px;border-radius:10px;font-weight:700;cursor:pointer;";

  const applyAllBtn = document.createElement("button");
  applyAllBtn.type = "button";
  applyAllBtn.textContent = "Apply to All";
  applyAllBtn.style.cssText =
    "flex:1;min-height:42px;padding:8px 14px;border-radius:10px;font-weight:700;cursor:pointer;";

  const commitStyleSelection = (applyToAll) => {
    const rawEnteredText = textInput.value;
    const finalText = rawEnteredText.length > 0
      ? rawEnteredText
      : (isStore ? "Store Name" : isSection ? "Name" : "Item");
    st.borderWidth = getSafeThinBorderWidth(st.fontSize, st.borderWidth);

    if (isStore) {
      data.storeTitle = finalText;
      data.titleStyle = { ...st };
      data.titleFont = st.fontFamily;
      data.titleFontStyle = st.fontStyle;
      data.titleSize = st.fontSize;
      data.titleColor = st.color;
      modal.remove();
      renderHeader();
      ensureCoverTitleAtBottom(document.querySelector(".cover-wrapper"));
      attachOwnerStoreEditHandlers();
    } else if (isSection && secObj) {
      secObj.title = finalText;
      secObj.titleStyle = { ...st };
      if (applyToAll) {
        (data.sections || []).forEach((s) => {
          s.titleStyle = { ...st };
        });
      }
      modal.remove();
      renderSections();
      attachOwnerStoreEditHandlers();
    } else if (itemObj) {
      itemObj.name = finalText;
      itemObj.nameStyle = { ...st };
      if (isItemBox) {
        const rawPrice = priceInput ? priceInput.value.trim() : draftPriceText.trim();
        itemObj.priceText = rawPrice.length > 0 ? rawPrice : "0";
        const numMatch = rawPrice.match(/(\d+(?:\.\d+)?)/);
        itemObj.price = numMatch ? Number(numMatch[1]) : 0;
        itemObj.priceFontSize = draftPriceSize;
        itemObj.priceColor = draftPriceColor;
        itemObj.img = draftItemImg;
      }
      if (applyToAll) {
        (data.sections || []).forEach((s) => {
          (s.items || []).forEach((it) => {
            it.nameStyle = { ...st };
            if (isItemBox) {
              it.priceFontSize = draftPriceSize;
              it.priceColor = draftPriceColor;
            }
          });
        });
      }
      modal.remove();
      renderSections();
      attachOwnerStoreEditHandlers();
    }
  };

  applyBtn.onclick = () => commitStyleSelection(false);
  applyAllBtn.onclick = () => commitStyleSelection(true);
  bindSoftToAccentButton(applyBtn);
  bindSoftToAccentButton(applyAllBtn);

  footer.appendChild(resetBtn);
  footer.appendChild(applyBtn);
  if (!isStore) {
    footer.appendChild(applyAllBtn);
  }

  card.appendChild(stickyHeader);
  card.appendChild(nameSectionBox);
  if (boxPhotoWrap) card.appendChild(boxPhotoWrap);
  if (boxPriceWrap) card.appendChild(boxPriceWrap);
  card.appendChild(footer);

  modal.appendChild(card);
  document.body.appendChild(modal);

  if (typeof config.initialScrollTop === "number" && config.initialScrollTop > 0) {
    card.scrollTop = config.initialScrollTop;
  }

  syncAllControlsFromState();
  syncPreview();
}

function openStoreNameEditorPopup() {
  openCustomTextStylePopup({
    targetType: "store",
    modalTitle: "Store Name & Style"
  });
}

let rawImageObj = null;
let posX = 0, posY = 0, imgScale = 1, minScale = 1, maxScale = 3.0;
let baseLeft = 0, baseTop = 0;
let isDraggingImg = false, startMouseX = 0, startMouseY = 0;
let pinchStartDist = 0, pinchStartScale = 1;
let onCoverEditorDone = null;
let coverEditorEventsBound = false;
let activeCropConfig = { frameW: 290, frameH: 140, outW: 1080, outH: 520 };

function getBoxCropFrameDimensions(data, sIdx) {
  const sizes = typeof getEffectiveBoxSizesForSection === "function"
    ? getEffectiveBoxSizesForSection(data, sIdx)
    : normalizeBoxSizes(data && data.boxSizes);
  const cfg = sIdx === 0 ? sizes.miniBox : sizes.productBox;
  const maxW = 296;
  const maxH = 165;
  const rawW = Math.max(40, Number(cfg.width) || (sIdx === 0 ? 92 : 150));
  const rawH = Math.max(36, Number(cfg.imgHeight) || (sIdx === 0 ? 74 : 125));
  const scale = Math.min(maxW / rawW, maxH / rawH, 1.8);
  return {
    frameW: Math.max(56, Math.round(rawW * scale)),
    frameH: Math.max(46, Math.round(rawH * scale)),
    outW: Math.max(240, Math.round(rawW * 4)),
    outH: Math.max(180, Math.round(rawH * 4))
  };
}

function applyCropFrameSize(cropDims = null) {
  const box = document.getElementById("cropFrameBox");
  if (!box) return;
  const cfg = cropDims || { frameW: 290, frameH: 140, outW: 1080, outH: 520 };
  activeCropConfig = {
    frameW: cfg.frameW || 290,
    frameH: cfg.frameH || 140,
    outW: cfg.outW || 1080,
    outH: cfg.outH || 520
  };
  box.style.width = `${activeCropConfig.frameW}px`;
  box.style.height = `${activeCropConfig.frameH}px`;
}

function ensureCoverEditorDOM() {
  let screen = document.getElementById("screenPhotoEditor");
  if (!screen) {
    coverEditorEventsBound = false;
    screen = document.createElement("div");
    screen.id = "screenPhotoEditor";
    screen.style.cssText =
      "display:none;position:fixed;inset:0;background:rgba(15,23,42,0.62);z-index:99999;align-items:center;justify-content:center;padding:12px;";

    screen.innerHTML = `
      <div class="editor-popup-card" style="width:100%;max-width:344px;background:#ffffff;border-radius:14px;overflow:hidden;box-shadow:0 12px 30px rgba(15,23,42,0.32);display:flex;flex-direction:column;">
        <div class="editor-canvas-area" id="editorCanvasArea" style="width:100%;height:230px;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;touch-action:none;background:#1e293b;">
          <img id="editorImagePreview" src="" alt="Preview" style="position:absolute;transform-origin:0 0;cursor:grab;user-select:none;z-index:5;display:block;max-width:none;max-height:none;will-change:transform;transform:translate3d(0px, 0px, 0px);" />
          <div class="crop-frame-box" id="cropFrameBox" style="width:290px;height:140px;border:2px solid #ffffff;box-shadow:0 0 0 9999px rgba(0, 0, 0, 0.52);position:relative;pointer-events:none;z-index:10;"></div>
        </div>
        <div class="editor-bottom-bar" style="width:100%;height:48px;background:#ffffff;display:flex;justify-content:space-between;align-items:center;padding:0 22px;z-index:25;border-top:1px solid #e2e8f0;">
          <button type="button" class="editor-bottom-btn" onclick="cancelEditor()" title="Cancel" style="background:#f8fafc;border:1px solid #e2e8f0;font-size:16px;cursor:pointer;display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;color:#334155;font-weight:700;">X</button>
          <button type="button" class="editor-bottom-btn" onclick="confirmEditor()" title="Save" style="background:#FFEDE5;border:1px solid #FDBA74;font-size:14px;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0 14px;height:34px;border-radius:8px;color:#9A3412;font-weight:700;">Save</button>
        </div>
      </div>
    `;
    document.body.appendChild(screen);
    bindCoverEditorEvents();
  }
  return screen;
}

function setEditorZoomAroundCenter(nextScale) {
  const preview = document.getElementById("editorImagePreview");
  const area = document.getElementById("editorCanvasArea");
  const box = document.getElementById("cropFrameBox");
  if (!preview || !area || !box || !rawImageObj) return;

  const clampedScale = Math.max(minScale, Math.min(maxScale, nextScale));
  if (clampedScale === imgScale) return;

  const areaRect = area.getBoundingClientRect();
  const boxRect = box.getBoundingClientRect();
  const boxCenterX = (boxRect.left + boxRect.right) / 2 - areaRect.left;
  const boxCenterY = (boxRect.top + boxRect.bottom) / 2 - areaRect.top;

  const natW = rawImageObj.naturalWidth || rawImageObj.width || 1;
  const natH = rawImageObj.naturalHeight || rawImageObj.height || 1;
  const oldW = natW * imgScale;
  const oldH = natH * imgScale;
  const oldLeft = baseLeft + posX;
  const oldTop = baseTop + posY;

  const ratioX = oldW ? (boxCenterX - oldLeft) / oldW : 0.5;
  const ratioY = oldH ? (boxCenterY - oldTop) / oldH : 0.5;

  imgScale = clampedScale;
  const newW = natW * imgScale;
  const newH = natH * imgScale;

  preview.style.width = newW + "px";
  preview.style.height = newH + "px";

  posX = boxCenterX - ratioX * newW - baseLeft;
  posY = boxCenterY - ratioY * newH - baseTop;

  applySmartBoundaryAndSnap();
}

function applySmartBoundaryAndSnap() {
  const preview = document.getElementById("editorImagePreview");
  const area = document.getElementById("editorCanvasArea");
  const box = document.getElementById("cropFrameBox");
  if (!preview || !area || !box || !rawImageObj) return;

  const areaRect = area.getBoundingClientRect();
  const boxRect = box.getBoundingClientRect();

  const boxLeftRel = boxRect.left - areaRect.left;
  const boxTopRel = boxRect.top - areaRect.top;
  const boxRightRel = boxRect.right - areaRect.left;
  const boxBottomRel = boxRect.bottom - areaRect.top;

  const natW = rawImageObj.naturalWidth || rawImageObj.width || 1;
  const natH = rawImageObj.naturalHeight || rawImageObj.height || 1;
  const renderW = natW * imgScale;
  const renderH = natH * imgScale;

  const currentLeftRel = baseLeft + posX;
  const currentTopRel = baseTop + posY;

  let clampedLeftRel = currentLeftRel;
  let clampedTopRel = currentTopRel;

  if (renderW >= boxRect.width) {
    const minLeftRel = boxRightRel - renderW;
    const maxLeftRel = boxLeftRel;
    clampedLeftRel = Math.max(minLeftRel, Math.min(maxLeftRel, currentLeftRel));
  }

  if (renderH >= boxRect.height) {
    const minTopRel = boxBottomRel - renderH;
    const maxTopRel = boxTopRel;
    clampedTopRel = Math.max(minTopRel, Math.min(maxTopRel, currentTopRel));
  }

  posX = clampedLeftRel - baseLeft;
  posY = clampedTopRel - baseTop;
  preview.style.transition = "none";
  preview.style.transform = `translate3d(${posX}px, ${posY}px, 0px)`;
}

function getTouchDistance(t1, t2) {
  const dx = t1.clientX - t2.clientX;
  const dy = t1.clientY - t2.clientY;
  return Math.hypot(dx, dy);
}

function bindCoverEditorEvents() {
  if (coverEditorEventsBound) return;
  coverEditorEventsBound = true;

  const editorArea = document.getElementById("editorCanvasArea");
  const preview = document.getElementById("editorImagePreview");
  if (!editorArea || !preview) return;

  editorArea.style.touchAction = "none";
  preview.style.touchAction = "none";

  editorArea.addEventListener("pointerdown", (e) => {
    if (!rawImageObj || e.target.closest("button")) return;
    isDraggingImg = true;
    startMouseX = e.clientX;
    startMouseY = e.clientY;
    preview.style.transition = "none";
    try {
      editorArea.setPointerCapture(e.pointerId);
    } catch (err) {}
    e.preventDefault();
  });

  editorArea.addEventListener("pointermove", (e) => {
    if (!isDraggingImg || !rawImageObj) return;
    const dx = e.clientX - startMouseX;
    const dy = e.clientY - startMouseY;
    startMouseX = e.clientX;
    startMouseY = e.clientY;
    posX += dx;
    posY += dy;
    preview.style.transform = `translate3d(${posX}px, ${posY}px, 0px)`;
    e.preventDefault();
  });

  const finishDrag = (e) => {
    if (!isDraggingImg) return;
    isDraggingImg = false;
    if (e && typeof e.pointerId === "number") {
      try {
        editorArea.releasePointerCapture(e.pointerId);
      } catch (err) {}
    }
    applySmartBoundaryAndSnap();
  };

  editorArea.addEventListener("pointerup", finishDrag);
  editorArea.addEventListener("pointercancel", finishDrag);

  editorArea.addEventListener("touchstart", (e) => {
    if (!rawImageObj) return;
    if (e.touches.length === 2) {
      isDraggingImg = false;
      pinchStartDist = getTouchDistance(e.touches[0], e.touches[1]);
      pinchStartScale = imgScale;
    }
  }, { passive: false });

  editorArea.addEventListener("touchmove", (e) => {
    if (!rawImageObj) return;
    if (e.touches.length === 2 && pinchStartDist > 0) {
      e.preventDefault();
      const dist = getTouchDistance(e.touches[0], e.touches[1]);
      setEditorZoomAroundCenter(pinchStartScale * (dist / pinchStartDist));
    }
  }, { passive: false });

  editorArea.addEventListener("touchend", (e) => {
    if (e.touches.length < 2) {
      pinchStartDist = 0;
    }
  });

  editorArea.addEventListener("wheel", (e) => {
    if (!rawImageObj) return;
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.08 : 0.92;
    setEditorZoomAroundCenter(imgScale * zoomFactor);
  }, { passive: false });
}

function reopenAfterPhotoEditor(slotInfo) {
  if (!OWNER_EDIT_MODE || !slotInfo) return;
  if (slotInfo.reopenCoverModal) {
    openCoverManagerModal();
  } else if (slotInfo.reopenBoxEditModal) {
    openCustomTextStylePopup({
      targetType: "item",
      sIdx: slotInfo.sIdx,
      itemId: slotInfo.itemId,
      modalTitle: slotInfo.modalTitle || "Item Edit",
      initialScrollTop: slotInfo.modalScrollTop || 0
    });
  } else if (slotInfo.reopenPartnerModal) {
    renderGroupedPartnerShopPopup(safeGetStoreDataRef());
  }
}

function cancelEditor() {
  const slotInfo = pendingOwnerEditSlot ? { ...pendingOwnerEditSlot } : null;
  pendingOwnerEditSlot = null;

  const screen = document.getElementById("screenPhotoEditor");
  const preview = document.getElementById("editorImagePreview");
  if (preview) {
    preview.onload = null;
    preview.onerror = null;
    preview.src = "";
  }
  if (screen) screen.style.display = "none";
  rawImageObj = null;
  onCoverEditorDone = null;
  isDraggingImg = false;
  pinchStartDist = 0;

  reopenAfterPhotoEditor(slotInfo);
}

function confirmEditor() {
  const slotInfo = pendingOwnerEditSlot ? { ...pendingOwnerEditSlot } : null;
  pendingOwnerEditSlot = null;
  const preview = document.getElementById("editorImagePreview");
  const box = document.getElementById("cropFrameBox")?.getBoundingClientRect();
  const cb = onCoverEditorDone;
  onCoverEditorDone = null;

  if (!rawImageObj || !preview || !box || !box.width || !box.height) {
    cancelEditor();
    return;
  }

  try {
    const canvas = document.createElement("canvas");
    canvas.width = activeCropConfig.outW || 1080;
    canvas.height = activeCropConfig.outH || 520;
    const ctx = canvas.getContext("2d");

    const previewRect = preview.getBoundingClientRect();
    const natW = rawImageObj.naturalWidth || rawImageObj.width || 1;
    const natH = rawImageObj.naturalHeight || rawImageObj.height || 1;
    const renderedWidth = previewRect.width || (natW * imgScale) || 1;
    const renderedHeight = previewRect.height || (natH * imgScale) || 1;

    const sX = Math.max(0, ((box.left - previewRect.left) / renderedWidth) * natW);
    const sY = Math.max(0, ((box.top - previewRect.top) / renderedHeight) * natH);
    const sW = Math.min(natW - sX, (box.width / renderedWidth) * natW);
    const sH = Math.min(natH - sY, (box.height / renderedHeight) * natH);

    ctx.drawImage(rawImageObj, sX, sY, sW, sH, 0, 0, canvas.width, canvas.height);
    const croppedUrl = canvas.toDataURL("image/jpeg", 0.85);

    const screen = document.getElementById("screenPhotoEditor");
    if (preview) {
      preview.onload = null;
      preview.onerror = null;
      preview.src = "";
    }
    if (screen) screen.style.display = "none";
    rawImageObj = null;
    isDraggingImg = false;
    pinchStartDist = 0;

    if (typeof cb === "function") {
      cb(croppedUrl);
    }
    if (slotInfo && typeof slotInfo.onPartnerPhotoCropped === "function") {
      slotInfo.onPartnerPhotoCropped(croppedUrl);
    }
    reopenAfterPhotoEditor(slotInfo);
  } catch (err) {
    cancelEditor();
    alert("Photo crop failed. Try another photo.");
  }
}

function openCoverPhotoEditor(file, onDone, cropDims = null) {
  if (!file || typeof onDone !== "function") return;
  onCoverEditorDone = onDone;
  ensureCoverEditorDOM();
  applyCropFrameSize(cropDims);

  const screen = document.getElementById("screenPhotoEditor");
  const preview = document.getElementById("editorImagePreview");
  if (screen) screen.style.display = "flex";
  if (!preview) return;

  preview.style.transition = "none";
  preview.src = "";

  const reader = new FileReader();
  reader.onload = function (e) {
    const dataUrl = e.target && e.target.result;
    if (!dataUrl) {
      cancelEditor();
      return;
    }

    const img = new Image();
    img.onerror = function () {
      cancelEditor();
      alert("Could not load image.");
    };
    img.onload = function () {
      rawImageObj = img;
      preview.src = dataUrl;

      setTimeout(() => {
        const area = document.getElementById("editorCanvasArea");
        const box = document.getElementById("cropFrameBox");
        if (!area || !box || !rawImageObj) return;

        const areaRect = area.getBoundingClientRect();
        const boxRect = box.getBoundingClientRect();
        const natW = rawImageObj.naturalWidth || rawImageObj.width || 1;
        const natH = rawImageObj.naturalHeight || rawImageObj.height || 1;
        const boxW = boxRect.width || activeCropConfig.frameW || 290;
        const boxH = boxRect.height || activeCropConfig.frameH || 140;

        minScale = Math.max(boxW / natW, boxH / natH) || 1;
        maxScale = minScale * 3.0;
        imgScale = minScale;

        const renderW = natW * imgScale;
        const renderH = natH * imgScale;
        preview.style.width = renderW + "px";
        preview.style.height = renderH + "px";

        const centerXRel = ((boxRect.left + boxRect.right) / 2 || (areaRect.width / 2)) - (areaRect.left || 0);
        const centerYRel = ((boxRect.top + boxRect.bottom) / 2 || (areaRect.height / 2)) - (areaRect.top || 0);

        baseLeft = centerXRel - renderW / 2;
        baseTop = centerYRel - renderH / 2;

        preview.style.left = baseLeft + "px";
        preview.style.top = baseTop + "px";
        posX = 0;
        posY = 0;
        preview.style.transform = "translate3d(0px, 0px, 0px)";
      }, 30);
    };
    img.src = dataUrl;
  };
  reader.onerror = function () {
    cancelEditor();
    alert("Failed to read file.");
  };
  reader.readAsDataURL(file);
}

function ensureOwnerInlineFileInput() {
  let input = document.getElementById("ownerLivePhotoInput");
  if (!input) {
    input = document.createElement("input");
    input.type = "file";
    input.id = "ownerLivePhotoInput";
    input.accept = "image/*";
    input.style.display = "none";
    document.body.appendChild(input);
  }

  input.onchange = async (e) => {
    const file = e.target.files && e.target.files[0];
    const slotInfo = pendingOwnerEditSlot ? { ...pendingOwnerEditSlot } : null;
    e.target.value = "";

    if (!file || !slotInfo) {
      pendingOwnerEditSlot = null;
      return;
    }

    if (slotInfo.type === "cover") {
      openCoverPhotoEditor(file, (adjustedUrl) => {
        const data = getWorkingStoreData();
        if (!Array.isArray(data.coverSlots)) data.coverSlots = [""];
        const slotIdx = Number.isInteger(slotInfo.slotIdx) ? slotInfo.slotIdx : 0;
        while (data.coverSlots.length <= slotIdx) {
          data.coverSlots.push("");
        }
        const wasFirstEmpty = slotIdx === 0 && !data.coverSlots[0];
        data.coverSlots[slotIdx] = adjustedUrl;
        data.coverImg = data.coverSlots.find(Boolean) || adjustedUrl;
        syncCoverOnlyEditState();
        if (wasFirstEmpty) {
          peekNextCoverHint();
        }
      });
    } else if (slotInfo.type === "item") {
      const data = getWorkingStoreData();
      const cropDims = getBoxCropFrameDimensions(data, slotInfo.sIdx);
      openCoverPhotoEditor(file, (croppedUrl) => {
        if (!croppedUrl) return;
        const workingData = getWorkingStoreData();
        const { sIdx, itemId } = slotInfo;
        const item = workingData.sections[sIdx]?.items?.find((i) => i.id === itemId);
        if (item) {
          item.img = croppedUrl;
        }
        syncTargetBoxPhotoOnScreen(sIdx, itemId, croppedUrl);
      }, cropDims);
    } else if (slotInfo.type === "partnerItem") {
      openCoverPhotoEditor(file, (croppedUrl) => {
        if (!croppedUrl) return;
        const workingData = getWorkingStoreData();
        const pItem = workingData.partnerShopConfig?.items?.[slotInfo.partnerIdx];
        if (pItem) {
          pItem.image = croppedUrl;
        }
      }, { frameW: 140, frameH: 140, outW: 400, outH: 400 });
    } else if (slotInfo.type === "topProfileItem") {
      openCoverPhotoEditor(file, (croppedUrl) => {
        if (!croppedUrl) return;
        if (typeof slotInfo.onDonePhoto === "function") {
          slotInfo.onDonePhoto(croppedUrl);
        }
      }, { frameW: 120, frameH: 100, outW: 400, outH: 320 });
    }
  };

  return input;
}

function addCoverInEditMode() {
  const data = getWorkingStoreData();
  const maxAllowed = MAX_COVER_SLOTS;
  if (!Array.isArray(data.coverSlots)) data.coverSlots = [""];
  if (data.coverSlots.length >= maxAllowed) {
    alert(`Cover limit reached (${maxAllowed} max).`);
    return;
  }
  if ((data.coverSlotsLimit || 1) < data.coverSlots.length + 1) {
    data.coverSlotsLimit = data.coverSlots.length + 1;
  }
  data.coverSlots.push("");
  syncCoverOnlyEditState();
  const track = document.getElementById("coverSliderTrack");
  if (track) {
    track.scrollTo({ left: track.scrollWidth, behavior: "smooth" });
  }
}

function removeCoverSlotAt(slotIdx) {
  const data = getWorkingStoreData();
  if (!Array.isArray(data.coverSlots) || data.coverSlots.length === 0) {
    data.coverSlots = [""];
  }

  if (data.coverSlots.length <= 1) {
    data.coverSlots[0] = "";
    data.coverImg = "";
  } else {
    const safeIdx = Math.max(0, Math.min(data.coverSlots.length - 1, slotIdx));
    data.coverSlots.splice(safeIdx, 1);
    data.coverImg = data.coverSlots.find(Boolean) || "";
  }

  syncCoverOnlyEditState();
}

function addBoxToSection(sIdx) {
  const data = getWorkingStoreData();
  const sec = data.sections[sIdx];
  if (!sec) return;
  const rowCap = sIdx === 0 ? MAX_TOP_ROW_BOXES : MAX_INDEX_BOXES;
  const maxBoxes = Math.min(rowCap, Math.max(0, Number(data.indexBoxLimit ?? rowCap)));
  const currentCount = sec.items.length;

  if (currentCount >= maxBoxes) {
    alert(`Box limit reached (${maxBoxes} max).`);
    return;
  }

  sec.items.push({
    id: `${sIdx}-${Date.now()}-${sec.items.length + 1}`,
    name: "Item",
    price: 0,
    priceText: "0",
    priceFontSize: null,
    priceColor: null,
    img: "",
    nameStyle: null
  });

  renderSections();
  attachOwnerStoreEditHandlers();
}

function removeBoxFromSection(sIdx) {
  const data = getWorkingStoreData();
  const sec = data.sections[sIdx];
  if (!sec) return;
  const minBoxes = 1;
  if (sec.items.length <= minBoxes) return;

  sec.items.pop();
  renderSections();
  attachOwnerStoreEditHandlers();
}

function addBottomStoreRow() {
  const data = getWorkingStoreData();
  const maxRows = Math.min(MAX_INDEX_BOXES, Math.max(1, Number(data.indexBoxLimit ?? MAX_INDEX_BOXES)));
  if (data.sections.length >= maxRows) {
    alert(`Row limit reached (${maxRows} max).`);
    return;
  }

  const rowNum = data.sections.length + 1;
  const items = [];
  for (let i = 1; i <= 5; i++) {
    items.push({
      id: `${rowNum}-${Date.now()}-${i}`,
      name: "Item",
      price: 0,
      priceText: "0",
      priceFontSize: null,
      priceColor: null,
      img: "",
      nameStyle: null
    });
  }
  data.sections.push({
    title: "Name",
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
  });

  renderSections();
  attachOwnerStoreEditHandlers();
}

function removeBottomStoreRow() {
  const data = getWorkingStoreData();
  if (data.sections.length <= 1) return;
  data.sections.pop();
  renderSections();
  attachOwnerStoreEditHandlers();
}

function openPinModal() {
  window.location.href = "owner.html";
}

function goToStoreFromPin() {
  setOwnerEditMode(false);
  draftStoreData = null;
  window.location.href = "index.html";
}

function verifyPin() {
  if (document.getElementById("ownerPinInput").value.trim() === OWNER_PIN) {
    document.getElementById("pinModal").classList.remove("active");
    const panel = document.getElementById("ownerPanel");
    if (panel) panel.classList.add("active");
    renderOwnerWorkspace();
  } else {
    alert("Incorrect PIN");
  }
}

function lockOwnerPage() {
  setOwnerEditMode(false);
  draftStoreData = null;
  pendingOwnerEditSlot = null;
  clearInterval(coverAutoScrollTimer);

  const panel = document.getElementById("ownerPanel");
  if (panel) panel.classList.remove("active");
  const pinInput = document.getElementById("ownerPinInput");
  if (pinInput) pinInput.value = "";
  const pinModal = document.getElementById("pinModal");
  if (pinModal) pinModal.classList.remove("active");

  removeOwnerStoreEditUI();
  window.location.href = "index.html";
}

function renderOwnerWorkspace() {
  updateLimitsBadge();
  renderFolderGrid();
  if (typeof selectOwnerFolder === "function") {
    selectOwnerFolder(activeFolderIdx || 0);
  }
}

function attachOwnerStoreEditHandlers() {
  const curData = safeGetStoreDataRef();
  patchStorePopupsAndTopProfileForOwner(curData);

  if (!OWNER_EDIT_MODE || document.body.getAttribute("data-page") === "owner") return;

  const data = getWorkingStoreData();
  removeOwnerStoreEditUI();
  patchStorePopupsAndTopProfileForOwner(data);

  const fixedEditorColor = getEditorFixedColor();

  const bar = document.createElement("div");
  bar.id = "ownerLiveSaveBar";
  bar.style.cssText =
    `position:sticky;top:0;z-index:80;background:${fixedEditorColor};color:#ffffff;padding:8px 12px;display:flex;flex-direction:column;gap:8px;box-shadow:0 2px 8px rgba(15,23,42,0.16);`;

  const topRow = document.createElement("div");
  topRow.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;";

  const info = document.createElement("span");
  info.textContent = "Store Editor";
  info.style.cssText = "font-size:0.82rem;font-weight:700;letter-spacing:0.2px;";

  const primaryActions = document.createElement("div");
  primaryActions.style.cssText = "display:flex;gap:6px;align-items:center;";

  const saveBtn = document.createElement("button");
  saveBtn.id = "ownerLiveSaveBtn";
  saveBtn.type = "button";
  saveBtn.textContent = "Save";
  saveBtn.style.cssText =
    `padding:6px 14px;border:none;border-radius:8px;background:#ffffff;color:${SOFT_POPUP_BTN_TEXT};font-size:0.8rem;font-weight:800;cursor:pointer;`;
  saveBtn.onclick = () => {
    commitDraftStoreData();
    draftStoreData = JSON.parse(JSON.stringify(storeData));
    renderHeader();
    ensureCoverTitleAtBottom(document.querySelector(".cover-wrapper"));
    renderSections();
    attachOwnerStoreEditHandlers();
    applyPhotoAndAvatarVisibilityInProfile(getOwnerAuthOptions(storeData));
    showBottomSavedPopup("Saved Successfully");
  };

  const backBtn = document.createElement("button");
  backBtn.type = "button";
  backBtn.textContent = "Exit";
  backBtn.style.cssText =
    "padding:6px 10px;border:1px solid rgba(255,255,255,0.65);border-radius:8px;background:rgba(255,255,255,0.12);color:#ffffff;font-size:0.78rem;font-weight:700;cursor:pointer;";
  backBtn.onclick = () => {
    setOwnerEditMode(false);
    draftStoreData = null;
    removeOwnerStoreEditUI();
    window.location.href = "index.html";
  };

  primaryActions.appendChild(saveBtn);
  primaryActions.appendChild(backBtn);
  topRow.appendChild(info);
  topRow.appendChild(primaryActions);

  const toolsRow = document.createElement("div");
  toolsRow.style.cssText = "display:flex;gap:6px;align-items:center;flex-wrap:wrap;";

  const makeToolBtn = (label, onClickFn, isHighlighted = false) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = label;
    btn.style.cssText = isHighlighted
      ? `padding:5px 10px;border:1px solid #ffffff;border-radius:8px;background:#ffffff;color:${SOFT_POPUP_BTN_TEXT};font-size:0.76rem;font-weight:800;cursor:pointer;`
      : "padding:5px 10px;border:1px solid rgba(255,255,255,0.55);border-radius:8px;background:rgba(255,255,255,0.16);color:#ffffff;font-size:0.76rem;font-weight:700;cursor:pointer;";
    btn.onclick = (e) => {
      e.stopPropagation();
      onClickFn();
    };
    return btn;
  };

  const allStripsHidden = Array.isArray(data.sections) && data.sections.length > 0 && data.sections.every((s) => Boolean(s.barHidden));

  toolsRow.appendChild(makeToolBtn("Store Name", () => openStoreNameEditorPopup()));
  toolsRow.appendChild(makeToolBtn("Cover", () => openCoverManagerModal()));
  toolsRow.appendChild(makeToolBtn("Theme Color", () => openCustomColourPickerModal()));
  toolsRow.appendChild(makeToolBtn("Options", () => openTopStoreOptionsModal()));
  toolsRow.appendChild(
    makeToolBtn(
      allStripsHidden ? "Show All Strips" : "Hide All Strips",
      () => {
        const targetHide = !allStripsHidden;
        (data.sections || []).forEach((s) => {
          s.barHidden = targetHide;
        });
        renderSections();
        attachOwnerStoreEditHandlers();
      },
      allStripsHidden
    )
  );

  bar.appendChild(topRow);
  bar.appendChild(toolsRow);
  document.body.prepend(bar);

  const coverWrap = document.querySelector(".cover-wrapper");
  if (coverWrap) {
    coverWrap.style.position = "relative";
    coverWrap.style.overflow = "hidden";
    ensureCoverTitleAtBottom(coverWrap);
  }

  const topProfileBox = document.querySelector("#sectionsContainer .mini-box.user-photo-only-box");
  if (topProfileBox) {
    topProfileBox.style.position = "relative";
    const topEditBtn = document.createElement("button");
    topEditBtn.type = "button";
    topEditBtn.className = "owner-inline-edit-btn";
    topEditBtn.textContent = "Edit";
    topEditBtn.style.cssText =
      `position:absolute;top:6px;right:6px;z-index:5;padding:2px 7px;border:1px solid ${SOFT_POPUP_BTN_BORDER};border-radius:5px;background:${SOFT_POPUP_BTN_BG};color:${SOFT_POPUP_BTN_TEXT};font-size:0.68rem;font-weight:700;cursor:pointer;`;
    topEditBtn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      openTopProfileBoxEditPopup(data);
    };
    topProfileBox.appendChild(topEditBtn);
  }

  const sectionEls = document.querySelectorAll("#sectionsContainer .row-section");
  sectionEls.forEach((secEl, sIdx) => {
    const sec = data.sections[sIdx];
    if (!sec) return;
    secEl.style.overflow = "visible";

    const stripEl = secEl.querySelector(".strip-bar");
    const stripTitle = secEl.querySelector(".strip-title");
    if (stripEl && stripTitle) {
      applyLiveStripOnlyPreview(sIdx, stripEl, sec);
      const stripControlsWrap = document.createElement("div");
      stripControlsWrap.className = "owner-inline-edit-btn";
      stripControlsWrap.style.cssText = "margin-left:auto;display:flex;align-items:center;gap:4px;";

      const secEditBtn = document.createElement("button");
      secEditBtn.type = "button";
      secEditBtn.textContent = "Edit Name";
      secEditBtn.style.cssText =
        "padding:3px 7px;border:1px solid #e2e8f0;border-radius:6px;background:#ffffff;color:#111827;font-size:0.72rem;font-weight:700;cursor:pointer;";
      secEditBtn.onclick = (e) => {
        e.stopPropagation();
        openCustomTextStylePopup({
          targetType: "section",
          sIdx,
          modalTitle: `Row ${sIdx + 1} Strip Name & Style`
        });
      };

      const stripHeightBtn = document.createElement("button");
      stripHeightBtn.type = "button";
      stripHeightBtn.textContent = "Strip Style";
      stripHeightBtn.style.cssText =
        "padding:3px 7px;border:1px solid #e2e8f0;border-radius:6px;background:#ffffff;color:#111827;font-size:0.72rem;font-weight:700;cursor:pointer;";
      stripHeightBtn.onclick = (e) => {
        e.stopPropagation();
        openStripHeightEditorModal(sIdx, stripEl);
      };

      const hideStripBtn = document.createElement("button");
      hideStripBtn.type = "button";
      hideStripBtn.textContent = "Hide";
      hideStripBtn.style.cssText =
        "padding:3px 7px;border:1px solid #fecaca;border-radius:6px;background:#fff5f5;color:#b91c1c;font-size:0.72rem;font-weight:700;cursor:pointer;";
      hideStripBtn.onclick = (e) => {
        e.stopPropagation();
        sec.barHidden = true;
        renderSections();
        attachOwnerStoreEditHandlers();
      };

      stripControlsWrap.appendChild(secEditBtn);
      stripControlsWrap.appendChild(stripHeightBtn);
      stripControlsWrap.appendChild(hideStripBtn);
      stripEl.appendChild(stripControlsWrap);
    } else if (sec.barHidden) {
      const restoreBarRow = document.createElement("div");
      restoreBarRow.className = "owner-inline-edit-btn";
      restoreBarRow.style.cssText =
        "display:flex;justify-content:flex-start;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap;";

      const addStripBtn = document.createElement("button");
      addStripBtn.type = "button";
      addStripBtn.textContent = `+ Strip ${sIdx + 1}`;
      addStripBtn.style.cssText =
        `padding:4px 10px;border:1px solid ${SOFT_POPUP_BTN_BORDER};border-radius:8px;background:${SOFT_POPUP_BTN_BG};color:${SOFT_POPUP_BTN_TEXT};font-size:0.75rem;font-weight:700;cursor:pointer;`;
      addStripBtn.onclick = (e) => {
        e.stopPropagation();
        sec.barHidden = false;
        sec.customAd = null;
        renderSections();
        attachOwnerStoreEditHandlers();
      };

      const addAdBtn = document.createElement("button");
      addAdBtn.type = "button";
      addAdBtn.textContent = sec.customAd ? "Edit Ad" : "+ Ad";
      addAdBtn.style.cssText =
        "padding:4px 10px;border:1px solid #e2e8f0;border-radius:8px;background:#ffffff;color:#111827;font-size:0.75rem;font-weight:700;cursor:pointer;";
      addAdBtn.onclick = (e) => {
        e.stopPropagation();
        openCustomAdEditorModal(sIdx);
      };

      restoreBarRow.appendChild(addStripBtn);
      restoreBarRow.appendChild(addAdBtn);
      secEl.prepend(restoreBarRow);
    }

    const topRowLimit = Math.min(MAX_TOP_ROW_BOXES, Math.max(0, Number(data.indexBoxLimit ?? MAX_TOP_ROW_BOXES)));
    const cards = secEl.querySelectorAll(".mini-box:not(.user-photo-only-box), .item-box");
    cards.forEach((card, idx) => {
      const item = sIdx === 0 ? sec.items.slice(0, topRowLimit)[idx] : sec.items[idx];
      if (!item) return;

      card.style.position = "relative";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "owner-inline-edit-btn";
      editBtn.textContent = "Edit";
      editBtn.title = "Edit Name, Photo & Price";
      editBtn.style.cssText =
        `position:absolute;top:6px;right:6px;z-index:4;padding:2px 7px;border:1px solid ${SOFT_POPUP_BTN_BORDER};border-radius:5px;background:${SOFT_POPUP_BTN_BG};color:${SOFT_POPUP_BTN_TEXT};font-size:0.68rem;font-weight:700;cursor:pointer;`;
      editBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        openCustomTextStylePopup({
          targetType: "item",
          sIdx,
          itemId: item.id,
          modalTitle: `Row ${sIdx + 1} Item Edit`
        });
      };
      card.appendChild(editBtn);
    });

    const boxContainerEl = sIdx === 0 ? secEl.querySelector(".five-boxes-row") : secEl.querySelector(".scroll-row");
    if (boxContainerEl) {
      const underRowBar = document.createElement("div");
      underRowBar.className = "owner-inline-edit-btn";
      underRowBar.style.cssText =
        "display:flex;justify-content:flex-start;align-items:center;gap:6px;margin-top:6px;width:100%;flex-wrap:wrap;";

      const rowBoxSizeBtn = document.createElement("button");
      rowBoxSizeBtn.type = "button";
      rowBoxSizeBtn.textContent = `Row ${sIdx + 1} Box Size`;
      rowBoxSizeBtn.style.cssText =
        `padding:4px 10px;border:1px solid ${SOFT_POPUP_BTN_BORDER};border-radius:8px;background:${SOFT_POPUP_BTN_BG};color:${SOFT_POPUP_BTN_TEXT};font-size:0.74rem;font-weight:800;cursor:pointer;`;
      rowBoxSizeBtn.onclick = (e) => {
        e.stopPropagation();
        openBoxSizePanelModal(sIdx);
      };

      const addBoxBtn = document.createElement("button");
      addBoxBtn.type = "button";
      addBoxBtn.textContent = "+ Add Box";
      addBoxBtn.style.cssText =
        "padding:4px 10px;border:1px solid #e2e8f0;border-radius:8px;background:#ffffff;color:#111827;font-size:0.74rem;font-weight:700;cursor:pointer;";
      addBoxBtn.onclick = (e) => {
        e.stopPropagation();
        addBoxToSection(sIdx);
      };

      const remBoxBtn = document.createElement("button");
      remBoxBtn.type = "button";
      remBoxBtn.textContent = "- Remove Box";
      remBoxBtn.style.cssText =
        "padding:4px 10px;border:1px solid #fecaca;border-radius:8px;background:#fff5f5;color:#b91c1c;font-size:0.74rem;font-weight:700;cursor:pointer;";
      remBoxBtn.onclick = (e) => {
        e.stopPropagation();
        removeBoxFromSection(sIdx);
      };

      underRowBar.appendChild(rowBoxSizeBtn);
      underRowBar.appendChild(addBoxBtn);
      underRowBar.appendChild(remBoxBtn);
      boxContainerEl.insertAdjacentElement("afterend", underRowBar);
    }
  });

  const sectionsContainer = document.getElementById("sectionsContainer");
  if (sectionsContainer) {
    const bottomControls = document.createElement("div");
    bottomControls.id = "ownerBottomRowControls";
    bottomControls.style.cssText =
      "display:flex;gap:10px;margin-top:12px;margin-bottom:16px;";

    const addRowBtn = document.createElement("button");
    addRowBtn.type = "button";
    addRowBtn.className = "owner-inline-edit-btn";
    addRowBtn.textContent = "+ Add Row";
    addRowBtn.style.cssText =
      `flex:1;padding:10px 14px;border:1px solid ${SOFT_POPUP_BTN_BORDER};border-radius:12px;background:${SOFT_POPUP_BTN_BG};color:${SOFT_POPUP_BTN_TEXT};font-size:0.86rem;font-weight:700;cursor:pointer;`;
    addRowBtn.onclick = () => addBottomStoreRow();

    const remRowBtn = document.createElement("button");
    remRowBtn.type = "button";
    remRowBtn.className = "owner-inline-edit-btn";
    remRowBtn.textContent = "- Remove Row";
    remRowBtn.style.cssText =
      "padding:10px 14px;border:1px solid #fecaca;border-radius:12px;background:#fff5f5;color:#b91c1c;font-size:0.86rem;font-weight:700;cursor:pointer;";
    remRowBtn.onclick = () => removeBottomStoreRow();

    bottomControls.appendChild(addRowBtn);
    bottomControls.appendChild(remRowBtn);
    sectionsContainer.insertAdjacentElement("afterend", bottomControls);
  }

  if (typeof renderBottomDockBar === "function") {
    renderBottomDockBar();
  }
  attachBottomDockOwnerControls(data);

  if (typeof syncStripBarCornerDesign === "function") {
    syncStripBarCornerDesign();
  }
}

(function lockOwnerEditPageZoom() {
  const lockId = "ownerEditPageZoomLockStyle";
  if (!document.getElementById(lockId)) {
    const styleEl = document.createElement("style");
    styleEl.id = lockId;
    styleEl.textContent = `
      html, body {
        touch-action: pan-x pan-y !important;
        -ms-touch-action: pan-x pan-y !important;
      }
      #screenPhotoEditor,
      #screenPhotoEditor *,
      #userStylishPhotoEditorModal,
      #userStylishPhotoEditorModal * {
        touch-action: none !important;
      }
    `;
    (document.head || document.documentElement).appendChild(styleEl);
  }

  let lastTouchEndTime = 0;
  document.addEventListener(
    "touchend",
    (e) => {
      if (e.target && (e.target.closest("#screenPhotoEditor") || e.target.closest("#userStylishPhotoEditorModal"))) {
        return;
      }
      const now = Date.now();
      if (now - lastTouchEndTime <= 300) {
        e.preventDefault();
      }
      lastTouchEndTime = now;
    },
    { passive: false }
  );

  document.addEventListener(
    "touchmove",
    (e) => {
      if (e.target && (e.target.closest("#screenPhotoEditor") || e.target.closest("#userStylishPhotoEditorModal"))) {
        return;
      }
      if (e.touches && e.touches.length > 1) {
        e.preventDefault();
      }
    },
    { passive: false }
  );

  ["gesturestart", "gesturechange", "gestureend", "dblclick"].forEach((evName) => {
    document.addEventListener(
      evName,
      (e) => {
        if (e.target && (e.target.closest("#screenPhotoEditor") || e.target.closest("#userStylishPhotoEditorModal"))) {
          return;
        }
        e.preventDefault();
      },
      { passive: false }
    );
  });
})();

if (document.body.getAttribute("data-page") === "store" && OWNER_EDIT_MODE) {
  if (!draftStoreData) initDraftStoreData();
  renderHeader();
  renderSections();
  attachOwnerStoreEditHandlers();
  applyPhotoAndAvatarVisibilityInProfile(getOwnerAuthOptions(safeGetStoreDataRef()));
} else {
  patchStorePopupsAndTopProfileForOwner(safeGetStoreDataRef());
}
