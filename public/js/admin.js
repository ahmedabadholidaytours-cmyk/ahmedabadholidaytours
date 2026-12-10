const API_BASE = window.location.protocol === "file:" ? "http://localhost:5000" : "";

const adminState = {
  token: localStorage.getItem("aht_admin_token") || "",
  settings: {},
  taxis: [],
  packages: [],
  routes: [],
  bookings: [],
  invoices: [],
  blogs: [],
  galleryImages: [],
  invItems: [
    { description: "Toyota Innova Crysta Outstation (300 Km @ ₹18/km)", qty: 300, unit: "Km", rate: 18 },
    { description: "Driver Allowance (1 Day @ ₹400/day)", qty: 1, unit: "Days", rate: 400 }
  ]
};

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 3200);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatINR(num) {
  return "₹" + Number(num || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

async function parseJsonSafe(res) {
  const text = await res.text();
  if (!text || !text.trim()) return { _empty: true };
  try {
    return JSON.parse(text);
  } catch {
    return { _nonJson: true, rawText: text.slice(0, 120) };
  }
}

async function api(url, options = {}) {
  let res;
  try {
    res = await fetch(API_BASE + url, {
      cache: "no-store",
      ...options,
      headers: {
        "Content-Type": "application/json",
        "x-admin-token": adminState.token,
        ...(options.headers || {})
      }
    });
  } catch {
    throw new Error("Server unreachable! Please run START_WEBSITE.bat or ensure /api Functions are deployed.");
  }
  if (res.status === 401) {
    handleLogout();
    throw new Error("Session expired. Please sign in again.");
  }
  const data = await parseJsonSafe(res);
  if (!res.ok || data._empty || data._nonJson) {
    throw new Error(data.error || `Backend API error (HTTP ${res.status}). Push latest code with functions/api to GitHub.`);
  }
  return data;
}

function computeInvoiceTotals(inv) {
  const items = inv.items || [];
  const subtotal = items.reduce((sum, it) => sum + (Number(it.qty) || 0) * (Number(it.rate) || 0), 0);
  const discount = Number(inv.discount) || 0;
  const taxable = Math.max(0, subtotal - discount);
  const gstRate = Number(inv.gstRate) || 0;
  const gstAmount = (taxable * gstRate) / 100;
  const grandTotal = Math.round((taxable + gstAmount) * 100) / 100;
  const advancePaid = Number(inv.advancePaid) || 0;
  const balanceDue = Math.max(0, Math.round((grandTotal - advancePaid) * 100) / 100);
  return { subtotal, discount, taxable, gstRate, gstAmount, grandTotal, advancePaid, balanceDue };
}

window.switchTab = function (tabName) {
  document.querySelectorAll(".tab-section").forEach((s) => s.classList.add("hidden"));
  document.getElementById(`tab-${tabName}`)?.classList.remove("hidden");

  document.querySelectorAll(".nav-item[data-tab]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });

  const titles = {
    overview: "Dashboard Overview",
    bookings: "Bookings & Inquiries",
    invoices: "Invoice Creator & Billing",
    taxis: "Manage All Taxis & Rates",
    packages: "Manage Gujarat Tour Packages",
    routes: "All Gujarat Cab Routes",
    blogs: "Manage Travel Blog Articles",
    settings: "Brand, Social, GST & Invoice Settings"
  };
  document.getElementById("pageTitle").textContent = titles[tabName] || "Admin Panel";
};

function handleLogout() {
  adminState.token = "";
  localStorage.removeItem("aht_admin_token");
  document.getElementById("dashboardView").classList.add("hidden");
  document.getElementById("loginView").classList.remove("hidden");
}

async function loadAllData() {
  const data = await api("/api/admin/all");
  adminState.settings = data.settings || {};
  adminState.taxis = data.taxis || [];
  adminState.packages = data.packages || [];
  adminState.routes = data.routes || [];
  adminState.bookings = data.bookings || [];
  adminState.invoices = data.invoices || [];
  adminState.serverHasBlogsApi = Array.isArray(data.blogs);
  adminState.blogs = data.blogs || [];
  adminState.galleryImages = data.galleryImages || [
    "images/hero-car.jpg",
    "images/fleet-sedan.jpg",
    "images/fleet-tempo.jpg",
    "images/pkg-dwarka.jpg",
    "images/pkg-sou.jpg",
    "images/pkg-kutch.jpg",
    "images/pkg-gir.jpg"
  ];
  const existingKvBanner = document.getElementById("kvWarningBanner");
  if (data.kvMissing) {
    if (!existingKvBanner) {
      const b = document.createElement("div");
      b.id = "kvWarningBanner";
      b.className = "no-print";
      b.style.cssText = "background:#fef3c7;border:1px solid #f59e0b;color:#92400e;padding:12px 16px;border-radius:12px;margin-bottom:16px;font-size:0.86rem;font-weight:600;";
      b.innerHTML = 'Cloudflare Pages temporary mode active: To save invoices &amp; changes permanently across all browsers, add a KV Binding named <code>AHT_DB</code> in Cloudflare Pages → Settings → Bindings.';
      document.querySelector(".main-area")?.prepend(b);
    }
  } else if (existingKvBanner) {
    existingKvBanner.remove();
  }
  renderAll();
}

function renderAll() {
  renderOverview();
  renderBookings();
  renderInvoicesList();
  populateInvoiceCarSuggestions();
  renderInvoiceItemsEditor();
  renderInvoicePreview();
  renderTaxisTable();
  renderPackagesTable();
  renderRoutesTable();
  renderBlogsTable();
  populateSettingsForm();
}

function renderOverview() {
  const pendingCount = adminState.bookings.filter((b) => b.status === "Pending").length;
  document.getElementById("badgePending").textContent = pendingCount;

  const totalBilled = adminState.invoices.reduce((sum, inv) => sum + computeInvoiceTotals(inv).grandTotal, 0);
  const totalDue = adminState.invoices.reduce((sum, inv) => sum + computeInvoiceTotals(inv).balanceDue, 0);

  document.getElementById("kpiGrid").innerHTML = `
    <div class="kpi-card"><span>Total Bookings</span><strong>${adminState.bookings.length}</strong></div>
    <div class="kpi-card"><span>Pending Inquiries</span><strong style="color:#b45309;">${pendingCount}</strong></div>
    <div class="kpi-card"><span>Fleet Vehicles</span><strong>${adminState.taxis.length}</strong></div>
    <div class="kpi-card"><span>Tour Packages</span><strong>${adminState.packages.length}</strong></div>
    <div class="kpi-card"><span>Invoices Billed</span><strong>${formatINR(totalBilled)}</strong></div>
    <div class="kpi-card"><span>Balance Receivable</span><strong style="color:#b91c1c;">${formatINR(totalDue)}</strong></div>
  `;

  const latest = adminState.bookings.slice(0, 5);
  document.getElementById("overviewBookings").innerHTML = renderBookingsTableHtml(latest);
}

function renderBookingsTableHtml(list) {
  if (!list.length) return `<p style="color:var(--muted);">No bookings found.</p>`;
  return `
    <table>
      <thead>
        <tr>
          <th>ID &amp; Date</th>
          <th>Customer</th>
          <th>Service / Route</th>
          <th>Est. Fare</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${list
          .map(
            (b) => `
          <tr>
            <td><strong>${escapeHtml(b.id)}</strong><br><small style="color:var(--muted);">${escapeHtml(b.travelDate)}</small></td>
            <td><strong>${escapeHtml(b.customerName)}</strong><br><a href="tel:${escapeHtml(b.phone)}" style="color:var(--maroon);">${escapeHtml(b.phone)}</a></td>
            <td><strong>${escapeHtml(b.itemName)}</strong><br><small style="color:var(--muted);">${escapeHtml(b.pickupCity)} → ${escapeHtml(b.dropCity)} (${b.passengers} pax)</small></td>
            <td><strong>${b.estimatedAmount ? formatINR(b.estimatedAmount) : "Quote"}</strong></td>
            <td>
              <select onchange="updateBookingStatus('${escapeHtml(b.id)}', this.value)" class="badge badge-${escapeHtml((b.status || "pending").toLowerCase())}" style="border:none; cursor:pointer;">
                ${["Pending", "Confirmed", "Completed", "Cancelled"]
                  .map((st) => `<option value="${st}" ${b.status === st ? "selected" : ""}>${st}</option>`)
                  .join("")}
              </select>
            </td>
            <td>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <button class="btn btn-gold" style="padding:6px 10px; font-size:0.78rem;" onclick="createInvoiceFromBooking('${escapeHtml(b.id)}')">🧾 Invoice</button>
                <a class="btn btn-success" style="padding:6px 10px; font-size:0.78rem;" target="_blank" href="https://wa.me/91${escapeHtml(String(b.phone).replace(/[^0-9]/g, ""))}?text=${encodeURIComponent(
                  `Hello ${b.customerName}, regarding your ${b.itemName} booking (${b.id}) with ${adminState.settings.brandName || "Ahmedabad Holiday Tours"}.`
                )}">WA</a>
                <button class="btn btn-danger" style="padding:6px 10px; font-size:0.78rem;" onclick="deleteBooking('${escapeHtml(b.id)}')">✕</button>
              </div>
            </td>
          </tr>`
          )
          .join("")}
      </tbody>
    </table>
  `;
}

function renderBookings() {
  const q = (document.getElementById("bookingSearch")?.value || "").toLowerCase();
  const st = document.getElementById("bookingStatusFilter")?.value || "All";
  const filtered = adminState.bookings.filter((b) => {
    const matchStatus = st === "All" || b.status === st;
    const matchQuery =
      !q ||
      (b.customerName || "").toLowerCase().includes(q) ||
      (b.phone || "").includes(q) ||
      (b.itemName || "").toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });
  document.getElementById("bookingsTableWrap").innerHTML = renderBookingsTableHtml(filtered);
}

window.updateBookingStatus = async function (id, status) {
  try {
    await api(`/api/admin/bookings/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify({ status })
    });
    showToast(`Booking ${id} marked ${status}`);
    await loadAllData();
  } catch (err) {
    showToast(err.message);
  }
};

window.deleteBooking = async function (id) {
  if (!confirm(`Delete booking ${id}?`)) return;
  try {
    await api(`/api/admin/bookings/${encodeURIComponent(id)}`, { method: "DELETE" });
    showToast("Booking deleted");
    await loadAllData();
  } catch (err) {
    showToast(err.message);
  }
};

// INVOICE CREATOR & BILLING
window.createInvoiceFromBooking = function (bookingId) {
  const b = adminState.bookings.find((x) => x.id === bookingId);
  if (!b) return;
  switchTab("invoices");
  resetInvoiceForm();
  document.getElementById("invCustName").value = b.customerName || "";
  document.getElementById("invCustPhone").value = b.phone || "";
  document.getElementById("invCustEmail").value = b.email || "";
  document.getElementById("invCarName").value = b.itemName || "";
  document.getElementById("invCarNumber").value = "";
  document.getElementById("invTripSummary").value = `${b.pickupCity} → ${b.dropCity} (${b.travelDate})`;
  adminState.invItems = [
    {
      description: `${b.itemName} (${b.serviceType})`,
      qty: 1,
      unit: "Trip",
      rate: Number(b.estimatedAmount) || 2500
    }
  ];
  renderInvoiceItemsEditor();
  renderInvoicePreview();
  showToast(`Pre-filled invoice from booking ${b.id}`);
};

window.resetInvoiceForm = function () {
  document.getElementById("invEditId").value = "";
  document.getElementById("invBuilderHeading").textContent = "Create New Invoice";
  const prefix = adminState.settings.invoicePrefix || "AHT";
  const seq = adminState.settings.nextInvoiceSeq || 1002;
  document.getElementById("invNumber").value = `${prefix}-${new Date().getFullYear()}-${seq}`;
  document.getElementById("invDate").value = new Date().toISOString().slice(0, 10);
  document.getElementById("invCustName").value = "";
  document.getElementById("invCustPhone").value = "";
  document.getElementById("invCustEmail").value = "";
  document.getElementById("invCustGst").value = "";
  document.getElementById("invCustAddress").value = "";
  document.getElementById("invCarName").value = "Toyota Innova Crysta";
  document.getElementById("invCarNumber").value = "";
  document.getElementById("invTripSummary").value = "";
  document.getElementById("invDiscount").value = 0;
  document.getElementById("invGstRate").value = 5;
  document.getElementById("invAdvance").value = 0;
  document.getElementById("invStatus").value = "Unpaid";
  document.getElementById("invNotes").value = `Thank you for traveling with ${adminState.settings.brandName || "Ahmedabad Holiday Tours"}! 24x7 Support: ${adminState.settings.phone || "9426458161"}`;
  adminState.invItems = [
    { description: "Outstation Cab Charges", qty: 300, unit: "Km", rate: 18 },
    { description: "Driver Allowance", qty: 1, unit: "Days", rate: 400 }
  ];
  renderInvoiceItemsEditor();
  renderInvoicePreview();
};

window.addInvoiceItem = function (description = "", qty = 1, unit = "Trip", rate = 0) {
  adminState.invItems.push({ description, qty, unit, rate });
  renderInvoiceItemsEditor();
  renderInvoicePreview();
};

window.removeInvoiceItem = function (idx) {
  adminState.invItems.splice(idx, 1);
  renderInvoiceItemsEditor();
  renderInvoicePreview();
};

function renderInvoiceItemsEditor() {
  const wrap = document.getElementById("invItemsContainer");
  if (!wrap) return;
  wrap.innerHTML = adminState.invItems
    .map(
      (it, idx) => `
    <div class="inv-item-row">
      <input type="text" placeholder="Item description" value="${escapeHtml(it.description)}" oninput="updateInvItem(${idx}, 'description', this.value)" />
      <input type="number" step="any" placeholder="Qty" value="${it.qty}" oninput="updateInvItem(${idx}, 'qty', this.value)" />
      <input type="text" placeholder="Unit" value="${escapeHtml(it.unit)}" oninput="updateInvItem(${idx}, 'unit', this.value)" />
      <input type="number" step="any" placeholder="Rate ₹" value="${it.rate}" oninput="updateInvItem(${idx}, 'rate', this.value)" />
      <button type="button" class="btn btn-danger" style="padding:7px 10px;" onclick="removeInvoiceItem(${idx})">✕</button>
    </div>`
    )
    .join("");
}

window.updateInvItem = function (idx, field, val) {
  if (!adminState.invItems[idx]) return;
  adminState.invItems[idx][field] = field === "qty" || field === "rate" ? Number(val) || 0 : val;
  renderInvoicePreview();
};

function populateInvoiceCarSuggestions() {
  const dl = document.getElementById("invCarSuggestions");
  if (!dl) return;
  dl.innerHTML = (adminState.taxis || [])
    .map((t) => `<option value="${escapeHtml(t.name)}"></option>`)
    .join("");
}

function gatherInvoiceFormData() {
  return {
    invoiceNumber: document.getElementById("invNumber").value.trim(),
    invoiceDate: document.getElementById("invDate").value,
    customerName: document.getElementById("invCustName").value.trim(),
    customerPhone: document.getElementById("invCustPhone").value.trim(),
    customerEmail: document.getElementById("invCustEmail").value.trim(),
    customerGst: document.getElementById("invCustGst").value.trim(),
    customerAddress: document.getElementById("invCustAddress").value.trim(),
    carName: document.getElementById("invCarName").value.trim(),
    carNumber: document.getElementById("invCarNumber").value.trim(),
    tripSummary: document.getElementById("invTripSummary").value.trim(),
    items: adminState.invItems,
    discount: Number(document.getElementById("invDiscount").value) || 0,
    gstRate: Number(document.getElementById("invGstRate").value) || 0,
    advancePaid: Number(document.getElementById("invAdvance").value) || 0,
    paymentStatus: document.getElementById("invStatus").value,
    notes: document.getElementById("invNotes").value.trim()
  };
}

function renderInvoicePreview() {
  const sheet = document.getElementById("invoicePreview");
  if (!sheet) return;
  const inv = gatherInvoiceFormData();
  const s = adminState.settings;
  const t = computeInvoiceTotals(inv);
  const halfGst = t.gstAmount / 2;

  sheet.innerHTML = `
    <div class="inv-header">
      <div class="inv-brand">
        <img src="images/logo.jpg" alt="Logo" />
        <div>
          <strong style="font-size:1.2rem; color:var(--maroon); display:block;">${escapeHtml(s.brandName || "Ahmedabad Holiday Tours")}</strong>
          <span style="font-size:0.78rem; color:var(--muted); display:block;">${escapeHtml(s.address || "")}</span>
          <span style="font-size:0.78rem; color:var(--maroon); font-weight:700;">📞 ${escapeHtml(s.phone || "9426458161")} • ✉️ ${escapeHtml(s.email || "")}</span>
          ${s.gstNumber ? `<span style="display:block; font-size:0.76rem; color:var(--ink);"><strong>GSTIN:</strong> ${escapeHtml(s.gstNumber)}</span>` : ""}
        </div>
      </div>
      <div style="text-align:right;">
        <span style="display:inline-block; background:var(--maroon); color:var(--gold-bright); padding:4px 12px; border-radius:6px; font-weight:800; font-size:0.82rem; letter-spacing:0.06em;">TAX INVOICE</span>
        <div style="margin-top:8px; font-size:0.86rem;">
          <div><strong>No:</strong> ${escapeHtml(inv.invoiceNumber || "DRAFT")}</div>
          <div><strong>Date:</strong> ${escapeHtml(inv.invoiceDate || "-")}</div>
          <div><strong>Status:</strong> <span class="badge badge-${escapeHtml((inv.paymentStatus || "unpaid").toLowerCase())}">${escapeHtml(inv.paymentStatus)}</span></div>
        </div>
      </div>
    </div>

    <div class="inv-meta-grid">
      <div class="inv-box">
        <strong style="color:var(--maroon); font-size:0.76rem; text-transform:uppercase;">Billed To</strong>
        <div style="margin-top:4px;">
          <strong>${escapeHtml(inv.customerName || "Customer Name")}</strong><br>
          ${inv.customerPhone ? `Phone: ${escapeHtml(inv.customerPhone)}<br>` : ""}
          ${inv.customerEmail ? `Email: ${escapeHtml(inv.customerEmail)}<br>` : ""}
          ${inv.customerAddress ? `${escapeHtml(inv.customerAddress)}<br>` : ""}
          ${inv.customerGst ? `GSTIN: ${escapeHtml(inv.customerGst)}` : ""}
        </div>
      </div>
      <div class="inv-box">
        <strong style="color:var(--maroon); font-size:0.76rem; text-transform:uppercase;">Trip &amp; Vehicle Details</strong>
        <div style="margin-top:4px;">
          ${inv.carName ? `<div><strong>Car / Vehicle:</strong> ${escapeHtml(inv.carName)}${inv.carNumber ? ` (${escapeHtml(inv.carNumber)})` : ""}</div>` : ""}
          <div>${escapeHtml(inv.tripSummary || "All Gujarat Cab / Tour Package Service")}</div>
        </div>
      </div>
    </div>

    <table class="inv-table">
      <thead>
        <tr>
          <th>#</th>
          <th>Description</th>
          <th>Qty / Unit</th>
          <th>Rate</th>
          <th style="text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${(inv.items || [])
          .map((it, i) => {
            const amt = (Number(it.qty) || 0) * (Number(it.rate) || 0);
            return `
            <tr>
              <td>${i + 1}</td>
              <td>${escapeHtml(it.description)}</td>
              <td>${Number(it.qty) || 0} ${escapeHtml(it.unit || "")}</td>
              <td>${formatINR(it.rate)}</td>
              <td style="text-align:right;"><strong>${formatINR(amt)}</strong></td>
            </tr>`;
          })
          .join("")}
      </tbody>
    </table>

    <div class="inv-totals">
      <div><span>Subtotal</span><strong>${formatINR(t.subtotal)}</strong></div>
      ${t.discount > 0 ? `<div><span>Discount</span><strong>- ${formatINR(t.discount)}</strong></div>` : ""}
      ${
        t.gstRate > 0
          ? `
        <div><span>CGST (${t.gstRate / 2}%)</span><strong>${formatINR(halfGst)}</strong></div>
        <div><span>SGST (${t.gstRate / 2}%)</span><strong>${formatINR(halfGst)}</strong></div>
      `
          : `<div><span>GST</span><strong>Nil (0%)</strong></div>`
      }
      <div class="inv-grand"><span>Grand Total</span><span>${formatINR(t.grandTotal)}</span></div>
      <div><span>Advance Paid</span><strong>${formatINR(t.advancePaid)}</strong></div>
      <div style="color:${t.balanceDue > 0 ? "#b91c1c" : "#15803d"}; font-weight:800;">
        <span>Balance Due</span><span>${formatINR(t.balanceDue)}</span>
      </div>
    </div>

    <div style="margin-top:18px; border-top:1px dashed #d6c8ba; padding-top:12px; display:flex; justify-content:space-between; gap:16px; flex-wrap:wrap; font-size:0.78rem; color:var(--muted);">
      <div style="flex:1; min-width:220px;">
        <strong style="color:var(--maroon);">Payment &amp; Bank Details</strong><br>
        ${escapeHtml(s.bankDetails || "")}<br><br>
        <strong style="color:var(--maroon);">Terms &amp; Notes</strong><br>
        ${escapeHtml(inv.notes || "")}
      </div>
      <div style="text-align:right; align-self:flex-end;">
        <div style="margin-bottom:26px; font-weight:700; color:var(--maroon);">For, ${escapeHtml(s.brandName || "Ahmedabad Holiday Tours")}</div>
        <div style="border-top:1px solid #999; padding-top:4px; font-weight:600;">Authorized Signatory</div>
      </div>
    </div>
  `;
}

function renderInvoicesList() {
  const wrap = document.getElementById("invoicesTableWrap");
  if (!wrap) return;
  if (!adminState.invoices.length) {
    wrap.innerHTML = `<p style="color:var(--muted);">No invoices created yet.</p>`;
    return;
  }
  wrap.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Invoice #</th>
          <th>Date</th>
          <th>Customer</th>
          <th>Grand Total</th>
          <th>Balance Due</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${adminState.invoices
          .map((inv) => {
            const t = computeInvoiceTotals(inv);
            return `
            <tr>
              <td><strong>${escapeHtml(inv.invoiceNumber)}</strong></td>
              <td>${escapeHtml(inv.invoiceDate)}</td>
              <td><strong>${escapeHtml(inv.customerName)}</strong><br><small>${escapeHtml(inv.customerPhone)}${inv.carName ? ` • 🚕 ${escapeHtml(inv.carName)}` : ""}</small></td>
              <td><strong>${formatINR(t.grandTotal)}</strong></td>
              <td style="color:${t.balanceDue > 0 ? "#b91c1c" : "#15803d"}; font-weight:700;">${formatINR(t.balanceDue)}</td>
              <td><span class="badge badge-${escapeHtml((inv.paymentStatus || "unpaid").toLowerCase())}">${escapeHtml(inv.paymentStatus)}</span></td>
              <td>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <button class="btn btn-outline" style="padding:5px 10px; font-size:0.78rem;" onclick="loadInvoiceToEditor('${escapeHtml(inv.id)}')">Edit / View</button>
                  <button class="btn btn-gold" style="padding:5px 10px; font-size:0.78rem;" onclick="loadInvoiceToEditor('${escapeHtml(inv.id)}'); setTimeout(() => window.print(), 150);">🖨️ PDF</button>
                  <button class="btn btn-danger" style="padding:5px 10px; font-size:0.78rem;" onclick="deleteInvoice('${escapeHtml(inv.id)}')">✕</button>
                </div>
              </td>
            </tr>`;
          })
          .join("")}
      </tbody>
    </table>
  `;
}

window.loadInvoiceToEditor = function (id) {
  const inv = adminState.invoices.find((i) => i.id === id);
  if (!inv) return;
  document.getElementById("invEditId").value = inv.id;
  document.getElementById("invBuilderHeading").textContent = `Editing ${inv.invoiceNumber}`;
  document.getElementById("invNumber").value = inv.invoiceNumber || "";
  document.getElementById("invDate").value = inv.invoiceDate || "";
  document.getElementById("invCustName").value = inv.customerName || "";
  document.getElementById("invCustPhone").value = inv.customerPhone || "";
  document.getElementById("invCustEmail").value = inv.customerEmail || "";
  document.getElementById("invCustGst").value = inv.customerGst || "";
  document.getElementById("invCustAddress").value = inv.customerAddress || "";
  document.getElementById("invCarName").value = inv.carName || "";
  document.getElementById("invCarNumber").value = inv.carNumber || "";
  document.getElementById("invTripSummary").value = inv.tripSummary || "";
  document.getElementById("invDiscount").value = inv.discount || 0;
  document.getElementById("invGstRate").value = inv.gstRate ?? 5;
  document.getElementById("invAdvance").value = inv.advancePaid || 0;
  document.getElementById("invStatus").value = inv.paymentStatus || "Unpaid";
  document.getElementById("invNotes").value = inv.notes || "";
  adminState.invItems = structuredClone(inv.items || []);
  renderInvoiceItemsEditor();
  renderInvoicePreview();
};

window.deleteInvoice = async function (id) {
  if (!confirm("Delete this invoice?")) return;
  try {
    await api(`/api/admin/invoices/${encodeURIComponent(id)}`, { method: "DELETE" });
    showToast("Invoice deleted");
    await loadAllData();
  } catch (err) {
    showToast(err.message);
  }
};

window.shareInvoiceWhatsApp = function () {
  const inv = gatherInvoiceFormData();
  const t = computeInvoiceTotals(inv);
  const phone = String(inv.customerPhone || "").replace(/[^0-9]/g, "");
  const msg = `*${adminState.settings.brandName || "Ahmedabad Holiday Tours"} - INVOICE*\nInvoice No: ${inv.invoiceNumber}\nDate: ${inv.invoiceDate}\nCustomer: ${inv.customerName}${inv.carName ? `\nCar / Vehicle: ${inv.carName}${inv.carNumber ? " (" + inv.carNumber + ")" : ""}` : ""}\nTrip: ${inv.tripSummary || "Cab/Tour Service"}\nTotal Amount: ${formatINR(t.grandTotal)}\nAdvance Paid: ${formatINR(t.advancePaid)}\nBalance Due: ${formatINR(t.balanceDue)}\nStatus: ${inv.paymentStatus}\n\nThank you! Call ${adminState.settings.phone || "9426458161"}`;
  window.open(`https://wa.me/${phone.length === 10 ? "91" + phone : phone}?text=${encodeURIComponent(msg)}`, "_blank");
};

function resolveImg(src, fallback = "images/fleet-sedan.jpg") {
  const s = src || fallback;
  return s.startsWith("/") ? s.slice(1) : s;
}

function buildImagePickerHtml(currentImage, fallbackImage) {
  const activeImg = resolveImg(currentImage, fallbackImage);
  const options = Array.from(new Set([activeImg, ...(adminState.galleryImages || [])])).filter(Boolean);
  return `
    <div class="field" style="grid-column:1 / -1; background:#faf7f2; padding:12px; border-radius:12px; border:1px solid var(--border);">
      <label>Image (Upload New Photo, Pick From Gallery, or Paste URL)</label>
      <div style="display:flex; gap:12px; align-items:center; flex-wrap:wrap; margin-top:6px;">
        <img id="modalImgPreview" src="${escapeHtml(activeImg)}" alt="Preview" style="width:110px; height:72px; object-fit:cover; border-radius:10px; border:1.5px solid var(--gold); background:#eee;" />
        <div style="flex:1; min-width:210px; display:flex; flex-direction:column; gap:8px;">
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <input type="file" id="modalImgFileInput" accept="image/jpeg,image/png,image/webp,image/gif" style="flex:1; min-width:170px; padding:6px; background:#fff;" />
            <span id="modalUploadStatus" style="font-size:0.78rem; color:var(--maroon); font-weight:700;"></span>
          </div>
          <select id="modalImgGallerySelect">
            <option value="">-- Choose from Saved Gallery --</option>
            ${options.map((img) => `<option value="${escapeHtml(img)}" ${activeImg === img ? "selected" : ""}>${escapeHtml(img)}</option>`).join("")}
          </select>
          <input type="text" name="image" id="modalImgUrlInput" value="${escapeHtml(activeImg)}" placeholder="images/uploads/photo.jpg or https://..." required />
        </div>
      </div>
    </div>
  `;
}

function compressImageFile(file, maxDim = 960, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(reader.result);
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function wireImagePicker() {
  const preview = document.getElementById("modalImgPreview");
  const fileInput = document.getElementById("modalImgFileInput");
  const gallerySelect = document.getElementById("modalImgGallerySelect");
  const urlInput = document.getElementById("modalImgUrlInput");
  const statusEl = document.getElementById("modalUploadStatus");

  urlInput?.addEventListener("input", () => {
    if (urlInput.value.trim()) preview.src = resolveImg(urlInput.value.trim());
  });

  gallerySelect?.addEventListener("change", () => {
    if (gallerySelect.value) {
      urlInput.value = gallerySelect.value;
      preview.src = resolveImg(gallerySelect.value);
    }
  });

  fileInput?.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    statusEl.textContent = "Uploading...";
    try {
      const compressedDataUrl = await compressImageFile(file);
      const res = await api("/api/admin/upload-image", {
        method: "POST",
        body: JSON.stringify({ filename: file.name, dataUrl: compressedDataUrl })
      });
      urlInput.value = res.imagePath;
      preview.src = resolveImg(res.imagePath);
      if (!adminState.galleryImages.includes(res.imagePath)) {
        adminState.galleryImages.unshift(res.imagePath);
      }
      statusEl.textContent = "Uploaded ✓";
      showToast("Image uploaded! Click Save to update database.");
    } catch (err) {
      statusEl.textContent = "Upload failed";
      showToast(err.message);
    }
  });
}

// TAXIS CRUD
function renderTaxisTable() {
  document.getElementById("taxisTableWrap").innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Photo</th>
          <th>Vehicle</th>
          <th>Category &amp; Seats</th>
          <th>Rate / Km</th>
          <th>Driver DA</th>
          <th>Local / Airport</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${adminState.taxis
          .map(
            (t) => `
          <tr>
            <td><img src="${escapeHtml(resolveImg(t.image, "images/fleet-sedan.jpg"))}" alt="${escapeHtml(t.name)}" style="width:68px; height:44px; object-fit:cover; border-radius:8px; border:1px solid var(--border);" /></td>
            <td><strong>${escapeHtml(t.name)}</strong><br><small style="color:var(--muted);">${escapeHtml(t.badge || "")}</small></td>
            <td>${escapeHtml(t.category)} (${escapeHtml(t.seats)})</td>
            <td><strong>₹${Number(t.ratePerKm)}/km</strong></td>
            <td>₹${Number(t.driverAllowance)}/day</td>
            <td><small>${escapeHtml(t.localPackage || "-")}<br>Airport: ${escapeHtml(t.airportRate || "-")}</small></td>
            <td>
              <div style="display:flex; gap:6px;">
                <button class="btn btn-outline" style="padding:5px 10px; font-size:0.78rem;" onclick="openTaxiModal('${escapeHtml(t.id)}')">Edit</button>
                <button class="btn btn-danger" style="padding:5px 10px; font-size:0.78rem;" onclick="deleteTaxi('${escapeHtml(t.id)}')">Delete</button>
              </div>
            </td>
          </tr>`
          )
          .join("")}
      </tbody>
    </table>
  `;
}

window.openTaxiModal = function (id = null) {
  const t = id ? adminState.taxis.find((x) => x.id === id) : {};
  const card = document.getElementById("editorModalCard");
  card.innerHTML = `
    <div class="panel-head">
      <h3>${id ? "Edit Taxi" : "Add New Taxi"}</h3>
      <button class="btn btn-outline" onclick="closeEditorModal()">✕</button>
    </div>
    <form id="taxiEditorForm" class="form-grid">
      <div class="field"><label>Vehicle Name *</label><input name="name" value="${escapeHtml(t.name || "")}" required /></div>
      <div class="field"><label>Category</label><input name="category" value="${escapeHtml(t.category || "Sedan")}" /></div>
      <div class="field"><label>Seats</label><input name="seats" value="${escapeHtml(t.seats || "4 + 1")}" /></div>
      <div class="field"><label>Rate Per Km (₹)</label><input name="ratePerKm" type="number" value="${t.ratePerKm || 12}" required /></div>
      <div class="field"><label>Min Km / Day</label><input name="minKmPerDay" type="number" value="${t.minKmPerDay || 300}" /></div>
      <div class="field"><label>Driver Allowance (₹/day)</label><input name="driverAllowance" type="number" value="${t.driverAllowance || 300}" /></div>
      <div class="field"><label>Local 8Hr Package</label><input name="localPackage" value="${escapeHtml(t.localPackage || "₹1,800 (8 Hrs / 80 Km)")}" /></div>
      <div class="field"><label>Airport Rate</label><input name="airportRate" value="${escapeHtml(t.airportRate || "₹899")}" /></div>
      <div class="field" style="grid-column:1 / -1;"><label>Badge</label><input name="badge" value="${escapeHtml(t.badge || "Popular")}" /></div>
      ${buildImagePickerHtml(t.image, "images/fleet-sedan.jpg")}
      <div class="field" style="grid-column:1 / -1;"><label>Features (comma separated)</label><input name="features" value="${escapeHtml((t.features || ["Chilled AC", "GPS Tracked"]).join(", "))}" /></div>
      <div class="field" style="grid-column:1 / -1;"><label>Description</label><textarea name="description" rows="2">${escapeHtml(t.description || "")}</textarea></div>
      <div style="grid-column:1 / -1; display:flex; gap:10px;">
        <button type="submit" class="btn btn-primary" style="flex:1;">Save Vehicle to Database</button>
      </div>
    </form>
  `;
  document.getElementById("editorModal").classList.add("open");
  wireImagePicker();
  document.getElementById("taxiEditorForm").onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = Object.fromEntries(fd.entries());
    payload.features = String(payload.features || "").split(",").map((s) => s.trim()).filter(Boolean);
    await api(id ? `/api/admin/taxis/${encodeURIComponent(id)}` : "/api/admin/taxis", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(payload)
    });
    closeEditorModal();
    showToast("Vehicle & image saved to database!");
    await loadAllData();
  };
};

window.deleteTaxi = async function (id) {
  if (!confirm("Remove this vehicle?")) return;
  await api(`/api/admin/taxis/${encodeURIComponent(id)}`, { method: "DELETE" });
  showToast("Vehicle removed");
  await loadAllData();
};

// PACKAGES CRUD
function renderPackagesTable() {
  document.getElementById("packagesTableWrap").innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Photo</th>
          <th>Package Title</th>
          <th>Region</th>
          <th>Duration</th>
          <th>Price</th>
          <th>Vehicle</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${adminState.packages
          .map(
            (p) => `
          <tr>
            <td><img src="${escapeHtml(resolveImg(p.image, "images/pkg-dwarka.jpg"))}" alt="${escapeHtml(p.title)}" style="width:68px; height:44px; object-fit:cover; border-radius:8px; border:1px solid var(--border);" /></td>
            <td><strong>${escapeHtml(p.title)}</strong></td>
            <td>${escapeHtml(p.region)}</td>
            <td>${escapeHtml(p.duration)}</td>
            <td><strong>${formatINR(p.price)}</strong></td>
            <td>${escapeHtml(p.vehicleIncluded)}</td>
            <td>
              <div style="display:flex; gap:6px;">
                <button class="btn btn-outline" style="padding:5px 10px; font-size:0.78rem;" onclick="openPackageModal('${escapeHtml(p.id)}')">Edit</button>
                <button class="btn btn-danger" style="padding:5px 10px; font-size:0.78rem;" onclick="deletePackage('${escapeHtml(p.id)}')">Delete</button>
              </div>
            </td>
          </tr>`
          )
          .join("")}
      </tbody>
    </table>
  `;
}

window.openPackageModal = function (id = null) {
  const p = id ? adminState.packages.find((x) => x.id === id) : {};
  const card = document.getElementById("editorModalCard");
  card.innerHTML = `
    <div class="panel-head">
      <h3>${id ? "Edit Tour Package" : "Add Gujarat Tour Package"}</h3>
      <button class="btn btn-outline" onclick="closeEditorModal()">✕</button>
    </div>
    <form id="pkgEditorForm" class="form-grid">
      <div class="field" style="grid-column:1 / -1;"><label>Package Title *</label><input name="title" value="${escapeHtml(p.title || "")}" required /></div>
      <div class="field"><label>Region</label><input name="region" value="${escapeHtml(p.region || "Saurashtra Coast")}" /></div>
      <div class="field"><label>Duration</label><input name="duration" value="${escapeHtml(p.duration || "3 Days / 2 Nights")}" /></div>
      <div class="field"><label>Price (₹)</label><input name="price" type="number" value="${p.price || 8999}" required /></div>
      <div class="field"><label>Price Unit</label><input name="priceUnit" value="${escapeHtml(p.priceUnit || "per person")}" /></div>
      <div class="field" style="grid-column:1 / -1;"><label>Vehicle Included</label><input name="vehicleIncluded" value="${escapeHtml(p.vehicleIncluded || "Innova Crysta / Sedan")}" /></div>
      ${buildImagePickerHtml(p.image, "images/pkg-dwarka.jpg")}
      <div class="field" style="grid-column:1 / -1;"><label>Highlights (comma separated)</label><input name="highlights" value="${escapeHtml((p.highlights || []).join(", "))}" /></div>
      <div class="field" style="grid-column:1 / -1;"><label>Inclusions (comma separated)</label><input name="inclusions" value="${escapeHtml((p.inclusions || ["Private AC Cab", "Hotel Stay", "Breakfast"]).join(", "))}" /></div>
      <div class="field" style="grid-column:1 / -1;"><label>Itinerary (one day per line)</label><textarea name="itinerary" rows="3">${escapeHtml((p.itinerary || []).join("\n"))}</textarea></div>
      <div class="field" style="grid-column:1 / -1;"><label>SEO Description</label><textarea name="description" rows="2">${escapeHtml(p.description || "")}</textarea></div>
      <div style="grid-column:1 / -1;">
        <button type="submit" class="btn btn-primary" style="width:100%;">Save Package to Database</button>
      </div>
    </form>
  `;
  document.getElementById("editorModal").classList.add("open");
  wireImagePicker();
  document.getElementById("pkgEditorForm").onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = Object.fromEntries(fd.entries());
    payload.highlights = String(payload.highlights || "").split(",").map((s) => s.trim()).filter(Boolean);
    payload.inclusions = String(payload.inclusions || "").split(",").map((s) => s.trim()).filter(Boolean);
    payload.itinerary = String(payload.itinerary || "").split("\n").map((s) => s.trim()).filter(Boolean);
    await api(id ? `/api/admin/packages/${encodeURIComponent(id)}` : "/api/admin/packages", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(payload)
    });
    closeEditorModal();
    showToast("Package & image saved to database!");
    await loadAllData();
  };
};

window.deletePackage = async function (id) {
  if (!confirm("Delete this package?")) return;
  await api(`/api/admin/packages/${encodeURIComponent(id)}`, { method: "DELETE" });
  showToast("Package deleted");
  await loadAllData();
};

// BLOGS CRUD
function renderBlogsTable() {
  const wrap = document.getElementById("blogsAdminTableWrap");
  if (!wrap) return;
  if (!adminState.serverHasBlogsApi) {
    wrap.innerHTML = `
      <div style="background:#fef3c7; border:1px solid #f59e0b; color:#92400e; padding:16px; border-radius:12px; font-weight:600;">
        Purana server process chal raha hai jisme Blog API load nahi hua. Ek baar <strong>START_WEBSITE.bat</strong> par double-click karein (ya purana terminal band karke restart karein) aur page refresh karein — aapke saare 7 blogs yahan dikh jayenge!
      </div>
    `;
    return;
  }
  wrap.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Photo</th>
          <th>Blog Title</th>
          <th>Category</th>
          <th>Length</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${adminState.blogs
          .map((b) => {
            const words = (b.content || []).join(" ").split(/\s+/).filter(Boolean).length;
            return `
          <tr>
            <td><img src="${escapeHtml(resolveImg(b.image, "images/pkg-dwarka.jpg"))}" alt="${escapeHtml(b.title)}" style="width:68px; height:44px; object-fit:cover; border-radius:8px; border:1px solid var(--border);" /></td>
            <td><strong>${escapeHtml(b.title)}</strong>${b.featured ? ` <span class="badge badge-partial">⭐ Pillar Guide</span>` : ""}<br><small style="color:var(--muted);">${escapeHtml(b.date || "")}</small></td>
            <td>${escapeHtml(b.category)}</td>
            <td><strong>${words} words</strong><br><small>${escapeHtml(b.readTime || "")}</small></td>
            <td><span class="badge ${b.published !== false ? "badge-confirmed" : "badge-pending"}">${b.published !== false ? "Published" : "Draft"}</span></td>
            <td>
              <div style="display:flex; gap:6px;">
                <button class="btn btn-outline" style="padding:5px 10px; font-size:0.78rem;" onclick="openBlogModal('${escapeHtml(b.id)}')">Edit</button>
                <button class="btn btn-danger" style="padding:5px 10px; font-size:0.78rem;" onclick="deleteBlog('${escapeHtml(b.id)}')">Delete</button>
              </div>
            </td>
          </tr>`;
          })
          .join("")}
      </tbody>
    </table>
  `;
}

window.openBlogModal = function (id = null) {
  const b = id ? adminState.blogs.find((x) => x.id === id) : {};
  const card = document.getElementById("editorModalCard");
  const contentText = (b.content || []).join("\n\n");
  card.innerHTML = `
    <div class="panel-head">
      <h3>${id ? "Edit Blog Article" : "Write New Long-Form Blog"}</h3>
      <button class="btn btn-outline" onclick="closeEditorModal()">✕</button>
    </div>
    <form id="blogEditorForm" class="form-grid">
      <div class="field" style="grid-column:1 / -1;"><label>Article Title *</label><input name="title" value="${escapeHtml(b.title || "")}" required /></div>
      <div class="field">
        <label>Category</label>
        <select name="category">
          ${["Pilgrimage", "Weekend", "Cab Tips", "Gujarat Guide"]
            .map((c) => `<option value="${c}" ${b.category === c ? "selected" : ""}>${c}</option>`)
            .join("")}
        </select>
      </div>
      <div class="field"><label>Publish Date</label><input name="date" value="${escapeHtml(b.date || "December 2026")}" /></div>
      ${buildImagePickerHtml(b.image, "images/pkg-dwarka.jpg")}
      <div class="field" style="grid-column:1 / -1;"><label>Short Summary / Excerpt</label><textarea name="excerpt" rows="2" required>${escapeHtml(b.excerpt || "")}</textarea></div>
      <div class="field" style="grid-column:1 / -1;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
          <label style="margin:0;">Full Blog Content (Separate paragraphs with blank lines)</label>
          <span id="blogWordCount" style="font-size:0.78rem; font-weight:800; color:var(--maroon);">0 words</span>
        </div>
        <textarea name="content" id="blogContentTextarea" rows="12" placeholder="Write detailed long-form travel guide paragraphs..." required>${escapeHtml(contentText)}</textarea>
      </div>
      <div style="grid-column:1 / -1;">
        <button type="submit" class="btn btn-primary" style="width:100%;">Save Blog Post to Database</button>
      </div>
    </form>
  `;
  document.getElementById("editorModal").classList.add("open");
  wireImagePicker();

  const ta = document.getElementById("blogContentTextarea");
  const wc = document.getElementById("blogWordCount");
  const updateWc = () => {
    const words = (ta.value || "").trim().split(/\s+/).filter(Boolean).length;
    wc.textContent = `${words} words`;
  };
  ta.addEventListener("input", updateWc);
  updateWc();

  document.getElementById("blogEditorForm").onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = Object.fromEntries(fd.entries());
    await api(id ? `/api/admin/blogs/${encodeURIComponent(id)}` : "/api/admin/blogs", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(payload)
    });
    closeEditorModal();
    showToast("Blog article saved to database!");
    await loadAllData();
  };
};

window.deleteBlog = async function (id) {
  if (!confirm("Delete this blog post?")) return;
  await api(`/api/admin/blogs/${encodeURIComponent(id)}`, { method: "DELETE" });
  showToast("Blog post deleted");
  await loadAllData();
};

// ROUTES CRUD
function renderRoutesTable() {
  document.getElementById("routesAdminTableWrap").innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Route</th>
          <th>Distance</th>
          <th>Duration</th>
          <th>Sedan Fare</th>
          <th>SUV Fare</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${adminState.routes
          .map(
            (r) => `
          <tr>
            <td><strong>${escapeHtml(r.from)} → ${escapeHtml(r.to)}</strong></td>
            <td>${Number(r.distanceKm)} km</td>
            <td>${escapeHtml(r.duration)}</td>
            <td>${formatINR(r.sedanFare)}</td>
            <td>${formatINR(r.suvFare)}</td>
            <td>
              <div style="display:flex; gap:6px;">
                <button class="btn btn-outline" style="padding:5px 10px; font-size:0.78rem;" onclick="openRouteModal('${escapeHtml(r.id)}')">Edit</button>
                <button class="btn btn-danger" style="padding:5px 10px; font-size:0.78rem;" onclick="deleteRoute('${escapeHtml(r.id)}')">Delete</button>
              </div>
            </td>
          </tr>`
          )
          .join("")}
      </tbody>
    </table>
  `;
}

window.openRouteModal = function (id = null) {
  const r = id ? adminState.routes.find((x) => x.id === id) : {};
  const card = document.getElementById("editorModalCard");
  card.innerHTML = `
    <div class="panel-head">
      <h3>${id ? "Edit Route" : "Add Gujarat Route"}</h3>
      <button class="btn btn-outline" onclick="closeEditorModal()">✕</button>
    </div>
    <form id="routeEditorForm" class="form-grid">
      <div class="field"><label>From City</label><input name="from" value="${escapeHtml(r.from || "Ahmedabad")}" required /></div>
      <div class="field"><label>To City *</label><input name="to" value="${escapeHtml(r.to || "")}" required /></div>
      <div class="field"><label>Distance (Km)</label><input name="distanceKm" type="number" value="${r.distanceKm || 150}" required /></div>
      <div class="field"><label>Estimated Time</label><input name="duration" value="${escapeHtml(r.duration || "3 hrs")}" /></div>
      <div class="field"><label>Sedan Fare (₹)</label><input name="sedanFare" type="number" value="${r.sedanFare || 2000}" required /></div>
      <div class="field"><label>SUV Fare (₹)</label><input name="suvFare" type="number" value="${r.suvFare || 2800}" required /></div>
      <div style="grid-column:1 / -1;"><button type="submit" class="btn btn-primary" style="width:100%;">Save Route</button></div>
    </form>
  `;
  document.getElementById("editorModal").classList.add("open");
  document.getElementById("routeEditorForm").onsubmit = async (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(e.target).entries());
    await api(id ? `/api/admin/routes/${encodeURIComponent(id)}` : "/api/admin/routes", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(payload)
    });
    closeEditorModal();
    showToast("Route saved!");
    await loadAllData();
  };
};

window.deleteRoute = async function (id) {
  if (!confirm("Delete this route?")) return;
  await api(`/api/admin/routes/${encodeURIComponent(id)}`, { method: "DELETE" });
  showToast("Route removed");
  await loadAllData();
};

window.closeEditorModal = function () {
  document.getElementById("editorModal").classList.remove("open");
};

function populateSettingsForm() {
  const form = document.getElementById("settingsForm");
  if (!form) return;
  Object.entries(adminState.settings).forEach(([k, v]) => {
    if (form.elements[k]) form.elements[k].value = v ?? "";
  });
}

function setupEvents() {
  // Login
  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const password = document.getElementById("adminPasswordInput").value;
    try {
      const res = await fetch(API_BASE + "/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password })
      });
      const data = await parseJsonSafe(res);
      if (data._empty || data._nonJson) {
        throw new Error(`API not active on this host (HTTP ${res.status}). Push latest code (with functions/api) to GitHub & redeploy.`);
      }
      if (!res.ok) throw new Error(data.error || "Login failed");
      adminState.token = data.token;
      localStorage.setItem("aht_admin_token", data.token);
      document.getElementById("loginView").classList.add("hidden");
      document.getElementById("dashboardView").classList.remove("hidden");
      await loadAllData();
      resetInvoiceForm();
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById("logoutBtn").addEventListener("click", handleLogout);

  // Sidebar & Mobile tabs
  document.querySelectorAll(".nav-item[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  // Booking search & filter
  document.getElementById("bookingSearch")?.addEventListener("input", renderBookings);
  document.getElementById("bookingStatusFilter")?.addEventListener("change", renderBookings);

  // Invoice Live Preview Sync
  const invForm = document.getElementById("invoiceForm");
  invForm.querySelectorAll("input, select, textarea").forEach((el) => {
    el.addEventListener("input", renderInvoicePreview);
    el.addEventListener("change", renderInvoicePreview);
  });

  invForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const editId = document.getElementById("invEditId").value;
    const payload = gatherInvoiceFormData();
    if (!payload.customerName || !payload.customerPhone) {
      showToast("Customer name and phone are required.");
      return;
    }
    try {
      const saved = await api(editId ? `/api/admin/invoices/${encodeURIComponent(editId)}` : "/api/admin/invoices", {
        method: editId ? "PUT" : "POST",
        body: JSON.stringify(payload)
      });
      showToast(editId ? "Invoice updated in database!" : `Invoice ${saved.invoiceNumber} saved to database!`);
      await loadAllData();
      loadInvoiceToEditor(saved.id);
    } catch (err) {
      showToast(err.message);
    }
  });

  // Settings Save
  document.getElementById("settingsForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(e.target).entries());
    try {
      await api("/api/admin/settings", {
        method: "PUT",
        body: JSON.stringify(payload)
      });
      e.target.elements.newAdminPassword.value = "";
      showToast("Brand & Invoice settings saved!");
      await loadAllData();
    } catch (err) {
      showToast(err.message);
    }
  });

  // Modal backdrop close
  document.getElementById("editorModal").addEventListener("click", (e) => {
    if (e.target.id === "editorModal") closeEditorModal();
  });
}

async function boot() {
  setupEvents();
  if (adminState.token) {
    try {
      document.getElementById("loginView").classList.add("hidden");
      document.getElementById("dashboardView").classList.remove("hidden");
      await loadAllData();
      resetInvoiceForm();
    } catch {
      handleLogout();
    }
  }
}

boot();
