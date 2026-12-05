let activeOrderItem = null;

const paymentControlState = {
  ownerEnabled: true,
  methods: ["UPI", "Card", "COD"],
  selectedMethod: "UPI"
};

function syncPaymentConfigFromStore() {
  const data = typeof getWorkingStoreData === "function" ? getWorkingStoreData() : (typeof storeData !== "undefined" ? storeData : null);
  if (data && data.paymentConfig && typeof data.paymentConfig === "object") {
    if (typeof data.paymentConfig.enabled === "boolean") {
      paymentControlState.ownerEnabled = data.paymentConfig.enabled;
    }
    if (Array.isArray(data.paymentConfig.methods) && data.paymentConfig.methods.length > 0) {
      paymentControlState.methods = [...data.paymentConfig.methods];
    }
    if (typeof data.paymentConfig.selectedMethod === "string" && data.paymentConfig.selectedMethod) {
      paymentControlState.selectedMethod = data.paymentConfig.selectedMethod;
    }
  }
  if (!paymentControlState.methods.includes(paymentControlState.selectedMethod) && paymentControlState.methods.length > 0) {
    paymentControlState.selectedMethod = paymentControlState.methods[0];
  }
}

function savePaymentConfigToStore() {
  const data = typeof getWorkingStoreData === "function" ? getWorkingStoreData() : (typeof storeData !== "undefined" ? storeData : null);
  if (data) {
    data.paymentConfig = {
      enabled: paymentControlState.ownerEnabled,
      methods: [...paymentControlState.methods],
      selectedMethod: paymentControlState.selectedMethod
    };
    if (typeof saveData === "function") {
      saveData();
    }
  }
}

function setOwnerPaymentSettings({ enabled, methods } = {}) {
  syncPaymentConfigFromStore();
  if (typeof enabled === "boolean") {
    paymentControlState.ownerEnabled = enabled;
  }
  if (Array.isArray(methods) && methods.length > 0) {
    paymentControlState.methods = methods.map((m) => String(m).trim()).filter(Boolean);
    if (paymentControlState.methods.length > 0 && !paymentControlState.methods.includes(paymentControlState.selectedMethod)) {
      paymentControlState.selectedMethod = paymentControlState.methods[0];
    }
  }
  savePaymentConfigToStore();
  return getPaymentSettings();
}

function selectUserPaymentMethod(method) {
  syncPaymentConfigFromStore();
  if (!paymentControlState.ownerEnabled) {
    return false;
  }
  const cleanMethod = String(method || "").trim();
  if (!paymentControlState.methods.includes(cleanMethod)) {
    return false;
  }
  paymentControlState.selectedMethod = cleanMethod;
  savePaymentConfigToStore();
  return true;
}

function getPaymentSettings() {
  syncPaymentConfigFromStore();
  return {
    enabled: paymentControlState.ownerEnabled,
    methods: [...paymentControlState.methods],
    selectedMethod: paymentControlState.selectedMethod
  };
}

function openOrderModal(sectionIdx, itemId) {
  syncPaymentConfigFromStore();
  if (!paymentControlState.ownerEnabled) {
    alert("Payment is currently turned off.");
    return;
  }

  const data = getWorkingStoreData();
  const item = data.sections[sectionIdx]?.items.find((i) => i.id === itemId);
  if (!item) return;

  if (item.inStock === false) {
    alert("यह सामान अभी उपलब्ध नहीं है (Out of Stock)।");
    return;
  }

  activeOrderItem = item;
  const priceDisplay = formatItemPriceDisplay(item);
  document.getElementById("modalItemTitle").textContent = item.name !== undefined && item.name !== null && String(item.name).length > 0
    ? String(item.name)
    : "Item";
  document.getElementById("modalItemPrice").textContent = `Price: ${priceDisplay}`;

  const up = data.userProfile || {};
  const fullName = up.isLoggedIn ? [up.firstName, up.surname].filter(Boolean).join(" ") : "";
  document.getElementById("orderCustomer").value = fullName;
  document.getElementById("orderQty").value = "1";
  document.getElementById("orderModal").classList.add("active");
  pushPopupBackState();
}

function closeOrderModal() {
  document.getElementById("orderModal").classList.remove("active");
  activeOrderItem = null;
  clearPopupBackStateOnManualClose();
}

function finalizeOrderRecord(orderRecord) {
  storeData.orders.push(orderRecord);
  saveData();

  if (typeof isServiceActive === "function" && isServiceActive("whatsapp")) {
    const waCfg = getServiceConfig("whatsapp").config;
    void waCfg;
    void orderRecord;
  }

  if (typeof isServiceActive === "function" && isServiceActive("email")) {
    const mailCfg = getServiceConfig("email").config;
    void mailCfg;
    void orderRecord;
  }

  closeOrderModal();
  alert(`Order Placed: ${orderRecord.itemName} | Total: ₹${orderRecord.amount}`);
}

function confirmOrder() {
  if (!activeOrderItem) return;
  syncPaymentConfigFromStore();
  if (!paymentControlState.ownerEnabled) {
    alert("Payment is currently turned off.");
    return;
  }

  if (activeOrderItem.inStock === false) {
    alert("यह सामान अभी उपलब्ध नहीं है (Out of Stock)।");
    return;
  }

  const up = storeData.userProfile || {};
  const loggedInUser = Boolean(up.isLoggedIn && up.otpVerified);
  const defaultName = loggedInUser ? ([up.firstName, up.surname].filter(Boolean).join(" ") || "Customer") : "Customer";
  const customer = document.getElementById("orderCustomer").value.trim() || defaultName;
  const qty = Math.max(1, parseInt(document.getElementById("orderQty").value, 10) || 1);
  const unitPrice = getNumericItemPrice(activeOrderItem);
  const amount = Number((unitPrice * qty).toFixed(2));

  const cleanItemName = activeOrderItem.name !== undefined && activeOrderItem.name !== null && String(activeOrderItem.name).length > 0
    ? String(activeOrderItem.name)
    : "Item";

  const meta = typeof buildOrderCheckoutMeta === "function" ? buildOrderCheckoutMeta() : {};
  const domAddr = (document.getElementById("userOrderAddressInput")?.value || "").trim();
  const domDay = (document.getElementById("userOrderDaySelect")?.value || "").trim();
  const domTime = (document.getElementById("userOrderTimeSelect")?.value || "").trim();
  const domPay = (document.getElementById("userOrderPaymentSelect")?.value || "").trim();

  const finalDeliveryAddress = domAddr || meta.deliveryAddress || (up.deliveryAddress || "");
  const finalDeliveryDay = domDay || meta.deliveryDay || "";
  const finalDeliveryTimeSlot = domTime || meta.deliveryTimeSlot || "";
  const finalPaymentMethod = domPay || meta.paymentMethod || paymentControlState.selectedMethod;

  const now = new Date();
  const createdAtIso = now.toISOString();
  const orderTimeFormatted = now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  const orderDateFormatted = now.toLocaleDateString("en-IN");

  const orderRecord = {
    orderId: `ORD-${Date.now()}`,
    customer,
    customerPhone: loggedInUser ? (up.phone || "") : "",
    otpVerified: loggedInUser,
    customerPhoto: loggedInUser ? (up.photo || "") : "",
    itemId: activeOrderItem.id,
    itemName: cleanItemName,
    itemPrice: unitPrice,
    itemPriceText: formatItemPriceDisplay(activeOrderItem),
    itemImg: activeOrderItem.img || "",
    paymentMethod: finalPaymentMethod,
    deliveryAddress: finalDeliveryAddress,
    serviceArea: meta.serviceArea || "",
    deliveryDay: finalDeliveryDay,
    deliveryTimeSlot: finalDeliveryTimeSlot,
    createdAt: createdAtIso,
    orderDate: orderDateFormatted,
    orderTime: orderTimeFormatted,
    qty,
    amount,
    total: amount
  };

  if (typeof isServiceActive === "function" && isServiceActive("payment")) {
    const payCfg = getServiceConfig("payment").config;
    // यहाँ डेवलपर payCfg से पेमेंट गेटवे चलाकर सफलता मिलने पर finalizeOrderRecord(orderRecord) कॉल करेगा
    void payCfg;
  }

  finalizeOrderRecord(orderRecord);
}
