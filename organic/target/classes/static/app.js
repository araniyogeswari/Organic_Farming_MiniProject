const API_BASE =
  window.location.protocol === "file:" ||
  (window.location.port && window.location.port !== "5055")
    ? "http://localhost:5055/api/organic-products"
    : "/api/organic-products";
const LOW_STOCK_THRESHOLD = 10;
const THEME_STORAGE_KEY = "verdant-ledger-theme";
const VIEW_STORAGE_KEY = "verdant-ledger-view";

const state = {
  products: [],
  viewMode: localStorage.getItem(VIEW_STORAGE_KEY) || "table",
  selectedIds: new Set(),
  lowStockDismissed: false,
  editingId: null,
  deletingProduct: null,
  detailProduct: null,
  loading: false,
  busyIds: new Set(),
};

const el = {
  lowStockBanner: document.getElementById("lowStockBanner"),
  lowStockBannerText: document.getElementById("lowStockBannerText"),
  filterLowStockBtn: document.getElementById("filterLowStockBtn"),
  dismissLowStockBtn: document.getElementById("dismissLowStockBtn"),

  kpiCardTotal: document.getElementById("kpiCardTotal"),
  kpiCardAvailable: document.getElementById("kpiCardAvailable"),
  kpiCardLowStock: document.getElementById("kpiCardLowStock"),
  kpiTotal: document.getElementById("kpiTotal"),
  kpiCategories: document.getElementById("kpiCategories"),
  kpiAvailable: document.getElementById("kpiAvailable"),
  kpiUnavailable: document.getElementById("kpiUnavailable"),
  kpiStock: document.getElementById("kpiStock"),
  kpiLowStockMeta: document.getElementById("kpiLowStockMeta"),
  kpiValue: document.getElementById("kpiValue"),
  kpiAvgPrice: document.getElementById("kpiAvgPrice"),

  categoryStrip: document.getElementById("categoryStrip"),
  categoryChips: document.getElementById("categoryChips"),

  lookupForm: document.getElementById("lookupForm"),
  lookupIdInput: document.getElementById("lookupIdInput"),
  refreshBtn: document.getElementById("refreshBtn"),
  themeToggleBtn: document.getElementById("themeToggleBtn"),
  themeIconSun: document.getElementById("themeIconSun"),
  themeIconMoon: document.getElementById("themeIconMoon"),
  addProductBtn: document.getElementById("addProductBtn"),
  emptyAddBtn: document.getElementById("emptyAddBtn"),
  emptyClearBtn: document.getElementById("emptyClearBtn"),

  searchInput: document.getElementById("searchInput"),
  categoryFilter: document.getElementById("categoryFilter"),
  methodFilter: document.getElementById("methodFilter"),
  availabilityFilter: document.getElementById("availabilityFilter"),
  sortBy: document.getElementById("sortBy"),
  clearFiltersBtn: document.getElementById("clearFiltersBtn"),
  tableViewBtn: document.getElementById("tableViewBtn"),
  gridViewBtn: document.getElementById("gridViewBtn"),
  insightsViewBtn: document.getElementById("insightsViewBtn"),

  resultsCount: document.getElementById("resultsCount"),
  filteredSummary: document.getElementById("filteredSummary"),
  bulkActionBar: document.getElementById("bulkActionBar"),
  bulkCount: document.getElementById("bulkCount"),
  bulkClearBtn: document.getElementById("bulkClearBtn"),
  bulkMarkAvailableBtn: document.getElementById("bulkMarkAvailableBtn"),
  bulkMarkUnavailableBtn: document.getElementById("bulkMarkUnavailableBtn"),
  bulkDeleteBtn: document.getElementById("bulkDeleteBtn"),

  loadingState: document.getElementById("loadingState"),
  emptyState: document.getElementById("emptyState"),
  emptyTitle: document.getElementById("emptyTitle"),
  emptyDesc: document.getElementById("emptyDesc"),
  tableView: document.getElementById("tableView"),
  selectAllCheckbox: document.getElementById("selectAllCheckbox"),
  productTableBody: document.getElementById("productTableBody"),
  gridView: document.getElementById("gridView"),
  insightsView: document.getElementById("insightsView"),

  productModalBackdrop: document.getElementById("productModalBackdrop"),
  modalTitle: document.getElementById("modalTitle"),
  modalSubtitle: document.getElementById("modalSubtitle"),
  closeModalBtn: document.getElementById("closeModalBtn"),
  cancelModalBtn: document.getElementById("cancelModalBtn"),
  productForm: document.getElementById("productForm"),
  formErrorBanner: document.getElementById("formErrorBanner"),
  saveProductBtn: document.getElementById("saveProductBtn"),
  genCodeBtn: document.getElementById("genCodeBtn"),
  todayDateBtn: document.getElementById("todayDateBtn"),
  liveValuationValue: document.getElementById("liveValuationValue"),

  productId: document.getElementById("productId"),
  productIdHint: document.getElementById("productIdHint"),
  productCode: document.getElementById("productCode"),
  productName: document.getElementById("productName"),
  productCategory: document.getElementById("productCategory"),
  farmingMethod: document.getElementById("farmingMethod"),
  pricePerKg: document.getElementById("pricePerKg"),
  availableQuantity: document.getElementById("availableQuantity"),
  harvestDate: document.getElementById("harvestDate"),
  isAvailable: document.getElementById("isAvailable"),
  isAvailableLabel: document.getElementById("isAvailableLabel"),

  detailModalBackdrop: document.getElementById("detailModalBackdrop"),
  detailCode: document.getElementById("detailCode"),
  detailTitle: document.getElementById("detailTitle"),
  detailBody: document.getElementById("detailBody"),
  closeDetailBtn: document.getElementById("closeDetailBtn"),
  detailCloseFooterBtn: document.getElementById("detailCloseFooterBtn"),
  detailEditBtn: document.getElementById("detailEditBtn"),
  detailDuplicateBtn: document.getElementById("detailDuplicateBtn"),
  detailDeleteBtn: document.getElementById("detailDeleteBtn"),

  deleteModalBackdrop: document.getElementById("deleteModalBackdrop"),
  deleteProductName: document.getElementById("deleteProductName"),
  deleteProductMeta: document.getElementById("deleteProductMeta"),
  closeDeleteBtn: document.getElementById("closeDeleteBtn"),
  cancelDeleteBtn: document.getElementById("cancelDeleteBtn"),
  confirmDeleteBtn: document.getElementById("confirmDeleteBtn"),

  toastContainer: document.getElementById("toastContainer"),
};

// --- Utilities ---

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatCurrency(num) {
  const value = Number(num) || 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatNumber(num) {
  const value = Number(num) || 0;
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  const parsed = new Date(dateStr + "T00:00:00");
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function todayIso(offsetDays = 0) {
  const now = new Date();
  now.setDate(now.getDate() + offsetDays);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getHarvestFreshness(dateStr) {
  if (!dateStr) return null;
  const harvest = new Date(dateStr + "T00:00:00");
  if (Number.isNaN(harvest.getTime())) return null;
  const today = new Date(todayIso() + "T00:00:00");
  const diffDays = Math.round((today - harvest) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { label: "Scheduled", cls: "pill-category" };
  if (diffDays === 0) return { label: "Harvested Today", cls: "pill-fresh" };
  if (diffDays <= 7) return { label: `Fresh · ${diffDays}d`, cls: "pill-fresh" };
  if (diffDays <= 21) return { label: `${diffDays}d ago`, cls: "pill-category" };
  return { label: `Aging · ${diffDays}d`, cls: "pill-aging" };
}

function isLowStock(product) {
  return Boolean(product.isAvailable) && (Number(product.availableQuantity) || 0) <= LOW_STOCK_THRESHOLD;
}

function showToast(message, isError = false) {
  const toast = document.createElement("div");
  toast.className = isError ? "toast toast-error" : "toast";
  toast.textContent = message;
  el.toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3600);
}

async function parseErrorResponse(res) {
  const text = await res.text();
  if (!text) return `Request failed (HTTP ${res.status})`;
  try {
    const json = JSON.parse(text);
    return json.message || json.error || `Request failed (HTTP ${res.status})`;
  } catch {
    return text;
  }
}

// --- Theme ---

function applyTheme(theme) {
  const resolved = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", resolved);
  localStorage.setItem(THEME_STORAGE_KEY, resolved);
  el.themeIconSun.classList.toggle("hidden", resolved !== "dark");
  el.themeIconMoon.classList.toggle("hidden", resolved === "dark");
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") || "light";
  applyTheme(current === "dark" ? "light" : "dark");
}

// --- API Calls ---

async function fetchProducts(notifyOnError = false) {
  state.loading = true;
  renderVisibility();

  try {
    const res = await fetch(API_BASE);
    if (!res.ok) {
      throw new Error(await parseErrorResponse(res));
    }
    const data = await res.json();
    state.products = Array.isArray(data) ? data : [];

    // Prune deleted IDs from selection
    const validIds = new Set(state.products.map((p) => Number(p.productId)));
    state.selectedIds.forEach((id) => {
      if (!validIds.has(id)) state.selectedIds.delete(id);
    });

    populateFilterOptions();
    renderAll();
  } catch (err) {
    if (notifyOnError) {
      showToast(err.message || "Could not connect to backend.", true);
    }
    state.products = [];
    renderAll();
  } finally {
    state.loading = false;
    renderVisibility();
  }
}

async function fetchProductById(id) {
  const res = await fetch(`${API_BASE}/${encodeURIComponent(id)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(await parseErrorResponse(res));
  return res.json();
}

async function createProduct(payload) {
  const res = await fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await parseErrorResponse(res));
  return res.json();
}

async function updateProduct(id, payload) {
  const res = await fetch(`${API_BASE}/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await parseErrorResponse(res));
  return res.json();
}

async function removeProduct(id) {
  const res = await fetch(`${API_BASE}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error(await parseErrorResponse(res));
  return res.text();
}

// --- Filtering & Sorting ---

function getFilteredProducts() {
  const q = el.searchInput.value.trim().toLowerCase();
  const cat = el.categoryFilter.value;
  const method = el.methodFilter.value;
  const avail = el.availabilityFilter.value;
  const [sortField, sortDir] = el.sortBy.value.split("-");

  const filtered = state.products.filter((p) => {
    if (cat && (p.productCategory || "") !== cat) return false;
    if (method && (p.farmingMethod || "") !== method) return false;
    if (avail === "true" && !p.isAvailable) return false;
    if (avail === "false" && Boolean(p.isAvailable)) return false;
    if (avail === "low" && !isLowStock(p)) return false;

    if (q) {
      const haystack = [
        p.productId,
        p.productCode,
        p.productName,
        p.productCategory,
        p.farmingMethod,
      ]
        .map((v) => String(v ?? "").toLowerCase())
        .join(" ");
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    let va = a[sortField];
    let vb = b[sortField];

    if (sortField === "productId" || sortField === "pricePerKg" || sortField === "availableQuantity") {
      va = Number(va) || 0;
      vb = Number(vb) || 0;
      return sortDir === "asc" ? va - vb : vb - va;
    }

    va = String(va ?? "").toLowerCase();
    vb = String(vb ?? "").toLowerCase();
    if (!va && vb) return 1;
    if (va && !vb) return -1;
    if (va < vb) return sortDir === "asc" ? -1 : 1;
    if (va > vb) return sortDir === "asc" ? 1 : -1;
    return 0;
  });

  return filtered;
}

function hasActiveFilters() {
  return Boolean(
    el.searchInput.value.trim() ||
      el.categoryFilter.value ||
      el.methodFilter.value ||
      el.availabilityFilter.value
  );
}

function clearAllFilters() {
  el.searchInput.value = "";
  el.categoryFilter.value = "";
  el.methodFilter.value = "";
  el.availabilityFilter.value = "";
  renderAll();
}

function populateFilterOptions() {
  const prevCat = el.categoryFilter.value;
  const prevMethod = el.methodFilter.value;

  const categories = [...new Set(state.products.map((p) => p.productCategory).filter(Boolean))].sort();
  const methods = [...new Set(state.products.map((p) => p.farmingMethod).filter(Boolean))].sort();

  el.categoryFilter.innerHTML =
    '<option value="">All Categories</option>' +
    categories.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");

  el.methodFilter.innerHTML =
    '<option value="">All Methods</option>' +
    methods.map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`).join("");

  if (categories.includes(prevCat)) el.categoryFilter.value = prevCat;
  if (methods.includes(prevMethod)) el.methodFilter.value = prevMethod;
}

// --- Rendering ---

function renderAll() {
  renderKpis();
  renderLowStockBanner();
  renderCategoryStrip();
  const filtered = getFilteredProducts();
  renderResultsBar(filtered);
  renderBulkBar();
  renderSortIndicators();
  renderVisibility(filtered.length);

  if (state.viewMode === "insights") {
    renderInsights();
  } else if (filtered.length > 0) {
    renderTable(filtered);
    renderGrid(filtered);
  }
}

function renderKpis() {
  const total = state.products.length;
  const available = state.products.filter((p) => Boolean(p.isAvailable)).length;
  const unavailable = total - available;
  const lowStockCount = state.products.filter(isLowStock).length;
  const categories = new Set(state.products.map((p) => p.productCategory).filter(Boolean)).size;
  const totalStock = state.products.reduce((sum, p) => sum + (Number(p.availableQuantity) || 0), 0);
  const totalValue = state.products.reduce(
    (sum, p) => sum + (Number(p.pricePerKg) || 0) * (Number(p.availableQuantity) || 0),
    0
  );
  const avgPrice =
    total > 0
      ? state.products.reduce((sum, p) => sum + (Number(p.pricePerKg) || 0), 0) / total
      : 0;

  el.kpiTotal.textContent = formatNumber(total);
  el.kpiCategories.textContent = `${categories} ${categories === 1 ? "category" : "categories"}`;
  el.kpiAvailable.textContent = formatNumber(available);
  el.kpiUnavailable.textContent = `${unavailable} unavailable`;
  el.kpiStock.textContent = `${formatNumber(totalStock)} kg`;
  el.kpiLowStockMeta.textContent =
    lowStockCount > 0 ? `${lowStockCount} low stock (\u2264 ${LOW_STOCK_THRESHOLD} kg)` : "Healthy stock levels";
  el.kpiValue.textContent = formatCurrency(totalValue);
  el.kpiAvgPrice.textContent = total > 0 ? `Avg ${formatCurrency(avgPrice)} / kg` : "Avg — / kg";
}

function renderLowStockBanner() {
  const lowItems = state.products.filter(isLowStock);
  if (lowItems.length === 0 || state.lowStockDismissed) {
    el.lowStockBanner.classList.add("hidden");
    return;
  }
  const names = lowItems.slice(0, 3).map((p) => p.productName).join(", ");
  const extra = lowItems.length > 3 ? ` +${lowItems.length - 3} more` : "";
  el.lowStockBannerText.textContent = `${lowItems.length} available ${lowItems.length === 1 ? "item is" : "items are"} low on stock (\u2264 ${LOW_STOCK_THRESHOLD} kg): ${names}${extra}.`;
  el.lowStockBanner.classList.remove("hidden");
}

function renderCategoryStrip() {
  if (state.products.length === 0) {
    el.categoryStrip.classList.add("hidden");
    return;
  }

  const counts = new Map();
  state.products.forEach((p) => {
    const cat = p.productCategory || "Uncategorized";
    counts.set(cat, (counts.get(cat) || 0) + 1);
  });

  const activeCat = el.categoryFilter.value;
  const entries = [...counts.entries()].sort((a, b) => b[1] - a[1]);

  el.categoryChips.innerHTML =
    `<button type="button" class="cat-chip ${activeCat === "" ? "active" : ""}" data-cat="">
      All <span class="cat-chip-count">${state.products.length}</span>
    </button>` +
    entries
      .map(
        ([cat, count]) => `
        <button type="button" class="cat-chip ${activeCat === cat ? "active" : ""}" data-cat="${escapeHtml(cat)}">
          ${escapeHtml(cat)} <span class="cat-chip-count">${count}</span>
        </button>`
      )
      .join("");

  el.categoryStrip.classList.remove("hidden");
}

function renderResultsBar(filtered) {
  const total = state.products.length;
  el.clearFiltersBtn.classList.toggle("hidden", !hasActiveFilters());

  if (state.loading) {
    el.resultsCount.textContent = "Loading products…";
    el.filteredSummary.textContent = "";
    return;
  }

  if (total === 0) {
    el.resultsCount.textContent = "0 products in catalog";
    el.filteredSummary.textContent = "";
    return;
  }

  const filteredStock = filtered.reduce((sum, p) => sum + (Number(p.availableQuantity) || 0), 0);
  const filteredVal = filtered.reduce(
    (sum, p) => sum + (Number(p.pricePerKg) || 0) * (Number(p.availableQuantity) || 0),
    0
  );

  if (filtered.length === total) {
    el.resultsCount.textContent = `Showing all ${total} ${total === 1 ? "product" : "products"}`;
  } else {
    el.resultsCount.textContent = `Showing ${filtered.length} of ${total} products`;
  }
  el.filteredSummary.textContent =
    filtered.length > 0 ? `(${formatNumber(filteredStock)} kg · ${formatCurrency(filteredVal)})` : "";
}

function renderBulkBar() {
  const count = state.selectedIds.size;
  el.bulkCount.textContent = String(count);
  el.bulkActionBar.classList.toggle("hidden", count === 0 || state.viewMode !== "table");
}

function renderSortIndicators() {
  const [sortField, sortDir] = el.sortBy.value.split("-");
  document.querySelectorAll("th.sortable").forEach((th) => {
    const ind = th.querySelector(".sort-ind");
    if (!ind) return;
    if (th.dataset.sort === sortField) {
      ind.textContent = sortDir === "asc" ? "▲" : "▼";
    } else {
      ind.textContent = "";
    }
  });
}

function renderVisibility(filteredCount = getFilteredProducts().length) {
  el.loadingState.classList.toggle("hidden", !state.loading);

  if (state.loading) {
    el.emptyState.classList.add("hidden");
    el.tableView.classList.add("hidden");
    el.gridView.classList.add("hidden");
    el.insightsView.classList.add("hidden");
    return;
  }

  if (state.viewMode === "insights") {
    el.emptyState.classList.toggle("hidden", state.products.length > 0);
    el.tableView.classList.add("hidden");
    el.gridView.classList.add("hidden");
    el.insightsView.classList.toggle("hidden", state.products.length === 0);
    if (state.products.length === 0) {
      el.emptyTitle.textContent = "No organic products yet";
      el.emptyDesc.textContent = "Add your first organic harvest item to unlock category & stock insights.";
      el.emptyAddBtn.classList.remove("hidden");
      el.emptyClearBtn.classList.add("hidden");
    }
    return;
  }

  el.insightsView.classList.add("hidden");
  const isEmpty = filteredCount === 0;
  el.emptyState.classList.toggle("hidden", !isEmpty);

  if (isEmpty) {
    const filtering = hasActiveFilters() && state.products.length > 0;
    el.emptyTitle.textContent = filtering ? "No matching products" : "No organic products yet";
    el.emptyDesc.textContent = filtering
      ? "Try clearing or adjusting your search and filter criteria."
      : "Add your first organic harvest item to start managing stock and pricing.";
    el.emptyAddBtn.classList.toggle("hidden", filtering);
    el.emptyClearBtn.classList.toggle("hidden", !filtering);
    el.tableView.classList.add("hidden");
    el.gridView.classList.add("hidden");
    return;
  }

  el.tableView.classList.toggle("hidden", state.viewMode !== "table");
  el.gridView.classList.toggle("hidden", state.viewMode !== "grid");
}

function renderStatusPill(product) {
  const available = Boolean(product.isAvailable);
  return `
    <button
      type="button"
      class="status-toggle-btn"
      data-action="toggle-status"
      data-id="${escapeHtml(product.productId)}"
      title="Click to toggle availability"
    >
      <span class="pill ${available ? "pill-available" : "pill-unavailable"}">
        ${available ? "● Available" : "○ Unavailable"}
      </span>
    </button>
  `;
}

function renderStockMeter(qty) {
  const num = Number(qty) || 0;
  const pct = Math.min(100, Math.round((num / 100) * 100));
  const cls = num <= 0 ? "empty" : num <= LOW_STOCK_THRESHOLD ? "low" : "";
  return `
    <div class="stock-bar-track" title="${formatNumber(num)} kg in stock">
      <div class="stock-bar-fill ${cls}" style="width: ${pct}%"></div>
    </div>
  `;
}

function renderTable(products) {
  const allVisibleSelected =
    products.length > 0 && products.every((p) => state.selectedIds.has(Number(p.productId)));
  el.selectAllCheckbox.checked = allVisibleSelected;

  el.productTableBody.innerHTML = products
    .map((p) => {
      const idNum = Number(p.productId);
      const selected = state.selectedIds.has(idNum);
      const low = isLowStock(p);
      const freshness = getHarvestFreshness(p.harvestDate);
      const busy = state.busyIds.has(idNum);
      return `
        <tr class="${selected ? "row-selected" : ""}">
          <td class="check-col">
            <input
              type="checkbox"
              class="row-select-cb"
              data-id="${escapeHtml(p.productId)}"
              ${selected ? "checked" : ""}
              aria-label="Select ${escapeHtml(p.productName)}"
            />
          </td>
          <td>#${escapeHtml(p.productId)}</td>
          <td><span class="code-badge">${escapeHtml(p.productCode || "—")}</span></td>
          <td>
            <button type="button" class="product-name-btn" data-action="view" data-id="${escapeHtml(p.productId)}">
              ${escapeHtml(p.productName || "Unnamed")}
            </button>
          </td>
          <td><span class="pill pill-category">${escapeHtml(p.productCategory || "—")}</span></td>
          <td>${escapeHtml(p.farmingMethod || "—")}</td>
          <td class="num">${formatCurrency(p.pricePerKg)}</td>
          <td class="num">
            <div class="stock-cell">
              ${low ? '<span class="pill pill-low">Low</span>' : ""}
              <span>${formatNumber(p.availableQuantity)} kg</span>
              <div class="stock-stepper" title="Quick adjust stock by 1 kg">
                <button type="button" class="step-btn" data-action="adjust-stock" data-delta="-1" data-id="${escapeHtml(p.productId)}" ${busy ? "disabled" : ""} aria-label="Decrease stock by 1 kg">&minus;</button>
                <button type="button" class="step-btn" data-action="adjust-stock" data-delta="1" data-id="${escapeHtml(p.productId)}" ${busy ? "disabled" : ""} aria-label="Increase stock by 1 kg">+</button>
              </div>
            </div>
            ${renderStockMeter(p.availableQuantity)}
          </td>
          <td>
            <div class="harvest-cell">
              <span>${escapeHtml(formatDate(p.harvestDate))}</span>
              ${freshness ? `<span class="pill ${freshness.cls}">${escapeHtml(freshness.label)}</span>` : ""}
            </div>
          </td>
          <td>${renderStatusPill(p)}</td>
          <td class="actions-col">
            <div class="row-actions">
              <button type="button" class="action-icon-btn" data-action="view" data-id="${escapeHtml(p.productId)}">View</button>
              <button type="button" class="action-icon-btn" data-action="edit" data-id="${escapeHtml(p.productId)}">Edit</button>
              <button type="button" class="action-icon-btn" data-action="duplicate" data-id="${escapeHtml(p.productId)}" title="Clone as new product">Clone</button>
              <button type="button" class="action-icon-btn danger" data-action="delete" data-id="${escapeHtml(p.productId)}">Delete</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

function renderGrid(products) {
  el.gridView.innerHTML = products
    .map((p) => {
      const low = isLowStock(p);
      const freshness = getHarvestFreshness(p.harvestDate);
      const busy = state.busyIds.has(Number(p.productId));
      return `
        <article class="product-card">
          <div class="card-top">
            <div>
              <div class="card-badges">
                <span class="code-badge">${escapeHtml(p.productCode || "—")}</span>
                <span class="hint">ID #${escapeHtml(p.productId)}</span>
                ${freshness ? `<span class="pill ${freshness.cls}">${escapeHtml(freshness.label)}</span>` : ""}
              </div>
              <h3 class="card-title">${escapeHtml(p.productName || "Unnamed")}</h3>
              <div class="card-sub">${escapeHtml(p.productCategory || "—")} · ${escapeHtml(p.farmingMethod || "—")}</div>
            </div>
            ${renderStatusPill(p)}
          </div>

          <div class="card-metrics">
            <div>
              <span class="card-metric-label">Price / kg</span>
              <span class="card-metric-value">${formatCurrency(p.pricePerKg)}</span>
            </div>
            <div>
              <span class="card-metric-label">Stock</span>
              <span class="card-metric-value">
                ${formatNumber(p.availableQuantity)} kg
                ${low ? '<span class="pill pill-low">Low</span>' : ""}
              </span>
            </div>
          </div>

          <div class="card-quick-stock">
            <span>Harvest: ${escapeHtml(formatDate(p.harvestDate))}</span>
            <div class="stock-stepper">
              <button type="button" class="step-btn" data-action="adjust-stock" data-delta="-5" data-id="${escapeHtml(p.productId)}" ${busy ? "disabled" : ""} title="Subtract 5 kg">-5</button>
              <button type="button" class="step-btn" data-action="adjust-stock" data-delta="5" data-id="${escapeHtml(p.productId)}" ${busy ? "disabled" : ""} title="Add 5 kg">+5</button>
            </div>
          </div>

          <div class="card-footer">
            <span class="hint">Worth ${formatCurrency((Number(p.pricePerKg) || 0) * (Number(p.availableQuantity) || 0))}</span>
            <div class="row-actions">
              <button type="button" class="action-icon-btn" data-action="view" data-id="${escapeHtml(p.productId)}">View</button>
              <button type="button" class="action-icon-btn" data-action="edit" data-id="${escapeHtml(p.productId)}">Edit</button>
              <button type="button" class="action-icon-btn danger" data-action="delete" data-id="${escapeHtml(p.productId)}">Delete</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderInsights() {
  if (state.products.length === 0) {
    el.insightsView.innerHTML = "";
    return;
  }

  const byCategory = new Map();
  const byMethod = new Map();
  let totalValue = 0;

  state.products.forEach((p) => {
    const val = (Number(p.pricePerKg) || 0) * (Number(p.availableQuantity) || 0);
    const qty = Number(p.availableQuantity) || 0;
    totalValue += val;

    const cat = p.productCategory || "Uncategorized";
    const cEntry = byCategory.get(cat) || { count: 0, stock: 0, value: 0 };
    cEntry.count += 1;
    cEntry.stock += qty;
    cEntry.value += val;
    byCategory.set(cat, cEntry);

    const method = p.farmingMethod || "Unspecified";
    const mEntry = byMethod.get(method) || { count: 0, stock: 0 };
    mEntry.count += 1;
    mEntry.stock += qty;
    byMethod.set(method, mEntry);
  });

  const catList = [...byCategory.entries()].sort((a, b) => b[1].value - a[1].value);
  const methodList = [...byMethod.entries()].sort((a, b) => b[1].count - a[1].count);
  const restockQueue = [...state.products]
    .filter((p) => (Number(p.availableQuantity) || 0) <= LOW_STOCK_THRESHOLD || !p.isAvailable)
    .sort((a, b) => (Number(a.availableQuantity) || 0) - (Number(b.availableQuantity) || 0))
    .slice(0, 6);

  el.insightsView.innerHTML = `
    <article class="insight-panel">
      <h3>Category Value Breakdown</h3>
      <p class="insight-sub">Inventory valuation and stock weight across produce categories.</p>
      <div class="bar-list">
        ${catList
          .map(([cat, stats]) => {
            const pct = totalValue > 0 ? Math.round((stats.value / totalValue) * 100) : 0;
            return `
              <div>
                <div class="bar-item-head">
                  <strong>${escapeHtml(cat)} <span class="hint">(${stats.count} items · ${formatNumber(stats.stock)} kg)</span></strong>
                  <span>${formatCurrency(stats.value)} (${pct}%)</span>
                </div>
                <div class="bar-track"><div class="bar-fill" style="width: ${pct}%"></div></div>
              </div>
            `;
          })
          .join("")}
      </div>
    </article>

    <article class="insight-panel">
      <h3>Farming Method Mix</h3>
      <p class="insight-sub">Share of catalog by sustainable cultivation practice.</p>
      <div class="bar-list">
        ${methodList
          .map(([method, stats]) => {
            const pct = Math.round((stats.count / state.products.length) * 100);
            return `
              <div>
                <div class="bar-item-head">
                  <strong>${escapeHtml(method)}</strong>
                  <span>${stats.count} ${stats.count === 1 ? "product" : "products"} · ${formatNumber(stats.stock)} kg (${pct}%)</span>
                </div>
                <div class="bar-track"><div class="bar-fill" style="width: ${pct}%"></div></div>
              </div>
            `;
          })
          .join("")}
      </div>
    </article>

    <article class="insight-panel span-2">
      <h3>Restock &amp; Availability Queue</h3>
      <p class="insight-sub">Products at or below ${LOW_STOCK_THRESHOLD} kg or currently marked unavailable.</p>
      ${
        restockQueue.length === 0
          ? `<p class="hint">All products are well-stocked and available for order.</p>`
          : `<div class="priority-list">
              ${restockQueue
                .map(
                  (p) => `
                  <div class="priority-row">
                    <div>
                      <strong>${escapeHtml(p.productName)}</strong>
                      <span class="code-badge">${escapeHtml(p.productCode || "")}</span>
                      <div class="hint">${escapeHtml(p.productCategory || "—")} · Stock: ${formatNumber(p.availableQuantity)} kg · ${p.isAvailable ? "Available" : "Unavailable"}</div>
                    </div>
                    <div class="row-actions">
                      <button type="button" class="btn btn-sm btn-secondary" data-action="adjust-stock" data-delta="10" data-id="${escapeHtml(p.productId)}">+10 kg Restock</button>
                      <button type="button" class="btn btn-sm btn-ghost" data-action="edit" data-id="${escapeHtml(p.productId)}">Edit</button>
                    </div>
                  </div>`
                )
                .join("")}
            </div>`
      }
    </article>
  `;
}

// --- Modals ---

function getNextSuggestedId() {
  if (state.products.length === 0) return 101;
  const maxId = state.products.reduce((max, p) => Math.max(max, Number(p.productId) || 0), 0);
  return maxId + 1;
}

function generateProductCode() {
  const idVal = el.productId.value.trim();
  const num = idVal || Math.floor(100 + Math.random() * 900);
  return `ORG-${num}`;
}

function showFormError(msg) {
  if (!msg) {
    el.formErrorBanner.classList.add("hidden");
    el.formErrorBanner.textContent = "";
    return;
  }
  el.formErrorBanner.textContent = msg;
  el.formErrorBanner.classList.remove("hidden");
}

function updateAvailabilityLabel() {
  el.isAvailableLabel.textContent = el.isAvailable.checked
    ? "Available for order"
    : "Currently unavailable";
}

function updateLiveValuation() {
  const price = Math.max(0, Number(el.pricePerKg.value) || 0);
  const qty = Math.max(0, Number(el.availableQuantity.value) || 0);
  el.liveValuationValue.textContent = formatCurrency(price * qty);
}

function openProductModal(product = null, asDuplicate = false) {
  showFormError(null);
  const isEdit = Boolean(product) && !asDuplicate;
  state.editingId = isEdit ? product.productId : null;

  if (isEdit) {
    el.modalTitle.textContent = `Edit Product #${product.productId}`;
    el.modalSubtitle.textContent = "Update pricing, harvest date, or inventory availability.";
    el.productId.value = product.productId ?? "";
    el.productId.disabled = true;
    el.productIdHint.textContent = "Product ID cannot be changed after creation";
    el.productCode.value = product.productCode ?? "";
    el.productName.value = product.productName ?? "";
    el.productCategory.value = product.productCategory ?? "";
    el.farmingMethod.value = product.farmingMethod ?? "";
    el.pricePerKg.value = product.pricePerKg ?? "";
    el.availableQuantity.value = product.availableQuantity ?? "";
    el.harvestDate.value = product.harvestDate ?? todayIso();
    el.isAvailable.checked = Boolean(product.isAvailable);
    el.saveProductBtn.textContent = "Update Product";
  } else if (product && asDuplicate) {
    const suggestedId = getNextSuggestedId();
    el.modalTitle.textContent = "Duplicate Organic Product";
    el.modalSubtitle.textContent = `Creating a new product cloned from #${product.productId}.`;
    el.productId.disabled = false;
    el.productId.value = suggestedId;
    el.productIdHint.textContent = "Unique numeric ID (auto-suggested next ID)";
    el.productCode.value = `ORG-${suggestedId}`;
    el.productName.value = `${product.productName || "Product"} (Copy)`;
    el.productCategory.value = product.productCategory ?? "";
    el.farmingMethod.value = product.farmingMethod ?? "";
    el.pricePerKg.value = product.pricePerKg ?? "";
    el.availableQuantity.value = product.availableQuantity ?? "";
    el.harvestDate.value = todayIso();
    el.isAvailable.checked = Boolean(product.isAvailable);
    el.saveProductBtn.textContent = "Save Product";
  } else {
    const suggestedId = getNextSuggestedId();
    el.modalTitle.textContent = "Add Organic Product";
    el.modalSubtitle.textContent = "Enter produce details to save to the catalog.";
    el.productId.disabled = false;
    el.productId.value = suggestedId;
    el.productIdHint.textContent = "Unique numeric ID (auto-suggested next ID)";
    el.productCode.value = `ORG-${suggestedId}`;
    el.productName.value = "";
    el.productCategory.value = "";
    el.farmingMethod.value = "";
    el.pricePerKg.value = "";
    el.availableQuantity.value = "";
    el.harvestDate.value = todayIso();
    el.isAvailable.checked = true;
    el.saveProductBtn.textContent = "Save Product";
  }

  updateAvailabilityLabel();
  updateLiveValuation();
  el.productModalBackdrop.classList.remove("hidden");
  setTimeout(() => el.productName.focus(), 20);
}

function closeProductModal() {
  el.productModalBackdrop.classList.add("hidden");
  state.editingId = null;
}

async function openDetailModal(id) {
  try {
    const product = await fetchProductById(id);
    if (!product) {
      showToast(`Product #${id} was not found.`, true);
      return;
    }
    renderDetailModalContent(product);
    el.detailModalBackdrop.classList.remove("hidden");
  } catch (err) {
    showToast(err.message || "Failed to load product details.", true);
  }
}

function renderDetailModalContent(product) {
  state.detailProduct = product;
  el.detailCode.textContent = product.productCode || `ID #${product.productId}`;
  el.detailTitle.textContent = product.productName || "Unnamed Product";

  const totalWorth = (Number(product.pricePerKg) || 0) * (Number(product.availableQuantity) || 0);
  const freshness = getHarvestFreshness(product.harvestDate);
  el.detailBody.innerHTML = `
    <div class="detail-item"><span>Product ID</span><strong>#${escapeHtml(product.productId)}</strong></div>
    <div class="detail-item"><span>Status</span><strong>${product.isAvailable ? "Available" : "Unavailable"}</strong></div>
    <div class="detail-item"><span>Category</span><strong>${escapeHtml(product.productCategory || "—")}</strong></div>
    <div class="detail-item"><span>Farming Method</span><strong>${escapeHtml(product.farmingMethod || "—")}</strong></div>
    <div class="detail-item"><span>Price per kg</span><strong>${formatCurrency(product.pricePerKg)}</strong></div>
    <div class="detail-item"><span>Available Stock</span><strong>${formatNumber(product.availableQuantity)} kg</strong></div>
    <div class="detail-item"><span>Harvest Date</span><strong>${escapeHtml(formatDate(product.harvestDate))}${freshness ? ` (${escapeHtml(freshness.label)})` : ""}</strong></div>
    <div class="detail-item"><span>Stock Value</span><strong>${formatCurrency(totalWorth)}</strong></div>
  `;
}

function closeDetailModal() {
  el.detailModalBackdrop.classList.add("hidden");
  state.detailProduct = null;
}

function openDeleteModal(product) {
  state.deletingProduct = product;
  el.deleteProductName.textContent = product.productName || `Product #${product.productId}`;
  el.deleteProductMeta.textContent = `ID #${product.productId} · ${product.productCode || "no code"}`;
  el.deleteModalBackdrop.classList.remove("hidden");
}

function closeDeleteModal() {
  el.deleteModalBackdrop.classList.add("hidden");
  state.deletingProduct = null;
}

// --- Actions ---

async function handleFormSubmit(event) {
  event.preventDefault();
  showFormError(null);

  const productId = Number(el.productId.value);
  const productCode = el.productCode.value.trim();
  const productName = el.productName.value.trim();
  const productCategory = el.productCategory.value.trim();
  const farmingMethod = el.farmingMethod.value.trim();
  const pricePerKg = Number(el.pricePerKg.value);
  const availableQuantity = Number(el.availableQuantity.value);
  const harvestDate = el.harvestDate.value;
  const isAvailable = el.isAvailable.checked;

  if (!Number.isInteger(productId) || productId <= 0) {
    showFormError("Product ID must be a positive whole number.");
    return;
  }
  if (!productCode || !productName || !productCategory || !farmingMethod || !harvestDate) {
    showFormError("Please fill in all required fields.");
    return;
  }
  if (Number.isNaN(pricePerKg) || pricePerKg < 0) {
    showFormError("Price per kg must be 0 or greater.");
    return;
  }
  if (Number.isNaN(availableQuantity) || availableQuantity < 0) {
    showFormError("Available quantity must be 0 or greater.");
    return;
  }

  if (state.editingId === null) {
    const dupId = state.products.find((p) => Number(p.productId) === productId);
    if (dupId) {
      showFormError(`Product ID #${productId} already exists (${dupId.productName}). Choose a new ID or edit the existing product.`);
      return;
    }
    const dupCode = state.products.find(
      (p) => (p.productCode || "").toLowerCase() === productCode.toLowerCase()
    );
    if (dupCode) {
      showFormError(`Product code "${productCode}" is already used by #${dupCode.productId}.`);
      return;
    }
  }

  const payload = {
    productId,
    productCode,
    productName,
    productCategory,
    farmingMethod,
    pricePerKg,
    availableQuantity,
    harvestDate,
    isAvailable,
  };

  el.saveProductBtn.disabled = true;
  try {
    if (state.editingId !== null) {
      await updateProduct(state.editingId, payload);
      showToast(`Updated "${productName}" (#${productId}).`);
    } else {
      await createProduct(payload);
      showToast(`Added "${productName}" (#${productId}).`);
    }
    closeProductModal();
    await fetchProducts();
  } catch (err) {
    showFormError(err.message || "Could not save product.");
  } finally {
    el.saveProductBtn.disabled = false;
  }
}

async function handleAdjustStock(id, delta) {
  const numId = Number(id);
  const product = state.products.find((p) => Number(p.productId) === numId);
  if (!product || state.busyIds.has(numId)) return;

  const currentQty = Number(product.availableQuantity) || 0;
  const nextQty = Math.max(0, Math.round((currentQty + delta) * 100) / 100);
  if (nextQty === currentQty && delta < 0) {
    showToast(`${product.productName} is already at 0 kg.`, true);
    return;
  }

  const payload = {
    ...product,
    availableQuantity: nextQty,
  };

  state.busyIds.add(numId);
  renderAll();
  try {
    const updated = await updateProduct(product.productId, payload);
    const idx = state.products.findIndex((p) => Number(p.productId) === numId);
    if (idx !== -1) state.products[idx] = updated;
    if (state.detailProduct && Number(state.detailProduct.productId) === numId) {
      renderDetailModalContent(updated);
    }
    showToast(`${product.productName}: ${formatNumber(nextQty)} kg`);
  } catch (err) {
    showToast(err.message || "Failed to adjust stock.", true);
  } finally {
    state.busyIds.delete(numId);
    renderAll();
  }
}

async function handleToggleAvailability(id) {
  const numId = Number(id);
  const product = state.products.find((p) => Number(p.productId) === numId);
  if (!product) return;

  const updatedPayload = {
    ...product,
    isAvailable: !product.isAvailable,
  };

  try {
    await updateProduct(product.productId, updatedPayload);
    showToast(
      `${product.productName} marked as ${updatedPayload.isAvailable ? "available" : "unavailable"}.`
    );
    await fetchProducts();
  } catch (err) {
    showToast(err.message || "Failed to update availability.", true);
  }
}

async function handleBulkAvailability(makeAvailable) {
  const ids = [...state.selectedIds];
  if (ids.length === 0) return;

  try {
    await Promise.all(
      ids.map((id) => {
        const product = state.products.find((p) => Number(p.productId) === id);
        if (!product) return Promise.resolve();
        return updateProduct(id, { ...product, isAvailable: makeAvailable });
      })
    );
    showToast(`Updated ${ids.length} ${ids.length === 1 ? "product" : "products"}.`);
    state.selectedIds.clear();
    await fetchProducts();
  } catch (err) {
    showToast(err.message || "Bulk update failed.", true);
  }
}

async function handleBulkDelete() {
  const ids = [...state.selectedIds];
  if (ids.length === 0) return;
  if (!window.confirm(`Delete ${ids.length} selected ${ids.length === 1 ? "product" : "products"}? This cannot be undone.`)) {
    return;
  }

  try {
    await Promise.all(ids.map((id) => removeProduct(id)));
    showToast(`Deleted ${ids.length} ${ids.length === 1 ? "product" : "products"}.`);
    state.selectedIds.clear();
    await fetchProducts();
  } catch (err) {
    showToast(err.message || "Bulk delete failed.", true);
  }
}

async function handleConfirmDelete() {
  if (!state.deletingProduct) return;
  const target = state.deletingProduct;
  el.confirmDeleteBtn.disabled = true;

  try {
    await removeProduct(target.productId);
    state.selectedIds.delete(Number(target.productId));
    showToast(`Deleted "${target.productName}" (#${target.productId}).`);
    closeDeleteModal();
    await fetchProducts();
  } catch (err) {
    showToast(err.message || "Failed to delete product.", true);
  } finally {
    el.confirmDeleteBtn.disabled = false;
  }
}

function handleActionClick(event) {
  const btn = event.target.closest("[data-action]");
  if (!btn) return;

  const action = btn.dataset.action;
  const id = Number(btn.dataset.id);
  const product = state.products.find((p) => Number(p.productId) === id);

  if (action === "view") {
    openDetailModal(id);
  } else if (action === "edit" && product) {
    openProductModal(product, false);
  } else if (action === "duplicate" && product) {
    openProductModal(product, true);
  } else if (action === "delete" && product) {
    openDeleteModal(product);
  } else if (action === "toggle-status") {
    handleToggleAvailability(id);
  } else if (action === "adjust-stock") {
    handleAdjustStock(id, Number(btn.dataset.delta) || 0);
  }
}

function setViewMode(mode) {
  const resolved = ["table", "grid", "insights"].includes(mode) ? mode : "table";
  state.viewMode = resolved;
  localStorage.setItem(VIEW_STORAGE_KEY, resolved);

  el.tableViewBtn.classList.toggle("active", resolved === "table");
  el.tableViewBtn.setAttribute("aria-pressed", String(resolved === "table"));
  el.gridViewBtn.classList.toggle("active", resolved === "grid");
  el.gridViewBtn.setAttribute("aria-pressed", String(resolved === "grid"));
  el.insightsViewBtn.classList.toggle("active", resolved === "insights");
  el.insightsViewBtn.setAttribute("aria-pressed", String(resolved === "insights"));

  renderAll();
}

// --- Event Wiring ---

el.addProductBtn.addEventListener("click", () => openProductModal());
el.emptyAddBtn.addEventListener("click", () => openProductModal());
el.emptyClearBtn.addEventListener("click", clearAllFilters);
el.refreshBtn.addEventListener("click", () => fetchProducts(true));
el.themeToggleBtn.addEventListener("click", toggleTheme);

el.filterLowStockBtn.addEventListener("click", () => {
  el.availabilityFilter.value = "low";
  if (state.viewMode === "insights") setViewMode("table");
  else renderAll();
});
el.dismissLowStockBtn.addEventListener("click", () => {
  state.lowStockDismissed = true;
  el.lowStockBanner.classList.add("hidden");
});

el.kpiCardTotal.addEventListener("click", () => {
  clearAllFilters();
  if (state.viewMode === "insights") setViewMode("table");
});
el.kpiCardAvailable.addEventListener("click", () => {
  el.availabilityFilter.value = el.availabilityFilter.value === "true" ? "" : "true";
  if (state.viewMode === "insights") setViewMode("table");
  else renderAll();
});
el.kpiCardLowStock.addEventListener("click", () => {
  el.availabilityFilter.value = el.availabilityFilter.value === "low" ? "" : "low";
  if (state.viewMode === "insights") setViewMode("table");
  else renderAll();
});

el.categoryChips.addEventListener("click", (e) => {
  const chip = e.target.closest(".cat-chip");
  if (!chip) return;
  el.categoryFilter.value = chip.dataset.cat || "";
  if (state.viewMode === "insights") setViewMode("table");
  else renderAll();
});

el.lookupForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const id = Number(el.lookupIdInput.value);
  if (!Number.isInteger(id) || id <= 0) {
    showToast("Enter a valid positive numeric product ID.", true);
    return;
  }
  openDetailModal(id);
});

[el.searchInput, el.categoryFilter, el.methodFilter, el.availabilityFilter, el.sortBy].forEach(
  (control) => {
    control.addEventListener("input", renderAll);
    control.addEventListener("change", renderAll);
  }
);

el.clearFiltersBtn.addEventListener("click", clearAllFilters);

el.tableViewBtn.addEventListener("click", () => setViewMode("table"));
el.gridViewBtn.addEventListener("click", () => setViewMode("grid"));
el.insightsViewBtn.addEventListener("click", () => setViewMode("insights"));

document.querySelectorAll("th.sortable").forEach((th) => {
  th.addEventListener("click", () => {
    const field = th.dataset.sort;
    const [curField, curDir] = el.sortBy.value.split("-");
    const nextDir = curField === field && curDir === "asc" ? "desc" : "asc";
    const candidate = `${field}-${nextDir}`;
    if ([...el.sortBy.options].some((opt) => opt.value === candidate)) {
      el.sortBy.value = candidate;
      renderAll();
    }
  });
});

el.selectAllCheckbox.addEventListener("change", () => {
  const visible = getFilteredProducts();
  if (el.selectAllCheckbox.checked) {
    visible.forEach((p) => state.selectedIds.add(Number(p.productId)));
  } else {
    visible.forEach((p) => state.selectedIds.delete(Number(p.productId)));
  }
  renderAll();
});

el.productTableBody.addEventListener("change", (e) => {
  const cb = e.target.closest(".row-select-cb");
  if (!cb) return;
  const id = Number(cb.dataset.id);
  if (cb.checked) state.selectedIds.add(id);
  else state.selectedIds.delete(id);
  renderBulkBar();
  renderTable(getFilteredProducts());
});

el.bulkClearBtn.addEventListener("click", () => {
  state.selectedIds.clear();
  renderAll();
});
el.bulkMarkAvailableBtn.addEventListener("click", () => handleBulkAvailability(true));
el.bulkMarkUnavailableBtn.addEventListener("click", () => handleBulkAvailability(false));
el.bulkDeleteBtn.addEventListener("click", handleBulkDelete);

el.productTableBody.addEventListener("click", handleActionClick);
el.gridView.addEventListener("click", handleActionClick);
el.insightsView.addEventListener("click", handleActionClick);

el.closeModalBtn.addEventListener("click", closeProductModal);
el.cancelModalBtn.addEventListener("click", closeProductModal);
el.productModalBackdrop.addEventListener("click", (e) => {
  if (e.target === el.productModalBackdrop) closeProductModal();
});
el.genCodeBtn.addEventListener("click", () => {
  el.productCode.value = generateProductCode();
});
el.todayDateBtn.addEventListener("click", () => {
  el.harvestDate.value = todayIso();
});
el.isAvailable.addEventListener("change", updateAvailabilityLabel);
el.pricePerKg.addEventListener("input", updateLiveValuation);
el.availableQuantity.addEventListener("input", updateLiveValuation);
el.productForm.addEventListener("submit", handleFormSubmit);

el.closeDetailBtn.addEventListener("click", closeDetailModal);
el.detailCloseFooterBtn.addEventListener("click", closeDetailModal);
el.detailModalBackdrop.addEventListener("click", (e) => {
  if (e.target === el.detailModalBackdrop) closeDetailModal();
});
el.detailModalBackdrop.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-detail-delta]");
  if (!btn || !state.detailProduct) return;
  handleAdjustStock(state.detailProduct.productId, Number(btn.dataset.detailDelta) || 0);
});
el.detailEditBtn.addEventListener("click", () => {
  if (!state.detailProduct) return;
  const p = state.detailProduct;
  closeDetailModal();
  openProductModal(p, false);
});
el.detailDuplicateBtn.addEventListener("click", () => {
  if (!state.detailProduct) return;
  const p = state.detailProduct;
  closeDetailModal();
  openProductModal(p, true);
});
el.detailDeleteBtn.addEventListener("click", () => {
  if (!state.detailProduct) return;
  const p = state.detailProduct;
  closeDetailModal();
  openDeleteModal(p);
});

el.closeDeleteBtn.addEventListener("click", closeDeleteModal);
el.cancelDeleteBtn.addEventListener("click", closeDeleteModal);
el.deleteModalBackdrop.addEventListener("click", (e) => {
  if (e.target === el.deleteModalBackdrop) closeDeleteModal();
});
el.confirmDeleteBtn.addEventListener("click", handleConfirmDelete);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeProductModal();
    closeDetailModal();
    closeDeleteModal();
    return;
  }

  const tag = (e.target.tagName || "").toLowerCase();
  const isTyping = tag === "input" || tag === "textarea" || tag === "select" || e.target.isContentEditable;
  if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;

  if (e.key === "/") {
    e.preventDefault();
    el.searchInput.focus();
  } else if (e.key.toLowerCase() === "n") {
    e.preventDefault();
    openProductModal();
  } else if (e.key.toLowerCase() === "r") {
    e.preventDefault();
    fetchProducts();
  } else if (e.key.toLowerCase() === "t") {
    e.preventDefault();
    toggleTheme();
  } else if (e.key === "1") {
    setViewMode("table");
  } else if (e.key === "2") {
    setViewMode("grid");
  } else if (e.key === "3") {
    setViewMode("insights");
  }
});

// Boot
applyTheme(localStorage.getItem(THEME_STORAGE_KEY) || "light");
setViewMode(state.viewMode);
fetchProducts();
