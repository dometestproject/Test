let activeFolderIdx = 0;
let usersVisibleLimit = 10;

function getDeliveryMaxOwnerBoxes() {
  return typeof MAX_OWNER_BOXES !== "undefined" ? Number(MAX_OWNER_BOXES) || 50 : 50;
}

function getDeliveryMaxIndexBoxes() {
  return typeof MAX_INDEX_BOXES !== "undefined" ? Number(MAX_INDEX_BOXES) || 50 : 50;
}

function getDeliveryMaxCoverSlots() {
  return typeof MAX_COVER_SLOTS !== "undefined" ? Number(MAX_COVER_SLOTS) || 10 : 10;
}

function persistDeliveryChanges() {
  if (typeof saveData === "function") {
    saveData();
  }
}

function formatDeliveryPhone(rawPhone) {
  if (!rawPhone) return "";
  if (typeof formatIndianPhoneWithPrefix === "function") {
    return formatIndianPhoneWithPrefix(rawPhone) || rawPhone;
  }
  const digits = String(rawPhone).replace(/\D/g, "").slice(-10);
  return digits.length === 10 ? `+91 ${digits}` : String(rawPhone);
}

function updateLimitsBadge() {
  const badge = document.getElementById("limitsSummaryBadge");
  if (badge && typeof storeData !== "undefined" && storeData) {
    badge.textContent = `${storeData.ownerBoxLimit} / ${storeData.coverSlotsLimit}`;
  }
}

function openExpandLimitsModal() {
  if (typeof storeData === "undefined" || !storeData) return;
  const ownerInput = document.getElementById("ownerBoxLimitInput");
  const indexInput = document.getElementById("indexBoxLimitInput");
  const coverInput = document.getElementById("coverSlotsLimitInput");
  const modal = document.getElementById("expandLimitsModal");

  if (ownerInput) ownerInput.value = storeData.ownerBoxLimit;
  if (indexInput) indexInput.value = storeData.indexBoxLimit;
  if (coverInput) coverInput.value = storeData.coverSlotsLimit;
  if (modal) modal.classList.add("active");
}

function closeExpandLimitsModal() {
  const modal = document.getElementById("expandLimitsModal");
  if (modal) modal.classList.remove("active");
}

function saveExpandLimits() {
  if (typeof storeData === "undefined" || !storeData) return;
  const maxOwner = getDeliveryMaxOwnerBoxes();
  const maxIndex = getDeliveryMaxIndexBoxes();
  const maxCover = getDeliveryMaxCoverSlots();

  const rawOwner = parseInt(document.getElementById("ownerBoxLimitInput")?.value, 10);
  const rawIndex = parseInt(document.getElementById("indexBoxLimitInput")?.value, 10);
  const rawCover = parseInt(document.getElementById("coverSlotsLimitInput")?.value, 10);

  const ownerLim = Math.min(maxOwner, Math.max(1, Number.isNaN(rawOwner) ? maxOwner : rawOwner));
  const indexLim = Math.min(maxIndex, Math.max(0, Number.isNaN(rawIndex) ? maxIndex : rawIndex));
  const coverLim = Math.min(maxCover, Math.max(1, Number.isNaN(rawCover) ? 1 : rawCover));

  storeData.ownerBoxLimit = ownerLim;
  storeData.indexBoxLimit = indexLim;
  storeData.coverSlotsLimit = coverLim;

  if (Array.isArray(storeData.coverSlots)) {
    while (storeData.coverSlots.length > coverLim) {
      storeData.coverSlots.pop();
    }
  }

  persistDeliveryChanges();
  closeExpandLimitsModal();
  updateLimitsBadge();
}

function renderFolderGrid() {
  const grid = document.getElementById("ownerFoldersGrid");
  if (!grid || typeof storeData === "undefined" || !Array.isArray(storeData.ownerFolders)) return;
  grid.innerHTML = "";

  storeData.ownerFolders.forEach((folder, idx) => {
    const card = document.createElement("div");
    const isNamed = Boolean(folder.name && folder.name.trim());
    const label = isNamed ? folder.name : "Name";

    card.className =
      "folder-card" +
      (idx === activeFolderIdx ? " active" : "") +
      (folder.isCustom ? " empty-custom" : "") +
      (isNamed ? " named" : "");

    card.onclick = () => selectOwnerFolder(idx);

    const nameSpan = document.createElement("span");
    nameSpan.className = "folder-card-name";
    nameSpan.textContent = label;

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "icon-mini-btn";
    editBtn.title = "Edit Name";
    editBtn.textContent = "Edit";
    editBtn.onclick = (e) => {
      e.stopPropagation();
      renameFolderAt(idx);
    };

    card.appendChild(nameSpan);
    card.appendChild(editBtn);
    grid.appendChild(card);
  });
}

function renameFolderAt(idx) {
  if (typeof storeData === "undefined" || !Array.isArray(storeData.ownerFolders)) return;
  const folder = storeData.ownerFolders[idx];
  if (!folder) return;
  const current = folder.name || "";
  const next = prompt("Enter Name:", current);
  if (next !== null) {
    folder.name = next.length > 0 ? next : "Name";
    persistDeliveryChanges();
    renderFolderGrid();
    const heading = document.getElementById("activeFolderHeading");
    if (heading && idx === activeFolderIdx) {
      heading.textContent = folder.name || "Name";
    }
  }
}

function renameActiveFolder() {
  renameFolderAt(activeFolderIdx);
}

function selectOwnerFolder(idx) {
  if (typeof storeData === "undefined" || !Array.isArray(storeData.ownerFolders)) return;
  activeFolderIdx = idx;
  renderFolderGrid();

  const folder = storeData.ownerFolders[idx];
  const heading = document.getElementById("activeFolderHeading");
  if (heading && folder) {
    heading.textContent = folder.name || "Name";
  }

  document.querySelectorAll(".folder-tab-pane").forEach((el) => {
    el.style.display = "none";
  });

  if (idx === 1) {
    const tab = document.getElementById("tabActiveUsers");
    if (tab) {
      tab.style.display = "block";
      renderActiveUsersTab();
    }
  } else if (idx === 2) {
    const tab = document.getElementById("tabSoldItems");
    if (tab) {
      tab.style.display = "block";
      renderSoldItemsTab();
    }
  } else if (idx === 3) {
    const tab = document.getElementById("tabBuyers");
    if (tab) {
      tab.style.display = "block";
      renderBuyersTab();
    }
  } else if (idx >= 4) {
    const tab = document.getElementById("tabCustomFolder");
    if (tab) {
      tab.style.display = "block";
      renderCustomFolderTab();
    }
  }
}

function renderActiveUsersTab() {
  if (typeof storeData === "undefined" || !storeData) return;
  const users = Array.isArray(storeData.activeUsers) ? storeData.activeUsers : [];
  const countEl = document.getElementById("activeUsersCount") || document.getElementById("activeUsersTabCount");
  if (countEl) countEl.textContent = String(users.length);

  const boxesEl = document.getElementById("ownerUserBoxesCount");
  if (boxesEl) {
    const boxCount = Array.isArray(storeData.ownerUserBoxes) ? storeData.ownerUserBoxes.length : 0;
    boxesEl.textContent = `${boxCount} / ${storeData.ownerBoxLimit}`;
  }

  const input = document.getElementById("usersTabNameInput");
  if (input) input.value = storeData.ownerFolders[1]?.customName || "";
  renderPaginatedUsers();
}

function toggleUsersList() {
  const wrap = document.getElementById("activeUsersListWrap");
  if (!wrap) return;
  const btn = document.getElementById("toggleUsersBtn");
  const isHidden = wrap.style.display === "none";
  wrap.style.display = isHidden ? "block" : "none";
  if (btn) btn.textContent = isHidden ? "Hide List" : "View List";
  if (isHidden) renderPaginatedUsers();
}

function renderPaginatedUsers() {
  if (typeof storeData === "undefined" || !storeData) return;
  const users = Array.isArray(storeData.activeUsers) ? storeData.activeUsers : [];
  const list = document.getElementById("activeUsersList");
  const loadMoreBtn = document.getElementById("loadMoreUsersBtn");
  if (!list) return;
  list.innerHTML = "";

  const isOwnerPage = document.body.getAttribute("data-page") === "owner";
  const slice = users.slice(0, usersVisibleLimit);

  slice.forEach((u) => {
    const fullName = [u.firstName, u.surname].filter(Boolean).join(" ") || "User";
    const thumbHtml = u.photo
      ? `<img class="row-thumb round" src="${u.photo}" alt="${fullName}" />`
      : `<div class="row-thumb round">${fullName.charAt(0).toUpperCase()}</div>`;

    const formattedPhone = u.otpVerified && u.phone ? formatDeliveryPhone(u.phone) : "";
    const subText = isOwnerPage
      ? (formattedPhone || u.provider || "Active")
      : (u.provider || "");

    const row = document.createElement("div");
    row.className = "list-row-card";
    row.innerHTML = `
      <div class="list-row-left">
        ${thumbHtml}
        <div>
          <div class="row-main-text">${fullName}</div>
          ${subText ? `<div class="row-sub-text">${subText}</div>` : ""}
        </div>
      </div>
    `;
    list.appendChild(row);
  });

  if (loadMoreBtn) {
    loadMoreBtn.style.display = users.length > usersVisibleLimit ? "block" : "none";
  }
}

function loadMoreUsers() {
  usersVisibleLimit += 10;
  renderPaginatedUsers();
}

function renderSoldItemsTab() {
  if (typeof storeData === "undefined" || !storeData) return;
  const orders = Array.isArray(storeData.orders) ? storeData.orders : [];
  const totalSold = orders.reduce((s, o) => s + (Number(o.qty) || 0), 0);
  const totalRev = orders.reduce((s, o) => s + (Number(o.amount) || 0), 0);

  const soldEl = document.getElementById("statSold") || document.getElementById("statSoldTab");
  if (soldEl) soldEl.textContent = String(totalSold);
  const revEl = document.getElementById("statRevenue");
  if (revEl) revEl.textContent = `₹${totalRev}`;
  const input = document.getElementById("salesTabNameInput");
  if (input) input.value = storeData.ownerFolders[2]?.customName || "";

  const grouped = {};
  orders.forEach((o) => {
    const key = String(o.itemName || "").trim() || "Item";
    if (!grouped[key]) {
      grouped[key] = { name: key, price: o.itemPrice || 0, img: o.itemImg || "", soldQty: 0 };
    }
    grouped[key].soldQty += Number(o.qty) || 0;
  });

  const list = document.getElementById("soldItemsList");
  if (!list) return;
  list.innerHTML = "";

  Object.values(grouped).forEach((item) => {
    const thumbHtml = item.img
      ? `<img class="row-thumb" src="${item.img}" alt="${item.name}" />`
      : `<div class="row-thumb">Item</div>`;

    const row = document.createElement("div");
    row.className = "list-row-card";
    row.innerHTML = `
      <div class="list-row-left">
        ${thumbHtml}
        <div>
          <div class="row-main-text">${item.name}</div>
          <div class="row-sub-text">Price: ₹${item.price}</div>
        </div>
      </div>
      <div class="row-actions">
        <span style="font-size:0.85rem; font-weight:700; color:var(--primary-dark);">Sold: ${item.soldQty}</span>
      </div>
    `;
    list.appendChild(row);
  });
}

function addOwnerBuyerBox() {
  if (typeof storeData === "undefined" || !storeData) return;
  if (!Array.isArray(storeData.ownerBuyerBoxes)) storeData.ownerBuyerBoxes = [];
  if (storeData.ownerBuyerBoxes.length >= storeData.ownerBoxLimit) {
    alert(`Box limit reached (Max ${storeData.ownerBoxLimit}).`);
    return;
  }
  storeData.ownerBuyerBoxes.push({ name: "Name" });
  persistDeliveryChanges();
  renderBuyersTab();
}

function renderBuyersTab() {
  if (typeof storeData === "undefined" || !storeData) return;
  const orders = Array.isArray(storeData.orders) ? storeData.orders : [];
  const ordEl = document.getElementById("statOrders") || document.getElementById("statOrdersTab");
  if (ordEl) ordEl.textContent = String(orders.length);

  const boxesEl = document.getElementById("ownerBuyerBoxesCount");
  if (boxesEl) {
    const boxCount = Array.isArray(storeData.ownerBuyerBoxes) ? storeData.ownerBuyerBoxes.length : 0;
    boxesEl.textContent = `${boxCount} / ${storeData.ownerBoxLimit}`;
  }

  const input = document.getElementById("buyersTabNameInput");
  if (input) input.value = storeData.ownerFolders[3]?.customName || "";

  const list = document.getElementById("buyersList");
  if (!list) return;
  list.innerHTML = "";

  const savedPhone = storeData.userProfile?.isLoggedIn && storeData.userProfile?.otpVerified
    ? formatDeliveryPhone(storeData.userProfile?.phone || "")
    : "";

  orders.slice().reverse().forEach((o) => {
    const thumbHtml = o.customerPhoto
      ? `<img class="row-thumb round" src="${o.customerPhoto}" alt="${o.customer}" />`
      : `<div class="row-thumb round">${(o.customer || "C").charAt(0).toUpperCase()}</div>`;

    const orderPhone = o.otpVerified && o.customerPhone
      ? formatDeliveryPhone(o.customerPhone)
      : "";
    const phoneLine = orderPhone || savedPhone;
    const cleanItem = String(o.itemName || "").trim() || "Item";
    const metaParts = [`${cleanItem} x ${o.qty}`];
    if (phoneLine) metaParts.push(phoneLine);

    const row = document.createElement("div");
    row.className = "list-row-card";
    row.innerHTML = `
      <div class="list-row-left">
        ${thumbHtml}
        <div>
          <div class="row-main-text">${o.customer}</div>
          <div class="row-sub-text">${metaParts.join(" - ")}</div>
        </div>
      </div>
      <div class="row-actions">
        <span style="font-size:0.85rem; font-weight:700; color:var(--primary);">₹${o.amount}</span>
      </div>
    `;
    list.appendChild(row);
  });
}

function saveTabName(inputId) {
  if (typeof storeData === "undefined" || !Array.isArray(storeData.ownerFolders)) return;
  const el = document.getElementById(inputId);
  if (!el) return;
  const val = el.value.trim();
  if (storeData.ownerFolders[activeFolderIdx]) {
    storeData.ownerFolders[activeFolderIdx].customName = val;
    if (val) {
      storeData.ownerFolders[activeFolderIdx].name = val;
      renderFolderGrid();
      const heading = document.getElementById("activeFolderHeading");
      if (heading) heading.textContent = val;
    }
  }
  persistDeliveryChanges();
  alert("Saved!");
}

function renderCustomFolderTab() {
  if (typeof storeData === "undefined" || !Array.isArray(storeData.ownerFolders)) return;
  const folder = storeData.ownerFolders[activeFolderIdx];
  if (!folder) return;

  const leftLbl = document.getElementById("customBigLeftLabel");
  const rightLbl = document.getElementById("customBigRightLabel");
  const leftCnt = document.getElementById("customBigLeftCount");
  const rightCnt = document.getElementById("customBigRightCount");
  const entries = Array.isArray(folder.entries) ? folder.entries : [];

  if (leftLbl) leftLbl.textContent = folder.bigLeftLabel || "Name";
  if (rightLbl) rightLbl.textContent = folder.bigRightLabel || "Name";
  if (leftCnt) leftCnt.textContent = String(entries.length);
  if (rightCnt) rightCnt.textContent = `${entries.length} / ${storeData.ownerBoxLimit}`;

  const list = document.getElementById("customFolderEntriesList");
  if (!list) return;
  list.innerHTML = "";

  entries.forEach((text, eIdx) => {
    const row = document.createElement("div");
    row.className = "list-row-card";
    row.innerHTML = `
      <div class="row-main-text">${text}</div>
      <div class="row-actions">
        <button type="button" class="icon-mini-btn danger-tone" title="Remove" onclick="removeCustomFolderEntry(${eIdx})">X</button>
      </div>
    `;
    list.appendChild(row);
  });
}

function renameCustomSubLabel(side) {
  if (typeof storeData === "undefined" || !Array.isArray(storeData.ownerFolders)) return;
  const folder = storeData.ownerFolders[activeFolderIdx];
  if (!folder) return;

  if (side === "left") {
    const next = prompt("Edit Name:", folder.bigLeftLabel || "Name");
    if (next && next.trim()) folder.bigLeftLabel = next.trim();
  } else {
    const next = prompt("Edit Name:", folder.bigRightLabel || "Name");
    if (next && next.trim()) folder.bigRightLabel = next.trim();
  }
  persistDeliveryChanges();
  renderCustomFolderTab();
}

function addCustomFolderEntry() {
  if (typeof storeData === "undefined" || !Array.isArray(storeData.ownerFolders)) return;
  const folder = storeData.ownerFolders[activeFolderIdx];
  if (!folder) return;
  if (!Array.isArray(folder.entries)) folder.entries = [];

  if (folder.entries.length >= storeData.ownerBoxLimit) {
    alert(`Box limit reached (Max ${storeData.ownerBoxLimit}).`);
    return;
  }
  const input = document.getElementById("customEntryInput");
  if (!input) return;
  const val = input.value.length > 0 ? input.value : "Item";
  folder.entries.unshift(val);
  persistDeliveryChanges();
  input.value = "";
  renderCustomFolderTab();
}

function removeCustomFolderEntry(eIdx) {
  if (typeof storeData === "undefined" || !Array.isArray(storeData.ownerFolders)) return;
  const folder = storeData.ownerFolders[activeFolderIdx];
  if (!folder || !Array.isArray(folder.entries)) return;
  folder.entries.splice(eIdx, 1);
  persistDeliveryChanges();
  renderCustomFolderTab();
}
