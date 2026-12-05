let coverAutoScrollTimer = null;
let coverSlideResetTimer = null;

const deliveryTimeControlState = {
  ownerEnabled: true,
  slots: ["09:00 - 12:00", "12:00 - 16:00", "16:00 - 20:00"],
  selectedSlot: "09:00 - 12:00"
};

function syncDeliveryTimeConfigFromStore() {
  const data = typeof getWorkingStoreData === "function" ? getWorkingStoreData() : (typeof storeData !== "undefined" ? storeData : null);
  if (data && data.deliveryTimeConfig && typeof data.deliveryTimeConfig === "object") {
    if (typeof data.deliveryTimeConfig.enabled === "boolean") {
      deliveryTimeControlState.ownerEnabled = data.deliveryTimeConfig.enabled;
    }
    if (Array.isArray(data.deliveryTimeConfig.slots) && data.deliveryTimeConfig.slots.length > 0) {
      deliveryTimeControlState.slots = [...data.deliveryTimeConfig.slots];
    }
    if (typeof data.deliveryTimeConfig.selectedSlot === "string" && data.deliveryTimeConfig.selectedSlot) {
      deliveryTimeControlState.selectedSlot = data.deliveryTimeConfig.selectedSlot;
    }
  }
  if (!deliveryTimeControlState.slots.includes(deliveryTimeControlState.selectedSlot) && deliveryTimeControlState.slots.length > 0) {
    deliveryTimeControlState.selectedSlot = deliveryTimeControlState.slots[0];
  }
}

function saveDeliveryTimeConfigToStore() {
  const data = typeof getWorkingStoreData === "function" ? getWorkingStoreData() : (typeof storeData !== "undefined" ? storeData : null);
  if (data) {
    data.deliveryTimeConfig = {
      enabled: deliveryTimeControlState.ownerEnabled,
      slots: [...deliveryTimeControlState.slots],
      selectedSlot: deliveryTimeControlState.selectedSlot
    };
    if (typeof saveData === "function") {
      saveData();
    }
  }
}

function setOwnerDeliveryTimeSettings({ enabled, slots } = {}) {
  syncDeliveryTimeConfigFromStore();
  if (typeof enabled === "boolean") {
    deliveryTimeControlState.ownerEnabled = enabled;
  }
  if (Array.isArray(slots) && slots.length > 0) {
    deliveryTimeControlState.slots = slots.map((s) => String(s).trim()).filter(Boolean);
    if (deliveryTimeControlState.slots.length > 0 && !deliveryTimeControlState.slots.includes(deliveryTimeControlState.selectedSlot)) {
      deliveryTimeControlState.selectedSlot = deliveryTimeControlState.slots[0];
    }
  }
  saveDeliveryTimeConfigToStore();
  return getDeliveryTimeSettings();
}

function selectUserDeliveryTimeSlot(slot) {
  syncDeliveryTimeConfigFromStore();
  if (!deliveryTimeControlState.ownerEnabled) {
    return false;
  }
  const cleanSlot = String(slot || "").trim();
  if (!deliveryTimeControlState.slots.includes(cleanSlot)) {
    return false;
  }
  deliveryTimeControlState.selectedSlot = cleanSlot;
  saveDeliveryTimeConfigToStore();
  return true;
}

function getDeliveryTimeSettings() {
  syncDeliveryTimeConfigFromStore();
  return {
    enabled: deliveryTimeControlState.ownerEnabled,
    slots: [...deliveryTimeControlState.slots],
    selectedSlot: deliveryTimeControlState.selectedSlot
  };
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
