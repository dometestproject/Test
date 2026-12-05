const addressControlState = {
  ownerEnabled: true,
  serviceArea: "",
  userAddress: ""
};

function syncAddressConfigFromStore() {
  const data = typeof getWorkingStoreData === "function" ? getWorkingStoreData() : (typeof storeData !== "undefined" ? storeData : null);
  if (data && data.addressConfig && typeof data.addressConfig === "object") {
    if (typeof data.addressConfig.enabled === "boolean") {
      addressControlState.ownerEnabled = data.addressConfig.enabled;
    }
    if (typeof data.addressConfig.serviceArea === "string") {
      addressControlState.serviceArea = data.addressConfig.serviceArea;
    }
    if (typeof data.addressConfig.userAddress === "string") {
      addressControlState.userAddress = data.addressConfig.userAddress;
    }
  }
}

function saveAddressConfigToStore() {
  const data = typeof getWorkingStoreData === "function" ? getWorkingStoreData() : (typeof storeData !== "undefined" ? storeData : null);
  if (data) {
    data.addressConfig = {
      enabled: addressControlState.ownerEnabled,
      serviceArea: addressControlState.serviceArea,
      userAddress: addressControlState.userAddress
    };
    if (typeof saveData === "function") {
      saveData();
    }
  }
}

function setOwnerAddressSettings({ enabled, serviceArea } = {}) {
  syncAddressConfigFromStore();
  if (typeof enabled === "boolean") {
    addressControlState.ownerEnabled = enabled;
  }
  if (typeof serviceArea === "string") {
    addressControlState.serviceArea = serviceArea.trim();
  }
  saveAddressConfigToStore();
  return getAddressSettings();
}

function setUserAddressSelection(addressText) {
  syncAddressConfigFromStore();
  if (!addressControlState.ownerEnabled) {
    return false;
  }
  addressControlState.userAddress = String(addressText || "").trim();
  saveAddressConfigToStore();
  return true;
}

function getAddressSettings() {
  syncAddressConfigFromStore();
  return {
    enabled: addressControlState.ownerEnabled,
    serviceArea: addressControlState.serviceArea,
    userAddress: addressControlState.userAddress
  };
}

function resolveTitlePixelPos(data, coverWrap, overlayEl) {
  const pos = data && data.titlePos ? data.titlePos : { x: 0, y: 0 };
  const wrapRect = coverWrap ? coverWrap.getBoundingClientRect() : null;
  const wrapW = wrapRect && wrapRect.width > 0 ? wrapRect.width : 360;
  const wrapH = wrapRect && wrapRect.height > 0
    ? wrapRect.height
    : (Number.isFinite(Number(data && data.coverHeight)) && Number(data.coverHeight) > 0
      ? Number(data.coverHeight)
      : 170);

  const boxW = overlayEl ? (overlayEl.offsetWidth || 0) : 0;
  const boxH = overlayEl ? (overlayEl.offsetHeight || 0) : 0;
  const maxX = Math.max(0, wrapW - boxW);
  const maxY = Math.max(0, wrapH - boxH);
  const bottomPad = Math.min(maxY, 8);
  const defaultBottomY = Math.max(0, maxY - bottomPad);

  const isUntouchedDefaultZero =
    !data?.titlePosMovedByUser &&
    (Number(pos.x) || 0) === 0 &&
    (Number(pos.y) || 0) === 0 &&
    (!data?.titlePosNorm || ((Number(data.titlePosNorm.rx) || 0) === 0 && (Number(data.titlePosNorm.ry) || 0) === 0));

  if (isUntouchedDefaultZero) {
    return { x: 0, y: defaultBottomY };
  }

  const norm = data && data.titlePosNorm;
  if (norm && typeof norm.rx === "number" && typeof norm.ry === "number") {
    const x = Math.min(maxX, Math.max(0, Math.round(norm.rx * maxX)));
    const y = Math.min(maxY, Math.max(0, Math.round(norm.ry * maxY)));
    return { x, y };
  }

  const hasSavedY = data && data.titlePos && Number.isFinite(Number(data.titlePos.y)) && Number(data.titlePos.y) > 0;
  const x = Math.min(maxX, Math.max(0, Math.round(Number(pos.x) || 0)));
  const y = hasSavedY
    ? Math.min(maxY, Math.max(0, Math.round(Number(pos.y))))
    : defaultBottomY;
  return { x, y };
}

function syncTitleNormalizedPos(data, coverWrap, overlayEl) {
  if (!data || !coverWrap || !overlayEl) return;
  const wrapRect = coverWrap.getBoundingClientRect();
  if (!wrapRect.width || !wrapRect.height) return;

  const boxW = overlayEl.offsetWidth || 0;
  const boxH = overlayEl.offsetHeight || 0;
  const maxX = Math.max(0, wrapRect.width - boxW);
  const maxY = Math.max(0, wrapRect.height - boxH);

  const curX = Number(data.titlePos && data.titlePos.x) || 0;
  const curY = Number(data.titlePos && data.titlePos.y) || 0;

  data.titlePosNorm = {
    rx: maxX > 0 ? Math.min(1, Math.max(0, curX / maxX)) : 0,
    ry: maxY > 0 ? Math.min(1, Math.max(0, curY / maxY)) : 0
  };
}

function applyTitlePositionStyle() {
  const data = getWorkingStoreData();
  const coverWrap = document.querySelector(".cover-wrapper");
  if (!coverWrap) return;
  const { overlayEl, titleEl, subEl } = ensureCoverStoreTitleElements(coverWrap);
  if (!overlayEl) return;

  if (subEl && !subEl.textContent.trim()) {
    subEl.style.display = "none";
  }

  overlayEl.style.position = "absolute";
  overlayEl.style.left = "0px";
  overlayEl.style.top = "0px";
  overlayEl.style.right = "auto";
  overlayEl.style.bottom = "auto";
  overlayEl.style.width = "max-content";
  overlayEl.style.height = "max-content";
  overlayEl.style.maxWidth = "none";
  overlayEl.style.margin = "0";
  overlayEl.style.padding = "0";
  overlayEl.style.border = "none";
  overlayEl.style.borderRadius = "0px";
  overlayEl.style.background = "transparent";
  overlayEl.style.display = "inline-flex";
  overlayEl.style.alignItems = "center";
  overlayEl.style.gap = "6px";
  overlayEl.style.boxSizing = "border-box";
  overlayEl.style.zIndex = "22";

  if (titleEl) {
    titleEl.style.display = "inline-block";
    titleEl.style.margin = "0";
    titleEl.style.lineHeight = "1.05";
    titleEl.style.overflow = "visible";

    const st = normalizeTextStyle(data.titleStyle, {
      fontFamily: data.titleFont || STORE_FONT_OPTIONS[0].value,
      fontStyle: data.titleFontStyle || "normal",
      fontSize: Number(data.titleSize) || 30,
      color: data.titleColor || STORE_NAME_COLORS[0]
    });
    applyTextStyleToElement(titleEl, st);
    if (!st.bgEnabled) {
      titleEl.style.padding = "0px";
      titleEl.style.borderRadius = "0px";
    }
  }

  const resolved = resolveTitlePixelPos(data, coverWrap, overlayEl);
  data.titlePos = resolved;
  overlayEl.style.left = `${resolved.x}px`;
  overlayEl.style.top = `${resolved.y}px`;
  syncTitleNormalizedPos(data, coverWrap, overlayEl);
}

function enableStoreNameDragOnCover(coverWrap, overlayEl) {
  const data = getWorkingStoreData();
  if (!data.titlePos) data.titlePos = { x: 0, y: 0 };
  overlayEl.style.cursor = "move";
  overlayEl.style.touchAction = "none";

  let dragging = false;
  let startX = 0;
  let startY = 0;

  overlayEl.onpointerdown = (e) => {
    if (e.target.closest("button")) return;
    e.stopPropagation();
    dragging = true;
    overlayEl.setPointerCapture(e.pointerId);
    startX = e.clientX - (Number(data.titlePos.x) || 0);
    startY = e.clientY - (Number(data.titlePos.y) || 0);
  };

  overlayEl.onpointermove = (e) => {
    if (!dragging) return;
    const wrapRect = coverWrap.getBoundingClientRect();
    const boxW = overlayEl.offsetWidth || 0;
    const boxH = overlayEl.offsetHeight || 0;

    const maxX = Math.max(0, wrapRect.width - boxW);
    const maxY = Math.max(0, wrapRect.height - boxH);

    const nx = Math.min(maxX, Math.max(0, e.clientX - startX));
    const ny = Math.min(maxY, Math.max(0, e.clientY - startY));

    const rx = Math.round(nx);
    const ry = Math.round(ny);
    data.titlePosMovedByUser = true;
    data.titlePos = { x: rx, y: ry };
    data.titlePosNorm = {
      rx: maxX > 0 ? rx / maxX : 0,
      ry: maxY > 0 ? ry / maxY : 0
    };
    overlayEl.style.left = `${rx}px`;
    overlayEl.style.top = `${ry}px`;
  };

  overlayEl.onpointerup = () => {
    dragging = false;
  };

  overlayEl.onpointercancel = () => {
    dragging = false;
  };
}

window.resolveTitlePixelPos = resolveTitlePixelPos;
window.syncTitleNormalizedPos = syncTitleNormalizedPos;
window.applyTitlePositionStyle = applyTitlePositionStyle;
