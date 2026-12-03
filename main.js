function bindStorageSync() {
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    loadStoreData();
    if (!OWNER_EDIT_MODE) {
      renderApp();
    }
  });
}

function initApp() {
  loadStoreData();
  bindStorageSync();
  if (typeof renderApp === "function") {
    renderApp();
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
