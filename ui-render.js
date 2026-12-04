let OWNER_EDIT_MODE = new URLSearchParams(window.location.search).get("ownerEdit") === "1";
window.OWNER_EDIT_MODE = OWNER_EDIT_MODE;

let coverAutoScrollTimer = null;
let coverSlideResetTimer = null;

function safeClamp(val, min, max, fallback) {
  if (typeof clampNum === "function") return clampNum(val, min, max, fallback);
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function safeHex(val, fallback) {
  if (typeof normalizeHexColor === "function") return normalizeHexColor(val, fallback);
  if (typeof val === "string" && /^#[0-9a-fA-F]{6}$/.test(val.trim())) return val.trim();
  return fallback;
}

function safeNormalizeTextStyle(rawStyle, defaults = {}) {
  if (typeof normalizeTextStyle === "function") {
    return normalizeTextStyle(rawStyle, defaults);
  }
  return {
    fontFamily: defaults.fontFamily || "sans-serif",
    fontStyle: defaults.fontStyle || "normal",
    fontSize: Number(defaults.fontSize) || 16,
    fontWeight: defaults.fontWeight || 700,
    letterSpacing: 0,
    textTransform: "none",
    color: defaults.color || "#111827",
    borderEnabled: false,
    borderWidth: 0,
    borderColor: "#000000",
    glowEnabled: false,
    glowSize: 0,
    glowColor: "#ffffff",
    bgEnabled: false,
    bgColor: "#ffffff",
    bgOpacity: 1,
    bgRadius: 0
  };
}

function safeNormalizeBoxSizes(rawSizes) {
  if (typeof normalizeBoxSizes === "function") {
    return normalizeBoxSizes(rawSizes);
  }
  const src = rawSizes && typeof rawSizes === "object" ? rawSizes : {};
  const m = src.miniBox && typeof src.miniBox === "object" ? src.miniBox : {};
  const p = src.productBox && typeof src.productBox === "object" ? src.productBox : {};
  return {
    miniBox: {
      width: Number(m.width) || 96,
      height: Number(m.height) || 128,
      imgHeight: Number(m.imgHeight) || 76,
      fontSize: Number(m.fontSize) || 12,
      priceFontSize: Number(m.priceFontSize) || 12,
      priceColor: safeHex(m.priceColor, "#111827"),
      bgColor: safeHex(m.bgColor, "#ffffff"),
      textBgTransparent: Boolean(m.textBgTransparent)
    },
    productBox: {
      width: Number(p.width) || 132,
      height: Number(p.height) || 176,
      imgHeight: Number(p.imgHeight) || 108,
      fontSize: Number(p.fontSize) || 13,
      priceFontSize: Number(p.priceFontSize) || 13,
      priceColor: safeHex(p.priceColor, "#111827"),
      bgColor: safeHex(p.bgColor, "#ffffff"),
      textBgTransparent: Boolean(p.textBgTransparent)
    }
  };
}

function safeFormatPrice(item) {
  if (typeof formatItemPriceDisplay === "function") {
    return formatItemPriceDisplay(item);
  }
  if (!item) return "₹0";
  if (item.priceText !== undefined && item.priceText !== null && String(item.priceText).trim() !== "") {
    return String(item.priceText);
  }
  const p = Number(item.price || 0);
  return `₹${Number.isFinite(p) ? p : 0}`;
}

function safeFormatAvatar(photo) {
  if (typeof formatAvatarForStoreBox === "function") {
    return formatAvatarForStoreBox(photo);
  }
  return photo || "";
}

function getMaxIndexBoxesSafe() {
  return typeof MAX_INDEX_BOXES !== "undefined" ? Number(MAX_INDEX_BOXES) : 20;
}

function getMaxTopRowBoxesSafe() {
  return typeof MAX_TOP_ROW_BOXES !== "undefined" ? Number(MAX_TOP_ROW_BOXES) : 5;
}

function getUserVisibleBeforeProfileSafe() {
  return typeof USER_VISIBLE_ITEMS_BEFORE_PROFILE !== "undefined" ? Number(USER_VISIBLE_ITEMS_BEFORE_PROFILE) : 3;
}

function startCoverAutoScroll(track, slideCount) {
  clearInterval(coverAutoScrollTimer);
  clearTimeout(coverSlideResetTimer);
  coverSlideResetTimer = null;

  if (OWNER_EDIT_MODE || !track || slideCount <= 1) {
    if (track) track.scrollLeft = 0;
    return;
  }

  coverAutoScrollTimer = setInterval(() => {
    if (!document.body.contains(track)) {
      clearInterval(coverAutoScrollTimer);
      clearTimeout(coverSlideResetTimer);
      return;
    }

    const slideWidth = track.clientWidth;
    if (!slideWidth) return;

    const currentIdx = Math.round(track.scrollLeft / slideWidth);
    const nextIdx = currentIdx + 1;

    track.style.scrollBehavior = "smooth";
    track.scrollTo({
      left: nextIdx * slideWidth,
      behavior: "smooth"
    });

    if (nextIdx >= slideCount) {
      clearTimeout(coverSlideResetTimer);
      coverSlideResetTimer = setTimeout(() => {
        if (!document.body.contains(track)) return;
        track.style.scrollBehavior = "auto";
        track.scrollLeft = 0;
        track.style.scrollBehavior = "smooth";
      }, 550);
    }
  }, 3000);
}

function peekNextCoverHint() {
  clearTimeout(coverSlideResetTimer);
  const track = document.getElementById("coverSliderTrack");
  if (!track || OWNER_EDIT_MODE) return;
  const peekAmount = Math.min(80, Math.round(track.clientWidth * 0.22));
  if (peekAmount <= 0) return;

  track.scrollTo({ left: peekAmount, behavior: "smooth" });
  coverSlideResetTimer = setTimeout(() => {
    if (document.body.contains(track)) {
      track.scrollTo({ left: 0, behavior: "smooth" });
    }
  }, 650);
}

function setOwnerEditMode(active) {
  OWNER_EDIT_MODE = Boolean(active);
  window.OWNER_EDIT_MODE = OWNER_EDIT_MODE;
}

function getSectionTitleForView(rawTitle, index) {
  const baseName = rawTitle !== undefined && rawTitle !== null && String(rawTitle).length > 0
    ? String(rawTitle)
    : "Name";
  if (OWNER_EDIT_MODE) {
    return `${index + 1}. ${baseName}`;
  }
  return baseName;
}

function applyTextStyleToElement(el, rawStyle, defaults = {}) {
  if (!el) return;
  const st = safeNormalizeTextStyle(rawStyle, defaults);

  el.style.fontFamily = st.fontFamily;
  el.style.fontStyle = st.fontStyle;
  el.style.fontSize = `${st.fontSize}px`;
  el.style.fontWeight = String(st.fontWeight);
  el.style.letterSpacing = `${st.letterSpacing || 0}px`;
  el.style.textTransform = st.textTransform || "none";
  el.style.color = st.color;

  const hasExplicitLineBreak = String(el.textContent || "").includes("\n");
  el.style.setProperty("white-space", hasExplicitLineBreak ? "pre-line" : "pre", "important");
  el.style.setProperty("word-break", "normal", "important");
  el.style.setProperty("overflow-wrap", "normal", "important");
  el.style.setProperty("overflow", "hidden", "important");
  el.style.setProperty("text-overflow", "clip", "important");

  if (st.borderEnabled) {
    const clearWidth = typeof getSafeThinBorderWidth === "function"
      ? getSafeThinBorderWidth(st.fontSize, st.borderWidth)
      : Math.max(1, Math.min(2, Number(st.borderWidth) || 1));
    el.style.webkitTextStroke = `${clearWidth}px ${st.borderColor || "#000000"}`;
    el.style.setProperty("paint-order", "stroke fill");
  } else {
    el.style.webkitTextStroke = "0px transparent";
    el.style.removeProperty("paint-order");
  }

  if (st.glowEnabled) {
    const gSize = Math.max(2, Number(st.glowSize) || 4);
    el.style.textShadow = `0 0 ${Math.round(gSize * 0.45)}px ${st.glowColor || "#ffffff"}, 0 0 ${gSize}px ${st.glowColor || "#ffffff"}`;
  } else {
    el.style.textShadow = "none";
  }

  if (st.bgEnabled) {
    const bgCol = typeof hexToRgba === "function"
      ? hexToRgba(st.bgColor || "#ffffff", st.bgOpacity ?? 1)
      : (st.bgColor || "transparent");
    el.style.background = bgCol;
    el.style.padding = "3px 8px";
    el.style.borderRadius = `${Number(st.bgRadius) || 0}px`;
    el.style.boxDecorationBreak = "clone";
    el.style.webkitBoxDecorationBreak = "clone";
  } else {
    el.style.background = "transparent";
    el.style.padding = "0px";
    el.style.borderRadius = "0px";
  }
}

function imgMarkup(src, altText, isMini = false) {
  const working = typeof getWorkingStoreData === "function" ? getWorkingStoreData() : {};
  const sizes = safeNormalizeBoxSizes(working && working.boxSizes);
  const h = isMini ? sizes.miniBox.imgHeight : sizes.productBox.imgHeight;
  const kind = isMini ? "mini" : "product";
  const radius = isMini
    ? (sizes.miniBox.textBgTransparent ? "10px" : "0px")
    : (sizes.productBox.textBgTransparent ? "10px" : "0px");
  if (src) {
    return `<img src="${src}" alt="${altText}" style="width:100%;height:${h}px;object-fit:cover;display:block;border-radius:${radius};" />`;
  }
  return `<div data-box-placeholder="${kind}" style="width:100%;height:${h}px;background:#e5e7eb;border-radius:${radius};"></div>`;
}

function getEffectiveBoxSizesForSection(data, sIdx) {
  const globalSizes = safeNormalizeBoxSizes(data && data.boxSizes);
  const sec = data && Array.isArray(data.sections) ? data.sections[sIdx] : null;
  if (!sec || !sec.customBoxSizes || typeof sec.customBoxSizes !== "object") {
    return globalSizes;
  }
  const cMini = sec.customBoxSizes.miniBox || {};
  const cProd = sec.customBoxSizes.productBox || {};
  return safeNormalizeBoxSizes({
    miniBox: { ...globalSizes.miniBox, ...cMini },
    productBox: { ...globalSizes.productBox, ...cProd }
  });
}

function syncNoBgCleanStyleTag(miniNoBg, prodNoBg) {
  const tagId = "storeBoxNoBgCleanOverrideStyle";
  let tagEl = document.getElementById(tagId);
  if (!miniNoBg && !prodNoBg) {
    if (tagEl) tagEl.remove();
    return;
  }
  if (!tagEl) {
    tagEl = document.createElement("style");
    tagEl.id = tagId;
    (document.head || document.documentElement).appendChild(tagEl);
  }

  const rules = [];
  if (miniNoBg) {
    rules.push(`
      .mini-box:not(.user-photo-only-box),
      .mini-box:not(.user-photo-only-box) .mini-box-body,
      .mini-box:not(.user-photo-only-box) .mini-box-name,
      .mini-box:not(.user-photo-only-box) .mini-box-price,
      .mini-box:not(.user-photo-only-box) .owner-item-inline-group {
        background: transparent !important;
        background-color: transparent !important;
        border: none !important;
        border-color: transparent !important;
        box-shadow: none !important;
        outline: none !important;
      }
      .mini-box:not(.user-photo-only-box) {
        padding: 0 !important;
        min-height: 0 !important;
        height: auto !important;
      }
      .mini-box:not(.user-photo-only-box) .mini-box-body {
        padding: 4px 0 0 0 !important;
      }
    `);
  }
  if (prodNoBg) {
    rules.push(`
      .item-box,
      .item-box .item-info,
      .item-box .item-name,
      .item-box .item-price,
      .item-box .owner-item-inline-group {
        background: transparent !important;
        background-color: transparent !important;
        border: none !important;
        border-color: transparent !important;
        box-shadow: none !important;
        outline: none !important;
      }
      .item-box {
        padding: 0 !important;
        min-height: 0 !important;
        height: auto !important;
      }
      .item-box .item-info {
        padding: 4px 0 0 0 !important;
      }
    `);
  }
  tagEl.textContent = rules.join("\n");
}

function renderItemNameLines(containerEl, rawText, alignMode = "left") {
  if (!containerEl) return;
  const textStr = String(rawText ?? "");
  const lines = textStr.split(/\r?\n/);

  containerEl.innerHTML = "";
  containerEl.style.setProperty("display", "block", "important");
  containerEl.style.setProperty("width", "100%", "important");
  containerEl.style.setProperty("max-width", "100%", "important");
  containerEl.style.setProperty("min-width", "0", "important");
  containerEl.style.setProperty("overflow", "hidden", "important");
  containerEl.style.setProperty("text-align", alignMode, "important");

  lines.forEach((lineStr) => {
    const lineDiv = document.createElement("div");
    lineDiv.textContent = lineStr.length > 0 ? lineStr : "\u00A0";
    lineDiv.style.setProperty("display", "block", "important");
    lineDiv.style.setProperty("width", "100%", "important");
    lineDiv.style.setProperty("max-width", "100%", "important");
    lineDiv.style.setProperty("white-space", "pre", "important");
    lineDiv.style.setProperty("overflow", "hidden", "important");
    lineDiv.style.setProperty("text-overflow", "clip", "important");
    lineDiv.style.setProperty("word-break", "normal", "important");
    lineDiv.style.setProperty("overflow-wrap", "normal", "important");
    lineDiv.style.setProperty("text-align", alignMode, "important");
    containerEl.appendChild(lineDiv);
  });
}

function applyPriceVisualStyle(priceEl, item, defaultBoxPriceStyle) {
  if (!priceEl) return;
  const customSize = item && Number.isFinite(Number(item.priceFontSize)) && Number(item.priceFontSize) > 0
    ? Number(item.priceFontSize)
    : defaultBoxPriceStyle.priceFontSize;
  const customColor = item && item.priceColor
    ? safeHex(item.priceColor, defaultBoxPriceStyle.priceColor)
    : defaultBoxPriceStyle.priceColor;

  priceEl.style.setProperty("font-size", `${customSize}px`, "important");
  priceEl.style.setProperty("color", customColor, "important");
  priceEl.style.setProperty("font-weight", "700", "important");
  if (defaultBoxPriceStyle && defaultBoxPriceStyle.textBgTransparent) {
    priceEl.style.setProperty("background", "transparent", "important");
    priceEl.style.setProperty("background-color", "transparent", "important");
    priceEl.style.setProperty("border", "none", "important");
    priceEl.style.setProperty("box-shadow", "none", "important");
  }
}

function getActiveThemeColor(data) {
  const fallbackTheme = typeof DEFAULT_THEME_COLOR !== "undefined" ? DEFAULT_THEME_COLOR : "#0f172a";
  if (data && typeof data.themeColor === "string" && /^#[0-9a-fA-F]{6}$/.test(data.themeColor.trim())) {
    return data.themeColor.trim();
  }
  const cssVar = getComputedStyle(document.documentElement).getPropertyValue("--primary").trim();
  if (/^#[0-9a-fA-F]{6}$/.test(cssVar)) {
    return cssVar;
  }
  return fallbackTheme;
}

function applyStripBarStyle(stripEl, sec) {
  if (!stripEl) return;

  const data = typeof getWorkingStoreData === "function" ? getWorkingStoreData() : {};
  const edgeColor = getActiveThemeColor(data);
  const topCol = sec && sec.barGradTop ? safeHex(sec.barGradTop, "") : "";
  const botCol = sec && sec.barGradBottom ? safeHex(sec.barGradBottom, "") : "";
  const customBg = sec && sec.barBgColor ? safeHex(sec.barBgColor, "") : "";

  const innerFillBg = (topCol && botCol)
    ? `linear-gradient(to bottom, ${topCol} 0%, ${botCol} 100%)`
    : (customBg || "transparent");

  stripEl.style.setProperty("background", innerFillBg, "important");
  stripEl.style.setProperty("background-color", topCol || customBg || "transparent", "important");

  if (sec && Number.isFinite(Number(sec.barHeight)) && Number(sec.barHeight) > 0) {
    const h = safeClamp(sec.barHeight, 24, 80, 36);
    stripEl.style.setProperty("min-height", `${h}px`, "important");
    stripEl.style.setProperty("height", `${h}px`, "important");
  }
  stripEl.style.setProperty("display", "flex", "important");
  stripEl.style.setProperty("align-items", "center", "important");
  stripEl.style.setProperty("position", "relative", "important");
  stripEl.style.setProperty("overflow", "visible", "important");
  stripEl.style.setProperty("box-sizing", "border-box", "important");

  stripEl.querySelectorAll(".strip-title, .owner-inline-edit-btn").forEach((child) => {
    child.style.setProperty("position", "relative", "important");
    child.style.setProperty("z-index", "2", "important");
  });

  const sp = sec && sec.barSpacing && typeof sec.barSpacing === "object" ? sec.barSpacing : null;
  const padTop = sp && Number.isFinite(Number(sp.top)) ? safeClamp(sp.top, 0, 30, 6) : null;
  const padBot = sp && Number.isFinite(Number(sp.bottom)) ? safeClamp(sp.bottom, 0, 30, 6) : null;
  const padLeft = sp && Number.isFinite(Number(sp.left)) ? safeClamp(sp.left, 0, 36, 12) : null;
  const padRight = sp && Number.isFinite(Number(sp.right)) ? safeClamp(sp.right, 0, 36, 12) : null;

  if (padTop !== null) stripEl.style.setProperty("padding-top", `${padTop}px`, "important");
  if (padBot !== null) stripEl.style.setProperty("padding-bottom", `${padBot}px`, "important");

  stripEl.querySelectorAll(".strip-side-edge-cap, .owner-square-side-mark").forEach((el) => el.remove());
  stripEl.style.removeProperty("clip-path");

  const shapeMode = (sec && sec.barShape) || "default";

  if (shapeMode === "square") {
    const sz = safeClamp(
      (sec && sec.barShapeSizes && sec.barShapeSizes.square) ?? (sec && sec.barShapeSize) ?? 16,
      8,
      36,
      16
    );
    const bracketArmW = Math.max(8, Math.min(26, Math.round(sz * 0.7)));
    const strokeW = Math.max(2, Math.min(4, Math.round(sz / 8)));

    stripEl.style.setProperty("border-radius", "0px", "important");
    stripEl.style.setProperty("border", "none", "important");
    stripEl.style.setProperty("box-shadow", "none", "important");
    stripEl.style.setProperty("overflow", "visible", "important");
    stripEl.style.setProperty(
      "padding-left",
      `${Math.max(padLeft !== null ? padLeft : 12, bracketArmW + 4)}px`,
      "important"
    );
    stripEl.style.setProperty(
      "padding-right",
      `${Math.max(padRight !== null ? padRight : 12, bracketArmW + 4)}px`,
      "important"
    );

    const leftBracket = document.createElement("span");
    leftBracket.className = "owner-square-side-mark";
    leftBracket.style.cssText = `position:absolute;left:0px;top:0;bottom:0;width:${bracketArmW}px;background:transparent !important;background-color:transparent !important;background-image:none !important;box-shadow:none !important;border-left:${strokeW}px solid ${edgeColor};border-top:${strokeW}px solid ${edgeColor};border-bottom:${strokeW}px solid ${edgeColor};pointer-events:none;z-index:5;`;

    const rightBracket = document.createElement("span");
    rightBracket.className = "owner-square-side-mark";
    rightBracket.style.cssText = `position:absolute;right:0px;top:0;bottom:0;width:${bracketArmW}px;background:transparent !important;background-color:transparent !important;background-image:none !important;box-shadow:none !important;border-right:${strokeW}px solid ${edgeColor};border-top:${strokeW}px solid ${edgeColor};border-bottom:${strokeW}px solid ${edgeColor};pointer-events:none;z-index:5;`;

    stripEl.appendChild(leftBracket);
    stripEl.appendChild(rightBracket);
  } else if (shapeMode === "round") {
    stripEl.style.setProperty("border-radius", "999px", "important");
    stripEl.style.setProperty("border-top", "none", "important");
    stripEl.style.setProperty("border-bottom", "none", "important");
    stripEl.style.setProperty("border-left", `10px solid ${edgeColor}`, "important");
    stripEl.style.setProperty("border-right", `10px solid ${edgeColor}`, "important");
    stripEl.style.setProperty("padding-left", `${padLeft !== null ? padLeft : 16}px`, "important");
    stripEl.style.setProperty("padding-right", `${padRight !== null ? padRight : 16}px`, "important");
  } else if (shapeMode === "triangle") {
    stripEl.style.setProperty("border-radius", "0px", "important");
    stripEl.style.setProperty("border", "none", "important");
    stripEl.style.setProperty("padding-left", `${(padLeft !== null ? padLeft : 10) + 18}px`, "important");
    stripEl.style.setProperty("padding-right", `${(padRight !== null ? padRight : 10) + 18}px`, "important");

    const leftCap = document.createElement("span");
    leftCap.className = "strip-side-edge-cap";
    leftCap.style.cssText =
      `position:absolute;left:0;top:0;bottom:0;width:18px;background:${edgeColor};clip-path:polygon(100% 0%, 0% 50%, 100% 100%);pointer-events:none;z-index:1;`;

    const rightCap = document.createElement("span");
    rightCap.className = "strip-side-edge-cap";
    rightCap.style.cssText =
      `position:absolute;right:0;top:0;bottom:0;width:18px;background:${edgeColor};clip-path:polygon(0% 0%, 100% 50%, 0% 100%);pointer-events:none;z-index:1;`;

    stripEl.appendChild(leftCap);
    stripEl.appendChild(rightCap);
  } else {
    stripEl.style.removeProperty("border-top");
    stripEl.style.removeProperty("border-bottom");
    stripEl.style.removeProperty("border-left");
    stripEl.style.removeProperty("border-right");
    stripEl.style.removeProperty("border-radius");

    const cs = window.getComputedStyle(stripEl);
    const tl = cs.borderTopLeftRadius;
    const bl = cs.borderBottomLeftRadius;
    const bwLeft = parseFloat(cs.borderLeftWidth) || 0;
    const sideW = bwLeft > 0 ? `${bwLeft}px` : "5px";
    const sideStyle = cs.borderLeftStyle && cs.borderLeftStyle !== "none" ? cs.borderLeftStyle : "solid";

    if (tl && tl !== "0px") {
      stripEl.style.setProperty("border-top-right-radius", tl, "important");
    }
    if (bl && bl !== "0px") {
      stripEl.style.setProperty("border-bottom-right-radius", bl, "important");
    }
    stripEl.style.setProperty("border-left", `${sideW} ${sideStyle} ${edgeColor}`, "important");
    stripEl.style.setProperty("border-right", `${sideW} ${sideStyle} ${edgeColor}`, "important");

    if (padLeft !== null) {
      stripEl.style.setProperty("padding-left", `${padLeft}px`, "important");
    }
    if (padRight !== null) {
      stripEl.style.setProperty("padding-right", `${padRight}px`, "important");
    } else if (cs.paddingLeft && cs.paddingLeft !== "0px") {
      stripEl.style.setProperty("padding-right", cs.paddingLeft, "important");
    }
  }
}

function syncStripBarCornerDesign() {
  const data = typeof getWorkingStoreData === "function" ? getWorkingStoreData() : {};
  const stripEls = document.querySelectorAll("#sectionsContainer .strip-bar");
  if (stripEls.length > 0) {
    stripEls.forEach((stripEl, idx) => {
      const sec = data.sections && data.sections[idx] ? data.sections[idx] : null;
      applyStripBarStyle(stripEl, sec);
    });
  } else {
    document.querySelectorAll(".strip-bar").forEach((stripEl) => {
      applyStripBarStyle(stripEl, null);
    });
  }
}

function applyInnerBoxColor(boxEl, innerSelector, boxCfg) {
  const safeColor = safeHex(boxCfg && boxCfg.bgColor, "#ffffff");
  const isNoBg = Boolean(boxCfg && boxCfg.textBgTransparent);
  const innerEl = boxEl.querySelector(innerSelector);

  if (isNoBg) {
    boxEl.style.setProperty("background", "transparent", "important");
    boxEl.style.setProperty("background-color", "transparent", "important");
    boxEl.style.setProperty("border", "none", "important");
    boxEl.style.setProperty("box-shadow", "none", "important");
    boxEl.style.setProperty("padding", "0px", "important");
    boxEl.style.setProperty("min-height", "0px", "important");
    boxEl.style.setProperty("height", "auto", "important");
    boxEl.style.setProperty("overflow", "visible", "important");
    if (innerEl) {
      innerEl.style.setProperty("background", "transparent", "important");
      innerEl.style.setProperty("background-color", "transparent", "important");
      innerEl.style.setProperty("border", "none", "important");
      innerEl.style.setProperty("box-shadow", "none", "important");
      innerEl.style.setProperty("padding", "4px 0 0 0", "important");
      innerEl.style.setProperty("margin", "0", "important");
    }
  } else {
    boxEl.style.setProperty("background", safeColor, "important");
    boxEl.style.setProperty("background-color", safeColor, "important");
    boxEl.style.removeProperty("border");
    boxEl.style.removeProperty("box-shadow");
    boxEl.style.removeProperty("padding");
    boxEl.style.setProperty("overflow", "hidden", "important");
    if (innerEl) {
      innerEl.style.setProperty("background", safeColor, "important");
      innerEl.style.setProperty("background-color", safeColor, "important");
      innerEl.style.removeProperty("border");
      innerEl.style.removeProperty("box-shadow");
      innerEl.style.removeProperty("padding");
      innerEl.style.removeProperty("margin");
    }
  }
}

function applyBoxSizeStyles() {
  const data = typeof getWorkingStoreData === "function" ? getWorkingStoreData() : {};
  const baseSizes = safeNormalizeBoxSizes(data && data.boxSizes);
  if (data) data.boxSizes = baseSizes;

  const anyMiniNoBg = Boolean(
    baseSizes.miniBox.textBgTransparent ||
    ((data && data.sections) || []).some((s) => s && s.customBoxSizes && s.customBoxSizes.miniBox && s.customBoxSizes.miniBox.textBgTransparent)
  );
  const anyProdNoBg = Boolean(
    baseSizes.productBox.textBgTransparent ||
    ((data && data.sections) || []).some((s) => s && s.customBoxSizes && s.customBoxSizes.productBox && s.customBoxSizes.productBox.textBgTransparent)
  );
  syncNoBgCleanStyleTag(anyMiniNoBg, anyProdNoBg);

  const root = document.documentElement;
  root.style.setProperty("--mini-box-w", `${baseSizes.miniBox.width}px`);
  root.style.setProperty("--mini-box-h", `${baseSizes.miniBox.height}px`);
  root.style.setProperty("--mini-box-img-h", `${baseSizes.miniBox.imgHeight}px`);
  root.style.setProperty("--mini-box-font-sz", `${baseSizes.miniBox.fontSize}px`);
  root.style.setProperty("--mini-box-bg", baseSizes.miniBox.textBgTransparent ? "transparent" : baseSizes.miniBox.bgColor);
  root.style.setProperty("--mini-price-sz", `${baseSizes.miniBox.priceFontSize}px`);
  root.style.setProperty("--mini-price-color", baseSizes.miniBox.priceColor);

  root.style.setProperty("--product-box-w", `${baseSizes.productBox.width}px`);
  root.style.setProperty("--product-box-h", `${baseSizes.productBox.height}px`);
  root.style.setProperty("--product-box-img-h", `${baseSizes.productBox.imgHeight}px`);
  root.style.setProperty("--product-box-font-sz", `${baseSizes.productBox.fontSize}px`);
  root.style.setProperty("--product-box-bg", baseSizes.productBox.textBgTransparent ? "transparent" : baseSizes.productBox.bgColor);
  root.style.setProperty("--product-price-sz", `${baseSizes.productBox.priceFontSize}px`);
  root.style.setProperty("--product-price-color", baseSizes.productBox.priceColor);

  const sectionEls = document.querySelectorAll("#sectionsContainer .row-section");
  sectionEls.forEach((secEl, sIdx) => {
    const sec = (data && data.sections && data.sections[sIdx]) || null;
    const sizes = getEffectiveBoxSizesForSection(data, sIdx);
    const secItems = (sec && Array.isArray(sec.items)) ? sec.items : [];

    if (sIdx === 0) {
      const fiveRow = secEl.querySelector(".five-boxes-row");
      if (fiveRow) {
        fiveRow.style.setProperty("overflow-x", "auto", "important");
        fiveRow.style.setProperty("flex-wrap", "nowrap", "important");
        fiveRow.style.setProperty("position", "relative", "important");
      }

      secEl.querySelectorAll(".mini-box:not(.user-photo-only-box)").forEach((box, idx) => {
        const item = secItems[idx] || null;
        const w = sizes.miniBox.width;
        const h = sizes.miniBox.height;

        box.style.setProperty("box-sizing", "border-box", "important");
        box.style.setProperty("flex", `0 0 ${w}px`, "important");
        box.style.setProperty("width", `${w}px`, "important");
        box.style.setProperty("min-width", `${w}px`, "important");
        box.style.setProperty("max-width", `${w}px`, "important");
        box.style.setProperty("position", "relative", "important");
        box.style.setProperty("z-index", "1", "important");

        if (sizes.miniBox.textBgTransparent) {
          box.style.setProperty("height", "auto", "important");
          box.style.setProperty("min-height", "0px", "important");
        } else {
          box.style.setProperty("height", `${h}px`, "important");
          box.style.setProperty("min-height", `${h}px`, "important");
        }

        applyInnerBoxColor(box, ".mini-box-body", sizes.miniBox);
        const bodyEl = box.querySelector(".mini-box-body");
        if (bodyEl) {
          bodyEl.style.width = "100%";
          bodyEl.style.maxWidth = "100%";
          bodyEl.style.minWidth = "0";
          bodyEl.style.overflow = "hidden";
          bodyEl.style.boxSizing = "border-box";
        }

        const img = box.querySelector("img");
        if (img) {
          img.style.width = "100%";
          img.style.height = `${sizes.miniBox.imgHeight}px`;
          img.style.objectFit = "cover";
          img.style.borderRadius = sizes.miniBox.textBgTransparent ? "10px" : "0px";
        }
        const placeholder = box.querySelector("[data-box-placeholder='mini']");
        if (placeholder) {
          placeholder.style.width = "100%";
          placeholder.style.height = `${sizes.miniBox.imgHeight}px`;
          placeholder.style.borderRadius = sizes.miniBox.textBgTransparent ? "10px" : "0px";
        }

        const nameEl = box.querySelector(".mini-box-name");
        if (nameEl) {
          if (!item || !item.nameStyle) {
            nameEl.style.fontSize = `${sizes.miniBox.fontSize}px`;
          }
          nameEl.style.display = "block";
          nameEl.style.width = "100%";
          nameEl.style.maxWidth = "100%";
          nameEl.style.minWidth = "0";
          nameEl.style.overflow = "hidden";
          if (sizes.miniBox.textBgTransparent) {
            nameEl.style.setProperty("background", "transparent", "important");
            nameEl.style.setProperty("background-color", "transparent", "important");
            nameEl.style.setProperty("border", "none", "important");
            nameEl.style.setProperty("box-shadow", "none", "important");
          }
        }
        const priceEl = box.querySelector(".mini-box-price");
        if (priceEl) {
          applyPriceVisualStyle(priceEl, item, sizes.miniBox);
        }
      });

      const userProfileBox = secEl.querySelector(".mini-box.user-photo-only-box");
      const topRowWrapper = secEl.querySelector(".top-row-pinned-layout");
      if (userProfileBox) {
        const w = sizes.miniBox.width;
        const h = sizes.miniBox.height;
        const stickyBg = sizes.miniBox.textBgTransparent
          ? "#ffffff"
          : safeHex(sizes.miniBox.bgColor, "#ffffff");

        userProfileBox.style.setProperty("box-sizing", "border-box", "important");
        userProfileBox.style.setProperty("flex", `0 0 ${w}px`, "important");
        userProfileBox.style.setProperty("flex-shrink", "0", "important");
        userProfileBox.style.setProperty("width", `${w}px`, "important");
        userProfileBox.style.setProperty("min-width", `${w}px`, "important");
        userProfileBox.style.setProperty("max-width", `${w}px`, "important");
        userProfileBox.style.setProperty("height", `${h}px`, "important");
        userProfileBox.style.setProperty("min-height", `${h}px`, "important");
        userProfileBox.style.setProperty("align-self", "flex-start", "important");
        userProfileBox.style.setProperty("position", "relative", "important");
        userProfileBox.style.setProperty("z-index", "30", "important");
        userProfileBox.style.setProperty("background", stickyBg, "important");
        userProfileBox.style.setProperty("background-color", stickyBg, "important");
        userProfileBox.style.setProperty("overflow", "hidden", "important");
        userProfileBox.style.setProperty("transform", "none", "important");

        const pImg = userProfileBox.querySelector("img");
        if (pImg) {
          pImg.style.width = "100%";
          pImg.style.height = "100%";
          pImg.style.maxWidth = "100%";
          pImg.style.maxHeight = "100%";
          pImg.style.objectFit = "cover";
          pImg.style.objectPosition = "center";
          pImg.style.display = "block";
          pImg.style.borderRadius = "0px";
          pImg.style.transform = "none";
        }

        if (topRowWrapper && fiveRow) {
          const rowStyle = window.getComputedStyle(fiveRow);
          const gapPx = parseFloat(rowStyle.columnGap || rowStyle.gap) || 8;
          const visibleBeforeProfile = Math.max(1, getUserVisibleBeforeProfileSafe());
          const threeBoxesWidth = (w * visibleBeforeProfile) + (gapPx * (visibleBeforeProfile - 1));

          topRowWrapper.style.setProperty("display", "flex", "important");
          topRowWrapper.style.setProperty("flex-direction", "row", "important");
          topRowWrapper.style.setProperty("flex-wrap", "nowrap", "important");
          topRowWrapper.style.setProperty("align-items", "flex-start", "important");
          topRowWrapper.style.setProperty("justify-content", "space-between", "important");
          topRowWrapper.style.setProperty("gap", `${gapPx}px`, "important");
          topRowWrapper.style.setProperty("width", "100%", "important");
          topRowWrapper.style.setProperty("overflow", "hidden", "important");

          fiveRow.style.setProperty("display", "flex", "important");
          fiveRow.style.setProperty("flex-direction", "row", "important");
          fiveRow.style.setProperty("flex-wrap", "nowrap", "important");
          fiveRow.style.setProperty("align-items", "flex-start", "important");
          fiveRow.style.setProperty("flex", `0 1 ${threeBoxesWidth}px`, "important");
          fiveRow.style.setProperty("max-width", `${threeBoxesWidth}px`, "important");
          fiveRow.style.setProperty("min-width", "0", "important");
          fiveRow.style.setProperty("overflow-x", "auto", "important");
          fiveRow.style.setProperty("overflow-y", "hidden", "important");
          fiveRow.style.setProperty("-webkit-overflow-scrolling", "touch", "important");
          fiveRow.style.setProperty("scrollbar-width", "none", "important");
        }
      }
      return;
    }

    secEl.querySelectorAll(".item-box").forEach((box, idx) => {
      const item = secItems[idx] || null;
      const w = sizes.productBox.width;
      const h = sizes.productBox.height;

      box.style.setProperty("box-sizing", "border-box", "important");
      box.style.setProperty("flex", `0 0 ${w}px`, "important");
      box.style.setProperty("width", `${w}px`, "important");
      box.style.setProperty("min-width", `${w}px`, "important");
      box.style.setProperty("max-width", `${w}px`, "important");

      if (sizes.productBox.textBgTransparent) {
        box.style.setProperty("height", "auto", "important");
        box.style.setProperty("min-height", "0px", "important");
      } else {
        box.style.setProperty("height", `${h}px`, "important");
        box.style.setProperty("min-height", `${h}px`, "important");
      }

      applyInnerBoxColor(box, ".item-info", sizes.productBox);
      const infoEl = box.querySelector(".item-info");
      if (infoEl) {
        infoEl.style.width = "100%";
        infoEl.style.maxWidth = "100%";
        infoEl.style.minWidth = "0";
        infoEl.style.overflow = "hidden";
        infoEl.style.boxSizing = "border-box";
      }

      const img = box.querySelector("img");
      if (img) {
        img.style.width = "100%";
        img.style.height = `${sizes.productBox.imgHeight}px`;
        img.style.objectFit = "cover";
        img.style.borderRadius = sizes.productBox.textBgTransparent ? "10px" : "0px";
      }
      const placeholder = box.querySelector("[data-box-placeholder='product']");
      if (placeholder) {
        placeholder.style.width = "100%";
        placeholder.style.height = `${sizes.productBox.imgHeight}px`;
        placeholder.style.borderRadius = sizes.productBox.textBgTransparent ? "10px" : "0px";
      }

      const nameEl = box.querySelector(".item-name");
      if (nameEl) {
        if (!item || !item.nameStyle) {
          nameEl.style.fontSize = `${sizes.productBox.fontSize}px`;
        }
        nameEl.style.display = "block";
        nameEl.style.width = "100%";
        nameEl.style.maxWidth = "100%";
        nameEl.style.minWidth = "0";
        nameEl.style.overflow = "hidden";
        if (sizes.productBox.textBgTransparent) {
          nameEl.style.setProperty("background", "transparent", "important");
          nameEl.style.setProperty("background-color", "transparent", "important");
          nameEl.style.setProperty("border", "none", "important");
          nameEl.style.setProperty("box-shadow", "none", "important");
        }
      }
      const priceEl = box.querySelector(".item-price");
      if (priceEl) {
        applyPriceVisualStyle(priceEl, item, sizes.productBox);
      }
    });
  });

  syncStripBarCornerDesign();
}

function ensureCoverStoreTitleElements(coverWrap) {
  if (!coverWrap) return { overlayEl: null, titleEl: null, subEl: null };
  let overlayEl = coverWrap.querySelector(".cover-overlay");
  if (!overlayEl) {
    overlayEl = document.createElement("div");
    overlayEl.className = "cover-overlay";
    coverWrap.appendChild(overlayEl);
  }
  overlayEl.style.setProperty("display", "inline-flex", "important");
  overlayEl.style.setProperty("visibility", "visible", "important");
  overlayEl.style.setProperty("opacity", "1", "important");

  let titleEl = overlayEl.querySelector("#storeTitle") || document.getElementById("storeTitle");
  if (!titleEl) {
    titleEl = document.createElement("div");
    titleEl.id = "storeTitle";
    overlayEl.prepend(titleEl);
  } else if (titleEl.parentElement !== overlayEl) {
    overlayEl.prepend(titleEl);
  }
  titleEl.style.setProperty("display", "inline-block", "important");
  titleEl.style.setProperty("visibility", "visible", "important");
  titleEl.style.setProperty("opacity", "1", "important");

  const subEl = overlayEl.querySelector("#storeSubtitle") || document.getElementById("storeSubtitle");
  return { overlayEl, titleEl, subEl };
}

function applyCoverHeightStyle(coverWrap, data) {
  if (!coverWrap || !data) return;
  if (Number.isFinite(Number(data.coverHeight)) && Number(data.coverHeight) > 0) {
    const ch = safeClamp(data.coverHeight, 110, 380, 170);
    coverWrap.style.setProperty("height", `${ch}px`, "important");
    coverWrap.style.setProperty("min-height", `${ch}px`, "important");
    coverWrap.style.setProperty("max-height", `${ch}px`, "important");
  }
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

  const isUntouchedTopLeft =
    !data?.titlePosMovedByUser &&
    (Number(pos.x) || 0) === 0 &&
    (Number(pos.y) || 0) === 0 &&
    (!data?.titlePosNorm || ((Number(data.titlePosNorm.rx) || 0) === 0 && (Number(data.titlePosNorm.ry) || 0) === 0));

  if (isUntouchedTopLeft) {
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
  const data = typeof getWorkingStoreData === "function" ? getWorkingStoreData() : {};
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

  const fallbackFont =
    typeof STORE_FONT_OPTIONS !== "undefined" && Array.isArray(STORE_FONT_OPTIONS) && STORE_FONT_OPTIONS[0]
      ? STORE_FONT_OPTIONS[0].value
      : "sans-serif";
  const fallbackColor =
    typeof STORE_NAME_COLORS !== "undefined" && Array.isArray(STORE_NAME_COLORS) && STORE_NAME_COLORS[0]
      ? STORE_NAME_COLORS[0]
      : "#FFFFFF";

  if (titleEl) {
    titleEl.style.display = "inline-block";
    titleEl.style.margin = "0";
    titleEl.style.lineHeight = "1.05";
    titleEl.style.overflow = "visible";

    const st = safeNormalizeTextStyle(data && data.titleStyle, {
      fontFamily: (data && data.titleFont) || fallbackFont,
      fontStyle: (data && data.titleFontStyle) || "normal",
      fontSize: Number(data && data.titleSize) || 30,
      color: (data && data.titleColor) || fallbackColor
    });
    applyTextStyleToElement(titleEl, st);
    if (!st.bgEnabled) {
      titleEl.style.padding = "0px";
      titleEl.style.borderRadius = "0px";
    }
  }

  const resolved = resolveTitlePixelPos(data, coverWrap, overlayEl);
  if (data) data.titlePos = resolved;
  overlayEl.style.left = `${resolved.x}px`;
  overlayEl.style.top = `${resolved.y}px`;
  syncTitleNormalizedPos(data, coverWrap, overlayEl);
}

function enableStoreNameDragOnCover(coverWrap, overlayEl) {
  const data = typeof getWorkingStoreData === "function" ? getWorkingStoreData() : {};
  if (data && !data.titlePos) data.titlePos = { x: 0, y: 0 };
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
    startX = e.clientX - (Number(data && data.titlePos && data.titlePos.x) || 0);
    startY = e.clientY - (Number(data && data.titlePos && data.titlePos.y) || 0);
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
    if (data) {
      data.titlePosMovedByUser = true;
      data.titlePos = { x: rx, y: ry };
      data.titlePosNorm = {
        rx: maxX > 0 ? rx / maxX : 0,
        ry: maxY > 0 ? ry / maxY : 0
      };
    }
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

function renderHeader() {
  const data = typeof getWorkingStoreData === "function" ? getWorkingStoreData() : {};
  if (data && data.themeColor) {
    document.documentElement.style.setProperty("--primary", data.themeColor);
  }
  const coverWrap = document.querySelector(".cover-wrapper");
  if (!coverWrap) return;

  const { titleEl, subEl } = ensureCoverStoreTitleElements(coverWrap);
  if (titleEl) {
    titleEl.textContent = data && data.storeTitle !== undefined && data.storeTitle !== null && String(data.storeTitle).length > 0
      ? String(data.storeTitle)
      : "Store Name";
  }
  if (subEl) subEl.textContent = (data && data.storeSubtitle) || "";

  coverWrap.style.position = "relative";
  coverWrap.style.overflow = "hidden";
  applyCoverHeightStyle(coverWrap, data);
  applyTitlePositionStyle();

  const slots = Array.isArray(data && data.coverSlots) && data.coverSlots.length > 0 ? data.coverSlots : [""];
  const visibleSlots = OWNER_EDIT_MODE ? slots : slots.filter(Boolean);

  let track = document.getElementById("coverSliderTrack");
  if (!track) {
    track = document.createElement("div");
    track.id = "coverSliderTrack";
    track.style.cssText =
      "display:flex;width:100%;height:100%;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;-webkit-overflow-scrolling:touch;scrollbar-width:none;";
    const oldImg = document.getElementById("coverImage");
    if (oldImg) oldImg.style.display = "none";
    coverWrap.prepend(track);
  }

  track.innerHTML = "";
  track.scrollLeft = 0;

  if (visibleSlots.length === 0) {
    clearInterval(coverAutoScrollTimer);
    track.style.display = "none";
    return;
  }

  track.style.display = "flex";

  const slidesToRender = (!OWNER_EDIT_MODE && visibleSlots.length > 1)
    ? [...visibleSlots, visibleSlots[0]]
    : visibleSlots;

  slidesToRender.forEach((src, idx) => {
    const slide = document.createElement("div");
    slide.className = "cover-slide-item";
    slide.dataset.slotIdx = String(idx % visibleSlots.length);
    slide.style.cssText =
      "position:relative;flex:0 0 100%;width:100%;height:100%;scroll-snap-align:start;background:#e2e8f0;display:flex;align-items:center;justify-content:center;overflow:hidden;";

    if (src) {
      const img = document.createElement("img");
      img.src = src;
      img.alt = "Cover";
      img.style.cssText = "width:100%;height:100%;object-fit:cover;display:block;";
      slide.appendChild(img);
    } else if (OWNER_EDIT_MODE) {
      const emptyTxt = document.createElement("span");
      emptyTxt.textContent = `Cover ${idx + 1}`;
      emptyTxt.style.cssText = "font-size:0.85rem;font-weight:700;color:#64748b;";
      slide.appendChild(emptyTxt);
    }

    track.appendChild(slide);
  });

  startCoverAutoScroll(track, visibleSlots.length);
}

function renderCustomAdSlotElement(adCfg) {
  const googleAdState = typeof getServiceConfig === "function"
    ? getServiceConfig("googleAd")
    : { active: false, config: {} };
  const otherAdState = typeof getServiceConfig === "function"
    ? getServiceConfig("otherAd")
    : { active: false, config: {} };

  if (!googleAdState.active && !otherAdState.active && (!adCfg || (!adCfg.code && !adCfg.label))) {
    return null;
  }

  const wVal = String((adCfg && adCfg.width) || "100%").trim();
  const hVal = String((adCfg && adCfg.height) || "64px").trim();
  const moveMode = (adCfg && adCfg.moveMode) || "static";

  const outerBox = document.createElement("div");
  outerBox.className = "owner-custom-ad-slot";
  outerBox.style.cssText =
    `width:${wVal};max-width:100%;height:${hVal};margin:6px auto;border:1px dashed #94a3b8;border-radius:10px;background:#f8fafc;overflow:hidden;position:relative;display:flex;align-items:center;justify-content:center;box-sizing:border-box;`;

  const innerMover = document.createElement("div");
  innerMover.style.cssText =
    "width:100%;height:100%;display:flex;align-items:center;justify-content:center;box-sizing:border-box;";

  if (moveMode === "float") {
    innerMover.style.animation = "storeAdFloatAnim 2.4s ease-in-out infinite";
  } else if (moveMode === "marquee") {
    innerMover.style.animation = "storeAdMarqueeAnim 7s linear infinite";
    innerMover.style.whiteSpace = "nowrap";
  }

  if (googleAdState.active) {
    void googleAdState;
    const badge = document.createElement("span");
    badge.textContent = (adCfg && adCfg.label) || "Google Ad";
    badge.style.cssText = "font-size:0.82rem;font-weight:700;color:#334155;";
    innerMover.appendChild(badge);
  } else if (otherAdState.active) {
    void otherAdState;
    const badge = document.createElement("span");
    badge.textContent = (adCfg && adCfg.label) || "Ad";
    badge.style.cssText = "font-size:0.82rem;font-weight:700;color:#334155;";
    innerMover.appendChild(badge);
  } else {
    const rawCode = String((adCfg && adCfg.code) || "").trim();
    if (/^https?:\/\//i.test(rawCode) && /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(rawCode)) {
      const img = document.createElement("img");
      img.src = rawCode;
      img.alt = (adCfg && adCfg.label) || "Ad";
      img.style.cssText = "max-width:100%;max-height:100%;object-fit:contain;display:block;";
      innerMover.appendChild(img);
    } else if (rawCode) {
      const htmlHolder = document.createElement("div");
      htmlHolder.style.cssText = "width:100%;height:100%;display:flex;align-items:center;justify-content:center;";
      htmlHolder.innerHTML = rawCode;
      htmlHolder.querySelectorAll("script").forEach((oldScript) => {
        const s = document.createElement("script");
        Array.from(oldScript.attributes).forEach((attr) => s.setAttribute(attr.name, attr.value));
        s.textContent = oldScript.textContent || "";
        oldScript.replaceWith(s);
      });
      innerMover.appendChild(htmlHolder);
    } else {
      const badge = document.createElement("span");
      badge.textContent = (adCfg && adCfg.label) || "Ad";
      badge.style.cssText = "font-size:0.82rem;font-weight:700;color:#334155;";
      innerMover.appendChild(badge);
    }
  }

  outerBox.appendChild(innerMover);
  return outerBox;
}

function renderSections() {
  const data = typeof getWorkingStoreData === "function" ? getWorkingStoreData() : {};
  const container = document.getElementById("sectionsContainer");
  if (!container) return;
  container.innerHTML = "";

  const sectionsList = Array.isArray(data && data.sections) && data.sections.length > 0
    ? data.sections
    : [
        {
          title: "Featured",
          items: [
            { id: "0-1", name: "Item", price: 0, priceText: "0", img: "", nameStyle: null },
            { id: "0-2", name: "Item", price: 0, priceText: "0", img: "", nameStyle: null },
            { id: "0-3", name: "Item", price: 0, priceText: "0", img: "", nameStyle: null },
            { id: "0-4", name: "Item", price: 0, priceText: "0", img: "", nameStyle: null }
          ]
        },
        {
          title: "Popular",
          items: [
            { id: "1-1", name: "Item", price: 0, priceText: "0", img: "", nameStyle: null },
            { id: "1-2", name: "Item", price: 0, priceText: "0", img: "", nameStyle: null },
            { id: "1-3", name: "Item", price: 0, priceText: "0", img: "", nameStyle: null }
          ]
        }
      ];

  const up = (data && data.userProfile) || {};
  const savedPhoto = up.isLoggedIn && up.photo ? safeFormatAvatar(up.photo) : "";
  const globalMaxBoxes = getMaxIndexBoxesSafe();
  const limitRaw = data && data.indexBoxLimit !== undefined && data.indexBoxLimit !== null
    ? Number(data.indexBoxLimit)
    : globalMaxBoxes;
  const maxBoxes = Math.min(globalMaxBoxes, Math.max(0, Number.isFinite(limitRaw) ? limitRaw : globalMaxBoxes));

  sectionsList.forEach((sec, sIdx) => {
    const sectionEl = document.createElement("section");
    sectionEl.className = "row-section";
    sectionEl.dataset.sectionIndex = String(sIdx);
    sectionEl.style.overflow = "visible";

    const boxSizes = getEffectiveBoxSizesForSection(data, sIdx);
    const isBarHidden = Boolean(sec && sec.barHidden);

    if (!isBarHidden) {
      const displayTitle = getSectionTitleForView((sec && sec.title) || "", sIdx);
      const stripEl = document.createElement("div");
      stripEl.className = "strip-bar";
      const stripTitleEl = document.createElement("span");
      stripTitleEl.className = "strip-title";
      stripTitleEl.textContent = displayTitle;
      stripEl.appendChild(stripTitleEl);
      applyTextStyleToElement(stripTitleEl, sec && sec.titleStyle, {
        fontSize: 16,
        fontWeight: 700,
        color: "#111827"
      });
      applyStripBarStyle(stripEl, sec);
      sectionEl.appendChild(stripEl);
    } else if (sec && sec.customAd) {
      const adEl = renderCustomAdSlotElement(sec.customAd);
      if (adEl) sectionEl.appendChild(adEl);
    }

    const secItems = Array.isArray(sec && sec.items) ? sec.items : [];

    if (sIdx === 0) {
      const topRowWrapper = document.createElement("div");
      topRowWrapper.className = "top-row-pinned-layout";

      const fiveRow = document.createElement("div");
      fiveRow.className = "five-boxes-row";
      const topRowLimit = Math.min(getMaxTopRowBoxesSafe(), maxBoxes);

      const buildMiniCard = (item) => {
        const cleanItemName = item.name !== undefined && item.name !== null && String(item.name).length > 0
          ? String(item.name)
          : "Item";
        const priceDisplay = safeFormatPrice(item);
        const box = document.createElement("div");
        box.className = "mini-box";
        box.style.cursor = OWNER_EDIT_MODE ? "default" : "pointer";
        box.onclick = () => {
          if (OWNER_EDIT_MODE) return;
          if (typeof openOrderModal === "function") openOrderModal(0, item.id);
        };
        box.innerHTML = `
          ${imgMarkup(item.img, cleanItemName, true)}
          <div class="mini-box-body" style="text-align:left;width:100%;max-width:100%;min-width:0;overflow:hidden;box-sizing:border-box;">
            <div class="mini-box-name"></div>
            <div class="mini-box-price" style="text-align:left;">${priceDisplay}</div>
          </div>
        `;
        const miniNameEl = box.querySelector(".mini-box-name");
        renderItemNameLines(miniNameEl, cleanItemName, "left");
        applyTextStyleToElement(miniNameEl, item.nameStyle, {
          fontSize: boxSizes.miniBox.fontSize,
          fontWeight: 600,
          color: "#111827"
        });
        const miniPriceEl = box.querySelector(".mini-box-price");
        applyPriceVisualStyle(miniPriceEl, item, boxSizes.miniBox);
        return box;
      };

      const fifthBox = document.createElement("div");
      fifthBox.className = "mini-box user-photo-only-box" + (savedPhoto ? " has-photo" : "");
      fifthBox.onclick = () => {
        if (OWNER_EDIT_MODE) return;
        if (document.body.getAttribute("data-page") === "store" && document.getElementById("userProfileModal") && typeof openRegistrationPopup === "function") {
          openRegistrationPopup();
        } else {
          window.location.href = "profile.html";
        }
      };
      fifthBox.innerHTML = savedPhoto
        ? `<img src="${savedPhoto}" alt="User Photo" style="width:100%;height:100%;object-fit:cover;object-position:center;display:block;border-radius:0px;transform:none;" />`
        : `<div class="user-placeholder-label">Profile</div>`;

      secItems.slice(0, topRowLimit).forEach((item) => {
        fiveRow.appendChild(buildMiniCard(item));
      });

      if (OWNER_EDIT_MODE) {
        fiveRow.appendChild(fifthBox);
        sectionEl.appendChild(fiveRow);
      } else {
        topRowWrapper.appendChild(fiveRow);
        topRowWrapper.appendChild(fifthBox);
        sectionEl.appendChild(topRowWrapper);
      }
    } else {
      const scrollEl = document.createElement("div");
      scrollEl.className = "scroll-row";

      secItems.slice(0, maxBoxes).forEach((item) => {
        const cleanItemName = item.name !== undefined && item.name !== null && String(item.name).length > 0
          ? String(item.name)
          : "Item";
        const priceDisplay = safeFormatPrice(item);
        const box = document.createElement("div");
        box.className = "item-box";
        box.style.cursor = OWNER_EDIT_MODE ? "default" : "pointer";
        box.onclick = () => {
          if (OWNER_EDIT_MODE) return;
          if (typeof openOrderModal === "function") openOrderModal(sIdx, item.id);
        };
        box.innerHTML = `
          ${imgMarkup(item.img, cleanItemName, false)}
          <div class="item-info" style="text-align:left;width:100%;max-width:100%;min-width:0;overflow:hidden;box-sizing:border-box;">
            <div class="item-name" style="text-align:left;"></div>
            <div class="item-price" style="text-align:left;">${priceDisplay}</div>
          </div>
        `;
        const itemNameEl = box.querySelector(".item-name");
        itemNameEl.title = cleanItemName;
        renderItemNameLines(itemNameEl, cleanItemName, "left");
        applyTextStyleToElement(itemNameEl, item.nameStyle, {
          fontSize: boxSizes.productBox.fontSize,
          fontWeight: 600,
          color: "#111827"
        });
        const itemPriceEl = box.querySelector(".item-price");
        applyPriceVisualStyle(itemPriceEl, item, boxSizes.productBox);
        scrollEl.appendChild(box);
      });

      sectionEl.appendChild(scrollEl);
    }

    container.appendChild(sectionEl);
  });

  applyBoxSizeStyles();
}

function getTargetBoxCard(sIdx, itemId) {
  const secEl = document.querySelector(`#sectionsContainer .row-section[data-section-index="${sIdx}"]`);
  if (!secEl) return null;
  const data = typeof getWorkingStoreData === "function" ? getWorkingStoreData() : {};
  const sec = data && data.sections && data.sections[sIdx];
  if (!sec || !Array.isArray(sec.items)) return null;
  const topLimitRaw = data && data.indexBoxLimit !== undefined && data.indexBoxLimit !== null
    ? Number(data.indexBoxLimit)
    : getMaxTopRowBoxesSafe();
  const topRowLimit = Math.min(getMaxTopRowBoxesSafe(), Math.max(0, Number.isFinite(topLimitRaw) ? topLimitRaw : getMaxTopRowBoxesSafe()));
  const list = sIdx === 0 ? sec.items.slice(0, topRowLimit) : sec.items;
  const idx = list.findIndex((i) => i.id === itemId);
  if (idx < 0) return null;
  const cards = secEl.querySelectorAll(".mini-box:not(.user-photo-only-box), .item-box");
  return cards[idx] || null;
}

function getTargetBoxPriceElement(sIdx, itemId) {
  const card = getTargetBoxCard(sIdx, itemId);
  return card ? card.querySelector(".mini-box-price, .item-price") : null;
}

function syncTargetBoxPhotoOnScreen(sIdx, itemId, imgUrl) {
  const card = getTargetBoxCard(sIdx, itemId);
  if (!card) return;
  const data = typeof getWorkingStoreData === "function" ? getWorkingStoreData() : {};
  const sizes = getEffectiveBoxSizesForSection(data, sIdx);
  const isMini = sIdx === 0;
  const cfg = isMini ? sizes.miniBox : sizes.productBox;
  const h = cfg.imgHeight;
  const radius = cfg.textBgTransparent ? "10px" : "0px";
  const kind = isMini ? "mini" : "product";

  const existingImg = card.querySelector("img");
  const existingPh = card.querySelector(`[data-box-placeholder="${kind}"]`);

  if (imgUrl) {
    if (existingImg) {
      existingImg.src = imgUrl;
      existingImg.style.height = `${h}px`;
      existingImg.style.borderRadius = radius;
      existingImg.style.display = "block";
    } else if (existingPh) {
      const newImg = document.createElement("img");
      newImg.src = imgUrl;
      newImg.alt = "Item";
      newImg.style.cssText = `width:100%;height:${h}px;object-fit:cover;display:block;border-radius:${radius};`;
      existingPh.replaceWith(newImg);
    }
  } else {
    if (existingImg) {
      const newPh = document.createElement("div");
      newPh.setAttribute("data-box-placeholder", kind);
      newPh.style.cssText = `width:100%;height:${h}px;background:#e5e7eb;border-radius:${radius};`;
      existingImg.replaceWith(newPh);
    } else if (existingPh) {
      existingPh.style.height = `${h}px`;
      existingPh.style.borderRadius = radius;
    }
  }
}

window.resolveTitlePixelPos = resolveTitlePixelPos;
window.syncTitleNormalizedPos = syncTitleNormalizedPos;
window.applyTitlePositionStyle = applyTitlePositionStyle;
window.enableStoreNameDragOnCover = enableStoreNameDragOnCover;
window.applyBoxSizeStyles = applyBoxSizeStyles;
window.syncStripBarCornerDesign = syncStripBarCornerDesign;
window.applyCoverHeightStyle = applyCoverHeightStyle;

(function ensureStoreSectionsRendered() {
  function runIfEmpty() {
    try {
      const page = document.body ? document.body.getAttribute("data-page") : "";
      const container = document.getElementById("sectionsContainer");
      if (container && (page === "store" || !page) && container.children.length === 0) {
        renderSections();
      }
    } catch (e) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(runIfEmpty, 60), { once: true });
  } else {
    setTimeout(runIfEmpty, 60);
  }
  window.addEventListener("load", () => setTimeout(runIfEmpty, 120), { once: true });
})();
