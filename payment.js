Let activeOrderItem = null;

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

function confirmOrder() {
  if (!activeOrderItem) return;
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

  storeData.orders.push({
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
  });

  saveData();
  closeOrderModal();
  alert(`Order Placed: ${cleanItemName} | Total: ₹${amount}`);
}
