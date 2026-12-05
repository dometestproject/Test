function openInspectItemPopupFromOwner() {
  if (typeof openOrderModal !== "function") return;

  const data =
    typeof getWorkingStoreData === "function"
      ? getWorkingStoreData()
      : typeof storeData !== "undefined"
        ? storeData
        : null;

  if (!data || !Array.isArray(data.sections)) return;

  let targetId = "";
  try {
    const params = new URLSearchParams(window.location.search);
    targetId = (params.get("inspectItem") || "").trim();
    if (!targetId) {
      targetId = (localStorage.getItem("ownerInspectItemId") || "").trim();
    }
  } catch (err) {}

  if (!targetId) return;

  for (let sIdx = 0; sIdx < data.sections.length; sIdx++) {
    const sec = data.sections[sIdx];
    const items = Array.isArray(sec && sec.items) ? sec.items : [];
    const foundItem = items.find((it) => String(it.id) === targetId);

    if (foundItem) {
      try {
        localStorage.removeItem("ownerInspectItemId");
      } catch (err) {}

      if (typeof renderSections === "function") {
        renderSections();
      }

      setTimeout(() => {
        openOrderModal(sIdx, foundItem.id);
      }, 120);
      break;
    }
  }
}

(function syncPinModalScrollLock() {
  function isAnyPinModalOpen() {
    const pinModal = document.getElementById("pinModal");
    if (pinModal && pinModal.classList.contains("active")) return true;

    const usersPinOverlay = document.getElementById("usersManagePinPopupOverlay");
    if (usersPinOverlay && usersPinOverlay.style.display && usersPinOverlay.style.display !== "none") {
      return true;
    }

    const activeBackdrop = document.querySelector(".modal-backdrop.active");
    if (activeBackdrop) return true;

    return false;
  }

  function applyLockState() {
    const locked = isAnyPinModalOpen();
    document.documentElement.style.overflow = locked ? "hidden" : "";
    document.body.style.overflow = locked ? "hidden" : "";
    document.documentElement.style.overscrollBehavior = locked ? "none" : "";
    document.body.style.overscrollBehavior = locked ? "none" : "";
  }

  window.syncPinModalScrollLock = applyLockState;

  document.addEventListener("touchmove", (e) => {
    if (!isAnyPinModalOpen()) return;
    const insideScrollableCard = e.target && typeof e.target.closest === "function"
      ? e.target.closest(".modal-card")
      : null;
    if (!insideScrollableCard) {
      e.preventDefault();
    }
  }, { passive: false });

  document.addEventListener("wheel", (e) => {
    if (!isAnyPinModalOpen()) return;
    const insideScrollableCard = e.target && typeof e.target.closest === "function"
      ? e.target.closest(".modal-card")
      : null;
    if (!insideScrollableCard) {
      e.preventDefault();
    }
  }, { passive: false });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyLockState, { once: true });
  } else {
    applyLockState();
  }

  const startObserver = () => {
    if (!document.body || typeof MutationObserver !== "function") return;
    const obs = new MutationObserver(applyLockState);
    obs.observe(document.body, {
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

// Registration Pop-up Address Field & Sync with address.js
(function attachRegistrationAddressField() {
  function syncAddressFieldInRegistrationModal() {
    const profileModal = document.getElementById("userProfileModal");
    if (!profileModal) return;

    const aCfg = typeof getAddressSettings === "function"
      ? getAddressSettings()
      : { enabled: true, serviceArea: "", userAddress: "" };

    let wrap = document.getElementById("regAddressFieldWrap");
    if (!wrap) {
      const phoneField = profileModal.querySelector("#userPhone")?.closest(".field");
      if (!phoneField) return;

      wrap = document.createElement("div");
      wrap.id = "regAddressFieldWrap";
      wrap.className = "field";

      const lbl = document.createElement("label");
      lbl.setAttribute("for", "regUserAddressInput");
      lbl.textContent = "Delivery Address";

      const inp = document.createElement("input");
      inp.type = "text";
      inp.id = "regUserAddressInput";
      inp.placeholder = "Enter delivery address";
      inp.oninput = (e) => {
        if (typeof setUserAddressSelection === "function") {
          setUserAddressSelection(e.target.value);
        }
      };

      const note = document.createElement("div");
      note.id = "regUserAddressAreaNote";
      note.style.cssText = "font-size:0.75rem;color:#475569;margin-top:3px;";

      wrap.appendChild(lbl);
      wrap.appendChild(inp);
      wrap.appendChild(note);
      phoneField.insertAdjacentElement("afterend", wrap);
    }

    wrap.style.display = aCfg.enabled ? "" : "none";
    const inp = document.getElementById("regUserAddressInput");
    const note = document.getElementById("regUserAddressAreaNote");
    if (aCfg.enabled) {
      if (inp && document.activeElement !== inp) {
        inp.value = aCfg.userAddress || "";
      }
      if (note) {
        note.textContent = aCfg.serviceArea ? `Service Area: ${aCfg.serviceArea}` : "";
      }
    }
  }

  window.syncRegistrationAddressField = syncAddressFieldInRegistrationModal;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", syncAddressFieldInRegistrationModal, { once: true });
  } else {
    syncAddressFieldInRegistrationModal();
  }

  const startRegObserver = () => {
    if (!document.body || typeof MutationObserver !== "function") return;
    const obs = new MutationObserver(() => {
      const m = document.getElementById("userProfileModal");
      if (m && m.classList.contains("active")) {
        syncAddressFieldInRegistrationModal();
      }
    });
    obs.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class"]
    });
  };

  if (document.body) {
    startRegObserver();
  } else {
    document.addEventListener("DOMContentLoaded", startRegObserver, { once: true });
  }
})();

function initStoreApp() {
  const data = typeof getWorkingStoreData === "function" ? getWorkingStoreData() : storeData;
  if (data && data.themeColor && typeof applyThemeColor === "function") {
    applyThemeColor(data.themeColor);
  }

  if (typeof populateAgeDropdownList === "function") populateAgeDropdownList();
  if (typeof initPasswordEightCharGuards === "function") initPasswordEightCharGuards();
  if (typeof syncSendOtpVisibilityOnPassword === "function") syncSendOtpVisibilityOnPassword();
  if (typeof cleanPopupLabelsAndTitles === "function") cleanPopupLabelsAndTitles();

  const currentPage = document.body ? document.body.getAttribute("data-page") : "";
  if (currentPage === "store") {
    if (OWNER_EDIT_MODE && !draftStoreData) initDraftStoreData();
    if (typeof renderHeader === "function") renderHeader();
    if (typeof renderSections === "function") renderSections();
    if (typeof applyBoxSizeStyles === "function") applyBoxSizeStyles();
    if (OWNER_EDIT_MODE && typeof attachOwnerStoreEditHandlers === "function") {
      attachOwnerStoreEditHandlers();
    }
    openInspectItemPopupFromOwner();
  } else if (currentPage === "profile") {
    if (typeof openRegistrationPopup === "function") openRegistrationPopup();
    if (typeof window.syncRegistrationAddressField === "function") {
      window.syncRegistrationAddressField();
    }
  } else if (currentPage === "owner") {
    if (typeof applyBoxSizeStyles === "function") applyBoxSizeStyles();
    let alreadyVerified = false;
    try {
      if (sessionStorage.getItem("ownerPinVerifiedForNextPage") === "1") {
        alreadyVerified = true;
        sessionStorage.removeItem("ownerPinVerifiedForNextPage");
      }
    } catch (err) {}

    if (alreadyVerified) {
      const pinModal = document.getElementById("pinModal");
      if (pinModal) pinModal.classList.remove("active");
      const panel = document.getElementById("ownerPanel");
      if (panel) panel.classList.add("active");
      if (typeof renderOwnerWorkspace === "function") renderOwnerWorkspace();
    } else {
      const pinModal = document.getElementById("pinModal");
      if (pinModal) pinModal.classList.add("active");
    }
  }

  if (typeof window.syncPinModalScrollLock === "function") {
    window.syncPinModalScrollLock();
  }
}

window.addEventListener("storage", () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (parsed) storeData = normalizeStoreData(parsed);
  } catch (err) {}
  if (typeof renderHeader === "function") renderHeader();
  if (typeof renderSections === "function") renderSections();
  if (typeof applyBoxSizeStyles === "function") applyBoxSizeStyles();
  if (typeof cleanPopupLabelsAndTitles === "function") cleanPopupLabelsAndTitles();
  if (typeof window.syncRegistrationAddressField === "function") {
    window.syncRegistrationAddressField();
  }
  if (OWNER_EDIT_MODE && !draftStoreData) {
    initDraftStoreData();
  }
  if (OWNER_EDIT_MODE && typeof attachOwnerStoreEditHandlers === "function") {
    attachOwnerStoreEditHandlers();
  }
  if (typeof window.syncPinModalScrollLock === "function") {
    window.syncPinModalScrollLock();
  }
});

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initStoreApp, { once: true });
} else {
  initStoreApp();
}

(function attachUsersManagePinPopup() {
  const PIN_VALUE = typeof OWNER_PIN !== "undefined" ? OWNER_PIN : "1234";
  const POPUP_ID = "usersManagePinPopupOverlay";
  const INPUT_ID = "usersManagePinPopupInput";
  const ERR_ID = "usersManagePinPopupError";

  let pendingTargetUrl = "";
  let pendingCallback = null;

  function ensurePinPopup() {
    let overlay = document.getElementById(POPUP_ID);
    if (overlay) return overlay;

    overlay = document.createElement("div");
    overlay.id = POPUP_ID;
    overlay.style.cssText =
      "display:none;position:fixed;inset:0;z-index:99998;background:rgba(15,23,42,0.65);align-items:center;justify-content:center;padding:16px;";

    overlay.innerHTML = `
      <div class="modal-card" style="width:100%;max-width:340px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;padding:16px;box-shadow:0 12px 30px rgba(0,0,0,0.35);display:flex;flex-direction:column;gap:12px;">
        <div style="font-size:1rem;font-weight:700;color:#111827;">Enter PIN</div>
        <input id="${INPUT_ID}" type="password" inputmode="numeric" autocomplete="off" placeholder="Enter PIN" style="width:100%;padding:10px 12px;border:1px solid #CBD5E1;border-radius:8px;font-size:1rem;color:#111827;background:#FFFFFF;box-sizing:border-box;" />
        <div id="${ERR_ID}" style="min-height:18px;font-size:0.82rem;font-weight:600;color:#dc2626;"></div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" id="usersManagePinCancelBtn" style="padding:8px 14px;border:1px solid #cbd5e1;border-radius:8px;background:#ffffff;color:#334155;font-weight:600;cursor:pointer;">Cancel</button>
          <button type="button" id="usersManagePinSubmitBtn" style="padding:8px 16px;border:1px solid #FDBA74;border-radius:8px;background:${DEFAULT_STRIP_BG_COLOR};color:${DEFAULT_STRIP_TEXT_COLOR};font-weight:700;cursor:pointer;">Continue</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const inputEl = document.getElementById(INPUT_ID);
    const errEl = document.getElementById(ERR_ID);
    const cancelBtn = document.getElementById("usersManagePinCancelBtn");
    const submitBtn = document.getElementById("usersManagePinSubmitBtn");

    function closePopup() {
      overlay.style.display = "none";
      pendingTargetUrl = "";
      pendingCallback = null;
      if (inputEl) inputEl.value = "";
      if (errEl) errEl.textContent = "";
      if (typeof window.syncPinModalScrollLock === "function") {
        window.syncPinModalScrollLock();
      }
      clearPopupBackStateOnManualClose();
    }

    function submitPin() {
      const entered = (inputEl && inputEl.value ? inputEl.value : "").trim();
      if (entered === String(PIN_VALUE)) {
        const targetUrl = pendingTargetUrl;
        const cb = pendingCallback;
        try {
          sessionStorage.setItem("ownerPinVerifiedForNextPage", "1");
        } catch (err) {}
        closePopup();
        if (typeof cb === "function") cb();
        if (targetUrl) window.location.href = targetUrl;
      } else if (errEl) {
        errEl.textContent = "Incorrect PIN";
      }
    }

    cancelBtn.addEventListener("click", closePopup);
    submitBtn.addEventListener("click", submitPin);
    inputEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        submitPin();
      } else if (e.key === "Escape") {
        closePopup();
      }
    });

    return overlay;
  }

  window.openUsersManagePinPopup = function (targetUrl, onSuccess) {
    pendingTargetUrl = targetUrl || "";
    pendingCallback = typeof onSuccess === "function" ? onSuccess : null;
    const overlay = ensurePinPopup();
    const inputEl = document.getElementById(INPUT_ID);
    const errEl = document.getElementById(ERR_ID);
    if (errEl) errEl.textContent = "";
    if (inputEl) inputEl.value = "";
    overlay.style.display = "flex";
    if (typeof window.syncPinModalScrollLock === "function") {
      window.syncPinModalScrollLock();
    }
    pushPopupBackState();
    setTimeout(() => {
      if (inputEl) inputEl.focus();
    }, 30);
  };

  function isManageControl(el) {
    if (!el) return false;
    const text = (el.textContent || "").trim().toLowerCase();
    const aria = (el.getAttribute("aria-label") || "").trim().toLowerCase();
    const title = (el.getAttribute("title") || "").trim().toLowerCase();
    return text === "manage" || aria === "manage" || title === "manage";
  }

  document.addEventListener(
    "click",
    (e) => {
      const trigger = e.target.closest("button, a, span, [role='button'], .manage-btn, .owner-trigger");
      if (!trigger || trigger.closest(`#${POPUP_ID}`)) return;
      if (!isManageControl(trigger)) return;

      const href = trigger.getAttribute("href");
      const onclickAttr = trigger.getAttribute("onclick") || "";
      let nextUrl = href && href !== "#" && !href.startsWith("javascript:") ? href : "";

      if (!nextUrl) {
        const match = onclickAttr.match(/location\.href\s*=\s*['"]([^'"]+)['"]/i);
        if (match && match[1]) nextUrl = match[1];
      }

      if (!nextUrl && onclickAttr.includes("openPinModal")) {
        nextUrl = "owner.html";
      }

      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();

      window.openUsersManagePinPopup(nextUrl, () => {
        if (!nextUrl && onclickAttr) {
          try {
            new Function(onclickAttr).call(trigger);
          } catch (err) {}
        }
      });
    },
    true
  );
})();

(function bindKeyboardSaveAndConfirmActions() {
  if (window.__keyboardSaveConfirmBound) return;
  window.__keyboardSaveConfirmBound = true;

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return;

    const target = e.target;
    if (!target || typeof target.closest !== "function") return;
    if (target.tagName === "TEXTAREA") return;

    const sendConfirm = document.getElementById("sendOtpConfirmPopupOverlay");
    if (sendConfirm) {
      e.preventDefault();
      const buttons = sendConfirm.querySelectorAll("button");
      const confirmBtn = buttons[1] || buttons[0];
      if (confirmBtn) confirmBtn.click();
      return;
    }

    const cancelConfirm = document.getElementById("cancelConfirmDecisionPopupOverlay");
    if (cancelConfirm) {
      e.preventDefault();
      const buttons = cancelConfirm.querySelectorAll("button");
      const yesBtn = buttons[1] || buttons[0];
      if (yesBtn) yesBtn.click();
      return;
    }

    const noticePopup = document.getElementById("demoCleanNoticePopupOverlay");
    if (noticePopup) {
      e.preventDefault();
      const okBtn = noticePopup.querySelector("button");
      if (okBtn) okBtn.click();
      return;
    }

    const regPrompt = document.getElementById("alreadyRegisteredLoginPopupOverlay");
    if (regPrompt) {
      e.preventDefault();
      const buttons = regPrompt.querySelectorAll("button");
      const loginBtn = buttons[1] || buttons[0];
      if (loginBtn) loginBtn.click();
      return;
    }

    const editorModal = document.getElementById("userStylishPhotoEditorModal");
    if (editorModal) {
      e.preventDefault();
      const saveBtn = editorModal.querySelector('button[title="Save"]');
      if (saveBtn) saveBtn.click();
      return;
    }

    const photoModal = document.getElementById("photoManagerModal");
    if (photoModal && photoModal.classList.contains("active")) {
      e.preventDefault();
      if (typeof applyPhotoSelection === "function") applyPhotoSelection();
      return;
    }

    const permModal = document.getElementById("permissionModal");
    if (permModal && permModal.classList.contains("active")) {
      e.preventDefault();
      if (typeof allowMediaPermission === "function") allowMediaPermission();
      return;
    }

    const loginModal = document.getElementById("userLoginModal");
    if (loginModal && loginModal.classList.contains("active")) {
      const forgotView = document.getElementById("forgotRecoveryView");
      const isForgotOpen = forgotView && forgotView.style.display !== "none";
      if (isForgotOpen) {
        if (target.id === "forgotOtpInput" && typeof verifyForgotPasswordOtp === "function") {
          e.preventDefault();
          verifyForgotPasswordOtp();
        } else if (target.id === "forgotNewPasswordInput" && typeof sendOtpForForgotNewPassword === "function") {
          e.preventDefault();
          sendOtpForForgotNewPassword();
        }
        return;
      }

      const loginBtn = document.getElementById("loginSubmitBtn");
      if (loginBtn && !loginBtn.disabled && typeof submitUserLogin === "function") {
        e.preventDefault();
        submitUserLogin();
      }
      return;
    }

    const orderModal = document.getElementById("orderModal");
    if (orderModal && orderModal.classList.contains("active")) {
      e.preventDefault();
      if (typeof confirmOrder === "function") confirmOrder();
      return;
    }

    const profileModal = document.getElementById("userProfileModal");
    if (profileModal && profileModal.classList.contains("active")) {
      if (target.id === "userOtpInput" && typeof verifyUserOtp === "function") {
        e.preventDefault();
        verifyUserOtp();
        return;
      }
      if (target.id === "userPhone" && typeof sendOtpForNumber === "function") {
        e.preventDefault();
        const sendBtn = document.getElementById("sendOtpBtn");
        if (sendBtn && !sendBtn.disabled && sendBtn.style.display !== "none") {
          sendOtpForNumber();
        }
        return;
      }
      if (typeof saveUserProfile === "function") {
        e.preventDefault();
        saveUserProfile();
      }
    }
  });
})();

(function lockPageZoomForUserOwnerAndEdit() {
  const pageName = document.body ? document.body.getAttribute("data-page") : "";
  const isTargetPage = pageName === "store" || pageName === "profile" || pageName === "owner" || Boolean(window.OWNER_EDIT_MODE);
  if (!isTargetPage) return;

  let vp = document.querySelector('meta[name="viewport"]');
  if (!vp) {
    vp = document.createElement("meta");
    vp.name = "viewport";
    document.head.appendChild(vp);
  }
  vp.setAttribute("content", "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no");

  const zoomStyleId = "storePageZoomLockStyle";
  if (!document.getElementById(zoomStyleId)) {
    const st = document.createElement("style");
    st.id = zoomStyleId;
    st.textContent = `
      html, body {
        touch-action: pan-x pan-y !important;
        -ms-touch-action: pan-x pan-y !important;
      }
      #userStylishPhotoEditorModal,
      #userStylishPhotoEditorModal * {
        touch-action: none !important;
      }
    `;
    (document.head || document.documentElement).appendChild(st);
  }

  let lastTouchEnd = 0;
  document.addEventListener(
    "touchend",
    (e) => {
      if (e.target && e.target.closest("#userStylishPhotoEditorModal")) return;
      const now = Date.now();
      if (now - lastTouchEnd <= 300) {
        e.preventDefault();
      }
      lastTouchEnd = now;
    },
    { passive: false }
  );

  document.addEventListener(
    "touchmove",
    (e) => {
      if (e.target && e.target.closest("#userStylishPhotoEditorModal")) return;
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
        if (e.target && e.target.closest("#userStylishPhotoEditorModal")) return;
        e.preventDefault();
      },
      { passive: false }
    );
  });
})();
