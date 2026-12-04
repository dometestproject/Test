function buildInitialData() {
  const sectionTitles =
    typeof DEFAULT_SECTION_TITLES !== "undefined" && Array.isArray(DEFAULT_SECTION_TITLES) && DEFAULT_SECTION_TITLES.length
      ? DEFAULT_SECTION_TITLES
      : ["Featured", "Popular", "New Arrivals"];

  const sections = sectionTitles.map((title, idx) => {
    const count = idx === 0 ? 4 : 5;
    const items = [];
    for (let i = 1; i <= count; i++) {
      items.push({
        id: `${idx}-${i}`,
        name: "Item",
        price: 0,
        priceText: "0",
        priceFontSize: null,
        priceColor: null,
        img: "",
        nameStyle: null
      });
    }
    return {
      title,
      items,
      titleStyle: null,
      barBgColor: "",
      barGradTop: "",
      barGradBottom: "",
      barShape: "default",
      barSpacing: null,
      barHidden: false,
      barHeight: 36,
      customBoxSizes: null,
      customAd: null
    };
  });

  const ownerFolders = [
    { id: "store", name: "Name", isCustom: false, entries: [], bigLeftLabel: "Name", bigRightLabel: "Name", customName: "" },
    { id: "users", name: "Name", isCustom: false, entries: [], bigLeftLabel: "Name", bigRightLabel: "Name", customName: "" },
    { id: "sales", name: "Name", isCustom: false, entries: [], bigLeftLabel: "Name", bigRightLabel: "Name", customName: "" },
    { id: "buyers", name: "Name", isCustom: false, entries: [], bigLeftLabel: "Name", bigRightLabel: "Name", customName: "" }
  ];
  for (let i = 1; i <= 10; i++) {
    ownerFolders.push({
      id: `custom-${i}`,
      name: "Name",
      isCustom: true,
      entries: [],
      bigLeftLabel: "Name",
      bigRightLabel: "Name",
      customName: ""
    });
  }

  const defaultFont =
    typeof STORE_FONT_OPTIONS !== "undefined" && Array.isArray(STORE_FONT_OPTIONS) && STORE_FONT_OPTIONS[0]
      ? STORE_FONT_OPTIONS[0].value
      : "sans-serif";
  const defaultTitleColor =
    typeof STORE_NAME_COLORS !== "undefined" && Array.isArray(STORE_NAME_COLORS) && STORE_NAME_COLORS[0]
      ? STORE_NAME_COLORS[0]
      : "#FFFFFF";
  const defaultTheme = typeof DEFAULT_THEME_COLOR !== "undefined" ? DEFAULT_THEME_COLOR : "#0f172a";

  return {
    storeTitle: "Store Name",
    storeSubtitle: "",
    titlePos: { x: 0, y: 0 },
    titlePosNorm: { rx: 0, ry: 1 },
    titlePosMovedByUser: false,
    titleFont: defaultFont,
    titleFontStyle: "normal",
    titleSize: 30,
    titleColor: defaultTitleColor,
    titleStyle:
      typeof createDefaultTextStyle === "function"
        ? createDefaultTextStyle({ fontSize: 30, fontWeight: 700, color: defaultTitleColor })
        : { fontFamily: defaultFont, fontStyle: "normal", fontSize: 30, fontWeight: 700, color: defaultTitleColor },
    boxSizes: typeof normalizeBoxSizes === "function" && typeof DEFAULT_BOX_SIZES !== "undefined" ? normalizeBoxSizes(DEFAULT_BOX_SIZES) : {},
    authServices:
      typeof normalizeAuthServicesConfig === "function" && typeof DEFAULT_AUTH_SERVICES_CONFIG !== "undefined"
        ? normalizeAuthServicesConfig(DEFAULT_AUTH_SERVICES_CONFIG)
        : {},
    themeColor: defaultTheme,
    coverImg: "",
    coverSlots: [""],
    coverHeight: null,
    coverSlotsLimit: typeof MAX_COVER_SLOTS !== "undefined" ? MAX_COVER_SLOTS : 5,
    ownerBoxLimit: typeof MAX_OWNER_BOXES !== "undefined" ? MAX_OWNER_BOXES : 20,
    indexBoxLimit: typeof MAX_INDEX_BOXES !== "undefined" ? MAX_INDEX_BOXES : 20,
    ownerExtraBoxes: [],
    ownerUserBoxes: [],
    ownerBuyerBoxes: [],
    sections,
    orders: [],
    activeUsers: [],
    ownerFolders,
    mediaPermissionGranted: false,
    userProfile: {
      fixedRegistration: true,
      isLoggedIn: false,
      photo: "",
      firstName: "",
      surname: "",
      age: "",
      gender: "",
      phone: "",
      password: "",
      otpVerified: false,
      provider: "",
      linkedProviders: []
    }
  };
}
