function getDeliveryTime() {
  const data = getActiveData();
  return { ...data.deliveryTime };
}

function isValidTimeSlot(startTime, endTime) {
  const start = String(startTime ?? "").trim();
  const end = String(endTime ?? "").trim();
  const timePattern = /^([01]\d|2[0-3]):([0-5]\d)$/;

  if (!timePattern.test(start) || !timePattern.test(end)) {
    return false;
  }
  return start < end;
}

function setDeliveryTime(startTime, endTime) {
  const start = String(startTime ?? "").trim();
  const end = String(endTime ?? "").trim();

  if (!isValidTimeSlot(start, end)) {
    return { ok: false, deliveryTime: getDeliveryTime() };
  }

  const data = getActiveData();
  data.deliveryTime = {
    startTime: start,
    endTime: end
  };
  saveData(data);

  return { ok: true, deliveryTime: getDeliveryTime() };
}

function formatDeliveryTime(slot) {
  const current = slot || getDeliveryTime();
  if (!current.startTime || !current.endTime) return "Not set";
  return `${current.startTime} - ${current.endTime}`;
}
