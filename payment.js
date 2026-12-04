let activeOrderItem = null;

function getPaymentWorkingData() {
  if (typeof getWorkingStoreData === "function") {
    return getWorkingStoreData();
  }
  if (typeof storeData !== "undefined" && storeData) {
    return storeData;
  }
  return { sections: [], orders: [], userProfile: {} };
}

function getPaymentLiveStoreData() {
  if (typeof storeData !== "undefined" && storeData) {
    return storeData;
  }
  return getPaymentWorkingData();
}

function persistPaymentOrderData() {
  if (typeof saveData === "function") {
    saveData();
  }
}

function formatPaymentPriceDisplay(item) {
  if (typeof formatItemPriceDisplay === "function") {
    return formatItemPriceDisplay(item);
  }
  if (!item) return "₹0";
  if (item.priceText !== undefined && item.priceText !== null && String(item.priceText).trim() !== "") {
    const raw = String(item.priceText).trim();
    return raw.startsWith("₹") || raw.startsWith("$") ? raw : `₹${raw}`;
  }
  const num = Number(item.price) || 0;
  return `₹${num}`;
}

function getPaymentNumericPrice(item) {
  if (typeof getNumericItemPrice === "function") {
    return getNumericItemPrice(item);
  }
  if (!item) return 0;
  if (typeof item.price === "number" && Number.isFinite(item.price)) {
    return item.price;
  }
  const raw = item.priceText !== undefined && item.priceText !== null ? String(item.priceText) : String(item.price || "0");
  const match = raw.match(/(\d+(?:\.\d+)?)/);
  return match ? Number(match[1]) : 0;
}

function openOrderModal(sectionIdx, itemId) {
  const data = getPaymentWorkingData();
  const item = data.sections?.[sectionIdx]?.items?.find((i) => i.id === itemId);
  if (!item) return;

  activeOrderItem = item;
  const priceDisplay = formatPaymentPriceDisplay(item);

  const titleEl = document.getElementById("modalItemTitle");
  const priceEl = document.getElementById("modalItemPrice");
  const customerEl = document.getElementById("orderCustomer");
  const qtyEl = document.getElementById("orderQty");
  const modalEl = document.getElementById("orderModal");

  if (titleEl) {
    titleEl.textContent = item.name !== undefined && item.name !== null && String(item.name).length > 0
      ? String(item.name)
      : "Item";
  }
  if (priceEl) {
    priceEl.textContent = `Price: ${priceDisplay}`;
  }

  const up = data.userProfile || {};
  const fullName = up.isLoggedIn ? [up.firstName, up.surname].filter(Boolean).join(" ") : "";
  if (customerEl) customerEl.value = fullName;
  if (qtyEl) qtyEl.value = "1";

  if (modalEl) modalEl.classList.add("active");
  if (typeof pushPopupBackState === "function") {
    pushPopupBackState();
  }
}

function closeOrderModal() {
  const modalEl = document.getElementById("orderModal");
  if (modalEl) modalEl.classList.remove("active");
  activeOrderItem = null;
  if (typeof clearPopupBackStateOnManualClose === "function") {
    clearPopupBackStateOnManualClose();
  }
}

function finalizeOrderRecord(orderRecord) {
  const targetStore = getPaymentLiveStoreData();
  if (!Array.isArray(targetStore.orders)) {
    targetStore.orders = [];
  }
  targetStore.orders.push(orderRecord);
  persistPaymentOrderData();

  if (typeof isServiceActive === "function" && isServiceActive("whatsapp")) {
    const waCfg = typeof getServiceConfig === "function" ? getServiceConfig("whatsapp").config : null;
    void waCfg;
    void orderRecord;
  }

  if (typeof isServiceActive === "function" && isServiceActive("email")) {
    const mailCfg = typeof getServiceConfig === "function" ? getServiceConfig("email").config : null;
    void mailCfg;
    void orderRecord;
  }

  closeOrderModal();
  alert(`Order Placed: ${orderRecord.itemName} | Total: ₹${orderRecord.amount}`);
}

function confirmOrder() {
  if (!activeOrderItem) return;
  const targetStore = getPaymentLiveStoreData();
  const up = targetStore.userProfile || {};
  const loggedInUser = Boolean(up.isLoggedIn && up.otpVerified);
  const defaultName = loggedInUser ? ([up.firstName, up.surname].filter(Boolean).join(" ") || "Customer") : "Customer";

  const customerInput = document.getElementById("orderCustomer");
  const qtyInput = document.getElementById("orderQty");

  const customer = (customerInput ? customerInput.value.trim() : "") || defaultName;
  const qty = Math.max(1, parseInt(qtyInput ? qtyInput.value : "1", 10) || 1);
  const unitPrice = getPaymentNumericPrice(activeOrderItem);
  const amount = Number((unitPrice * qty).toFixed(2));

  const cleanItemName = activeOrderItem.name !== undefined && activeOrderItem.name !== null && String(activeOrderItem.name).length > 0
    ? String(activeOrderItem.name)
    : "Item";

  const orderRecord = {
    customer,
    customerPhone: loggedInUser ? (up.phone || "") : "",
    otpVerified: loggedInUser,
    customerPhoto: loggedInUser ? (up.photo || "") : "",
    itemId: activeOrderItem.id,
    itemName: cleanItemName,
    itemPrice: unitPrice,
    itemPriceText: formatPaymentPriceDisplay(activeOrderItem),
    itemImg: activeOrderItem.img || "",
    qty,
    amount
  };

  if (typeof isServiceActive === "function" && isServiceActive("payment")) {
    const payCfg = typeof getServiceConfig === "function" ? getServiceConfig("payment").config : null;
    // यहाँ डेवलपर payCfg से पेमेंट गेटवे चलाकर सफलता मिलने पर finalizeOrderRecord(orderRecord) कॉल करेगा
    void payCfg;
  }

  finalizeOrderRecord(orderRecord);
}
