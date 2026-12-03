const AVAILABLE_PAYMENT_METHODS = ["COD", "UPI", "CARD"];

function getPaymentConfig() {
  const data = getActiveData();
  return {
    enabledMethods: [...data.payment.enabledMethods],
    selectedMethod: data.payment.selectedMethod
  };
}

function setSelectedPaymentMethod(method) {
  const data = getActiveData();
  const chosen = String(method ?? "").trim();
  if (!data.payment.enabledMethods.includes(chosen)) {
    return { ok: false, payment: getPaymentConfig() };
  }
  data.payment.selectedMethod = chosen;
  saveData(data);
  return { ok: true, payment: getPaymentConfig() };
}

function setEnabledPaymentMethods(methods) {
  const data = getActiveData();
  const cleaned = Array.isArray(methods)
    ? methods.map((m) => String(m).trim()).filter((m) => AVAILABLE_PAYMENT_METHODS.includes(m))
    : [];
  const finalMethods = cleaned.length ? [...new Set(cleaned)] : ["COD"];
  const selectedMethod = finalMethods.includes(data.payment.selectedMethod)
    ? data.payment.selectedMethod
    : finalMethods[0];

  data.payment = {
    enabledMethods: finalMethods,
    selectedMethod
  };
  saveData(data);
  return getPaymentConfig();
}
