function getAddress() {
  const data = getActiveData();
  return { ...data.address };
}

function validateAddress(addr) {
  const src = addr && typeof addr === "object" ? addr : {};
  const missing = [];

  if (!String(src.state ?? "").trim()) missing.push("state");
  if (!String(src.city ?? "").trim()) missing.push("city");
  if (!/^\d{6}$/.test(String(src.pinCode ?? "").trim())) missing.push("pinCode");
  if (!String(src.streetOrLandmark ?? "").trim()) missing.push("streetOrLandmark");
  if (!String(src.houseNumber ?? "").trim()) missing.push("houseNumber");

  return {
    valid: missing.length === 0,
    missing
  };
}

function setAddress(newAddr, gpsLocation) {
  const data = getActiveData();
  const src = newAddr && typeof newAddr === "object" ? newAddr : {};

  data.address = {
    state: String(src.state ?? data.address.state ?? "").trim(),
    city: String(src.city ?? data.address.city ?? "").trim(),
    pinCode: String(src.pinCode ?? data.address.pinCode ?? "").trim(),
    streetOrLandmark: String(src.streetOrLandmark ?? data.address.streetOrLandmark ?? "").trim(),
    houseNumber: String(src.houseNumber ?? data.address.houseNumber ?? "").trim(),
    gpsLocation: gpsLocation !== undefined ? gpsLocation : (src.gpsLocation ?? data.address.gpsLocation ?? null)
  };

  return saveData(data);
}

function formatAddressText(addr) {
  const a = addr || getAddress();
  const parts = [
    a.houseNumber,
    a.streetOrLandmark,
    a.city,
    a.state,
    a.pinCode ? `PIN - ${a.pinCode}` : ""
  ].filter(Boolean);

  return parts.join(", ");
}
