const STORAGE_KEY = "befound_csb_reports_v1";
const ADMIN_SESSION_KEY = "befound_csb_admin_logged_in";

const SAMPLE_REPORTS = [
  {
    report_id: "CSB-1001",
    report_type: "Found",
    item_name: "Aquaflask 32oz (Matte Navy)",
    category: "Tumbler / Bottle",
    description: "Insulated stainless steel tumbler with black rubber boot found on a study table.",
    date: "2026-11-24",
    general_location: "SDA Campus - 9th Floor Lounge",
    status: "Open",
    private_detail: "Has a small Star Wars sticker on the bottom base.",
    submitted_by: "M. Reyes"
  },
  {
    report_id: "CSB-1002",
    report_type: "Lost",
    item_name: "Benilde ID Lace & Card Holder",
    category: "ID / Cards",
    description: "Green Benilde lanyard with a clear vertical card holder containing a beep card.",
    date: "2026-11-25",
    general_location: "Taft Campus - Greenway Square",
    status: "Open",
    private_detail: "Beep card has a metallic gold sticker on the back.",
    submitted_by: "A. Cruz"
  },
  {
    report_id: "CSB-1003",
    report_type: "Found",
    item_name: "Casio Scientific Calculator fx-991EX",
    category: "Electronics",
    description: "Black scientific calculator with slide-on hard case left after afternoon class.",
    date: "2026-11-25",
    general_location: "AKIC Campus - Room 402",
    status: "Matched",
    private_detail: "Initials 'K.L.' written inside the battery cover.",
    submitted_by: "Staff Desk"
  },
  {
    report_id: "CSB-1004",
    report_type: "Lost",
    item_name: "Fibrella Automatic Umbrella (Dark Gray)",
    category: "Umbrella / Clothing",
    description: "Foldable dark gray umbrella with silver push-button handle.",
    date: "2026-11-23",
    general_location: "Atrium Campus - Study Hall",
    status: "Open",
    private_detail: "Wrist strap is slightly frayed with a small red thread tied on.",
    submitted_by: "Anonymous"
  },
  {
    report_id: "CSB-1005",
    report_type: "Found",
    item_name: "Hardbound Sketchbook & Pencil Case",
    category: "Books / Stationery",
    description: "A5 black sketchbook with elastic band and a canvas pouch containing Micron pens.",
    date: "2026-11-22",
    general_location: "SDA Campus - Cafeteria",
    status: "Claimed",
    private_detail: "First page has a watercolor study of a koi fish.",
    submitted_by: "D. Lim"
  },
  {
    report_id: "CSB-1006",
    report_type: "Found",
    item_name: "Logitech Wireless Mouse (White)",
    category: "Electronics",
    description: "Compact white wireless mouse found beside desktop workstation.",
    date: "2026-11-26",
    general_location: "Taft Campus - Learning Commons / Library",
    status: "Pending Review",
    private_detail: "USB receiver is stored inside the bottom compartment.",
    submitted_by: "C. Navarro"
  }
];

let reports = [];
let currentTypeFilter = "All";

// Initialize App
document.addEventListener("DOMContentLoaded", () => {
  loadReports();
  setupNavigation();
  setupHeroSearch();
  setupBrowseFilters();
  setupReportForm();
  setupAdmin();
  setupModal();
  renderAll();
});

function loadReports() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    reports = JSON.parse(saved);
  } else {
    reports = [...SAMPLE_REPORTS];
    saveReports();
  }
}

function saveReports() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
}

// Escape HTML to prevent XSS
function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Navigation Routing
function setupNavigation() {
  const navMenu = document.getElementById("navMenu");
  const menuToggle = document.getElementById("menuToggle");

  menuToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  document.querySelectorAll("[data-nav]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      const target = el.getAttribute("data-nav");
      switchView(target);
      navMenu.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

function switchView(viewName) {
  document.querySelectorAll(".view").forEach((v) => {
    v.hidden = true;
    v.classList.remove("active");
  });

  const activeView = document.getElementById(`view-${viewName}`);
  if (activeView) {
    activeView.hidden = false;
    activeView.classList.add("active");
  }

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.toggle("active", link.getAttribute("data-nav") === viewName);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
  renderAll();
}

// Render Everything
function renderAll() {
  renderHomeStats();
  renderRecentListings();
  renderBrowseListings();
  renderAdminTable();
}

function getApprovedReports() {
  return reports.filter((r) => r.status !== "Pending Review");
}

function renderHomeStats() {
  const approved = getApprovedReports();
  const openCount = approved.filter((r) => r.status === "Open").length;
  const foundCount = approved.filter((r) => r.report_type === "Found").length;
  const claimedCount = approved.filter((r) => r.status === "Claimed").length;

  document.getElementById("homeStats").innerHTML = `
    <div class="stat-box">
      <span class="stat-num">${openCount}</span>
      <span class="stat-label">Active Open Reports</span>
    </div>
    <div class="stat-box">
      <span class="stat-num">${foundCount}</span>
      <span class="stat-label">Found Items Logged</span>
    </div>
    <div class="stat-box">
      <span class="stat-num">${claimedCount}</span>
      <span class="stat-label">Items Returned</span>
    </div>
  `;
}

function createItemCardHTML(item) {
  const typeClass = item.report_type === "Lost" ? "badge-lost" : "badge-found";
  const statusClass = item.status === "Claimed" ? "badge-claimed" : "badge-status";

  return `
    <article class="card item-card">
      <div>
        <div class="card-badges">
          <span class="badge ${typeClass}">${escapeHTML(item.report_type)}</span>
          <span class="badge ${statusClass}">${escapeHTML(item.status)}</span>
        </div>
        <h3 class="item-title">${escapeHTML(item.item_name)}</h3>
        <p class="item-meta">
          <strong>${escapeHTML(item.category)}</strong> &bull; ${escapeHTML(item.date)}<br/>
          📍 ${escapeHTML(item.general_location)}
        </p>
        <p class="item-desc">${escapeHTML(item.description)}</p>
      </div>
      <div class="card-footer">
        <span>ID: ${escapeHTML(item.report_id)}</span>
        <button class="btn btn-outline btn-sm" onclick="openItemModal('${escapeHTML(item.report_id)}')">View Details</button>
      </div>
    </article>
  `;
}

function renderRecentListings() {
  const recent = getApprovedReports().slice(0, 3);
  const grid = document.getElementById("recentListingsGrid");
  grid.innerHTML = recent.map(createItemCardHTML).join("");
}

// Hero Search -> Browse
function setupHeroSearch() {
  document.getElementById("heroSearchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const query = document.getElementById("heroSearchInput").value.trim();
    document.getElementById("browseSearch").value = query;
    switchView("browse");
  });
}

// Browse Filtering
function setupBrowseFilters() {
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentTypeFilter = btn.getAttribute("data-type");
      renderBrowseListings();
    });
  });

  document.getElementById("browseSearch").addEventListener("input", renderBrowseListings);
  document.getElementById("browseCategory").addEventListener("change", renderBrowseListings);
  document.getElementById("browseStatus").addEventListener("change", renderBrowseListings);

  document.getElementById("resetFiltersBtn").addEventListener("click", () => {
    currentTypeFilter = "All";
    document.querySelectorAll(".tab-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-type") === "All");
    });
    document.getElementById("browseSearch").value = "";
    document.getElementById("browseCategory").value = "All";
    document.getElementById("browseStatus").value = "All";
    renderBrowseListings();
  });
}

function renderBrowseListings() {
  const keyword = document.getElementById("browseSearch").value.trim().toLowerCase();
  const category = document.getElementById("browseCategory").value;
  const status = document.getElementById("browseStatus").value;

  const filtered = getApprovedReports().filter((item) => {
    const matchesType = currentTypeFilter === "All" || item.report_type === currentTypeFilter;
    const matchesCat = category === "All" || item.category === category;
    const matchesStatus = status === "All" || item.status === status;
    const matchesKeyword =
      !keyword ||
      item.item_name.toLowerCase().includes(keyword) ||
      item.description.toLowerCase().includes(keyword) ||
      item.general_location.toLowerCase().includes(keyword) ||
      item.report_id.toLowerCase().includes(keyword);

    return matchesType && matchesCat && matchesStatus && matchesKeyword;
  });

  document.getElementById("resultsCount").textContent = `Showing ${filtered.length} approved report(s)`;

  const grid = document.getElementById("browseListingsGrid");
  if (filtered.length === 0) {
    grid.innerHTML = `<div class="card"><p class="muted">No matching items found. Try clearing your filters or submitting a new report.</p></div>`;
  } else {
    grid.innerHTML = filtered.map(createItemCardHTML).join("");
  }
}

// Report Submission & Privacy Guardrails
function setupReportForm() {
  const form = document.getElementById("reportForm");
  const alertBox = document.getElementById("reportAlert");

  // Default date to today
  document.getElementById("itemDate").valueAsDate = new Date();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    alertBox.hidden = true;

    const type = document.getElementById("reportType").value;
    const category = document.getElementById("itemCategory").value;
    const name = document.getElementById("itemName").value.trim();
    const date = document.getElementById("itemDate").value;
    const location = document.getElementById("itemLocation").value.trim();
    const description = document.getElementById("itemDescription").value.trim();
    const privateDetail = document.getElementById("privateDetail").value.trim();
    const reporter = document.getElementById("reporterName").value.trim() || "Anonymous";

    if (!type || !category || !name || !date || !location || !description || !privateDetail) {
      showAlert(alertBox, "Please complete all required fields marked with *.", "error");
      return;
    }

    // Privacy check: block 8-digit CSB ID numbers or 10-11 digit phone numbers in public fields
    const publicText = `${name} ${location} ${description}`;
    const sensitivePattern = /\d{8,11}/;
    if (sensitivePattern.test(publicText)) {
      showAlert(
        alertBox,
        "Privacy Protection: Please remove 8-digit student numbers or phone numbers from public fields.",
        "error"
      );
      return;
    }

    const newId = `CSB-${1001 + reports.length}`;
    const newReport = {
      report_id: newId,
      report_type: type,
      item_name: name,
      category: category,
      description: description,
      date: date,
      general_location: location,
      status: "Pending Review",
      private_detail: privateDetail,
      submitted_by: reporter
    };

    reports.unshift(newReport);
    saveReports();
    form.reset();
    document.getElementById("itemDate").valueAsDate = new Date();

    showAlert(
      alertBox,
      `Report ${newId} submitted! It is now Pending Review by an authorized administrator before appearing publicly.`,
      "success"
    );
    renderAll();
  });
}

function showAlert(el, message, type) {
  el.textContent = message;
  el.className = `alert ${type === "error" ? "alert-error" : "alert-success"}`;
  el.hidden = false;
}

// Item Details Modal
function setupModal() {
  const modal = document.getElementById("itemModal");
  document.getElementById("modalCloseBtn").addEventListener("click", () => (modal.hidden = true));
  document.getElementById("modalBackdrop").addEventListener("click", () => (modal.hidden = true));
}

window.openItemModal = function (reportId) {
  const item = reports.find((r) => r.report_id === reportId);
  if (!item) return;

  const modalBody = document.getElementById("modalBody");
  modalBody.innerHTML = `
    <span class="badge ${item.report_type === "Lost" ? "badge-lost" : "badge-found"}">${escapeHTML(item.report_type)}</span>
    <span class="badge badge-status">${escapeHTML(item.status)}</span>
    <h2 id="modalTitle" style="color: var(--navy); margin: 10px 0 6px;">${escapeHTML(item.item_name)}</h2>
    <p class="muted" style="margin-bottom: 14px;">Report ID: <strong>${escapeHTML(item.report_id)}</strong> &bull; Posted by ${escapeHTML(item.submitted_by)}</p>
    <p><strong>Category:</strong> ${escapeHTML(item.category)}</p>
    <p><strong>Date:</strong> ${escapeHTML(item.date)}</p>
    <p><strong>General Location:</strong> ${escapeHTML(item.general_location)}</p>
    <p style="margin-top: 10px;"><strong>Description:</strong><br/>${escapeHTML(item.description)}</p>
    <div style="background: var(--light-blue); padding: 12px; border-radius: 6px; margin-top: 16px; font-size: 0.9rem;">
      <strong>How to Claim or Report a Match:</strong><br/>
      Visit the nearest CSB Campus Security / Lost &amp; Found Desk with your Benilde ID and reference <strong>${escapeHTML(item.report_id)}</strong>. Staff will verify private item details before release.
    </div>
  `;
  document.getElementById("itemModal").hidden = false;
};

// Admin Authentication & Dashboard
function setupAdmin() {
  const loginForm = document.getElementById("adminLoginForm");
  const loginError = document.getElementById("loginError");

  if (sessionStorage.getItem(ADMIN_SESSION_KEY) === "true") {
    showAdminDashboard(true);
  }

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const user = document.getElementById("adminUser").value.trim();
    const pass = document.getElementById("adminPass").value;

    if (user === "admin" && pass === "csb2026") {
      sessionStorage.setItem(ADMIN_SESSION_KEY, "true");
      loginError.hidden = true;
      loginForm.reset();
      showAdminDashboard(true);
    } else {
      loginError.textContent = "Invalid administrator credentials.";
      loginError.hidden = false;
    }
  });

  document.getElementById("adminLogoutBtn").addEventListener("click", () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    showAdminDashboard(false);
  });

  document.getElementById("resetDemoDataBtn").addEventListener("click", () => {
    if (confirm("Reset all listings back to the original sample dataset?")) {
      reports = [...SAMPLE_REPORTS];
      saveReports();
      renderAll();
    }
  });
}

function showAdminDashboard(isLoggedIn) {
  document.getElementById("adminLoginBox").hidden = isLoggedIn;
  document.getElementById("adminDashboard").hidden = !isLoggedIn;
  document.getElementById("adminNavBtn").textContent = isLoggedIn ? "Admin Dashboard" : "Admin Login";
  if (isLoggedIn) renderAdminTable();
}

function renderAdminTable() {
  const tbody = document.getElementById("adminTableBody");
  if (!tbody) return;

  tbody.innerHTML = reports
    .map(
      (item) => `
    <tr>
      <td><strong>${escapeHTML(item.report_id)}</strong><br/><span class="muted">${escapeHTML(item.submitted_by)}</span></td>
      <td><span class="badge ${item.report_type === "Lost" ? "badge-lost" : "badge-found"}">${escapeHTML(item.report_type)}</span></td>
      <td><strong>${escapeHTML(item.item_name)}</strong><br/><span class="muted">${escapeHTML(item.category)}</span></td>
      <td>${escapeHTML(item.date)}<br/><span class="muted">${escapeHTML(item.general_location)}</span></td>
      <td><em>${escapeHTML(item.private_detail)}</em></td>
      <td>
        <select class="status-select" aria-label="Status for ${escapeHTML(item.report_id)}" onchange="updateReportStatus('${escapeHTML(item.report_id)}', this.value)">
          <option value="Pending Review" ${item.status === "Pending Review" ? "selected" : ""}>Pending Review</option>
          <option value="Open" ${item.status === "Open" ? "selected" : ""}>Open (Public)</option>
          <option value="Matched" ${item.status === "Matched" ? "selected" : ""}>Matched</option>
          <option value="Claimed" ${item.status === "Claimed" ? "selected" : ""}>Claimed</option>
        </select>
      </td>
      <td>
        <button class="btn-danger" onclick="deleteReport('${escapeHTML(item.report_id)}')">Remove</button>
      </td>
    </tr>
  `
    )
    .join("");
}

window.updateReportStatus = function (reportId, newStatus) {
  const item = reports.find((r) => r.report_id === reportId);
  if (item) {
    item.status = newStatus;
    saveReports();
    renderAll();
  }
};

window.deleteReport = function (reportId) {
  if (confirm(`Remove report ${reportId} permanently?`)) {
    reports = reports.filter((r) => r.report_id !== reportId);
    saveReports();
    renderAll();
  }
};