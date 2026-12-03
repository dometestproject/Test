const ALL_WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function getDeliveryDays() {
  const data = getActiveData();
  return [...data.deliveryDays];
}

function setDeliveryDays(days) {
  const data = getActiveData();
  const list = Array.isArray(days) ? days : [];
  const validDays = ALL_WEEK_DAYS.filter((day) => list.includes(day));

  data.deliveryDays = [...new Set(validDays)];
  saveData(data);
  return getDeliveryDays();
}

function toggleDeliveryDay(day) {
  const target = String(day ?? "").trim();
  if (!ALL_WEEK_DAYS.includes(target)) return getDeliveryDays();

  const current = getDeliveryDays();
  const next = current.includes(target)
    ? current.filter((d) => d !== target)
    : [...current, target];

  return setDeliveryDays(next);
}

function isDeliveryAvailableOnDay(day) {
  const target = String(day ?? "").trim();
  return getDeliveryDays().includes(target);
}
