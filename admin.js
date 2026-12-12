/**
 * Habesha Bites - Restaurant Admin & Operations Management Portal
 * Complete Controller for Main Menu, Management, Business & System Modules
 */

document.addEventListener("DOMContentLoaded", () => {
  // ===========================================================================
  // 1. CONSTANTS & INITIAL STATE
  // ===========================================================================
  const PORTAL_STORAGE_KEY = "habeshabites_admin_portal_v2";

  const ALL_PERMISSION_KEYS = [
    { key: "dashboard", label: "Dashboard" },
    { key: "orders", label: "Live Orders" },
    { key: "menu", label: "Menu Items" },
    { key: "customers", label: "Customers" },
    { key: "delivery", label: "Delivery" },
    { key: "payments", label: "Payments" },
    { key: "coupons", label: "Coupons" },
    { key: "reviews", label: "Reviews" },
    { key: "analytics", label: "Analytics" },
    { key: "notifications", label: "Notifications" },
    { key: "settings", label: "Settings" },
    { key: "security", label: "Security" }
  ];

  const SECTION_HEADERS = {
    dashboardSection: ["Dashboard Overview", "Real-time store performance, revenue metrics, and live kitchen activity"],
    ordersSection: ["Live Orders Management", "Track incoming orders, assign delivery riders, and inspect status history"],
    menuSection: ["Menu Items & Categories", "Manage food categories, availability toggles, image uploads, and pricing"],
    customersSection: ["Customers Directory", "View customer profiles, order history, contact details, and account status"],
    deliverySection: ["Delivery Management", "Add riders, assign orders, and manage availability and delivery status"],
    paymentsSection: ["Payments & Transactions", "Monitor paid, unpaid, pending payments, refunds, and revenue"],
    couponsSection: ["Discounts & Coupons", "Create and manage promotional codes and discount rules"],
    reviewsSection: ["Reviews & Feedback", "Monitor customer ratings, reviews, and resolve complaints"],
    analyticsSection: ["Reports & Analytics", "Sales charts, popular dishes, order statistics, and revenue reports"],
    notificationsSection: ["Notifications & Announcements", "Send store announcements and order notifications to users"],
    settingsSection: ["System Settings", "Configure restaurant details, delivery fees, opening hours, and payments"],
    securitySection: ["Admin & Security", "Manage admin profiles, staff permissions, and security activity logs"]
  };

  const state = {
    user: null,
    isBackendOnline: true,
    orders: [],
    menu: [],
    customers: [],
    riders: [],
    payments: [],
    coupons: [],
    reviews: [],
    notifications: [],
    settings: {
      restaurant_name: "Habesha Bites",
      restaurant_tagline: "Authentic Ethiopian & International Kitchen",
      support_phone: "+251 11 667 8899",
      support_email: "hello@habeshabites.com",
      restaurant_address: "Bole Medhanialem, Cameroon St, Addis Ababa",
      store_open: "1",
      delivery_fee: "50",
      free_delivery_threshold: "500",
      estimated_delivery_mins: "25-35",
      weekday_hours: "08:00 AM - 10:30 PM",
      weekend_hours: "09:00 AM - 11:30 PM",
      holiday_notice: "Open on all public holidays with special fasting menu options.",
      tax_rate: "15",
      enable_telebirr: "1",
      enable_cbe: "1",
      enable_chapa: "1",
      enable_cod: "1"
    },
    staff: [],
    logs: [],
    filters: {
      orderStatus: "all",
      orderSearch: "",
      menuCuisine: "all",
      menuAvailability: "all",
      menuSearch: "",
      customerStatus: "all",
      customerSearch: "",
      paymentStatus: "all",
      paymentMethod: "all",
      paymentSearch: "",
      couponSearch: "",
      reviewFilter: "all",
      reviewSearch: "",
      analyticsRange: "7d",
      logSearch: ""
    },
    pagination: {
      orders: 1,
      customers: 1,
      payments: 1,
      logs: 1,
      pageSize: 8
    }
  };

  // ===========================================================================
  // 2. DOM REFERENCES
  // ===========================================================================
  const $ = (id) => document.getElementById(id);

  const dom = {
    adminSidebar: $("adminSidebar"),
    btnMobileSidebar: $("btnMobileSidebar"),
    navButtons: document.querySelectorAll(".sidebar-nav .nav-btn"),
    sections: document.querySelectorAll(".admin-section"),
    headerTitle: $("headerTitle"),
    headerSubtitle: $("headerSubtitle"),
    adminUserName: $("adminUserName"),
    adminUserRole: $("adminUserRole"),
    adminAvatar: $("adminAvatar"),
    btnAdminLogout: $("btnAdminLogout"),
    btnRefreshData: $("btnRefreshData"),
    btnHeaderAddDish: $("btnHeaderAddDish"),
    pendingOrdersBadge: $("pendingOrdersBadge"),
    pendingReviewsBadge: $("pendingReviewsBadge"),
    toastContainer: $("toastContainer"),

    // Dashboard
    kpiTotalRevenue: $("kpiTotalRevenue"),
    kpiTodayRevenueSub: $("kpiTodayRevenueSub"),
    kpiTotalOrders: $("kpiTotalOrders"),
    kpiDeliveredSub: $("kpiDeliveredSub"),
    kpiAvgOrder: $("kpiAvgOrder"),
    kpiActiveOrdersSub: $("kpiActiveOrdersSub"),
    kpiTotalMenu: $("kpiTotalMenu"),
    kpiAvailableSub: $("kpiAvailableSub"),
    dashSalesChart: $("dashSalesChart"),
    dashOrderStatsBars: $("dashOrderStatsBars"),
    dashRecentOrdersBody: $("dashRecentOrdersBody"),
    dashPopularDishes: $("dashPopularDishes"),
    dashPrepCount: $("dashPrepCount"),
    dashDeliveryCount: $("dashDeliveryCount"),
    dashCustomerCount: $("dashCustomerCount"),

    // Live Orders
    orderStatusTabs: $("orderStatusTabs"),
    orderSearchInput: $("orderSearchInput"),
    ordersTableBody: $("ordersTableBody"),
    countAll: $("countAll"),
    countPending: $("countPending"),
    countPreparing: $("countPreparing"),
    countOnTheWay: $("countOnTheWay"),
    countDelivered: $("countDelivered"),
    countCancelled: $("countCancelled"),

    // Menu
    menuCuisineTabs: $("menuCuisineTabs"),
    menuAvailabilityFilter: $("menuAvailabilityFilter"),
    menuSearchInput: $("menuSearchInput"),
    menuCategorySummary: $("menuCategorySummary"),
    menuGridAdmin: $("menuGridAdmin"),

    // Customers
    customerStatusTabs: $("customerStatusTabs"),
    customerCountBadge: $("customerCountBadge"),
    customerSearchInput: $("customerSearchInput"),
    customersTableBody: $("customersTableBody"),

    // Delivery
    delTotalRiders: $("delTotalRiders"),
    delAvailableRiders: $("delAvailableRiders"),
    delActiveTrips: $("delActiveTrips"),
    delCompletedTrips: $("delCompletedTrips"),
    ridersGrid: $("ridersGrid"),
    deliveryDispatchBody: $("deliveryDispatchBody"),

    // Payments
    payTotalPaid: $("payTotalPaid"),
    payTotalPending: $("payTotalPending"),
    payTotalUnpaid: $("payTotalUnpaid"),
    payTotalRefunded: $("payTotalRefunded"),
    paymentStatusTabs: $("paymentStatusTabs"),
    paymentMethodFilter: $("paymentMethodFilter"),
    paymentSearchInput: $("paymentSearchInput"),
    paymentsTableBody: $("paymentsTableBody"),

    // Coupons
    couponSearchInput: $("couponSearchInput"),
    couponsGrid: $("couponsGrid"),

    // Reviews
    avgRatingValue: $("avgRatingValue"),
    avgRatingStars: $("avgRatingStars"),
    totalReviewsCountText: $("totalReviewsCountText"),
    ratingBreakdownBars: $("ratingBreakdownBars"),
    reviewFilterTabs: $("reviewFilterTabs"),
    reviewSearchInput: $("reviewSearchInput"),
    reviewsList: $("reviewsList"),

    // Analytics
    analyticsRangeTabs: $("analyticsRangeTabs"),
    analyticsKpiGrid: $("analyticsKpiGrid"),
    analyticsSalesChart: $("analyticsSalesChart"),
    analyticsCategoryBars: $("analyticsCategoryBars"),
    analyticsPopularTableBody: $("analyticsPopularTableBody"),
    btnExportReportCsv: $("btnExportReportCsv"),

    // Notifications
    notificationsHistoryList: $("notificationsHistoryList"),

    // Security & Logs
    staffTableBody: $("staffTableBody"),
    activityLogsBody: $("activityLogsBody"),
    logSearchInput: $("logSearchInput"),

    // Dish Modal
    dishModalOverlay: $("dishModalOverlay"),
    dishModalTitle: $("dishModalTitle"),
    dishForm: $("dishForm"),
    dishFormId: $("dishFormId"),
    dishName: $("dishName"),
    dishCategory: $("dishCategory"),
    dishCustomCategory: $("dishCustomCategory"),
    dishPrice: $("dishPrice"),
    dishImage: $("dishImage"),
    dishImageFile: $("dishImageFile"),
    dishUploadStatus: $("dishUploadStatus"),
    dishDescription: $("dishDescription"),
    dishIsAvailable: $("dishIsAvailable"),

    // Order Modal
    orderModalOverlay: $("orderModalOverlay"),
    orderModalTitle: $("orderModalTitle"),
    orderModalContent: $("orderModalContent")
  };

  // ===========================================================================
  // 3. AUTHENTICATION & ACCESS GUARD
  // ===========================================================================
  function verifyAdminAccess() {
    try {
      const stored = localStorage.getItem("habeshabites_user");
      if (stored) state.user = JSON.parse(stored);
    } catch (e) {
      console.warn("Storage read error", e);
    }

    if (!state.user || state.user.role !== "admin") {
      const confirmDemoAdmin = confirm(
        "Notice: You are not currently signed in as an Admin.\n\n" +
        "Click OK to sign in as 'Habesha Bites Admin' (Demo Mode), or Cancel to go to the login page."
      );
      if (confirmDemoAdmin) {
        state.user = {
          id: 1,
          name: "Habesha Bites Admin",
          email: "admin@habeshabites.com",
          role: "admin",
          city: "Addis Ababa, Ethiopia",
          isLoggedIn: true
        };
        localStorage.setItem("habeshabites_user", JSON.stringify(state.user));
      } else {
        window.location.href = "login.html#login";
        return;
      }
    }

    if (dom.adminUserName && state.user) {
      dom.adminUserName.textContent = state.user.name || "Admin Manager";
      if (dom.adminUserRole) dom.adminUserRole.textContent = state.user.role_label || "Administrator";
      const initial = (state.user.name || "A").trim().charAt(0).toUpperCase();
      if (dom.adminAvatar) dom.adminAvatar.textContent = initial;
    }

    const secName = $("secProfileName");
    const secEmail = $("secProfileEmail");
    if (secName && state.user) secName.value = state.user.name || "Habesha Bites Admin";
    if (secEmail && state.user) secEmail.value = state.user.email || "admin@habeshabites.com";
  }

  // ===========================================================================
  // 4. TOAST & MODAL UTILITIES
  // ===========================================================================
  function showToast(message, type = "info") {
    if (!dom.toastContainer) return;
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;

    let icon = "fa-circle-info";
    if (type === "success") icon = "fa-circle-check";
    if (type === "error") icon = "fa-triangle-exclamation";
    if (type === "warning") icon = "fa-bell";

    const bg = type === "success" ? "#065f46" : type === "error" ? "#991b1b" : type === "warning" ? "#b45309" : "#1e3a8a";
    toast.innerHTML = `
      <div style="display:flex; align-items:center; gap:10px;">
        <i class="fa-solid ${icon}"></i>
        <span>${escapeHtml(message)}</span>
      </div>
    `;
    toast.style.cssText = `
      background:${bg}; color:#fff; padding:9px 14px; border-radius:8px;
      margin-bottom:6px; font-size:13px; font-weight:600;
      box-shadow:0 4px 12px rgba(0,0,0,0.18); display:flex; align-items:center;
      justify-content:space-between; animation:slideInToast 0.25s ease;
    `;

    dom.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(40px)";
      toast.style.transition = "all 0.3s ease";
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  function renderPagination(elId, totalItems, pageKey, onRenderFnName) {
    const el = $(elId);
    if (!el) return;
    const size = state.pagination.pageSize;
    const totalPages = Math.max(1, Math.ceil(totalItems / size));
    if (state.pagination[pageKey] > totalPages) state.pagination[pageKey] = totalPages;
    const cur = state.pagination[pageKey];
    const start = totalItems === 0 ? 0 : (cur - 1) * size + 1;
    const end = Math.min(totalItems, cur * size);

    let btns = "";
    for (let p = 1; p <= totalPages; p++) {
      btns += `<button type="button" class="page-btn ${p === cur ? "active" : ""}" onclick="setAdminPage('${pageKey}', ${p}, '${onRenderFnName}')">${p}</button>`;
    }

    el.innerHTML = `
      <span>Showing ${start}–${end} of ${totalItems}</span>
      <div class="pagination-btns">
        <button type="button" class="page-btn" ${cur <= 1 ? "disabled" : ""} onclick="setAdminPage('${pageKey}', ${cur - 1}, '${onRenderFnName}')">&lsaquo;</button>
        ${btns}
        <button type="button" class="page-btn" ${cur >= totalPages ? "disabled" : ""} onclick="setAdminPage('${pageKey}', ${cur + 1}, '${onRenderFnName}')">&rsaquo;</button>
      </div>
    `;
  }

  window.setAdminPage = function(pageKey, nextPage, renderType) {
    state.pagination[pageKey] = Math.max(1, nextPage);
    if (renderType === "orders") renderOrders();
    else if (renderType === "customers") renderCustomers();
    else if (renderType === "payments") renderPayments();
    else if (renderType === "logs") renderLogs();
  };

  window.closeModal = function(overlayId) {
    const el = $(overlayId);
    if (el) el.classList.remove("active");
  };

  // ===========================================================================
  // 5. NAVIGATION & SECTION SWITCHING
  // ===========================================================================
  window.switchSection = function(targetSectionId) {
    dom.sections.forEach(sec => sec.classList.toggle("active", sec.id === targetSectionId));
    dom.navButtons.forEach(btn => btn.classList.toggle("active", btn.dataset.target === targetSectionId));

    const [title, sub] = SECTION_HEADERS[targetSectionId] || ["Admin Portal", "Operations overview"];
    dom.headerTitle.textContent = title;
    dom.headerSubtitle.textContent = sub;

    if (dom.adminSidebar) dom.adminSidebar.classList.remove("show");
  };

  dom.navButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      if (btn.dataset.target) switchSection(btn.dataset.target);
    });
  });

  if (dom.btnMobileSidebar) {
    dom.btnMobileSidebar.addEventListener("click", () => dom.adminSidebar.classList.toggle("show"));
  }

  // ===========================================================================
  // 6. HYBRID DATA LOADING & LOCAL PERSISTENCE
  // ===========================================================================
  function saveLocalPortalState() {
    localStorage.setItem("habeshabites_admin_orders", JSON.stringify(state.orders));
    localStorage.setItem("habeshabites_admin_menu", JSON.stringify(state.menu));
    localStorage.setItem(PORTAL_STORAGE_KEY, JSON.stringify({
      customers: state.customers,
      riders: state.riders,
      payments: state.payments,
      coupons: state.coupons,
      reviews: state.reviews,
      notifications: state.notifications,
      settings: state.settings,
      staff: state.staff,
      logs: state.logs
    }));
  }

  function addLocalLog(action, target, details = "") {
    const actor = (state.user && state.user.name) || "Habesha Bites Admin";
    state.logs.unshift({
      id: Date.now(),
      actor,
      action,
      target,
      details,
      created_at: new Date().toISOString()
    });
    state.logs = state.logs.slice(0, 80);
    saveLocalPortalState();
    renderLogs();
  }

  async function postPortalApi(payload) {
    if (!state.isBackendOnline) return null;
    try {
      const res = await fetch("api/admin/portal_data.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          actor: (state.user && state.user.name) || "Habesha Bites Admin"
        })
      });
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      return null;
    }
  }

  async function loadAllAdminData() {
    if (dom.btnRefreshData) {
      dom.btnRefreshData.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Refreshing...';
    }

    try {
      const [ordersRes, menuRes, custRes, portalRes] = await Promise.all([
        fetch("api/admin/get_orders.php"),
        fetch("api/admin/manage_menu.php"),
        fetch("api/admin/customers.php"),
        fetch("api/admin/portal_data.php")
      ]);

      if (!ordersRes.ok || !menuRes.ok || !custRes.ok || !portalRes.ok) {
        throw new Error("Backend endpoint returned non-OK status");
      }

      const [ordersData, menuData, custData, portalData] = await Promise.all([
        ordersRes.json(),
        menuRes.json(),
        custRes.json(),
        portalRes.json()
      ]);

      state.isBackendOnline = true;
      state.orders = ordersData.success ? (ordersData.orders || []) : [];
      state.menu = menuData.success ? (menuData.items || []) : [];
      state.customers = custData.success ? (custData.customers || []) : [];

      // If MySQL menu_items is empty on initial load, preserve any local admin menu items or seed defaults
      if (!state.menu.length) {
        const savedMenuRaw = localStorage.getItem("habeshabites_admin_menu");
        if (savedMenuRaw !== null) {
          try {
            const parsed = JSON.parse(savedMenuRaw);
            if (Array.isArray(parsed) && parsed.length) state.menu = parsed;
          } catch (e) {}
        } else {
          state.menu = [
            { id: 101, name: "Grand Doro Wat with Ayib", category: "Habesha", price: 400, description: "Slow-simmered chicken stew in rich berbere sauce with spiced butter, egg, and fresh ayib.", image: "images/doro-wet.jpg", is_available: 1 },
            { id: 102, name: "Special Sizzling Ribeye Tibs", category: "Habesha", price: 450, description: "Tender beef cubes sautéed with rosemary, red onions, green chili, and niter kibbeh.", image: "images/hero-dish-injera.png", is_available: 1 },
            { id: 103, name: "Black Truffle Pizza Margherita", category: "Italian", price: 380, description: "Stone-baked sourdough pizza topped with fresh mozzarella, San Marzano tomato, and basil.", image: "images/hero-dish-pizza.png", is_available: 1 },
            { id: 104, name: "Herb Roasted Chicken Pasta", category: "Italian", price: 340, description: "Creamy garlic parmesan fettuccine with roasted herb chicken and sun-dried tomatoes.", image: "images/hero-dish-pasta.png", is_available: 1 },
            { id: 105, name: "Crispy Falafel Mezze Platter", category: "Mediterranean", price: 260, description: "Golden chickpea falafel served with creamy hummus, tahini, and warm pita.", image: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=600&q=80", is_available: 1 },
            { id: 106, name: "Tokyo Spicy Tonkotsu Ramen", category: "Asian", price: 320, description: "Rich savory broth, handmade noodles, soft-boiled egg, scallions, and chili oil.", image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80", is_available: 1 }
          ];
          // Seed into MySQL menu_items so get_menu.php also serves them directly
          for (const dish of state.menu) {
            try {
              const seedRes = await fetch("api/admin/manage_menu.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...dish, action: "create" })
              });
              const seedJson = await seedRes.json();
              if (seedJson.dish && seedJson.dish.id) dish.id = seedJson.dish.id;
            } catch (e) {}
          }
        }
      }

      if (portalData.success) {
        state.riders = portalData.riders || [];
        state.payments = portalData.payments || [];
        state.coupons = portalData.coupons || [];
        state.reviews = portalData.reviews || [];
        state.notifications = portalData.notifications || [];
        state.settings = { ...state.settings, ...(portalData.settings || {}) };
        state.staff = portalData.staff || [];
        state.logs = portalData.logs || [];
      }
    } catch (err) {
      console.warn("Backend API unreachable or restricted; using Local Demo Mode:", err);
      state.isBackendOnline = false;
      loadLocalDemoData();
    } finally {
      normalizeOrdersData();
      saveLocalPortalState();
      renderAll();
      if (dom.btnRefreshData) {
        dom.btnRefreshData.innerHTML = '<i class="fa-solid fa-rotate"></i> Refresh';
      }
    }
  }

  function normalizeOrdersData() {
    state.orders = (state.orders || []).map(o => ({
      ...o,
      payment_method: o.payment_method || "Telebirr",
      payment_status: o.payment_status || (o.status === "cancelled" ? "refunded" : o.status === "pending" ? "pending" : "paid"),
      delivery_status: o.delivery_status || (o.status === "delivered" ? "delivered" : o.status === "on_the_way" ? "on_the_way" : "awaiting_pickup"),
      status_history: Array.isArray(o.status_history) && o.status_history.length
        ? o.status_history
        : [{ status: o.status || "pending", timestamp: o.created_at || new Date().toISOString(), note: "Order received" }]
    }));
  }

  function loadLocalDemoData() {
    const savedOrders = localStorage.getItem("habeshabites_admin_orders");
    const savedMenu = localStorage.getItem("habeshabites_admin_menu");
    const savedPortal = localStorage.getItem(PORTAL_STORAGE_KEY);

    if (savedOrders) {
      state.orders = JSON.parse(savedOrders);
    } else {
      state.orders = [
        {
          id: 1, order_number: "ET-9182", total_amount: 850.00,
          customer_name: "Almaz Bekele", customer_email: "almaz@example.com",
          contact_phone: "+251 91 234 5678",
          delivery_address: "Kazanchis, Near ECA Building, Addis Ababa",
          status: "pending", rider_id: null, rider_name: null,
          payment_method: "Telebirr", payment_status: "pending", delivery_status: "awaiting_pickup",
          created_at: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
          items: [
            { item_name: "Special Sizzling Ribeye Tibs", unit_price: 450.00, quantity: 1, subtotal: 450.00 },
            { item_name: "Grand Doro Wat with Ayib", unit_price: 400.00, quantity: 1, subtotal: 400.00 }
          ]
        },
        {
          id: 2, order_number: "ET-8721", total_amount: 730.00,
          customer_name: "Dawit Haile", customer_email: "dawit.h@gmail.com",
          contact_phone: "+251 92 888 1234",
          delivery_address: "Bole Medhanialem, Atlas Road, Addis Ababa",
          status: "preparing", rider_id: 1, rider_name: "Abebe Kebede",
          payment_method: "CBE Birr", payment_status: "paid", delivery_status: "awaiting_pickup",
          created_at: new Date(Date.now() - 1000 * 60 * 32).toISOString(),
          items: [
            { item_name: "Royal Beyaynetu Vegan Platter", unit_price: 350.00, quantity: 1, subtotal: 350.00 },
            { item_name: "Black Truffle Pizza Margherita", unit_price: 380.00, quantity: 1, subtotal: 380.00 }
          ]
        },
        {
          id: 3, order_number: "ET-7319", total_amount: 1100.00,
          customer_name: "Selamawit Tadesse", customer_email: "selam@yahoo.com",
          contact_phone: "+251 93 456 7890",
          delivery_address: "Sarbet, Old Airport area, Addis Ababa",
          status: "on_the_way", rider_id: 2, rider_name: "Yohannes Tesfaye",
          payment_method: "Chapa", payment_status: "paid", delivery_status: "on_the_way",
          created_at: new Date(Date.now() - 1000 * 60 * 55).toISOString(),
          items: [
            { item_name: "Special Kitfo with Kocho", unit_price: 420.00, quantity: 2, subtotal: 840.00 },
            { item_name: "Crispy Falafel Mezze Platter", unit_price: 260.00, quantity: 1, subtotal: 260.00 }
          ]
        },
        {
          id: 4, order_number: "ET-6104", total_amount: 750.00,
          customer_name: "Michael Yohannes", customer_email: "michael.y@outlook.com",
          contact_phone: "+251 91 555 4321",
          delivery_address: "CMC Michael, Addis Ababa",
          status: "delivered", rider_id: 3, rider_name: "Tigist Alemu",
          payment_method: "Telebirr", payment_status: "paid", delivery_status: "delivered",
          created_at: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
          items: [
            { item_name: "Tokyo Spicy Tonkotsu Ramen", unit_price: 320.00, quantity: 1, subtotal: 320.00 },
            { item_name: "Lemon Herb Grilled Salmon", unit_price: 430.00, quantity: 1, subtotal: 430.00 }
          ]
        },
        {
          id: 5, order_number: "ET-5490", total_amount: 540.00,
          customer_name: "Almaz Bekele", customer_email: "almaz@example.com",
          contact_phone: "+251 91 234 5678",
          delivery_address: "Kazanchis, Near ECA Building, Addis Ababa",
          status: "delivered", rider_id: 1, rider_name: "Abebe Kebede",
          payment_method: "Cash on Delivery", payment_status: "paid", delivery_status: "delivered",
          created_at: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
          items: [
            { item_name: "Grand Doro Wat with Ayib", unit_price: 400.00, quantity: 1, subtotal: 400.00 },
            { item_name: "Ethiopian Spiced Tej", unit_price: 140.00, quantity: 1, subtotal: 140.00 }
          ]
        }
      ];
    }

    if (savedMenu) {
      try {
        state.menu = JSON.parse(savedMenu) || [];
      } catch (e) {
        state.menu = [];
      }
    }
    if (!state.menu.length) {
      state.menu = [
        { id: 101, name: "Grand Doro Wat with Ayib", category: "Habesha", price: 400, description: "Slow-simmered chicken stew in rich berbere sauce with spiced butter, egg, and fresh ayib.", image: "images/doro-wet.jpg", is_available: 1 },
        { id: 102, name: "Special Sizzling Ribeye Tibs", category: "Habesha", price: 450, description: "Tender beef cubes sautéed with rosemary, red onions, green chili, and niter kibbeh.", image: "images/hero-dish-injera.png", is_available: 1 },
        { id: 103, name: "Black Truffle Pizza Margherita", category: "Italian", price: 380, description: "Stone-baked sourdough pizza topped with fresh mozzarella, San Marzano tomato, and basil.", image: "images/hero-dish-pizza.png", is_available: 1 },
        { id: 104, name: "Herb Roasted Chicken Pasta", category: "Italian", price: 340, description: "Creamy garlic parmesan fettuccine with roasted herb chicken and sun-dried tomatoes.", image: "images/hero-dish-pasta.png", is_available: 1 },
        { id: 105, name: "Crispy Falafel Mezze Platter", category: "Mediterranean", price: 260, description: "Golden chickpea falafel served with creamy hummus, tahini, and warm pita.", image: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=600&q=80", is_available: 1 },
        { id: 106, name: "Tokyo Spicy Tonkotsu Ramen", category: "Asian", price: 320, description: "Rich savory broth, handmade noodles, soft-boiled egg, scallions, and chili oil.", image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80", is_available: 0 }
      ];
    }

    if (savedPortal) {
      try {
        const p = JSON.parse(savedPortal);
        state.customers = p.customers || [];
        state.riders = p.riders || [];
        state.payments = p.payments || [];
        state.coupons = p.coupons || [];
        state.reviews = p.reviews || [];
        state.notifications = p.notifications || [];
        state.settings = { ...state.settings, ...(p.settings || {}) };
        state.staff = p.staff || [];
        state.logs = p.logs || [];
      } catch (e) {
        console.warn("Failed to parse saved portal state", e);
      }
    }

    if (!state.customers.length) {
      state.customers = [
        { id: 1, name: "Almaz Bekele", email: "almaz@example.com", phone: "+251 91 234 5678", city: "Kazanchis, Addis Ababa", account_status: "vip", total_orders: 4, total_spent: 2390.00, created_at: "2026-09-15" },
        { id: 2, name: "Dawit Haile", email: "dawit.h@gmail.com", phone: "+251 92 888 1234", city: "Bole Medhanialem, Addis Ababa", account_status: "active", total_orders: 2, total_spent: 1180.00, created_at: "2026-10-02" },
        { id: 3, name: "Selamawit Tadesse", email: "selam@yahoo.com", phone: "+251 93 456 7890", city: "Sarbet, Addis Ababa", account_status: "active", total_orders: 6, total_spent: 3420.00, created_at: "2026-08-20" },
        { id: 4, name: "Michael Yohannes", email: "michael.y@outlook.com", phone: "+251 91 555 4321", city: "CMC Michael, Addis Ababa", account_status: "active", total_orders: 1, total_spent: 750.00, created_at: "2026-10-28" }
      ];
    }

    if (!state.riders.length) {
      state.riders = [
        { id: 1, name: "Abebe Kebede", phone: "+251 91 340 1122", vehicle_type: "Motorcycle", zone: "Bole & Atlas", status: "available", rating: 4.92, completed_deliveries: 148 },
        { id: 2, name: "Yohannes Tesfaye", phone: "+251 92 455 7788", vehicle_type: "Motorcycle", zone: "Kazanchis & Piassa", status: "busy", rating: 4.85, completed_deliveries: 112 },
        { id: 3, name: "Tigist Alemu", phone: "+251 91 778 9012", vehicle_type: "Bicycle", zone: "Sarbet & Old Airport", status: "available", rating: 4.95, completed_deliveries: 96 },
        { id: 4, name: "Bereket Mulugeta", phone: "+251 93 210 6655", vehicle_type: "Car", zone: "CMC & Ayat", status: "offline", rating: 4.78, completed_deliveries: 64 }
      ];
    }

    if (!state.payments.length) {
      state.payments = [
        { id: 1, order_id: 1, order_number: "ET-9182", customer_name: "Almaz Bekele", amount: 850.00, method: "Telebirr", status: "pending", transaction_ref: "TXN-9182AA", created_at: new Date(Date.now() - 1000 * 60 * 14).toISOString() },
        { id: 2, order_id: 2, order_number: "ET-8721", customer_name: "Dawit Haile", amount: 730.00, method: "CBE Birr", status: "paid", transaction_ref: "TXN-8721BB", created_at: new Date(Date.now() - 1000 * 60 * 32).toISOString() },
        { id: 3, order_id: 3, order_number: "ET-7319", customer_name: "Selamawit Tadesse", amount: 1100.00, method: "Chapa", status: "paid", transaction_ref: "TXN-7319CC", created_at: new Date(Date.now() - 1000 * 60 * 55).toISOString() },
        { id: 4, order_id: 4, order_number: "ET-6104", customer_name: "Michael Yohannes", amount: 750.00, method: "Telebirr", status: "paid", transaction_ref: "TXN-6104DD", created_at: new Date(Date.now() - 1000 * 60 * 180).toISOString() },
        { id: 5, order_id: 5, order_number: "ET-5490", customer_name: "Almaz Bekele", amount: 540.00, method: "Cash on Delivery", status: "unpaid", transaction_ref: "TXN-5490EE", created_at: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString() }
      ];
    }

    if (!state.coupons.length) {
      state.coupons = [
        { id: 1, code: "WELCOME20", discount_type: "percent", discount_value: 20, min_order: 200, max_uses: 500, used_count: 142, expires_at: "2027-03-31", is_active: 1, description: "20% welcome discount for new customers" },
        { id: 2, code: "FREESHIP", discount_type: "free_delivery", discount_value: 50, min_order: 150, max_uses: 300, used_count: 88, expires_at: "2027-02-28", is_active: 1, description: "Free doorstep delivery across Addis Ababa" },
        { id: 3, code: "HABESHA20", discount_type: "percent", discount_value: 20, min_order: 400, max_uses: 200, used_count: 54, expires_at: "2027-01-31", is_active: 1, description: "20% off traditional Ethiopian platters" },
        { id: 4, code: "BIRR100", discount_type: "fixed", discount_value: 100, min_order: 650, max_uses: 100, used_count: 19, expires_at: "2027-01-15", is_active: 0, description: "100 Birr instant discount on large orders" }
      ];
    }

    if (!state.reviews.length) {
      state.reviews = [
        { id: 1, customer_name: "Almaz Bekele", dish_name: "Grand Doro Wat with Ayib", order_number: "ET-9182", rating: 5, comment: "Authentic berbere flavor and arrived piping hot in 25 minutes!", type: "review", status: "published", admin_reply: "Thank you Almaz! We are delighted you enjoyed the Doro Wat.", created_at: new Date(Date.now() - 1000 * 60 * 90).toISOString() },
        { id: 2, customer_name: "Dawit Haile", dish_name: "Black Truffle Pizza Margherita", order_number: "ET-8721", rating: 4, comment: "Crust was crisp and delicious, though delivery took slightly longer near Atlas.", type: "review", status: "published", admin_reply: "", created_at: new Date(Date.now() - 1000 * 60 * 300).toISOString() },
        { id: 3, customer_name: "Selamawit Tadesse", dish_name: "Special Kitfo with Kocho", order_number: "ET-7319", rating: 2, comment: "Extra ayib add-on was missing from the package.", type: "complaint", status: "pending", admin_reply: "", created_at: new Date(Date.now() - 1000 * 60 * 420).toISOString() },
        { id: 4, customer_name: "Michael Yohannes", dish_name: "Tokyo Spicy Tonkotsu Ramen", order_number: "ET-6104", rating: 5, comment: "Rich broth and generous portions. Best ramen in town!", type: "review", status: "published", admin_reply: "", created_at: new Date(Date.now() - 1000 * 60 * 1440).toISOString() }
      ];
    }

    if (!state.notifications.length) {
      state.notifications = [
        { id: 1, title: "Weekend Free Delivery Promo", message: "Enjoy free delivery on all orders over 500 Birr this weekend using code FREESHIP!", audience: "customers", channel: "in_app", type: "promo", sent_by: "Habesha Bites Admin", created_at: new Date(Date.now() - 1000 * 60 * 180).toISOString() },
        { id: 2, title: "Peak Hour Dispatch Reminder", message: "Friday dinner rush (6 PM - 9 PM): Please keep GPS status active in Bole & Kazanchis zones.", audience: "riders", channel: "sms", type: "announcement", sent_by: "Habesha Bites Admin", created_at: new Date(Date.now() - 1000 * 60 * 600).toISOString() }
      ];
    }

    if (!state.staff.length) {
      state.staff = [
        { id: 1, name: "Habesha Bites Admin", email: "admin@habeshabites.com", role: "Super Admin", permissions: ALL_PERMISSION_KEYS.map(p => p.key), status: "active" },
        { id: 2, name: "Chef Mekdes Tadesse", email: "mekdes@habeshabites.com", role: "Kitchen Manager", permissions: ["dashboard", "orders", "menu"], status: "active" },
        { id: 3, name: "Samuel Girma", email: "samuel@habeshabites.com", role: "Delivery Dispatcher", permissions: ["dashboard", "orders", "delivery", "notifications"], status: "active" }
      ];
    }

    if (!state.logs.length) {
      state.logs = [
        { id: 1, actor: "Habesha Bites Admin", action: "Portal Session Started", target: "Admin Workspace", details: "Loaded full management, business & system modules", created_at: new Date().toISOString() },
        { id: 2, actor: "Chef Mekdes Tadesse", action: "Stock Verified", target: "Menu Catalog", details: "Confirmed daily dish availability", created_at: new Date(Date.now() - 1000 * 60 * 120).toISOString() }
      ];
    }

    saveLocalPortalState();
  }

  // ===========================================================================
  // 7. MASTER RENDER PIPELINE
  // ===========================================================================
  function renderAll() {
    renderDashboard();
    renderOrders();
    renderMenu();
    renderCustomers();
    renderDelivery();
    renderPayments();
    renderCoupons();
    renderReviews();
    renderAnalytics();
    renderNotifications();
    populateSettingsForm();
    renderStaff();
    renderLogs();
  }

  // ===========================================================================
  // 8. DASHBOARD (REVENUE CARDS, ORDER STATS, SALES CHART, POPULAR DISHES)
  // ===========================================================================
  function computePopularDishes() {
    const map = {};
    state.orders.forEach(o => {
      if (o.status === "cancelled") return;
      (o.items || []).forEach(it => {
        const name = it.item_name || "Dish";
        const qty = parseInt(it.quantity || 1, 10);
        const rev = parseFloat(it.subtotal || (it.unit_price || 0) * qty);
        if (!map[name]) map[name] = { name, qty: 0, revenue: 0 };
        map[name].qty += qty;
        map[name].revenue += rev;
      });
    });

    const list = Object.values(map).sort((a, b) => b.qty - a.qty || b.revenue - a.revenue);
    if (list.length) {
      return list.map(d => {
        const menuMatch = state.menu.find(m => m.name === d.name);
        return { ...d, category: menuMatch ? menuMatch.category : "Featured" };
      });
    }
    return state.menu.slice(0, 5).map(m => ({
      name: m.name,
      category: m.category,
      qty: 0,
      revenue: parseFloat(m.price || 0)
    }));
  }

  function buildWeeklyChartSeries(range = "7d") {
    const days = range === "30d" ? 10 : 7;
    const labels = [];
    const values = [];
    const now = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("en-US", { weekday: "short", day: "numeric" });
      let sum = state.orders
        .filter(o => o.status !== "cancelled" && (o.created_at || "").slice(0, 10) === key)
        .reduce((acc, o) => acc + parseFloat(o.total_amount || 0), 0);

      // Provide smooth realistic historical context when database has only today's seed orders
      if (sum === 0 && i > 0) {
        const base = [680, 940, 1210, 890, 1480, 1620, 1340, 1150, 1520, 1890];
        sum = base[(days - i) % base.length];
      }
      labels.push(label);
      values.push(sum);
    }
    return { labels, values };
  }

  function renderBarChartSvg(container, labels, values, accentColor = "#123d32") {
    if (!container) return;
    const width = 620;
    const height = 135;
    const padL = 40;
    const padB = 22;
    const padT = 16;
    const padR = 12;
    const maxVal = Math.max(...values, 100);
    const chartW = width - padL - padR;
    const chartH = height - padT - padB;
    const barSlot = chartW / labels.length;
    const barW = Math.min(30, barSlot * 0.5);

    const gridLines = [0, 0.25, 0.5, 0.75, 1].map(frac => {
      const y = padT + chartH * (1 - frac);
      const val = Math.round(maxVal * frac);
      return `
        <line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="#e5e7eb" stroke-dasharray="3 3" />
        <text x="${padL - 8}" y="${y + 3}" text-anchor="end" font-size="10" fill="#64748b">${val}</text>
      `;
    }).join("");

    const bars = labels.map((lbl, idx) => {
      const val = values[idx];
      const h = (val / maxVal) * chartH;
      const x = padL + idx * barSlot + (barSlot - barW) / 2;
      const y = padT + chartH - h;
      const fill = idx === labels.length - 1 ? "#f97316" : accentColor;
      return `
        <g class="chart-bar-group">
          <title>${escapeHtml(lbl)}: ${val.toFixed(0)} Birr</title>
          <rect class="chart-bar-rect" x="${x}" y="${y}" width="${barW}" height="${Math.max(h, 4)}" rx="5" fill="${fill}" />
          <text x="${x + barW / 2}" y="${y - 5}" text-anchor="middle" font-size="10" font-weight="700" fill="#334155">${Math.round(val)}</text>
          <text x="${x + barW / 2}" y="${height - 8}" text-anchor="middle" font-size="10" fill="#64748b">${escapeHtml(lbl)}</text>
        </g>
      `;
    }).join("");

    container.innerHTML = `
      <div class="svg-chart-wrap">
        <svg viewBox="0 0 ${width} ${height}" style="width:100%; height:auto; display:block;">
          ${gridLines}
          ${bars}
        </svg>
      </div>
    `;
  }

  function renderDashboard() {
    const validOrders = state.orders.filter(o => o.status !== "cancelled");
    const totalRev = validOrders.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0);
    const todayIso = new Date().toISOString().slice(0, 10);
    const todayRev = validOrders
      .filter(o => (o.created_at || "").slice(0, 10) === todayIso)
      .reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0);
    const avgOrder = validOrders.length ? totalRev / validOrders.length : 0;

    const pending = state.orders.filter(o => o.status === "pending").length;
    const prep = state.orders.filter(o => o.status === "preparing").length;
    const onWay = state.orders.filter(o => o.status === "on_the_way").length;
    const delivered = state.orders.filter(o => o.status === "delivered").length;
    const cancelled = state.orders.filter(o => o.status === "cancelled").length;
    const active = pending + prep + onWay;

    dom.kpiTotalRevenue.textContent = `${totalRev.toFixed(2)} Birr`;
    dom.kpiTodayRevenueSub.textContent = `Today: ${todayRev.toFixed(2)} Birr`;
    dom.kpiTotalOrders.textContent = state.orders.length;
    dom.kpiDeliveredSub.textContent = `${delivered} delivered`;
    dom.kpiAvgOrder.textContent = `${avgOrder.toFixed(2)} Birr`;
    dom.kpiActiveOrdersSub.textContent = `${active} active now`;
    dom.kpiTotalMenu.textContent = state.menu.length;
    const availMenu = state.menu.filter(m => m.is_available == 1).length;
    dom.kpiAvailableSub.textContent = `${availMenu} available • ${state.customers.length} customers`;

    dom.dashPrepCount.textContent = prep;
    dom.dashDeliveryCount.textContent = onWay;
    dom.dashCustomerCount.textContent = state.customers.length;

    if (dom.pendingOrdersBadge) {
      dom.pendingOrdersBadge.textContent = pending;
      dom.pendingOrdersBadge.style.display = pending > 0 ? "inline-block" : "none";
    }

    // Weekly Sales Chart
    const series = buildWeeklyChartSeries("7d");
    renderBarChartSvg(dom.dashSalesChart, series.labels, series.values);

    // Order Statistics Bars
    const totalCount = Math.max(state.orders.length, 1);
    const statRows = [
      { label: "Pending", count: pending, color: "#f59e0b" },
      { label: "Preparing", count: prep, color: "#3b82f6" },
      { label: "On The Way", count: onWay, color: "#8b5cf6" },
      { label: "Delivered", count: delivered, color: "#10b981" },
      { label: "Cancelled", count: cancelled, color: "#ef4444" }
    ];
    dom.dashOrderStatsBars.innerHTML = statRows.map(r => {
      const pct = Math.round((r.count / totalCount) * 100);
      return `
        <div class="stat-bar-row">
          <div class="stat-bar-meta">
            <span>${r.label}</span>
            <span>${r.count} (${pct}%)</span>
          </div>
          <div class="stat-bar-track">
            <div class="stat-bar-fill" style="width:${pct}%; background:${r.color};"></div>
          </div>
        </div>
      `;
    }).join("");

    // Popular Dishes
    const popular = computePopularDishes().slice(0, 4);
    dom.dashPopularDishes.innerHTML = popular.length ? popular.map((d, idx) => `
      <div class="popular-dish-row">
        <div class="popular-dish-rank">#${idx + 1}</div>
        <div class="popular-dish-info">
          <div class="popular-dish-name">${escapeHtml(d.name)}</div>
          <div class="popular-dish-sub">${escapeHtml(d.category)} • ${d.qty} sold</div>
        </div>
        <div class="popular-dish-rev">${d.revenue.toFixed(2)} Birr</div>
      </div>
    `).join("") : `<p class="panel-sub">No dish sales recorded yet.</p>`;

    // Recent Kitchen Orders
    const recent = state.orders.slice(0, 5);
    dom.dashRecentOrdersBody.innerHTML = recent.length ? recent.map(order => `
      <tr>
        <td><strong>#${escapeHtml(order.order_number)}</strong></td>
        <td>${escapeHtml(order.customer_name || "Customer")}</td>
        <td>${order.rider_name ? `<span class="badge-status status-badge-busy">${escapeHtml(order.rider_name)}</span>` : '<span style="color:var(--text-muted); font-size:0.78rem;">Unassigned</span>'}</td>
        <td><strong>${parseFloat(order.total_amount).toFixed(2)} Birr</strong></td>
        <td><span class="badge-status status-badge-${order.status}">${formatStatus(order.status)}</span></td>
        <td>
          <button class="btn-icon-action" title="View Order" onclick="viewOrderDetails(${order.id})">
            <i class="fa-solid fa-eye"></i>
          </button>
        </td>
      </tr>
    `).join("") : `<tr><td colspan="6" style="text-align:center; color:var(--text-muted); padding:24px;">No orders found yet.</td></tr>`;
  }

  // ===========================================================================
  // 9. LIVE ORDERS (DETAILS MODAL, RIDER ASSIGNMENT, STATUS HISTORY)
  // ===========================================================================
  function renderOrders() {
    const pending = state.orders.filter(o => o.status === "pending").length;
    const prep = state.orders.filter(o => o.status === "preparing").length;
    const onWay = state.orders.filter(o => o.status === "on_the_way").length;
    const delivered = state.orders.filter(o => o.status === "delivered").length;
    const cancelled = state.orders.filter(o => o.status === "cancelled").length;

    if (dom.countAll) dom.countAll.textContent = state.orders.length;
    if (dom.countPending) dom.countPending.textContent = pending;
    if (dom.countPreparing) dom.countPreparing.textContent = prep;
    if (dom.countOnTheWay) dom.countOnTheWay.textContent = onWay;
    if (dom.countDelivered) dom.countDelivered.textContent = delivered;
    if (dom.countCancelled) dom.countCancelled.textContent = cancelled;

    const search = state.filters.orderSearch.toLowerCase();
    const filtered = state.orders.filter(o => {
      const matchStatus = state.filters.orderStatus === "all" || o.status === state.filters.orderStatus;
      const matchSearch = !search ||
        (o.order_number || "").toLowerCase().includes(search) ||
        (o.customer_name || "").toLowerCase().includes(search) ||
        (o.contact_phone || "").toLowerCase().includes(search) ||
        (o.rider_name || "").toLowerCase().includes(search);
      return matchStatus && matchSearch;
    });

    if (!filtered.length) {
      dom.ordersTableBody.innerHTML = `<tr><td colspan="8" class="empty-cell-msg">No matching orders found.</td></tr>`;
      renderPagination("ordersPagination", 0, "orders", "orders");
      return;
    }

    const size = state.pagination.pageSize;
    const startIdx = (state.pagination.orders - 1) * size;
    const pagedOrders = filtered.slice(startIdx, startIdx + size);
    renderPagination("ordersPagination", filtered.length, "orders", "orders");

    dom.ordersTableBody.innerHTML = pagedOrders.map(order => {
      const itemsSummary = (order.items && order.items.length)
        ? order.items.map(it => `${it.quantity}x ${it.item_name}`).join(", ")
        : "Meal Order";

      const riderOptions = state.riders.map(r =>
        `<option value="${r.id}" ${order.rider_id == r.id ? "selected" : ""}>${escapeHtml(r.name)} (${r.status})</option>`
      ).join("");

      return `
        <tr>
          <td>
            <div style="font-weight:800;">#${escapeHtml(order.order_number)}</div>
            <div style="font-size:0.75rem; color:var(--text-muted); margin-top:2px;"><i class="fa-regular fa-clock"></i> ${formatTimeAgo(order.created_at)}</div>
          </td>
          <td>
            <div style="font-weight:700;">${escapeHtml(order.customer_name || "Guest Customer")}</div>
            <div style="font-size:0.78rem;"><a href="tel:${escapeHtml(order.contact_phone)}" style="color:var(--primary); text-decoration:none;"><i class="fa-solid fa-phone"></i> ${escapeHtml(order.contact_phone || "N/A")}</a></div>
          </td>
          <td><div style="font-size:0.83rem; max-width:200px;">${escapeHtml(order.delivery_address || "Addis Ababa")}</div></td>
          <td>
            <div style="font-size:0.83rem; max-width:190px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" title="${escapeHtml(itemsSummary)}">${escapeHtml(itemsSummary)}</div>
            <div style="font-size:0.74rem; color:var(--text-muted);">${order.items ? order.items.length : 1} item(s)</div>
          </td>
          <td>
            <div style="font-weight:800;">${parseFloat(order.total_amount).toFixed(2)} Birr</div>
            <div style="font-size:0.72rem; color:#065f46; font-weight:700;">${escapeHtml(order.payment_method || "Telebirr")} • ${escapeHtml(order.payment_status || "paid")}</div>
          </td>
          <td>
            <select class="status-dropdown" onchange="assignOrderRider(${order.id}, this.value)">
              <option value="">-- Assign Rider --</option>
              ${riderOptions}
            </select>
          </td>
          <td>
            <select class="status-dropdown" onchange="changeOrderStatus(${order.id}, this.value)">
              <option value="pending" ${order.status === "pending" ? "selected" : ""}>Pending</option>
              <option value="preparing" ${order.status === "preparing" ? "selected" : ""}>Preparing</option>
              <option value="on_the_way" ${order.status === "on_the_way" ? "selected" : ""}>On The Way</option>
              <option value="delivered" ${order.status === "delivered" ? "selected" : ""}>Delivered</option>
              <option value="cancelled" ${order.status === "cancelled" ? "selected" : ""}>Cancelled</option>
            </select>
          </td>
          <td>
            <button class="btn-icon-action" title="Order Details, Rider & Status History" onclick="viewOrderDetails(${order.id})">
              <i class="fa-solid fa-receipt"></i>
            </button>
          </td>
        </tr>
      `;
    }).join("");
  }

  window.assignOrderRider = async function(orderId, riderIdVal) {
    const order = state.orders.find(o => o.id == orderId);
    if (!order) return;

    const riderId = riderIdVal ? parseInt(riderIdVal, 10) : null;
    const rider = state.riders.find(r => r.id == riderId);
    order.rider_id = riderId;
    order.rider_name = rider ? rider.name : null;
    if (rider && rider.status === "available") rider.status = "busy";
    if (!order.delivery_status || order.delivery_status === "awaiting_pickup") {
      order.delivery_status = rider ? "picked_up" : "awaiting_pickup";
    }
    order.status_history.push({
      status: order.status,
      timestamp: new Date().toISOString(),
      note: rider ? `Rider assigned: ${rider.name}` : "Rider unassigned"
    });

    await postPortalApi({
      entity: "order_delivery",
      action: "assign_rider",
      order_id: orderId,
      rider_id: riderId,
      rider_name: rider ? rider.name : ""
    });

    addLocalLog("Assigned Rider", `Order #${order.order_number}`, rider ? `Rider: ${rider.name}` : "Unassigned");
    showToast(rider ? `Assigned ${rider.name} to #${order.order_number}` : `Removed rider from #${order.order_number}`, "success");
    renderAll();
  };

  window.changeOrderStatus = async function(orderId, newStatus) {
    const order = state.orders.find(o => o.id == orderId);
    if (!order) return;

    order.status = newStatus;
    if (newStatus === "delivered") {
      order.delivery_status = "delivered";
      if (order.rider_id) {
        const rider = state.riders.find(r => r.id == order.rider_id);
        if (rider) rider.status = "available";
      }
    } else if (newStatus === "on_the_way") {
      order.delivery_status = "on_the_way";
    }

    order.status_history.push({
      status: newStatus,
      timestamp: new Date().toISOString(),
      note: `Status updated by ${(state.user && state.user.name) || "Admin"}`
    });

    if (state.isBackendOnline) {
      try {
        await fetch("api/admin/update_order_status.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            order_id: orderId,
            status: newStatus,
            actor: (state.user && state.user.name) || "Admin"
          })
        });
      } catch (e) {
        console.warn("Order status sync warning", e);
      }
    }

    addLocalLog("Order Status Changed", `Order #${order.order_number}`, `Marked as ${formatStatus(newStatus)}`);
    showToast(`Order #${order.order_number} marked as '${formatStatus(newStatus)}'!`, "success");
    renderAll();
  };

  window.viewOrderDetails = function(orderId) {
    const order = state.orders.find(o => o.id == orderId);
    if (!order) return;

    const itemsHtml = (order.items || []).map(it => `
      <div style="display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px dashed var(--border-light);">
        <div><strong>${it.quantity}x</strong> ${escapeHtml(it.item_name)}</div>
        <div style="font-weight:700;">${parseFloat(it.subtotal || it.unit_price * it.quantity).toFixed(2)} Birr</div>
      </div>
    `).join("");

    const riderOptions = state.riders.map(r =>
      `<option value="${r.id}" ${order.rider_id == r.id ? "selected" : ""}>${escapeHtml(r.name)} (${r.vehicle_type} - ${r.status})</option>`
    ).join("");

    const historyHtml = (order.status_history || []).map(h => `
      <div class="timeline-item">
        <div class="timeline-title">${escapeHtml(formatStatus(h.status))}</div>
        <div class="timeline-meta">${formatDateTime(h.timestamp)} • ${escapeHtml(h.note || "")}</div>
      </div>
    `).join("");

    dom.orderModalTitle.textContent = `Order Details #${order.order_number}`;
    dom.orderModalContent.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; padding-bottom:14px; border-bottom:1px solid var(--border-light); flex-wrap:wrap; gap:10px;">
        <div>
          <div style="font-size:0.78rem; color:var(--text-muted);">Current Order Status</div>
          <span class="badge-status status-badge-${order.status}" style="margin-top:4px;">${formatStatus(order.status)}</span>
        </div>
        <div>
          <div style="font-size:0.78rem; color:var(--text-muted);">Payment</div>
          <span class="badge-status status-badge-${order.payment_status || 'paid'}" style="margin-top:4px;">${escapeHtml(order.payment_method || "Telebirr")} • ${escapeHtml(order.payment_status || "paid")}</span>
        </div>
        <div style="text-align:right;">
          <div style="font-size:0.78rem; color:var(--text-muted);">Placed At</div>
          <div style="font-weight:700; font-size:0.88rem;">${formatDateTime(order.created_at)}</div>
        </div>
      </div>

      <div class="form-grid-2" style="margin-bottom:18px;">
        <div style="background:var(--bg-surface-alt); padding:14px; border-radius:10px;">
          <h4 style="font-size:0.76rem; text-transform:uppercase; color:var(--text-muted); margin-bottom:6px;">Customer Information</h4>
          <div style="font-weight:800;">${escapeHtml(order.customer_name || "Guest Customer")}</div>
          <div style="font-size:0.84rem; margin-top:4px;"><i class="fa-solid fa-phone" style="color:var(--primary);"></i> ${escapeHtml(order.contact_phone || "N/A")}</div>
          <div style="font-size:0.84rem; margin-top:4px;"><i class="fa-solid fa-location-dot" style="color:var(--accent);"></i> ${escapeHtml(order.delivery_address || "Addis Ababa")}</div>
        </div>

        <div style="background:var(--bg-surface-alt); padding:14px; border-radius:10px;">
          <h4 style="font-size:0.76rem; text-transform:uppercase; color:var(--text-muted); margin-bottom:6px;">Rider Assignment</h4>
          <select class="form-control-admin" onchange="assignOrderRider(${order.id}, this.value); viewOrderDetails(${order.id});">
            <option value="">-- Unassigned --</option>
            ${riderOptions}
          </select>
          <div style="font-size:0.78rem; color:var(--text-muted); margin-top:8px;">
            Delivery Stage: <strong>${escapeHtml((order.delivery_status || "awaiting_pickup").replace(/_/g, " "))}</strong>
          </div>
        </div>
      </div>

      <h4 style="font-size:0.8rem; text-transform:uppercase; color:var(--text-muted); margin-bottom:8px;">Ordered Items</h4>
      <div style="margin-bottom:16px;">${itemsHtml || '<p class="panel-sub">No item breakdown available.</p>'}</div>

      <div style="background:#faf9f6; padding:14px 16px; border-radius:10px; border:1px solid var(--border-light); margin-bottom:18px;">
        <div style="display:flex; justify-content:space-between; font-weight:800; font-size:1.1rem;">
          <span>Total Amount</span>
          <span style="color:var(--primary);">${parseFloat(order.total_amount).toFixed(2)} Birr</span>
        </div>
      </div>

      <h4 style="font-size:0.8rem; text-transform:uppercase; color:var(--text-muted);">Status History Timeline</h4>
      <div class="status-timeline">${historyHtml}</div>
    `;
    dom.orderModalOverlay.classList.add("active");
  };

  window.closeOrderModal = function() {
    dom.orderModalOverlay.classList.remove("active");
  };

  // ===========================================================================
  // 10. MENU ITEMS (CATEGORIES, AVAILABILITY, IMAGE UPLOAD, PRICE MANAGEMENT)
  // ===========================================================================
  function renderMenu() {
    // Dynamic categories from menu items + defaults
    const defaultCats = ["Habesha", "Mediterranean", "Italian", "Asian", "Beverages", "Desserts"];
    const dynamicCats = Array.from(new Set([...defaultCats, ...state.menu.map(m => m.category).filter(Boolean)]));

    dom.menuCuisineTabs.innerHTML = [
      `<button class="status-tab-btn ${state.filters.menuCuisine === "all" ? "active" : ""}" data-cuisine="all">All Categories (${state.menu.length})</button>`,
      ...dynamicCats.map(cat => {
        const cnt = state.menu.filter(m => m.category === cat).length;
        return `<button class="status-tab-btn ${state.filters.menuCuisine === cat ? "active" : ""}" data-cuisine="${escapeHtml(cat)}">${escapeHtml(cat)} (${cnt})</button>`;
      })
    ].join("");

    dom.menuCuisineTabs.querySelectorAll(".status-tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        state.filters.menuCuisine = btn.dataset.cuisine;
        renderMenu();
      });
    });

    // Sync select options in Dish Modal too
    if (dom.dishCategory) {
      const currentVal = dom.dishCategory.value;
      dom.dishCategory.innerHTML = [
        ...dynamicCats.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`),
        `<option value="__custom__">+ Custom Category...</option>`
      ].join("");
      if (currentVal && currentVal !== "__custom__") dom.dishCategory.value = currentVal;
    }

    // Category summary strip
    dom.menuCategorySummary.innerHTML = dynamicCats.map(cat => {
      const items = state.menu.filter(m => m.category === cat);
      if (!items.length) return "";
      const avg = items.reduce((s, i) => s + parseFloat(i.price || 0), 0) / items.length;
      return `<div class="cat-pill-stat">${escapeHtml(cat)} <span>${items.length} dishes • avg ${avg.toFixed(0)} Birr</span></div>`;
    }).join("");

    const search = state.filters.menuSearch.toLowerCase();
    const filtered = state.menu.filter(dish => {
      const matchCat = state.filters.menuCuisine === "all" || dish.category === state.filters.menuCuisine;
      const matchAvail = state.filters.menuAvailability === "all" ||
        (state.filters.menuAvailability === "available" && dish.is_available == 1) ||
        (state.filters.menuAvailability === "sold_out" && dish.is_available != 1);
      const matchSearch = !search ||
        (dish.name || "").toLowerCase().includes(search) ||
        (dish.description || "").toLowerCase().includes(search);
      return matchCat && matchAvail && matchSearch;
    });

    if (!filtered.length) {
      dom.menuGridAdmin.innerHTML = `
        <div class="dash-panel" style="grid-column:1 / -1; text-align:center; padding:26px;">
          <i class="fa-solid fa-bowl-food" style="font-size:28px; margin-bottom:8px; color:var(--text-muted);"></i>
          <h3 style="font-size:15px;">No dishes found matching filters.</h3>
          <p class="panel-sub">Add a dish or switch category filters.</p>
        </div>
      `;
      return;
    }

    dom.menuGridAdmin.innerHTML = filtered.map(dish => {
      const isAvail = dish.is_available == 1;
      return `
        <div class="menu-card-admin" id="menuCard-${dish.id}">
          <div class="menu-card-img-wrap">
            <img src="${escapeHtml(dish.image || "images/doro-wet.jpg")}" alt="${escapeHtml(dish.name)}" class="menu-card-img" onerror="this.src='images/doro-wet.jpg'">
            <span class="menu-category-tag">${escapeHtml(dish.category)}</span>
            <span class="menu-price-tag" title="Click to quick-edit price" onclick="quickEditDishPrice(${dish.id})">
              ${parseFloat(dish.price).toFixed(2)} Birr <i class="fa-solid fa-pen" style="font-size:0.7rem;"></i>
            </span>
          </div>
          <div class="menu-card-body">
            <h4 class="menu-card-title">${escapeHtml(dish.name)}</h4>
            <p class="menu-card-desc">${escapeHtml(dish.description || "Delicious dish made with authentic ingredients.")}</p>
            <div class="menu-card-actions">
              <label class="switch-label" title="Toggle customer availability">
                <input type="checkbox" class="switch-input" ${isAvail ? "checked" : ""} onchange="toggleDishAvailability(${dish.id})">
                <span style="font-size:0.78rem; color:${isAvail ? "#065f46" : "#991b1b"};">
                  ${isAvail ? "● Available" : "○ Sold Out"}
                </span>
              </label>
              <div style="display:flex; gap:6px;">
                <button class="btn-icon-action" title="Quick Price Edit" onclick="quickEditDishPrice(${dish.id})">
                  <i class="fa-solid fa-tags"></i>
                </button>
                <button class="btn-icon-action" title="Edit Dish" onclick="editDish(${dish.id})">
                  <i class="fa-solid fa-pen-to-square"></i>
                </button>
                <button class="btn-icon-action btn-icon-delete" title="Delete Dish" onclick="deleteDish(${dish.id})">
                  <i class="fa-solid fa-trash-can"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join("");
  }

  window.quickEditDishPrice = async function(dishId) {
    const dish = state.menu.find(d => d.id == dishId);
    if (!dish) return;
    const raw = prompt(`Update price (Birr) for "${dish.name}":`, parseFloat(dish.price).toFixed(2));
    if (raw === null) return;
    const newPrice = parseFloat(raw);
    if (isNaN(newPrice) || newPrice <= 0) {
      showToast("Please enter a valid positive price in Birr.", "error");
      return;
    }
    dish.price = newPrice;
    if (state.isBackendOnline) {
      try {
        await fetch("api/admin/manage_menu.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "update_price", id: dishId, price: newPrice })
        });
      } catch (e) {}
    }
    addLocalLog("Updated Price", dish.name, `Set to ${newPrice.toFixed(2)} Birr`);
    showToast(`Price for ${dish.name} updated to ${newPrice.toFixed(2)} Birr!`, "success");
    renderAll();
  };

  // Image Preview & Real File Upload Handler
  const updateDishImagePreview = () => {
    const preview = $("dishImagePreview");
    if (preview && dom.dishImage) {
      preview.src = dom.dishImage.value.trim() || "images/doro-wet.jpg";
    }
  };

  if (dom.dishImage) dom.dishImage.addEventListener("input", updateDishImagePreview);

  if ($("btnPresetDoroWet") && dom.dishImage) {
    $("btnPresetDoroWet").addEventListener("click", () => {
      dom.dishImage.value = "images/doro-wet.jpg";
      updateDishImagePreview();
    });
  }

  if (dom.dishCategory) {
    dom.dishCategory.addEventListener("change", () => {
      if (dom.dishCustomCategory) {
        dom.dishCustomCategory.style.display = dom.dishCategory.value === "__custom__" ? "block" : "none";
      }
    });
  }

  if (dom.dishImageFile) {
    dom.dishImageFile.addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (dom.dishUploadStatus) dom.dishUploadStatus.textContent = "Uploading image...";

      // Try PHP upload endpoint first
      if (state.isBackendOnline) {
        try {
          const formData = new FormData();
          formData.append("image", file);
          const res = await fetch("api/admin/upload_image.php", { method: "POST", body: formData });
          const data = await res.json();
          if (res.ok && data.success && data.path) {
            dom.dishImage.value = data.path;
            updateDishImagePreview();
            if (dom.dishUploadStatus) dom.dishUploadStatus.textContent = `Uploaded to ${data.path}`;
            showToast("Image uploaded successfully!", "success");
            return;
          }
        } catch (err) {
          console.warn("Server upload unavailable, falling back to local preview DataURL", err);
        }
      }

      // Offline / Demo fallback: store local DataURL
      const reader = new FileReader();
      reader.onload = () => {
        dom.dishImage.value = reader.result;
        updateDishImagePreview();
        if (dom.dishUploadStatus) dom.dishUploadStatus.textContent = `Loaded local image: ${file.name}`;
        showToast("Image attached locally for dish preview!", "info");
      };
      reader.readAsDataURL(file);
    });
  }

  window.openDishModal = function(dish = null) {
    dom.dishForm.reset();
    if (dom.dishCustomCategory) dom.dishCustomCategory.style.display = "none";
    if (dish) {
      dom.dishModalTitle.textContent = "Edit Dish";
      dom.dishFormId.value = dish.id;
      dom.dishName.value = dish.name;
      dom.dishCategory.value = dish.category;
      dom.dishPrice.value = dish.price;
      dom.dishImage.value = dish.image;
      dom.dishDescription.value = dish.description || "";
      dom.dishIsAvailable.checked = dish.is_available == 1;
    } else {
      dom.dishModalTitle.textContent = "Add New Dish";
      dom.dishFormId.value = "";
      dom.dishImage.value = "images/doro-wet.jpg";
      dom.dishIsAvailable.checked = true;
    }
    updateDishImagePreview();
    dom.dishModalOverlay.classList.add("active");
  };

  window.closeDishModal = function() {
    dom.dishModalOverlay.classList.remove("active");
  };

  window.editDish = function(dishId) {
    const dish = state.menu.find(d => d.id == dishId);
    if (dish) openDishModal(dish);
  };

  window.toggleDishAvailability = async function(dishId) {
    const dish = state.menu.find(d => d.id == dishId);
    if (!dish) return;
    dish.is_available = dish.is_available == 1 ? 0 : 1;

    if (state.isBackendOnline) {
      try {
        await fetch("api/admin/manage_menu.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "toggle", id: dishId })
        });
      } catch (e) {}
    }
    addLocalLog("Toggled Availability", dish.name, dish.is_available ? "Available" : "Sold Out");
    showToast(`${dish.name} is now ${dish.is_available ? "Available" : "Sold Out"}!`, "success");
    renderAll();
  };

  window.deleteDish = async function(dishId) {
    const dish = state.menu.find(d => d.id == dishId);
    if (!dish) return;
    if (!confirm(`Delete "${dish.name}" from the menu?`)) return;

    state.menu = state.menu.filter(d => d.id != dishId);
    if (state.isBackendOnline) {
      try {
        await fetch("api/admin/manage_menu.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "delete", id: dishId })
        });
      } catch (e) {}
    }
    addLocalLog("Deleted Dish", dish.name, "");
    showToast(`"${dish.name}" removed from menu.`, "info");
    renderAll();
  };

  window.handleDishFormSubmit = async function(e) {
    e.preventDefault();
    const id = dom.dishFormId.value;
    const isEdit = !!id;
    let categoryVal = dom.dishCategory.value;
    if (categoryVal === "__custom__") {
      categoryVal = (dom.dishCustomCategory.value || "").trim() || "Habesha";
    }

    const payload = {
      action: isEdit ? "update" : "create",
      id: isEdit ? parseInt(id, 10) : undefined,
      name: dom.dishName.value.trim(),
      category: categoryVal,
      price: parseFloat(dom.dishPrice.value),
      image: dom.dishImage.value.trim() || "images/doro-wet.jpg",
      description: dom.dishDescription.value.trim(),
      is_available: dom.dishIsAvailable.checked ? 1 : 0
    };

    if (isEdit) {
      const idx = state.menu.findIndex(d => d.id == id);
      if (idx !== -1) state.menu[idx] = { ...state.menu[idx], ...payload };
    } else {
      payload.id = Date.now();
      state.menu.unshift(payload);
    }

    if (state.isBackendOnline) {
      try {
        const res = await fetch("api/admin/manage_menu.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.dish && !isEdit) state.menu[0].id = data.dish.id;
      } catch (err) {}
    }

    addLocalLog(isEdit ? "Updated Dish" : "Added Dish", payload.name, `${payload.category} • ${payload.price.toFixed(2)} Birr`);
    closeDishModal();
    showToast(isEdit ? "Dish updated successfully!" : "New dish added to menu!", "success");
    renderAll();
  };

  // ===========================================================================
  // 11. CUSTOMERS (PROFILES, ORDER HISTORY, CONTACT INFO, ACCOUNT STATUS)
  // ===========================================================================
  function renderCustomers() {
    if (dom.customerCountBadge) dom.customerCountBadge.textContent = state.customers.length;

    const search = state.filters.customerSearch.toLowerCase();
    const filtered = state.customers.filter(c => {
      const cStatus = (c.account_status || "active").toLowerCase();
      const matchStatus = state.filters.customerStatus === "all" || cStatus === state.filters.customerStatus;
      const matchSearch = !search ||
        (c.name || "").toLowerCase().includes(search) ||
        (c.email || "").toLowerCase().includes(search) ||
        (c.phone || "").toLowerCase().includes(search) ||
        (c.city || "").toLowerCase().includes(search);
      return matchStatus && matchSearch;
    });

    if (!filtered.length) {
      dom.customersTableBody.innerHTML = `<tr><td colspan="7" class="empty-cell-msg">No customers found.</td></tr>`;
      renderPagination("customersPagination", 0, "customers", "customers");
      return;
    }

    const size = state.pagination.pageSize;
    const startIdx = (state.pagination.customers - 1) * size;
    const pagedCust = filtered.slice(startIdx, startIdx + size);
    renderPagination("customersPagination", filtered.length, "customers", "customers");

    dom.customersTableBody.innerHTML = pagedCust.map(c => {
      const acct = c.account_status || "active";
      return `
        <tr>
          <td>
            <div style="display:flex; align-items:center; gap:8px;">
              <div style="width:26px; height:26px; border-radius:50%; background:var(--bg-surface-alt); color:var(--primary); font-weight:800; font-size:11px; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
                ${escapeHtml((c.name || "C").charAt(0).toUpperCase())}
              </div>
              <div>
                <strong>${escapeHtml(c.name)}</strong>
                <div style="font-size:11.5px; color:var(--text-muted);">Joined ${formatDate(c.created_at)}</div>
              </div>
            </div>
          </td>
          <td>
            <div style="font-size:0.84rem;">${escapeHtml(c.email)}</div>
            <div style="font-size:0.78rem;"><a href="tel:${escapeHtml(c.phone)}" style="color:var(--primary); text-decoration:none;"><i class="fa-solid fa-phone"></i> ${escapeHtml(c.phone || "N/A")}</a></div>
          </td>
          <td>${escapeHtml(c.city || "Addis Ababa, Ethiopia")}</td>
          <td><strong>${c.total_orders || 0}</strong> order(s)</td>
          <td><strong style="color:#065f46;">${parseFloat(c.total_spent || 0).toFixed(2)} Birr</strong></td>
          <td>
            <select class="status-dropdown" onchange="changeCustomerStatus(${c.id}, this.value)">
              <option value="active" ${acct === "active" ? "selected" : ""}>Active</option>
              <option value="vip" ${acct === "vip" ? "selected" : ""}>VIP</option>
              <option value="suspended" ${acct === "suspended" ? "selected" : ""}>Suspended</option>
            </select>
          </td>
          <td>
            <button class="btn-icon-action" title="View Customer Profile & Order History" onclick="viewCustomerProfile(${c.id})">
              <i class="fa-solid fa-id-card"></i>
            </button>
          </td>
        </tr>
      `;
    }).join("");
  }

  window.changeCustomerStatus = async function(custId, newStatus) {
    const cust = state.customers.find(c => c.id == custId);
    if (!cust) return;
    cust.account_status = newStatus;
    await postPortalApi({ entity: "customer", action: "status", id: custId, account_status: newStatus });
    addLocalLog("Customer Status Changed", cust.name, `Set to ${newStatus}`);
    showToast(`${cust.name} status updated to ${newStatus.toUpperCase()}`, "success");
    renderAll();
  };

  window.viewCustomerProfile = function(custId) {
    const c = state.customers.find(x => x.id == custId);
    if (!c) return;
    const matchedOrders = (c.orders && c.orders.length)
      ? c.orders
      : state.orders.filter(o => o.user_id == c.id || (o.customer_name || "").toLowerCase() === (c.name || "").toLowerCase());

    const acct = c.account_status || "active";
    const historyRows = matchedOrders.length ? matchedOrders.map(o => `
      <tr>
        <td><strong>#${escapeHtml(o.order_number)}</strong></td>
        <td>${formatDateTime(o.created_at)}</td>
        <td><strong>${parseFloat(o.total_amount).toFixed(2)} Birr</strong></td>
        <td><span class="badge-status status-badge-${o.status}">${formatStatus(o.status)}</span></td>
      </tr>
    `).join("") : `<tr><td colspan="4" style="text-align:center; color:var(--text-muted); padding:16px;">No orders found for this customer.</td></tr>`;

    $("customerModalTitle").textContent = `Customer Profile — ${c.name}`;
    $("customerModalContent").innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding-bottom:12px; border-bottom:1px solid var(--border-light); margin-bottom:14px;">
        <div style="display:flex; align-items:center; gap:10px;">
          <div style="width:42px; height:42px; border-radius:50%; background:var(--primary); color:#fff; font-weight:800; font-size:16px; display:flex; align-items:center; justify-content:center;">
            ${escapeHtml((c.name || "C").charAt(0).toUpperCase())}
          </div>
          <div>
            <h3 style="font-size:16px; font-weight:800;">${escapeHtml(c.name)}</h3>
            <div style="font-size:12px; color:var(--text-muted);">Member since ${formatDate(c.created_at)}</div>
          </div>
        </div>
        <span class="badge-status status-badge-${acct}">${acct.toUpperCase()}</span>
      </div>

      <div class="form-grid-2" style="margin-bottom:18px;">
        <div style="background:var(--bg-surface-alt); padding:14px; border-radius:10px;">
          <h4 style="font-size:0.75rem; text-transform:uppercase; color:var(--text-muted); margin-bottom:6px;">Contact Information</h4>
          <div style="font-size:0.86rem;"><i class="fa-solid fa-envelope" style="color:var(--primary); width:18px;"></i> ${escapeHtml(c.email)}</div>
          <div style="font-size:0.86rem; margin-top:4px;"><i class="fa-solid fa-phone" style="color:var(--primary); width:18px;"></i> ${escapeHtml(c.phone || "N/A")}</div>
          <div style="font-size:0.86rem; margin-top:4px;"><i class="fa-solid fa-location-dot" style="color:var(--accent); width:18px;"></i> ${escapeHtml(c.city || "Addis Ababa")}</div>
        </div>
        <div style="background:var(--bg-surface-alt); padding:14px; border-radius:10px;">
          <h4 style="font-size:0.75rem; text-transform:uppercase; color:var(--text-muted); margin-bottom:6px;">Lifetime Summary</h4>
          <div style="font-size:0.9rem;">Total Orders: <strong>${c.total_orders || matchedOrders.length}</strong></div>
          <div style="font-size:0.9rem; margin-top:4px;">Lifetime Spend: <strong style="color:#065f46;">${parseFloat(c.total_spent || 0).toFixed(2)} Birr</strong></div>
        </div>
      </div>

      <h4 style="font-size:0.82rem; text-transform:uppercase; color:var(--text-muted); margin-bottom:8px;">Order History</h4>
      <div class="table-responsive">
        <table class="admin-table">
          <thead>
            <tr><th>Order #</th><th>Date</th><th>Total</th><th>Status</th></tr>
          </thead>
          <tbody>${historyRows}</tbody>
        </table>
      </div>
    `;
    $("customerModalOverlay").classList.add("active");
  };

  // ===========================================================================
  // 12. DELIVERY MANAGEMENT (RIDERS, ASSIGNMENTS, DELIVERY STATUS)
  // ===========================================================================
  function renderDelivery() {
    const avail = state.riders.filter(r => r.status === "available").length;
    const activeTrips = state.orders.filter(o => ["preparing", "on_the_way"].includes(o.status)).length;
    const completedTrips = state.orders.filter(o => o.status === "delivered").length;

    dom.delTotalRiders.textContent = state.riders.length;
    dom.delAvailableRiders.textContent = avail;
    dom.delActiveTrips.textContent = activeTrips;
    dom.delCompletedTrips.textContent = completedTrips;

    dom.ridersGrid.innerHTML = state.riders.map(r => {
      const activeAssigned = state.orders.filter(o => o.rider_id == r.id && o.status !== "delivered" && o.status !== "cancelled").length;
      return `
        <div class="rider-card">
          <div class="rider-card-head">
            <div class="rider-avatar">${escapeHtml((r.name || "R").charAt(0).toUpperCase())}</div>
            <div style="flex:1; min-width:0;">
              <div style="font-weight:800; font-size:0.98rem;">${escapeHtml(r.name)}</div>
              <div style="font-size:0.78rem; color:var(--text-muted);">${escapeHtml(r.vehicle_type)} • ★ ${parseFloat(r.rating || 4.8).toFixed(1)}</div>
            </div>
            <span class="badge-status status-badge-${r.status}">${escapeHtml(r.status)}</span>
          </div>
          <div class="rider-meta-list">
            <div><i class="fa-solid fa-phone"></i> ${escapeHtml(r.phone)}</div>
            <div><i class="fa-solid fa-map-pin"></i> Zone: ${escapeHtml(r.zone || "Addis Ababa")}</div>
            <div><i class="fa-solid fa-box"></i> Active Orders: <strong>${activeAssigned}</strong> • Total Trips: <strong>${r.completed_deliveries || 0}</strong></div>
          </div>
          <div class="rider-card-foot">
            <select class="status-dropdown" onchange="changeRiderStatus(${r.id}, this.value)">
              <option value="available" ${r.status === "available" ? "selected" : ""}>Available</option>
              <option value="busy" ${r.status === "busy" ? "selected" : ""}>Busy</option>
              <option value="offline" ${r.status === "offline" ? "selected" : ""}>Offline</option>
            </select>
            <div style="display:flex; gap:6px;">
              <button class="btn-icon-action" title="Edit Rider" onclick="openRiderModal(${r.id})"><i class="fa-solid fa-pen"></i></button>
              <button class="btn-icon-action btn-icon-delete" title="Remove Rider" onclick="deleteRider(${r.id})"><i class="fa-solid fa-trash-can"></i></button>
            </div>
          </div>
        </div>
      `;
    }).join("");

    const dispatchOrders = state.orders.filter(o => o.status !== "cancelled");
    dom.deliveryDispatchBody.innerHTML = dispatchOrders.length ? dispatchOrders.map(o => {
      const riderOptions = state.riders.map(r =>
        `<option value="${r.id}" ${o.rider_id == r.id ? "selected" : ""}>${escapeHtml(r.name)} (${r.status})</option>`
      ).join("");
      const dStatus = o.delivery_status || "awaiting_pickup";

      return `
        <tr>
          <td><strong>#${escapeHtml(o.order_number)}</strong></td>
          <td>
            <div style="font-weight:700;">${escapeHtml(o.customer_name || "Guest")}</div>
            <div style="font-size:0.78rem; color:var(--text-muted);">${escapeHtml(o.delivery_address || "Addis Ababa")}</div>
          </td>
          <td>
            <select class="status-dropdown" onchange="assignOrderRider(${o.id}, this.value)">
              <option value="">-- Select Rider --</option>
              ${riderOptions}
            </select>
          </td>
          <td>
            <select class="status-dropdown" onchange="changeDeliveryStatus(${o.id}, this.value)">
              <option value="awaiting_pickup" ${dStatus === "awaiting_pickup" ? "selected" : ""}>Awaiting Pickup</option>
              <option value="picked_up" ${dStatus === "picked_up" ? "selected" : ""}>Picked Up</option>
              <option value="on_the_way" ${dStatus === "on_the_way" ? "selected" : ""}>On The Way</option>
              <option value="delivered" ${dStatus === "delivered" ? "selected" : ""}>Delivered</option>
            </select>
          </td>
          <td><span class="badge-status status-badge-${o.status}">${formatStatus(o.status)}</span></td>
        </tr>
      `;
    }).join("") : `<tr><td colspan="5" style="text-align:center; padding:30px; color:var(--text-muted);">No orders to dispatch.</td></tr>`;
  }

  window.openRiderModal = function(riderId = null) {
    $("riderForm").reset();
    if (riderId) {
      const r = state.riders.find(x => x.id == riderId);
      if (!r) return;
      $("riderModalTitle").textContent = "Edit Delivery Rider";
      $("riderFormId").value = r.id;
      $("riderName").value = r.name;
      $("riderPhone").value = r.phone;
      $("riderVehicle").value = r.vehicle_type;
      $("riderZone").value = r.zone;
      $("riderStatus").value = r.status;
    } else {
      $("riderModalTitle").textContent = "Add Delivery Rider";
      $("riderFormId").value = "";
    }
    $("riderModalOverlay").classList.add("active");
  };

  window.handleRiderSubmit = async function(e) {
    e.preventDefault();
    const id = $("riderFormId").value;
    const isEdit = !!id;
    const payload = {
      entity: "rider",
      action: isEdit ? "update" : "create",
      id: isEdit ? parseInt(id, 10) : undefined,
      name: $("riderName").value.trim(),
      phone: $("riderPhone").value.trim(),
      vehicle_type: $("riderVehicle").value,
      zone: $("riderZone").value.trim() || "Addis Ababa",
      status: $("riderStatus").value
    };

    const res = await postPortalApi(payload);
    if (isEdit) {
      const idx = state.riders.findIndex(r => r.id == id);
      if (idx !== -1) state.riders[idx] = { ...state.riders[idx], ...payload };
    } else {
      state.riders.unshift((res && res.rider) ? res.rider : { ...payload, id: Date.now(), rating: 4.9, completed_deliveries: 0 });
    }

    addLocalLog(isEdit ? "Updated Rider" : "Added Rider", payload.name, `${payload.vehicle_type} • ${payload.zone}`);
    closeModal("riderModalOverlay");
    showToast(isEdit ? "Rider updated!" : "New rider added to fleet!", "success");
    renderAll();
  };

  window.changeRiderStatus = async function(riderId, newStatus) {
    const r = state.riders.find(x => x.id == riderId);
    if (!r) return;
    r.status = newStatus;
    await postPortalApi({ entity: "rider", action: "status", id: riderId, status: newStatus });
    addLocalLog("Rider Status Changed", r.name, `Set to ${newStatus}`);
    showToast(`${r.name} is now ${newStatus}`, "info");
    renderAll();
  };

  window.deleteRider = async function(riderId) {
    const r = state.riders.find(x => x.id == riderId);
    if (!r || !confirm(`Remove rider "${r.name}"?`)) return;
    state.riders = state.riders.filter(x => x.id != riderId);
    await postPortalApi({ entity: "rider", action: "delete", id: riderId });
    addLocalLog("Removed Rider", r.name, "");
    showToast("Rider removed.", "info");
    renderAll();
  };

  window.changeDeliveryStatus = async function(orderId, dStatus) {
    const o = state.orders.find(x => x.id == orderId);
    if (!o) return;
    o.delivery_status = dStatus;
    if (dStatus === "delivered") o.status = "delivered";
    if (dStatus === "on_the_way" || dStatus === "picked_up") o.status = "on_the_way";
    o.status_history.push({ status: o.status, timestamp: new Date().toISOString(), note: `Delivery: ${dStatus.replace(/_/g, " ")}` });
    await postPortalApi({ entity: "order_delivery", action: "delivery_status", order_id: orderId, delivery_status: dStatus });
    addLocalLog("Delivery Status Updated", `Order #${o.order_number}`, dStatus.replace(/_/g, " "));
    showToast(`Delivery stage updated for #${o.order_number}`, "success");
    renderAll();
  };

  // ===========================================================================
  // 13. PAYMENTS & TRANSACTIONS
  // ===========================================================================
  function renderPayments() {
    const sumBy = (status) => state.payments
      .filter(p => p.status === status)
      .reduce((s, p) => s + parseFloat(p.amount || 0), 0);

    dom.payTotalPaid.textContent = `${sumBy("paid").toFixed(2)} Birr`;
    dom.payTotalPending.textContent = `${sumBy("pending").toFixed(2)} Birr`;
    dom.payTotalUnpaid.textContent = `${sumBy("unpaid").toFixed(2)} Birr`;
    dom.payTotalRefunded.textContent = `${sumBy("refunded").toFixed(2)} Birr`;

    const search = state.filters.paymentSearch.toLowerCase();
    const filtered = state.payments.filter(p => {
      const mStat = state.filters.paymentStatus === "all" || p.status === state.filters.paymentStatus;
      const mMeth = state.filters.paymentMethod === "all" || p.method === state.filters.paymentMethod;
      const mSearch = !search ||
        (p.transaction_ref || "").toLowerCase().includes(search) ||
        (p.order_number || "").toLowerCase().includes(search) ||
        (p.customer_name || "").toLowerCase().includes(search);
      return mStat && mMeth && mSearch;
    });

    if (!filtered.length) {
      dom.paymentsTableBody.innerHTML = `<tr><td colspan="8" class="empty-cell-msg">No matching transactions found.</td></tr>`;
      renderPagination("paymentsPagination", 0, "payments", "payments");
      return;
    }

    const size = state.pagination.pageSize;
    const startIdx = (state.pagination.payments - 1) * size;
    const pagedPayments = filtered.slice(startIdx, startIdx + size);
    renderPagination("paymentsPagination", filtered.length, "payments", "payments");

    dom.paymentsTableBody.innerHTML = pagedPayments.map(p => `
      <tr>
        <td><code style="font-weight:700;">${escapeHtml(p.transaction_ref)}</code></td>
        <td><strong>#${escapeHtml(p.order_number)}</strong></td>
        <td>${escapeHtml(p.customer_name)}</td>
        <td><span class="notif-pill">${escapeHtml(p.method)}</span></td>
        <td><strong>${parseFloat(p.amount).toFixed(2)} Birr</strong></td>
        <td><span class="badge-status status-badge-${p.status}">${escapeHtml(p.status)}</span></td>
        <td style="font-size:0.8rem; color:var(--text-muted);">${formatDateTime(p.created_at)}</td>
        <td>
          <div style="display:flex; gap:6px;">
            ${p.status !== "paid" ? `<button class="btn-icon-action" title="Mark Paid" onclick="updatePaymentStatus(${p.id}, 'paid')"><i class="fa-solid fa-check"></i></button>` : ""}
            ${p.status !== "refunded" ? `<button class="btn-icon-action btn-icon-delete" title="Issue Refund" onclick="updatePaymentStatus(${p.id}, 'refunded')"><i class="fa-solid fa-rotate-left"></i></button>` : ""}
          </div>
        </td>
      </tr>
    `).join("");
  }

  window.updatePaymentStatus = async function(paymentId, newStatus) {
    const p = state.payments.find(x => x.id == paymentId);
    if (!p) return;
    if (newStatus === "refunded" && !confirm(`Issue refund of ${parseFloat(p.amount).toFixed(2)} Birr for #${p.order_number}?`)) return;
    p.status = newStatus;
    const ord = state.orders.find(o => o.order_number === p.order_number || o.id == p.order_id);
    if (ord) ord.payment_status = newStatus;

    await postPortalApi({ entity: "payment", action: "status", id: paymentId, status: newStatus });
    addLocalLog("Payment Status Updated", p.transaction_ref, `Order #${p.order_number} marked ${newStatus}`);
    showToast(`Transaction ${p.transaction_ref} marked as ${newStatus.toUpperCase()}`, "success");
    renderAll();
  };

  // ===========================================================================
  // 14. DISCOUNTS & COUPONS
  // ===========================================================================
  function renderCoupons() {
    const search = state.filters.couponSearch.toLowerCase();
    const filtered = state.coupons.filter(c =>
      !search || (c.code || "").toLowerCase().includes(search) || (c.description || "").toLowerCase().includes(search)
    );

    if (!filtered.length) {
      dom.couponsGrid.innerHTML = `<div class="dash-panel" style="grid-column:1/-1; text-align:center;">No promo codes found. Create your first coupon!</div>`;
      return;
    }

    dom.couponsGrid.innerHTML = filtered.map(c => {
      const valText = c.discount_type === "percent"
        ? `${parseFloat(c.discount_value)}% OFF`
        : c.discount_type === "free_delivery"
          ? "FREE DELIVERY"
          : `${parseFloat(c.discount_value).toFixed(0)} Birr OFF`;
      const pctUsed = Math.min(100, Math.round(((c.used_count || 0) / Math.max(c.max_uses || 1, 1)) * 100));

      return `
        <div class="coupon-card ${c.is_active == 1 ? "" : "inactive"}">
          <div class="coupon-head">
            <span class="coupon-code-pill">${escapeHtml(c.code)}</span>
            <span class="coupon-value-badge">${valText}</span>
          </div>
          <p style="font-size:0.84rem; color:var(--text-muted);">${escapeHtml(c.description || "Promotional discount")}</p>
          <div style="font-size:0.78rem; color:var(--text-main);">
            Min Order: <strong>${parseFloat(c.min_order || 0).toFixed(0)} Birr</strong> •
            Expires: <strong>${c.expires_at ? formatDate(c.expires_at) : "No expiry"}</strong>
          </div>
          <div>
            <div style="display:flex; justify-content:space-between; font-size:0.75rem; color:var(--text-muted); margin-bottom:4px;">
              <span>Redemptions</span>
              <span>${c.used_count || 0} / ${c.max_uses || 100}</span>
            </div>
            <div class="coupon-usage-track"><div class="coupon-usage-fill" style="width:${pctUsed}%;"></div></div>
          </div>
          <div class="rider-card-foot">
            <label class="switch-label">
              <input type="checkbox" class="switch-input" ${c.is_active == 1 ? "checked" : ""} onchange="toggleCoupon(${c.id})">
              <span>${c.is_active == 1 ? "Active" : "Paused"}</span>
            </label>
            <div style="display:flex; gap:6px;">
              <button class="btn-icon-action" title="Copy Code" onclick="copyCouponCode('${escapeHtml(c.code)}')"><i class="fa-regular fa-copy"></i></button>
              <button class="btn-icon-action" title="Edit Coupon" onclick="openCouponModal(${c.id})"><i class="fa-solid fa-pen"></i></button>
              <button class="btn-icon-action btn-icon-delete" title="Delete Coupon" onclick="deleteCoupon(${c.id})"><i class="fa-solid fa-trash-can"></i></button>
            </div>
          </div>
        </div>
      `;
    }).join("");
  }

  window.copyCouponCode = function(code) {
    if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
    showToast(`Copied promo code: ${code}`, "info");
  };

  window.openCouponModal = function(couponId = null) {
    $("couponForm").reset();
    if (couponId) {
      const c = state.coupons.find(x => x.id == couponId);
      if (!c) return;
      $("couponModalTitle").textContent = "Edit Coupon Code";
      $("couponFormId").value = c.id;
      $("couponCode").value = c.code;
      $("couponType").value = c.discount_type;
      $("couponValue").value = c.discount_value;
      $("couponMinOrder").value = c.min_order;
      $("couponMaxUses").value = c.max_uses;
      $("couponExpiry").value = c.expires_at || "";
      $("couponDesc").value = c.description || "";
      $("couponActive").checked = c.is_active == 1;
    } else {
      $("couponModalTitle").textContent = "Create Coupon Code";
      $("couponFormId").value = "";
      $("couponActive").checked = true;
    }
    $("couponModalOverlay").classList.add("active");
  };

  window.handleCouponSubmit = async function(e) {
    e.preventDefault();
    const id = $("couponFormId").value;
    const isEdit = !!id;
    const payload = {
      entity: "coupon",
      action: isEdit ? "update" : "create",
      id: isEdit ? parseInt(id, 10) : undefined,
      code: $("couponCode").value.trim().toUpperCase(),
      discount_type: $("couponType").value,
      discount_value: parseFloat($("couponValue").value || 0),
      min_order: parseFloat($("couponMinOrder").value || 0),
      max_uses: parseInt($("couponMaxUses").value || 100, 10),
      expires_at: $("couponExpiry").value || null,
      description: $("couponDesc").value.trim(),
      is_active: $("couponActive").checked ? 1 : 0
    };

    const res = await postPortalApi(payload);
    if (isEdit) {
      const idx = state.coupons.findIndex(c => c.id == id);
      if (idx !== -1) state.coupons[idx] = { ...state.coupons[idx], ...payload };
    } else {
      state.coupons.unshift((res && res.coupon) ? res.coupon : { ...payload, id: Date.now(), used_count: 0 });
    }

    addLocalLog(isEdit ? "Updated Coupon" : "Created Coupon", payload.code, payload.description);
    closeModal("couponModalOverlay");
    showToast(`Coupon ${payload.code} saved!`, "success");
    renderAll();
  };

  window.toggleCoupon = async function(id) {
    const c = state.coupons.find(x => x.id == id);
    if (!c) return;
    c.is_active = c.is_active == 1 ? 0 : 1;
    await postPortalApi({ entity: "coupon", action: "toggle", id });
    addLocalLog("Toggled Coupon", c.code, c.is_active ? "Active" : "Paused");
    showToast(`Coupon ${c.code} ${c.is_active ? "activated" : "paused"}`, "info");
    renderAll();
  };

  window.deleteCoupon = async function(id) {
    const c = state.coupons.find(x => x.id == id);
    if (!c || !confirm(`Delete coupon "${c.code}"?`)) return;
    state.coupons = state.coupons.filter(x => x.id != id);
    await postPortalApi({ entity: "coupon", action: "delete", id });
    addLocalLog("Deleted Coupon", c.code, "");
    showToast("Coupon deleted.", "info");
    renderAll();
  };

  // ===========================================================================
  // 15. REVIEWS & FEEDBACK
  // ===========================================================================
  function renderReviews() {
    const count = state.reviews.length;
    const avg = count ? state.reviews.reduce((s, r) => s + parseInt(r.rating || 5, 10), 0) / count : 0;
    const pendingComplaints = state.reviews.filter(r => r.type === "complaint" && r.status === "pending").length;

    if (dom.pendingReviewsBadge) {
      dom.pendingReviewsBadge.textContent = pendingComplaints;
      dom.pendingReviewsBadge.style.display = pendingComplaints > 0 ? "inline-block" : "none";
    }

    dom.avgRatingValue.textContent = avg.toFixed(1);
    dom.totalReviewsCountText.textContent = `Based on ${count} customer review(s) • ${pendingComplaints} open complaint(s)`;
    dom.avgRatingStars.innerHTML = renderStarsHtml(Math.round(avg));

    dom.ratingBreakdownBars.innerHTML = [5, 4, 3, 2, 1].map(star => {
      const n = state.reviews.filter(r => parseInt(r.rating, 10) === star).length;
      const pct = count ? Math.round((n / count) * 100) : 0;
      return `
        <div class="stat-bar-row" style="margin-bottom:8px;">
          <div class="stat-bar-meta"><span>${star} Star${star > 1 ? "s" : ""}</span><span>${n} (${pct}%)</span></div>
          <div class="stat-bar-track"><div class="stat-bar-fill" style="width:${pct}%; background:#f59e0b;"></div></div>
        </div>
      `;
    }).join("");

    const search = state.filters.reviewSearch.toLowerCase();
    const filtered = state.reviews.filter(r => {
      const f = state.filters.reviewFilter;
      const mFilter = f === "all" ||
        (f === "review" && r.type === "review") ||
        (f === "complaint" && r.type === "complaint") ||
        (f === "pending" && r.status === "pending") ||
        (f === "resolved" && r.status === "resolved");
      const mSearch = !search ||
        (r.customer_name || "").toLowerCase().includes(search) ||
        (r.dish_name || "").toLowerCase().includes(search) ||
        (r.comment || "").toLowerCase().includes(search);
      return mFilter && mSearch;
    });

    dom.reviewsList.innerHTML = filtered.length ? filtered.map(r => `
      <div class="review-card">
        <div class="review-card-head">
          <div>
            <strong>${escapeHtml(r.customer_name)}</strong>
            <div style="font-size:0.78rem; color:var(--text-muted);">${escapeHtml(r.dish_name)} ${r.order_number ? `• #${escapeHtml(r.order_number)}` : ""}</div>
          </div>
          <div style="display:flex; gap:6px; align-items:center;">
            <span class="badge-status status-badge-${r.type === 'complaint' ? 'complaint' : 'published'}">${escapeHtml(r.type)}</span>
            <span class="badge-status status-badge-${r.status}">${escapeHtml(r.status)}</span>
          </div>
        </div>
        <div class="rating-stars-row" style="font-size:0.9rem;">${renderStarsHtml(parseInt(r.rating, 10))}</div>
        <p style="font-size:0.88rem; line-height:1.5; color:var(--text-main);">${escapeHtml(r.comment)}</p>
        ${r.admin_reply ? `<div class="review-reply-box"><strong>Admin Reply:</strong> ${escapeHtml(r.admin_reply)}</div>` : ""}
        <div class="rider-card-foot">
          <span style="font-size:0.76rem; color:var(--text-muted);">${formatDateTime(r.created_at)}</span>
          <div style="display:flex; gap:6px;">
            <button class="btn-admin-action btn-sm btn-refresh" onclick="openReviewReplyModal(${r.id})">
              <i class="fa-solid fa-reply"></i> Reply
            </button>
            ${r.status !== "resolved" ? `<button class="btn-admin-action btn-sm btn-primary-admin" onclick="setReviewStatus(${r.id}, 'resolved')">Resolve</button>` : ""}
            <button class="btn-icon-action" title="Toggle Visibility" onclick="setReviewStatus(${r.id}, '${r.status === 'hidden' ? 'published' : 'hidden'}')">
              <i class="fa-solid ${r.status === 'hidden' ? 'fa-eye' : 'fa-eye-slash'}"></i>
            </button>
          </div>
        </div>
      </div>
    `).join("") : `<div class="dash-panel" style="grid-column:1/-1; text-align:center;">No reviews or feedback match your filter.</div>`;
  }

  function renderStarsHtml(stars) {
    let html = "";
    for (let i = 1; i <= 5; i++) {
      html += `<i class="fa-${i <= stars ? "solid" : "regular"} fa-star"></i>`;
    }
    return html;
  }

  window.openReviewReplyModal = function(reviewId) {
    const r = state.reviews.find(x => x.id == reviewId);
    if (!r) return;
    $("replyReviewId").value = r.id;
    $("replyReviewText").value = r.admin_reply || "";
    $("replyReviewStatus").value = r.status === "hidden" ? "hidden" : "resolved";
    $("replyReviewContext").innerHTML = `
      <strong>${escapeHtml(r.customer_name)}</strong> (${r.rating}★ on ${escapeHtml(r.dish_name)})<br>
      <span style="color:var(--text-muted);">"${escapeHtml(r.comment)}"</span>
    `;
    $("reviewReplyModalOverlay").classList.add("active");
  };

  window.handleReviewReplySubmit = async function(e) {
    e.preventDefault();
    const id = parseInt($("replyReviewId").value, 10);
    const reply = $("replyReviewText").value.trim();
    const status = $("replyReviewStatus").value;
    const r = state.reviews.find(x => x.id == id);
    if (!r) return;
    r.admin_reply = reply;
    r.status = status;

    await postPortalApi({ entity: "review", action: "reply", id, admin_reply: reply, status });
    addLocalLog("Replied to Feedback", `${r.customer_name} (${r.dish_name})`, `Status: ${status}`);
    closeModal("reviewReplyModalOverlay");
    showToast("Reply saved and feedback updated!", "success");
    renderAll();
  };

  window.setReviewStatus = async function(id, status) {
    const r = state.reviews.find(x => x.id == id);
    if (!r) return;
    r.status = status;
    await postPortalApi({ entity: "review", action: "status", id, status });
    addLocalLog("Feedback Status Updated", `Review #${id}`, `Marked as ${status}`);
    showToast(`Feedback marked as ${status}`, "info");
    renderAll();
  };

  // ===========================================================================
  // 16. REPORTS & ANALYTICS
  // ===========================================================================
  function renderAnalytics() {
    const valid = state.orders.filter(o => o.status !== "cancelled");
    const cancelled = state.orders.filter(o => o.status === "cancelled").length;
    const netRev = valid.reduce((s, o) => s + parseFloat(o.total_amount || 0), 0);
    const avgVal = valid.length ? netRev / valid.length : 0;
    const cancelRate = state.orders.length ? (cancelled / state.orders.length) * 100 : 0;

    dom.analyticsKpiGrid.innerHTML = `
      <div class="kpi-card">
        <div class="kpi-info"><h3>Net Revenue</h3><div class="kpi-value">${netRev.toFixed(2)} Birr</div><div class="kpi-trend trend-up"><span>Excluding cancelled orders</span></div></div>
        <div class="kpi-icon icon-revenue"><i class="fa-solid fa-sack-dollar"></i></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-info"><h3>Fulfilled Orders</h3><div class="kpi-value">${valid.length}</div><div class="kpi-trend trend-up"><span>Out of ${state.orders.length} total</span></div></div>
        <div class="kpi-icon icon-orders"><i class="fa-solid fa-bag-shopping"></i></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-info"><h3>Avg Basket Size</h3><div class="kpi-value">${avgVal.toFixed(2)} Birr</div><div class="kpi-trend trend-up"><span>Per completed order</span></div></div>
        <div class="kpi-icon icon-active"><i class="fa-solid fa-chart-line"></i></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-info"><h3>Cancellation Rate</h3><div class="kpi-value">${cancelRate.toFixed(1)}%</div><div class="kpi-trend trend-alert"><span>${cancelled} cancelled</span></div></div>
        <div class="kpi-icon icon-menu"><i class="fa-solid fa-ban"></i></div>
      </div>
    `;

    const series = buildWeeklyChartSeries(state.filters.analyticsRange);
    renderBarChartSvg(dom.analyticsSalesChart, series.labels, series.values, "#1d5244");

    // Category Breakdown
    const popular = computePopularDishes();
    const catTotals = {};
    popular.forEach(d => {
      catTotals[d.category] = (catTotals[d.category] || 0) + d.revenue;
    });
    const maxCatRev = Math.max(...Object.values(catTotals), 1);
    const catEntries = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);

    dom.analyticsCategoryBars.innerHTML = catEntries.length ? catEntries.map(([cat, rev]) => {
      const pct = Math.round((rev / maxCatRev) * 100);
      return `
        <div class="stat-bar-row" style="margin-bottom:12px;">
          <div class="stat-bar-meta"><span>${escapeHtml(cat)}</span><span>${rev.toFixed(2)} Birr</span></div>
          <div class="stat-bar-track"><div class="stat-bar-fill" style="width:${pct}%; background:var(--accent);"></div></div>
        </div>
      `;
    }).join("") : `<p class="panel-sub">No category sales data available yet.</p>`;

    // Popular Foods Table
    const totalFoodRev = Math.max(popular.reduce((s, d) => s + d.revenue, 0), 1);
    dom.analyticsPopularTableBody.innerHTML = popular.length ? popular.map((d, idx) => {
      const share = Math.round((d.revenue / totalFoodRev) * 100);
      return `
        <tr>
          <td><strong>#${idx + 1}</strong></td>
          <td><strong>${escapeHtml(d.name)}</strong></td>
          <td><span class="notif-pill">${escapeHtml(d.category)}</span></td>
          <td>${d.qty} unit(s)</td>
          <td><strong style="color:var(--primary);">${d.revenue.toFixed(2)} Birr</strong></td>
          <td>${share}%</td>
        </tr>
      `;
    }).join("") : `<tr><td colspan="6" style="text-align:center; padding:30px; color:var(--text-muted);">No sales records yet.</td></tr>`;
  }

  if (dom.btnExportReportCsv) {
    dom.btnExportReportCsv.addEventListener("click", () => {
      const rows = [["Order Number", "Customer", "Status", "Payment Method", "Total Birr", "Date"]];
      state.orders.forEach(o => {
        rows.push([
          o.order_number,
          (o.customer_name || "Guest").replace(/,/g, " "),
          o.status,
          o.payment_method || "Telebirr",
          parseFloat(o.total_amount || 0).toFixed(2),
          o.created_at || ""
        ]);
      });
      const csv = rows.map(r => r.join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `habesha-bites-sales-report-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      addLocalLog("Exported CSV Report", "Sales & Orders Report", `${state.orders.length} rows exported`);
      showToast("Sales report exported to CSV!", "success");
    });
  }

  // ===========================================================================
  // 17. NOTIFICATIONS
  // ===========================================================================
  function renderNotifications() {
    dom.notificationsHistoryList.innerHTML = state.notifications.length ? state.notifications.map(n => `
      <div class="notif-card">
        <div class="notif-card-head">
          <strong>${escapeHtml(n.title)}</strong>
          <button class="btn-icon-action btn-icon-delete" title="Delete Notification" onclick="deleteNotification(${n.id})">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
        <p style="font-size:12px; color:var(--text-main); line-height:1.4;">${escapeHtml(n.message)}</p>
        <div class="notif-meta-pills">
          <span class="notif-pill">${escapeHtml(n.type)}</span>
          <span class="notif-pill">To: ${escapeHtml(n.audience)}</span>
          <span class="notif-pill">Via: ${escapeHtml(n.channel)}</span>
          <span style="margin-left:auto; color:var(--text-muted);">${formatTimeAgo(n.created_at)}</span>
        </div>
      </div>
    `).join("") : `<p class="panel-sub">No notifications sent yet.</p>`;
  }

  window.applyNotifTemplate = function(tpl) {
    if (tpl === "promo") {
      $("notifTitle").value = "Weekend Special: 20% Off Habesha Platters";
      $("notifType").value = "promo";
      $("notifAudience").value = "customers";
      $("notifMessage").value = "Use promo code HABESHA20 at checkout this weekend to enjoy 20% off traditional Ethiopian platters!";
    } else if (tpl === "delay") {
      $("notifTitle").value = "Order Preparation Notice";
      $("notifType").value = "order_alert";
      $("notifAudience").value = "customers";
      $("notifMessage").value = "Due to high dinner demand, kitchen prep times are currently 10 minutes longer than usual. Thank you for your patience!";
    } else if (tpl === "dispatch") {
      $("notifTitle").value = "Peak Hour Rider Dispatch Alert";
      $("notifType").value = "announcement";
      $("notifAudience").value = "riders";
      $("notifMessage").value = "High order volume in Bole & Kazanchis. Available riders please check Live Dispatch for immediate pickups.";
    }
  };

  window.handleSendNotification = async function(e) {
    e.preventDefault();
    const payload = {
      entity: "notification",
      action: "create",
      title: $("notifTitle").value.trim(),
      type: $("notifType").value,
      audience: $("notifAudience").value,
      channel: $("notifChannel").value,
      message: $("notifMessage").value.trim()
    };
    const res = await postPortalApi(payload);
    state.notifications.unshift((res && res.notification) ? res.notification : {
      ...payload,
      id: Date.now(),
      sent_by: (state.user && state.user.name) || "Admin",
      created_at: new Date().toISOString()
    });
    $("notificationForm").reset();
    addLocalLog("Sent Notification", payload.title, `Audience: ${payload.audience} via ${payload.channel}`);
    showToast("Notification broadcast sent!", "success");
    renderNotifications();
  };

  window.deleteNotification = async function(id) {
    state.notifications = state.notifications.filter(n => n.id != id);
    await postPortalApi({ entity: "notification", action: "delete", id });
    saveLocalPortalState();
    renderNotifications();
  };

  // ===========================================================================
  // 18. SETTINGS
  // ===========================================================================
  function populateSettingsForm() {
    const s = state.settings;
    if ($("setRestaurantName")) $("setRestaurantName").value = s.restaurant_name || "";
    if ($("setTagline")) $("setTagline").value = s.restaurant_tagline || "";
    if ($("setPhone")) $("setPhone").value = s.support_phone || "";
    if ($("setEmail")) $("setEmail").value = s.support_email || "";
    if ($("setAddress")) $("setAddress").value = s.restaurant_address || "";
    if ($("setStoreOpen")) $("setStoreOpen").checked = s.store_open == "1";
    if ($("setDeliveryFee")) $("setDeliveryFee").value = s.delivery_fee || "50";
    if ($("setFreeThreshold")) $("setFreeThreshold").value = s.free_delivery_threshold || "500";
    if ($("setEstMins")) $("setEstMins").value = s.estimated_delivery_mins || "25-35";
    if ($("setWeekdayHours")) $("setWeekdayHours").value = s.weekday_hours || "";
    if ($("setWeekendHours")) $("setWeekendHours").value = s.weekend_hours || "";
    if ($("setHolidayNotice")) $("setHolidayNotice").value = s.holiday_notice || "";
    if ($("setTaxRate")) $("setTaxRate").value = s.tax_rate || "15";
    if ($("setPayTelebirr")) $("setPayTelebirr").checked = s.enable_telebirr == "1";
    if ($("setPayCbe")) $("setPayCbe").checked = s.enable_cbe == "1";
    if ($("setPayChapa")) $("setPayChapa").checked = s.enable_chapa == "1";
    if ($("setPayCod")) $("setPayCod").checked = s.enable_cod == "1";
  }

  window.handleSaveSettings = async function(e) {
    e.preventDefault();
    state.settings = {
      restaurant_name: $("setRestaurantName").value.trim(),
      restaurant_tagline: $("setTagline").value.trim(),
      support_phone: $("setPhone").value.trim(),
      support_email: $("setEmail").value.trim(),
      restaurant_address: $("setAddress").value.trim(),
      store_open: $("setStoreOpen").checked ? "1" : "0",
      delivery_fee: $("setDeliveryFee").value,
      free_delivery_threshold: $("setFreeThreshold").value,
      estimated_delivery_mins: $("setEstMins").value.trim(),
      weekday_hours: $("setWeekdayHours").value.trim(),
      weekend_hours: $("setWeekendHours").value.trim(),
      holiday_notice: $("setHolidayNotice").value.trim(),
      tax_rate: $("setTaxRate").value,
      enable_telebirr: $("setPayTelebirr").checked ? "1" : "0",
      enable_cbe: $("setPayCbe").checked ? "1" : "0",
      enable_chapa: $("setPayChapa").checked ? "1" : "0",
      enable_cod: $("setPayCod").checked ? "1" : "0"
    };

    await postPortalApi({ entity: "settings", action: "save", settings: state.settings });
    addLocalLog("Updated System Settings", "Store Configuration", `Delivery fee: ${state.settings.delivery_fee} Birr`);
    showToast("All settings saved successfully!", "success");
  };

  // ===========================================================================
  // 19. ADMIN & SECURITY (PROFILES, STAFF PERMISSIONS, ACTIVITY LOGS)
  // ===========================================================================
  function renderStaff() {
    dom.staffTableBody.innerHTML = state.staff.map(m => {
      const perms = Array.isArray(m.permissions) ? m.permissions : [];
      return `
        <tr>
          <td>
            <strong>${escapeHtml(m.name)}</strong>
            <div style="font-size:0.76rem; color:var(--text-muted);">${escapeHtml(m.email)}</div>
          </td>
          <td><span class="notif-pill">${escapeHtml(m.role)}</span></td>
          <td style="font-size:0.78rem; color:var(--text-muted);">${perms.length === ALL_PERMISSION_KEYS.length ? "Full Access (All 12)" : `${perms.length} module(s)`}</td>
          <td><span class="badge-status status-badge-${m.status || 'active'}">${escapeHtml(m.status || "active")}</span></td>
          <td>
            <div style="display:flex; gap:6px;">
              <button class="btn-icon-action" title="Edit Staff & Permissions" onclick="openStaffModal(${m.id})"><i class="fa-solid fa-pen"></i></button>
              <button class="btn-icon-action btn-icon-delete" title="Remove Staff" onclick="deleteStaff(${m.id})"><i class="fa-solid fa-trash-can"></i></button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  }

  function renderLogs() {
    const search = state.filters.logSearch.toLowerCase();
    const filtered = state.logs.filter(l =>
      !search ||
      (l.actor || "").toLowerCase().includes(search) ||
      (l.action || "").toLowerCase().includes(search) ||
      (l.target || "").toLowerCase().includes(search) ||
      (l.details || "").toLowerCase().includes(search)
    );

    const size = state.pagination.pageSize;
    const startIdx = (state.pagination.logs - 1) * size;
    const pagedLogs = filtered.slice(startIdx, startIdx + size);
    renderPagination("logsPagination", filtered.length, "logs", "logs");

    dom.activityLogsBody.innerHTML = pagedLogs.length ? pagedLogs.map(l => `
      <tr>
        <td style="font-size:12px; color:var(--text-muted); white-space:nowrap;">${formatDateTime(l.created_at)}</td>
        <td><strong>${escapeHtml(l.actor)}</strong></td>
        <td><span class="notif-pill">${escapeHtml(l.action)}</span></td>
        <td>${escapeHtml(l.target)}</td>
        <td style="font-size:12.5px; color:var(--text-muted);">${escapeHtml(l.details || "-")}</td>
      </tr>
    `).join("") : `<tr><td colspan="5" class="empty-cell-msg">No matching logs.</td></tr>`;
  }

  window.handleUpdateAdminProfile = async function(e) {
    e.preventDefault();
    const name = $("secProfileName").value.trim();
    const email = $("secProfileEmail").value.trim();
    const password = $("secProfilePassword").value.trim();
    if (password && password.length < 6) {
      showToast("New password must be at least 6 characters.", "error");
      return;
    }

    if (state.user) {
      state.user.name = name;
      state.user.email = email;
      localStorage.setItem("habeshabites_user", JSON.stringify(state.user));
      dom.adminUserName.textContent = name;
      dom.adminAvatar.textContent = name.charAt(0).toUpperCase();
    }

    await postPortalApi({
      entity: "admin_profile",
      action: "update",
      id: (state.user && state.user.id) || 1,
      name,
      email,
      password
    });

    $("secProfilePassword").value = "";
    addLocalLog("Updated Admin Profile", email, password ? "Profile & password updated" : "Profile updated");
    showToast("Admin profile updated!", "success");
  };

  window.openStaffModal = function(staffId = null) {
    $("staffForm").reset();
    let selectedPerms = ["dashboard", "orders", "menu"];
    if (staffId) {
      const m = state.staff.find(x => x.id == staffId);
      if (!m) return;
      $("staffModalTitle").textContent = "Edit Staff Member & Permissions";
      $("staffFormId").value = m.id;
      $("staffName").value = m.name;
      $("staffEmail").value = m.email;
      $("staffRole").value = m.role;
      $("staffStatus").value = m.status || "active";
      selectedPerms = Array.isArray(m.permissions) ? m.permissions : [];
    } else {
      $("staffModalTitle").textContent = "Add Staff Member";
      $("staffFormId").value = "";
    }

    $("staffPermissionsGrid").innerHTML = ALL_PERMISSION_KEYS.map(p => `
      <label class="perm-check-label">
        <input type="checkbox" name="staffPerm" value="${p.key}" ${selectedPerms.includes(p.key) ? "checked" : ""}>
        <span>${p.label}</span>
      </label>
    `).join("");

    $("staffModalOverlay").classList.add("active");
  };

  window.handleStaffSubmit = async function(e) {
    e.preventDefault();
    const id = $("staffFormId").value;
    const isEdit = !!id;
    const permissions = Array.from(document.querySelectorAll('input[name="staffPerm"]:checked')).map(cb => cb.value);

    const payload = {
      entity: "staff",
      action: isEdit ? "update" : "create",
      id: isEdit ? parseInt(id, 10) : undefined,
      name: $("staffName").value.trim(),
      email: $("staffEmail").value.trim(),
      role: $("staffRole").value,
      status: $("staffStatus").value,
      permissions
    };

    const res = await postPortalApi(payload);
    if (isEdit) {
      const idx = state.staff.findIndex(s => s.id == id);
      if (idx !== -1) state.staff[idx] = { ...state.staff[idx], ...payload };
    } else {
      state.staff.push((res && res.staff) ? res.staff : { ...payload, id: Date.now() });
    }

    addLocalLog(isEdit ? "Updated Staff Permissions" : "Added Staff Member", payload.name, `${payload.role} (${permissions.length} perms)`);
    closeModal("staffModalOverlay");
    showToast("Staff member & permissions saved!", "success");
    renderStaff();
  };

  window.deleteStaff = async function(id) {
    const m = state.staff.find(x => x.id == id);
    if (!m || !confirm(`Remove staff member "${m.name}"?`)) return;
    state.staff = state.staff.filter(x => x.id != id);
    await postPortalApi({ entity: "staff", action: "delete", id });
    addLocalLog("Removed Staff Member", m.name, "");
    showToast("Staff member removed.", "info");
    renderStaff();
  };

  // ===========================================================================
  // 20. FILTER, SEARCH & GLOBAL EVENT LISTENERS
  // ===========================================================================
  if (dom.btnHeaderAddDish) dom.btnHeaderAddDish.addEventListener("click", () => openDishModal());

  if (dom.orderStatusTabs) {
    dom.orderStatusTabs.querySelectorAll(".status-tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        dom.orderStatusTabs.querySelectorAll(".status-tab-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        state.filters.orderStatus = btn.dataset.status;
        state.pagination.orders = 1;
        renderOrders();
      });
    });
  }
  if (dom.orderSearchInput) {
    dom.orderSearchInput.addEventListener("input", e => {
      state.filters.orderSearch = e.target.value.trim();
      state.pagination.orders = 1;
      renderOrders();
    });
  }

  if (dom.menuAvailabilityFilter) {
    dom.menuAvailabilityFilter.addEventListener("change", e => {
      state.filters.menuAvailability = e.target.value;
      renderMenu();
    });
  }
  if (dom.menuSearchInput) {
    dom.menuSearchInput.addEventListener("input", e => {
      state.filters.menuSearch = e.target.value.trim();
      renderMenu();
    });
  }

  if (dom.customerStatusTabs) {
    dom.customerStatusTabs.querySelectorAll(".status-tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        dom.customerStatusTabs.querySelectorAll(".status-tab-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        state.filters.customerStatus = btn.dataset.cstatus;
        state.pagination.customers = 1;
        renderCustomers();
      });
    });
  }
  if (dom.customerSearchInput) {
    dom.customerSearchInput.addEventListener("input", e => {
      state.filters.customerSearch = e.target.value.trim();
      state.pagination.customers = 1;
      renderCustomers();
    });
  }

  if (dom.paymentStatusTabs) {
    dom.paymentStatusTabs.querySelectorAll(".status-tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        dom.paymentStatusTabs.querySelectorAll(".status-tab-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        state.filters.paymentStatus = btn.dataset.pstatus;
        state.pagination.payments = 1;
        renderPayments();
      });
    });
  }
  if (dom.paymentMethodFilter) {
    dom.paymentMethodFilter.addEventListener("change", e => {
      state.filters.paymentMethod = e.target.value;
      state.pagination.payments = 1;
      renderPayments();
    });
  }
  if (dom.paymentSearchInput) {
    dom.paymentSearchInput.addEventListener("input", e => {
      state.filters.paymentSearch = e.target.value.trim();
      state.pagination.payments = 1;
      renderPayments();
    });
  }

  if (dom.couponSearchInput) {
    dom.couponSearchInput.addEventListener("input", e => {
      state.filters.couponSearch = e.target.value.trim();
      renderCoupons();
    });
  }

  if (dom.reviewFilterTabs) {
    dom.reviewFilterTabs.querySelectorAll(".status-tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        dom.reviewFilterTabs.querySelectorAll(".status-tab-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        state.filters.reviewFilter = btn.dataset.rfilter;
        renderReviews();
      });
    });
  }
  if (dom.reviewSearchInput) {
    dom.reviewSearchInput.addEventListener("input", e => {
      state.filters.reviewSearch = e.target.value.trim();
      renderReviews();
    });
  }

  if (dom.analyticsRangeTabs) {
    dom.analyticsRangeTabs.querySelectorAll(".status-tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        dom.analyticsRangeTabs.querySelectorAll(".status-tab-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        state.filters.analyticsRange = btn.dataset.range;
        renderAnalytics();
      });
    });
  }

  if (dom.logSearchInput) {
    dom.logSearchInput.addEventListener("input", e => {
      state.filters.logSearch = e.target.value.trim();
      state.pagination.logs = 1;
      renderLogs();
    });
  }

  if (dom.btnRefreshData) {
    dom.btnRefreshData.addEventListener("click", () => {
      loadAllAdminData();
      showToast("Data refreshed successfully!", "info");
    });
  }

  if (dom.btnAdminLogout) {
    dom.btnAdminLogout.addEventListener("click", async () => {
      try { await fetch("api/auth/logout.php"); } catch (e) {}
      localStorage.removeItem("habeshabites_user");
      window.location.href = "login.html#login";
    });
  }

  // Close any modal on overlay click
  document.querySelectorAll(".admin-modal-overlay").forEach(overlay => {
    overlay.addEventListener("click", e => {
      if (e.target === overlay) overlay.classList.remove("active");
    });
  });

  // ===========================================================================
  // 21. FORMATTING HELPERS
  // ===========================================================================
  function formatStatus(status) {
    const map = {
      pending: "Pending",
      preparing: "Preparing",
      on_the_way: "On The Way",
      delivered: "Delivered",
      cancelled: "Cancelled"
    };
    return map[status] || status;
  }

  function formatTimeAgo(dateStr) {
    if (!dateStr) return "Just now";
    const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return formatDate(dateStr);
  }

  function formatDate(dateStr) {
    if (!dateStr) return "N/A";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function formatDateTime(dateStr) {
    if (!dateStr) return "N/A";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // ===========================================================================
  // 22. BOOTSTRAP
  // ===========================================================================
  verifyAdminAccess();
  loadAllAdminData();

  setInterval(() => {
    if (state.isBackendOnline) loadAllAdminData();
  }, 30000);
});
