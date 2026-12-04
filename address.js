function getAddressWorkingData() {
  if (typeof getWorkingStoreData === "function") {
    return getWorkingStoreData();
  }
  if (typeof draftStoreData !== "undefined" && draftStoreData) {
    return draftStoreData;
  }
  if (typeof storeData !== "undefined" && storeData) {
    return storeData;
  }
  return {};
}

function isAddressOwnerEditActive() {
  return typeof OWNER_EDIT_MODE !== "undefined" ? Boolean(OWNER_EDIT_MODE) : false;
}

function applyAddressTextStyleFallback(el, styleObj) {
  if (!el || !styleObj) return;
  if (styleObj.fontFamily) el.style.fontFamily = styleObj.fontFamily;
  if (styleObj.fontStyle) el.style.fontStyle = styleObj.fontStyle;
  if (styleObj.fontWeight) el.style.fontWeight = String(styleObj.fontWeight);
  if (styleObj.fontSize) el.style.fontSize = `${Number(styleObj.fontSize)}px`;
  if (styleObj.color) el.style.color = styleObj.color;
  if (styleObj.letterSpacing !== undefined) el.style.letterSpacing = `${Number(styleObj.letterSpacing) || 0}px`;
  if (styleObj.textTransform) el.style.textTransform = styleObj.textTransform;
}

function getResolvedTitleStyle(data) {
  const fallback = {
    fontFamily: data.titleFont || "system-ui, -apple-system, sans-serif",
    fontStyle: data.titleFontStyle || "normal",
    fontWeight: 700,
    fontSize: Number(data.titleSize) || 30,
    color: data.titleColor || "#ffffff"
  };

  if (typeof normalizeTextStyle === "function") {
    return normalizeTextStyle(data.titleStyle, fallback);
  }
  return { ...fallback, ...(data.titleStyle || {}) };
}

function resolveTitlePixelPos(coverWrap, overlayEl, data) {
  const wrapRect = coverWrap.getBoundingClientRect();
  const boxRect = overlayEl.getBoundingClientRect();
  const boxW = boxRect.width || overlayEl.offsetWidth || 120;
  const boxH = boxRect.height || overlayEl.offsetHeight || 40;
  const wrapW = wrapRect.width || coverWrap.clientWidth || 320;
  const wrapH = wrapRect.height || coverWrap.clientHeight || 170;

  const minX = 8;
  const maxX = Math.max(minX, wrapW - boxW - 8);
  const minY = 8;
  const maxY = Math.max(minY, wrapH - boxH - 8);

  const norm = data && data.titlePosNorm;
  if (norm && typeof norm.rx === "number" && typeof norm.ry === "number" && !Number.isNaN(norm.rx) && !Number.isNaN(norm.ry)) {
    const x = minX + Math.max(0, Math.min(1, norm.rx)) * (maxX - minX);
    const y = minY + Math.max(0, Math.min(1, norm.ry)) * (maxY - minY);
    return { x, y, minX, maxX, minY, maxY };
  }

  const pos = data && data.titlePos;
  const defaultX = Math.max(minX, Math.min(maxX, (wrapW - boxW) / 2));
  const defaultY = Math.max(minY, Math.min(maxY, wrapH - boxH - 12));

  if (!pos || (pos.x === 0 && pos.y === 0 && !data.titlePosMovedByUser)) {
    return { x: defaultX, y: defaultY, minX, maxX, minY, maxY };
  }

  const x = Math.max(minX, Math.min(maxX, Number(pos.x) || defaultX));
  const y = Math.max(minY, Math.min(maxY, Number(pos.y) || defaultY));
  return { x, y, minX, maxX, minY, maxY };
}

function syncTitleNormalizedPos(coverWrap, overlayEl, data) {
  if (!coverWrap || !overlayEl || !data) return;
  const wrapRect = coverWrap.getBoundingClientRect();
  const boxRect = overlayEl.getBoundingClientRect();
  const boxW = boxRect.width || overlayEl.offsetWidth || 120;
  const boxH = boxRect.height || overlayEl.offsetHeight || 40;
  const wrapW = wrapRect.width || coverWrap.clientWidth || 320;
  const wrapH = wrapRect.height || coverWrap.clientHeight || 170;

  const minX = 8;
  const maxX = Math.max(minX, wrapW - boxW - 8);
  const minY = 8;
  const maxY = Math.max(minY, wrapH - boxH - 8);

  const curX = parseFloat(overlayEl.style.left);
  const curY = parseFloat(overlayEl.style.top);
  const safeX = Number.isFinite(curX) ? Math.max(minX, Math.min(maxX, curX)) : minX;
  const safeY = Number.isFinite(curY) ? Math.max(minY, Math.min(maxY, curY)) : minY;

  data.titlePos = { x: Math.round(safeX), y: Math.round(safeY) };
  data.titlePosNorm = {
    rx: maxX > minX ? (safeX - minX) / (maxX - minX) : 0,
    ry: maxY > minY ? (safeY - minY) / (maxY - minY) : 0
  };
  data.titlePosMovedByUser = true;
}

function applyTitlePositionStyle() {
  const data = getAddressWorkingData();
  if (!data) return;

  const coverWrap = document.querySelector(".cover-wrapper");
  const titleEl = document.getElementById("storeTitle");
  if (!coverWrap || !titleEl) return;

  const overlayEl = titleEl.closest(".cover-overlay") || titleEl.parentElement;
  if (!overlayEl) return;

  const styleObj = getResolvedTitleStyle(data);
  if (typeof applyTextStyleToElement === "function") {
    applyTextStyleToElement(titleEl, styleObj);
  } else {
    applyAddressTextStyleFallback(titleEl, styleObj);
  }

  titleEl.style.whiteSpace = "pre-line";
  titleEl.style.lineHeight = "1.15";
  titleEl.style.textAlign = "center";

  overlayEl.style.position = "absolute";
  overlayEl.style.right = "auto";
  overlayEl.style.bottom = "auto";
  overlayEl.style.transform = "none";
  overlayEl.style.margin = "0";
  overlayEl.style.zIndex = "22";

  const { x, y } = resolveTitlePixelPos(coverWrap, overlayEl, data);
  overlayEl.style.left = `${Math.round(x)}px`;
  overlayEl.style.top = `${Math.round(y)}px`;
}

function enableStoreNameDragOnCover(coverWrap, overlayEl) {
  if (!coverWrap || !overlayEl) return;
  if (!isAddressOwnerEditActive()) {
    overlayEl.style.cursor = "default";
    overlayEl.style.touchAction = "";
    return;
  }

  overlayEl.style.cursor = "grab";
  overlayEl.style.touchAction = "none";

  if (overlayEl.dataset.dragBound === "1") return;
  overlayEl.dataset.dragBound = "1";

  let dragging = false;
  let startX = 0;
  let startY = 0;
  let origLeft = 0;
  let origTop = 0;

  overlayEl.addEventListener("pointerdown", (e) => {
    if (!isAddressOwnerEditActive()) return;
    if (e.target && typeof e.target.closest === "function" && e.target.closest("button")) return;

    dragging = true;
    startX = e.clientX;
    startY = e.clientY;
    origLeft = parseFloat(overlayEl.style.left) || 0;
    origTop = parseFloat(overlayEl.style.top) || 0;
    overlayEl.style.cursor = "grabbing";
    overlayEl.style.transition = "none";

    try {
      overlayEl.setPointerCapture(e.pointerId);
    } catch (err) {}
    e.preventDefault();
  });

  overlayEl.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const data = getAddressWorkingData();
    const wrapRect = coverWrap.getBoundingClientRect();
    const boxRect = overlayEl.getBoundingClientRect();
    const boxW = boxRect.width || overlayEl.offsetWidth || 120;
    const boxH = boxRect.height || overlayEl.offsetHeight || 40;
    const wrapW = wrapRect.width || coverWrap.clientWidth || 320;
    const wrapH = wrapRect.height || coverWrap.clientHeight || 170;

    const minX = 8;
    const maxX = Math.max(minX, wrapW - boxW - 8);
    const minY = 8;
    const maxY = Math.max(minY, wrapH - boxH - 8);

    const nextX = Math.max(minX, Math.min(maxX, origLeft + (e.clientX - startX)));
    const nextY = Math.max(minY, Math.min(maxY, origTop + (e.clientY - startY)));

    overlayEl.style.left = `${Math.round(nextX)}px`;
    overlayEl.style.top = `${Math.round(nextY)}px`;

    if (data) {
      data.titlePos = { x: Math.round(nextX), y: Math.round(nextY) };
      data.titlePosMovedByUser = true;
    }
    e.preventDefault();
  });

  const endDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    overlayEl.style.cursor = isAddressOwnerEditActive() ? "grab" : "default";
    if (e && typeof e.pointerId === "number") {
      try {
        overlayEl.releasePointerCapture(e.pointerId);
      } catch (err) {}
    }
    const data = getAddressWorkingData();
    syncTitleNormalizedPos(coverWrap, overlayEl, data);
  };

  overlayEl.addEventListener("pointerup", endDrag);
  overlayEl.addEventListener("pointercancel", endDrag);
}

window.addEventListener("resize", () => {
  applyTitlePositionStyle();
});
