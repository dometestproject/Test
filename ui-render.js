function renderProfileVisuals(data) {
  const frameEl = getEl("storeVisualFrame");
  const photoEl = getEl("storeProfilePhoto");
  const avatarEl = getEl("storeProfileAvatar");
  const visuals = data.profileVisuals || { showPhoto: false, showAvatar: false };

  const showPhoto = Boolean(visuals.showPhoto && data.user && data.user.photo);
  const showAvatar = Boolean(visuals.showAvatar);

  if (photoEl) {
    photoEl.src = showPhoto ? data.user.photo : "";
    photoEl.style.display = showPhoto ? "block" : "none";
  }

  if (avatarEl) {
    avatarEl.style.display = !showPhoto && showAvatar ? "block" : "none";
  }

  if (frameEl) {
    const hideFrame = DEFAULT_CONFIG.profileVisuals.hideFrameWhenBothOff && !showPhoto && !showAvatar;
    frameEl.style.display = hideFrame ? "none" : "block";
  }
}

function renderStoreSummary(data) {
  const nameEl = getEl("storeNameDisplay");
  const addrEl = getEl("storeAddressDisplay");
  const gpsEl = getEl("storeGpsDisplay");
  const payEl = getEl("storePaymentDisplay");
  const daysEl = getEl("storeDaysDisplay");
  const timeEl = getEl("storeTimeDisplay");

  if (nameEl) nameEl.textContent = data.storeName;
  if (addrEl) addrEl.textContent = formatAddressText(data.address);

  if (gpsEl) {
    const gps = data.address && data.address.gpsLocation;
    if (gps && gps.lat && gps.lng) {
      gpsEl.innerHTML = `<a href="https://maps.google.com/?q=${encodeURIComponent(gps.lat)},${encodeURIComponent(gps.lng)}" target="_blank" rel="noopener">GPS Location</a>`;
    } else {
      gpsEl.textContent = "GPS: Optional / Not set";
    }
  }

  if (payEl) {
    payEl.textContent = `Payment: ${data.payment.selectedMethod} (${data.payment.enabledMethods.join(", ")})`;
  }

  if (daysEl) {
    daysEl.textContent = `Days: ${data.deliveryDays.length ? data.deliveryDays.join(", ") : "Not set"}`;
  }

  if (timeEl) {
    timeEl.textContent = `Time: ${formatDeliveryTime(data.deliveryTime)}`;
  }
}

function renderApp() {
  const data = getActiveData();
  renderProfileVisuals(data);
  renderStoreSummary(data);
}
