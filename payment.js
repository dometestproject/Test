let activeOrderItem = null;

function calculateOrderAmount(item, rawQtyValue) {
  const qty = Math.max(1, parseInt(rawQtyValue, 10) || 1);
  const unitPrice = Number(getNumericItemPrice(item)) || 0;
  const amount = Number((unitPrice * qty).toFixed(2));
  return { qty, unitPrice, amount };
}

function openOrderModal(sectionIdx, itemId) {
  const data = getWorkingStoreData();
  const item = data.sections[sectionIdx]?.items.find((i) => i.id === itemId);
  if (!item) return;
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
  const cleanRecord = {
    ...orderRecord,
    qty: Math.max(1, Number(orderRecord.qty) || 1),
    amount: Number.isFinite(Number(orderRecord.amount)) ? Number(orderRecord.amount) : 0
  };

  storeData.orders.push(cleanRecord);
  saveData();

  if (typeof isServiceActive === "function" && isServiceActive("whatsapp")) {
    const waCfg = getServiceConfig("whatsapp").config;
    void waCfg;
    void cleanRecord;
  }

  if (typeof isServiceActive === "function" && isServiceActive("email")) {
    const mailCfg = getServiceConfig("email").config;
    void mailCfg;
    void cleanRecord;
  }

  closeOrderModal();
  alert(`Order Placed: ${cleanRecord.itemName} | Total: ₹${cleanRecord.amount}`);
}

function confirmOrder() {
  if (!activeOrderItem) return;
  const up = storeData.userProfile || {};
  const loggedInUser = Boolean(up.isLoggedIn && up.otpVerified);
  const defaultName = loggedInUser ? ([up.firstName, up.surname].filter(Boolean).join(" ") || "Customer") : "Customer";
  const customer = document.getElementById("orderCustomer").value.trim() || defaultName;
  const { qty, unitPrice, amount } = calculateOrderAmount(activeOrderItem, document.getElementById("orderQty").value);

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
    itemPriceText: formatItemPriceDisplay(activeOrderItem),
    itemImg: activeOrderItem.img || "",
    qty,
    amount
  };

  if (typeof isServiceActive === "function" && isServiceActive("payment")) {
    const payCfg = getServiceConfig("payment").config;
    // यहाँ डेवलपर payCfg से पेमेंट गेटवे चलाकर सफलता मिलने पर finalizeOrderRecord(orderRecord) कॉल करेगा
    void payCfg;
  }

  finalizeOrderRecord(orderRecord);
}
