function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getEl(id) {
  return document.getElementById(id) || null;
}

function showToast(message) {
  if (!message) return;
  const existing = getEl("appToastBox");
  if (existing) existing.remove();

  const box = document.createElement("div");
  box.id = "appToastBox";
  box.textContent = String(message);
  box.style.cssText =
    "position:fixed;bottom:20px;left:50%;transform:translateX(-50%);" +
    "background:#111;color:#fff;padding:10px 16px;border-radius:8px;" +
    "font-size:14px;z-index:9999;box-shadow:0 4px 12px rgba(0,0,0,0.25);";

  document.body.appendChild(box);
  setTimeout(() => {
    if (box.parentNode) box.remove();
  }, 2400);
}
