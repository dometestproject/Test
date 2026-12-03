function startOwnerEdit() {
  OWNER_EDIT_MODE = true;
  draftStoreData = normalizeStoreData(JSON.parse(JSON.stringify(storeData)));
  renderApp();
  showToast("Owner edit mode ON");
}

function cancelOwnerEdit() {
  OWNER_EDIT_MODE = false;
  draftStoreData = null;
  renderApp();
  showToast("Changes cancelled");
}

function commitOwnerEdit() {
  if (!draftStoreData) {
    OWNER_EDIT_MODE = false;
    return storeData;
  }
  const normalized = normalizeStoreData(draftStoreData);
  OWNER_EDIT_MODE = false;
  draftStoreData = null;
  saveData(normalized);
  renderApp();
  showToast("Changes saved");
  return storeData;
}

function setProfileVisualOption(key, value) {
  if (key !== "showPhoto" && key !== "showAvatar") return;
  const data = getActiveData();
  data.profileVisuals = {
    ...data.profileVisuals,
    [key]: Boolean(value)
  };
  saveData(data);
  renderApp();
}

function updateOwnerKeys(partialKeys) {
  const updated = saveAppKeys(partialKeys);
  showToast("Keys updated");
  return updated;
}
