let pendingOtpCode = "";
let pendingPhoneInput = "";

function openModal(modalId) {
  const modal = getEl(modalId);
  if (modal) modal.style.display = "block";
}

function closeModal(modalId) {
  const modal = getEl(modalId);
  if (modal) modal.style.display = "none";
}

function handlePhotoUpload(inputOrDataUrl) {
  const applyPhoto = (dataUrl) => {
    if (!dataUrl || typeof dataUrl !== "string") return;
    const data = getActiveData();
    data.user.photo = dataUrl;
    saveData(data);
    renderApp();
    showToast("Photo updated");
  };

  if (typeof inputOrDataUrl === "string") {
    applyPhoto(inputOrDataUrl);
    return;
  }

  const file = inputOrDataUrl && inputOrDataUrl.files && inputOrDataUrl.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => applyPhoto(e.target.result);
  reader.readAsDataURL(file);
}

function requestOtp(phone) {
  const cleanPhone = String(phone ?? "").replace(/\D/g, "").slice(-10);
  if (cleanPhone.length !== 10) {
    showToast("Enter valid 10-digit phone");
    return false;
  }

  const currentUser = getActiveData().user || {};
  if (
    DEFAULT_CONFIG.singlePhonePerAccount &&
    currentUser.isVerified &&
    currentUser.phone &&
    currentUser.phone !== cleanPhone
  ) {
    showToast("Phone locked. Use New Registration for another number");
    return false;
  }

  pendingPhoneInput = cleanPhone;
  pendingOtpCode = String(Math.floor(100000 + Math.random() * 900000));
  showToast(`OTP sent: ${pendingOtpCode}`);
  return true;
}

function verifyOtp(otpInput) {
  const code = String(otpInput ?? "").trim();
  if (!pendingOtpCode || code !== pendingOtpCode) {
    showToast("Invalid OTP");
    return false;
  }

  const data = getActiveData();
  data.user.phone = pendingPhoneInput;
  data.user.isVerified = true;
  pendingOtpCode = "";
  pendingPhoneInput = "";
  saveData(data);
  renderApp();
  showToast("Phone verified");
  return true;
}
