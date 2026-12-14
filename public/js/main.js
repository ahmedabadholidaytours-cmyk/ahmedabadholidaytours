const state = {
  settings: {
    brandName: "Ahmedabad Holiday Tours",
    phone: "9426458161",
    whatsapp: "919426458161",
    email: "ahmedabadholidaytours@gmail.com",
    instagramUrl: "https://www.instagram.com/ahmedabad_holiday_tours/",
    facebookUrl: "https://www.facebook.com/share/1AB8avzvY4/",
    address: "Shiromani Complex, Opp. National Expressway 1, Haridarshan Park, C.T.M, Hatkeshwar, Ahmedabad, Gujarat – 380009, India."
  },
  taxis: [],
  packages: [],
  routes: [],
  blogs: [],
  fleetCategory: "All",
  packageRegion: "All"
};

function resolveImg(src, fallback = "images/fleet-sedan.jpg") {
  const s = src || fallback;
  return s.startsWith("/") ? s.slice(1) : s;
}

const FALLBACK_PUBLIC_DATA = {
  taxis: [
    { id: "taxi-dzire", name: "Maruti Suzuki Swift Dzire", category: "Sedan", seats: "4 + 1", ac: true, ratePerKm: 11, minKmPerDay: 300, driverAllowance: 300, localPackage: "₹1,800 (8 Hrs / 80 Km)", airportRate: "₹799", image: "images/fleet-sedan.jpg", badge: "Most Booked", features: ["Chilled AC", "GPS Tracked", "Clean Seat Covers", "Verified Driver"], description: "Ideal budget-friendly sedan for Ahmedabad airport transfers, corporate rides, and solo/couple Gujarat outstation cab bookings." },
    { id: "taxi-aura", name: "Hyundai Aura / Honda Amaze", category: "Executive Sedan", seats: "4 + 1", ac: true, ratePerKm: 12, minKmPerDay: 300, driverAllowance: 300, localPackage: "₹2,000 (8 Hrs / 80 Km)", airportRate: "₹899", image: "images/fleet-sedan.jpg", badge: "Executive Choice", features: ["Plush Rear Seat", "Fast Charger", "Chilled AC", "Sanitized Cabin"], description: "Smooth, quiet executive sedan tailored for business trips to GIFT City, Vadodara, Surat, and comfortable family city tours." },
    { id: "taxi-ertiga", name: "Maruti Suzuki Ertiga", category: "Family MPV", seats: "6 + 1", ac: true, ratePerKm: 14, minKmPerDay: 300, driverAllowance: 350, localPackage: "₹2,400 (8 Hrs / 80 Km)", airportRate: "₹1,199", image: "images/hero-car.jpg", badge: "Family Value", features: ["Dual Row AC", "6 Passenger Comfort", "Carrier Optional", "Music System"], description: "Spacious 7-seater family cab built for affordable Gujarat pilgrimage tours to Ambaji, Dwarka, Somnath, and Statue of Unity." },
    { id: "taxi-crysta", name: "Toyota Innova Crysta", category: "Premium SUV / MPV", seats: "7 + 1", ac: true, ratePerKm: 18, minKmPerDay: 300, driverAllowance: 400, localPackage: "₹3,200 (8 Hrs / 80 Km)", airportRate: "₹1,499", image: "images/hero-car.jpg", badge: "Highway King", features: ["Captain Seats", "Roof Carrier", "Dual Zone AC", "Highway Suspension"], description: "Gujarat's #1 highway touring MPV for long-distance luxury road trips across Saurashtra, Kutch, Mount Abu, and Udaipur." },
    { id: "taxi-hycross", name: "Toyota Innova Hycross", category: "Luxury Hybrid MPV", seats: "7 + 1", ac: true, ratePerKm: 22, minKmPerDay: 300, driverAllowance: 450, localPackage: "₹4,000 (8 Hrs / 80 Km)", airportRate: "₹1,899", image: "images/hero-car.jpg", badge: "VIP Luxury", features: ["Ottoman Lounge Seats", "Whisper-Quiet Cabin", "Premium Audio", "Chauffeur Uniform"], description: "Next-gen luxury hybrid MPV for VIP guests, NRI family visits, corporate delegations, and premium Gujarat heritage holidays." },
    { id: "taxi-tempo", name: "17-Seater Tempo Traveller", category: "Group Coach", seats: "17 + 1", ac: true, ratePerKm: 25, minKmPerDay: 300, driverAllowance: 500, localPackage: "₹5,500 (8 Hrs / 80 Km)", airportRate: "₹2,800", image: "images/fleet-tempo.jpg", badge: "Group Favourite", features: ["Pushback Seats", "LED TV & Mic", "Ample Luggage Boot", "Full AC Vents"], description: "Best group vehicle for joint families, wedding baraat transfers, college outings, and corporate team retreats across Gujarat." },
    { id: "taxi-urbania", name: "Force Urbania Luxury Van", category: "Ultra-Luxury Group Van", seats: "16 + 1", ac: true, ratePerKm: 32, minKmPerDay: 300, driverAllowance: 600, localPackage: "₹7,500 (8 Hrs / 80 Km)", airportRate: "₹3,800", image: "images/fleet-tempo.jpg", badge: "Ultra Premium", features: ["Individual AC Louvers", "USB-C Every Seat", "Panoramic Windows", "Air Suspension"], description: "European-style luxury tourist van offering unmatched legroom and silent highway cruising for elite group tours in Gujarat." }
  ],
  packages: [
    { id: "pkg-dwarka-somnath", title: "Dwarka, Somnath & Diu Sacred Yatra", region: "Saurashtra Coast", duration: "5 Days / 4 Nights", price: 14999, priceUnit: "per person (Min 4 Pax)", vehicleIncluded: "Innova Crysta / Sedan Option", image: "images/pkg-dwarka.jpg", rating: 4.9, highlights: ["Dwarkadhish Temple & Bet Dwarka Ferry", "Nageshwar Jyotirlinga & Rukmini Temple", "Somnath Jyotirlinga Evening Aarti"], inclusions: ["Private AC Cab from Ahmedabad", "3-Star Heritage Hotels", "Daily Breakfast", "All Sightseeing & Toll"], itinerary: ["Day 1: Ahmedabad to Jamnagar & Dwarka.", "Day 2: Dwarkadhish, Bet Dwarka & Nageshwar.", "Day 3: Porbandar to Somnath.", "Day 4: Somnath & Diu Beach.", "Day 5: Return to Ahmedabad."], description: "Complete pilgrimage and coastal Gujarat holiday starting from Ahmedabad covering two sacred Jyotirlingas, Bet Dwarka, Porbandar, and Diu." },
    { id: "pkg-sou", title: "Statue of Unity & Narmada Valley Escape", region: "Central Gujarat", duration: "2 Days / 1 Night", price: 5499, priceUnit: "per person", vehicleIncluded: "AC Sedan / Ertiga", image: "images/pkg-sou.jpg", rating: 4.9, highlights: ["Statue of Unity Viewing Gallery", "Laser Projection Mapping Show", "Jungle Safari & Valley of Flowers"], inclusions: ["Round-trip AC Taxi from Ahmedabad", "Tent City / Resort Stay", "Breakfast & Dinner"], itinerary: ["Day 1: Ahmedabad to Kevadia -> Statue of Unity & Laser Show.", "Day 2: Sardar Sarovar Dam & Jungle Safari -> Return to Ahmedabad."], description: "Hassle-free weekend tour from Ahmedabad to the world's tallest statue at Ekta Nagar (Kevadia), complete with laser show and safari." },
    { id: "pkg-kutch", title: "Rann of Kutch White Desert Festival", region: "Kutch Region", duration: "4 Days / 3 Nights", price: 12500, priceUnit: "per person", vehicleIncluded: "Innova Crysta / Ertiga", image: "images/pkg-kutch.jpg", rating: 4.8, highlights: ["Dhordo White Rann Sunset", "Kalo Dungar & Magnetic Hill", "Mandvi Vijay Vilas Palace"], inclusions: ["AC Cab Throughout Tour", "Luxury Bhunga / Tent Stay", "Cultural Folk Night"], itinerary: ["Day 1: Ahmedabad to Bhuj.", "Day 2: Dhordo White Rann Sunset.", "Day 3: Kalo Dungar & Mandvi Beach.", "Day 4: Return to Ahmedabad."], description: "Experience the magical white salt desert of Kutch from Ahmedabad with traditional mud Bhunga stays, Kutch handicrafts, and Mandvi beach." },
    { id: "pkg-gir", title: "Gir National Park Lion Safari & Somnath", region: "Saurashtra Wildlife", duration: "3 Days / 2 Nights", price: 9800, priceUnit: "per person", vehicleIncluded: "AC Sedan / SUV", image: "images/pkg-gir.jpg", rating: 4.9, highlights: ["Gir Gypsy Safari", "Asiatic Lion Spotting", "Somnath Evening Aarti"], inclusions: ["Private AC Taxi", "Jungle Resort Stay", "All Meals at Resort"], itinerary: ["Day 1: Ahmedabad to Sasan Gir.", "Day 2: Morning Lion Safari & Somnath.", "Day 3: Junagadh Uparkot & Return."], description: "Thrilling wildlife and spiritual combo tour from Ahmedabad to Sasan Gir — the only home of Asiatic Lions — paired with Somnath." }
  ],
  routes: [
    { from: "Ahmedabad", to: "Bhavnagar", distanceKm: 170, duration: "3 hrs 30 mins", sedanFare: 2399, suvFare: 2799 },
    { from: "Ahmedabad", to: "Rajkot", distanceKm: 216, duration: "4 hrs", sedanFare: 2299, suvFare: 2799 },
    { from: "Ahmedabad", to: "Jamnagar", distanceKm: 305, duration: "5 hrs 45 mins", sedanFare: 3599, suvFare: 4200 },
    { from: "Ahmedabad", to: "Vadodara", distanceKm: 112, duration: "2 hrs 10 mins", sedanFare: 1699, suvFare: 1999 },
    { from: "Ahmedabad", to: "Surat", distanceKm: 265, duration: "4 hrs 45 mins", sedanFare: 3799, suvFare: 4499 },
    { from: "Ahmedabad", to: "Statue of Unity (Kevadia)", distanceKm: 200, duration: "3 hrs 30 mins", sedanFare: 3399, suvFare: 3899 },
    { from: "Ahmedabad", to: "Somnath", distanceKm: 410, duration: "7 hrs 30 mins", sedanFare: 5299, suvFare: 5699 },
    { from: "Ahmedabad", to: "Dwarka", distanceKm: 440, duration: "8 hrs", sedanFare: 5599, suvFare: 5999 },
    { from: "Ahmedabad", to: "Junagadh", distanceKm: 315, duration: "6 hrs", sedanFare: 3999, suvFare: 4499 },
    { from: "Bharuch", to: "Vadodara", distanceKm: 75, duration: "1 hr 30 mins", sedanFare: 1899, suvFare: 2299 }
  ]
};

function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 3600);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatINR(num) {
  return "₹" + Number(num || 0).toLocaleString("en-IN");
}

function syncBrandInfo() {
  const s = state.settings;
  document.querySelectorAll("[data-brand-name]").forEach((el) => {
    el.textContent = s.brandName;
  });
  document.querySelectorAll("[data-brand-phone]").forEach((el) => {
    el.textContent = s.phone;
  });
  document.querySelectorAll("[data-brand-phone-link]").forEach((el) => {
    el.href = `tel:${s.phone}`;
  });
  document.querySelectorAll("[data-brand-wa-link]").forEach((el) => {
    el.href = `https://wa.me/${s.whatsapp}`;
  });
  document.querySelectorAll("[data-brand-email]").forEach((el) => {
    el.textContent = s.email;
    el.href = `mailto:${s.email}`;
  });
  document.querySelectorAll("[data-brand-address]").forEach((el) => {
    el.textContent = s.address;
  });

  // Dynamic Instagram & Facebook links from Admin Settings
  const igUrl = (s.instagramUrl || "").trim();
  const fbUrl = (s.facebookUrl || "").trim();
  document.querySelectorAll("[data-brand-insta]").forEach((el) => {
    if (igUrl) {
      el.href = igUrl;
      el.style.display = "";
    } else {
      el.style.display = "none";
    }
  });
  document.querySelectorAll("[data-brand-fb]").forEach((el) => {
    if (fbUrl) {
      el.href = fbUrl;
      el.style.display = "";
    } else {
      el.style.display = "none";
    }
  });

  const igSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg>`;
  const fbSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z"/></svg>`;

  const socialLinksHtml = [
    igUrl
      ? `<a href="${escapeHtml(igUrl)}" target="_blank" rel="noopener" aria-label="Instagram" style="display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border-radius:999px;background:rgba(255,255,255,0.12);color:#fff;font-size:0.82rem;font-weight:700;border:1px solid rgba(245,183,59,0.45);">${igSvg} Instagram</a>`
      : "",
    fbUrl
      ? `<a href="${escapeHtml(fbUrl)}" target="_blank" rel="noopener" aria-label="Facebook" style="display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border-radius:999px;background:rgba(24,119,242,0.28);color:#fff;font-size:0.82rem;font-weight:700;border:1px solid rgba(245,183,59,0.45);">${fbSvg} Facebook</a>`
      : ""
  ]
    .filter(Boolean)
    .join("");

  const topRight = document.querySelector(".topbar-right");
  if (topRight) {
    let holder = topRight.querySelector(".topbar-social");
    if (!holder) {
      holder = document.createElement("span");
      holder.className = "topbar-social";
      holder.style.cssText = "display:inline-flex;gap:10px;align-items:center;";
      topRight.appendChild(holder);
    }
    holder.innerHTML = [
      igUrl ? `<a href="${escapeHtml(igUrl)}" target="_blank" rel="noopener">Instagram</a>` : "",
      fbUrl ? `<a href="${escapeHtml(fbUrl)}" target="_blank" rel="noopener">Facebook</a>` : ""
    ]
      .filter(Boolean)
      .join(" • ");
  }

  const footerLast = document.querySelector(".footer-grid > div:last-child");
  if (footerLast) {
    let fHolder = footerLast.querySelector(".footer-social");
    if (!fHolder) {
      fHolder = document.createElement("div");
      fHolder.className = "footer-social";
      fHolder.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;";
      footerLast.appendChild(fHolder);
    }
    fHolder.innerHTML = socialLinksHtml;
  }
}

function renderFleet() {
  const grid = document.getElementById("fleetGrid");
  if (!grid) return;

  const limit = Number(grid.dataset.limit) || 0;
  const filtered = state.taxis.filter((t) => {
    if (state.fleetCategory === "All") return true;
    if (state.fleetCategory === "Sedan") return t.category.toLowerCase().includes("sedan");
    if (state.fleetCategory === "MPV") return t.category.toLowerCase().includes("mpv") || t.category.toLowerCase().includes("suv");
    if (state.fleetCategory === "Group") return t.category.toLowerCase().includes("coach") || t.category.toLowerCase().includes("van") || t.category.toLowerCase().includes("group");
    return true;
  });
  const list = limit > 0 ? filtered.slice(0, limit) : filtered;

  grid.innerHTML = list
    .map(
      (t, idx) => `
    <article class="card cab-card" data-reveal="zoom" style="--reveal-delay:${(idx % 3) * 110}ms;">
      <div class="cab-shine"></div>
      <div class="card-media">
        <img src="${escapeHtml(resolveImg(t.image, "images/fleet-sedan.jpg"))}" alt="${escapeHtml(t.name)} taxi in Ahmedabad Gujarat" loading="lazy" />
        <span class="card-badge">${escapeHtml(t.badge || t.category)}</span>
        <span class="card-price-tag">₹${Number(t.ratePerKm)}/km</span>
        <div class="cab-hover-road" aria-hidden="true">
          <span class="cab-hover-car">
            <svg width="36" height="18" viewBox="0 0 64 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M8 20L14 10C15.5 7.6 18 6 21 6H38C41.5 6 44.5 7.8 46.5 10.5L53 13C56.5 14 59 16.8 59 20.5V23H6V21.5C6 20.7 6.8 20 8 20Z" fill="#F5B73B" stroke="#FFFFFF" stroke-width="1.8"/>
              <path d="M18 9H36L42 13H15L18 9Z" fill="#2C0714"/>
              <circle cx="17" cy="24" r="5" fill="#1E1815" stroke="#FFFFFF" stroke-width="2"/>
              <circle cx="47" cy="24" r="5" fill="#1E1815" stroke="#FFFFFF" stroke-width="2"/>
            </svg>
          </span>
          <span class="cab-hover-label">Ready 24×7 • Instant Dispatch</span>
        </div>
      </div>
      <div class="card-body">
        <div class="card-meta">
          <span>${escapeHtml(t.category)}</span>
          <span>${escapeHtml(t.seats)} Seats • ${t.ac ? "AC" : "Non-AC"}</span>
        </div>
        <h3>${escapeHtml(t.name)}</h3>
        <p class="card-desc">${escapeHtml(t.description)}</p>
        <div class="spec-grid">
          <div><span>Local 8Hr/80Km</span><strong>${escapeHtml(t.localPackage || "On Request")}</strong></div>
          <div><span>Airport Drop</span><strong>${escapeHtml(t.airportRate || "₹799+")}</strong></div>
          <div><span>Driver Allowance</span><strong>₹${Number(t.driverAllowance)}/day</strong></div>
          <div><span>Min Billing</span><strong>${Number(t.minKmPerDay)} km/day</strong></div>
        </div>
        <div class="chip-list">
          ${(t.features || []).slice(0, 4).map((f) => `<span class="chip">${escapeHtml(f)}</span>`).join("")}
        </div>
        <div class="card-footer">
          <button class="btn btn-primary" onclick='openBookingModal(${JSON.stringify({
            serviceType: "Outstation Cab",
            itemName: t.name
          })})'>Book Now</button>
          <a class="btn btn-whatsapp" target="_blank" rel="noopener" href="https://wa.me/${state.settings.whatsapp}?text=${encodeURIComponent(
            `Hello ${state.settings.brandName}, I want to book ${t.name} (₹${t.ratePerKm}/km).`
          )}">WhatsApp</a>
        </div>
      </div>
    </article>`
    )
    .join("");
  observeReveals(grid);
}

function renderPackages() {
  const grid = document.getElementById("packagesGrid");
  if (!grid) return;

  const limit = Number(grid.dataset.limit) || 0;
  const filtered = state.packages.filter((p) => {
    if (state.packageRegion === "All") return true;
    return (p.region || "").toLowerCase().includes(state.packageRegion.toLowerCase());
  });
  const list = limit > 0 ? filtered.slice(0, limit) : filtered;

  grid.innerHTML = list
    .map(
      (p, idx) => `
    <article class="card" data-reveal="zoom" style="--reveal-delay:${(idx % 3) * 110}ms;">
      <div class="card-media">
        <img src="${escapeHtml(resolveImg(p.image, "images/pkg-dwarka.jpg"))}" alt="${escapeHtml(p.title)}" loading="lazy" />
        <span class="card-badge">${escapeHtml(p.duration)}</span>
        <span class="card-price-tag">${formatINR(p.price)}</span>
      </div>
      <div class="card-body">
        <div class="card-meta">
          <span>${escapeHtml(p.region)}</span>
          <span>★ ${Number(p.rating || 4.9).toFixed(1)} • ${escapeHtml(p.vehicleIncluded)}</span>
        </div>
        <h3>${escapeHtml(p.title)}</h3>
        <p class="card-desc">${escapeHtml(p.description)}</p>
        <div class="chip-list">
          ${(p.highlights || []).slice(0, 3).map((h) => `<span class="chip">${escapeHtml(h)}</span>`).join("")}
        </div>
        <div class="card-footer">
          <button class="btn btn-outline" onclick="openItinerary('${escapeHtml(p.id)}')">Itinerary</button>
          <button class="btn btn-primary" onclick='openBookingModal(${JSON.stringify({
            serviceType: "Tour Package",
            itemName: p.title,
            estimatedAmount: p.price
          })})'>Book Package</button>
        </div>
      </div>
    </article>`
    )
    .join("");
  observeReveals(grid);
}

function renderRoutes() {
  const tbody = document.getElementById("routesTableBody");
  if (!tbody) return;
  tbody.innerHTML = state.routes
    .map(
      (r) => `
    <tr>
      <td><strong>${escapeHtml(r.from)} → ${escapeHtml(r.to)}</strong></td>
      <td>${Number(r.distanceKm)} km • ${escapeHtml(r.duration)}</td>
      <td><strong style="color:var(--maroon);">${formatINR(r.sedanFare)}</strong></td>
      <td><strong style="color:var(--maroon);">${formatINR(r.suvFare)}</strong></td>
      <td>
        <button class="btn btn-gold" style="padding:7px 14px; font-size:0.8rem;" onclick='openBookingModal(${JSON.stringify({
          serviceType: document.getElementById("qbServiceType")?.value || "Outstation Cab",
          itemName: `${r.from} to ${r.to} Cab`,
          pickupCity: r.from,
          dropCity: r.to,
          estimatedAmount: r.sedanFare
        })})'>Book Route</button>
      </td>
    </tr>`
    )
    .join("");
}

function initCalculator() {
  const taxiSelect = document.getElementById("calcTaxi");
  const tripType = document.getElementById("calcTripType");
  const preset = document.getElementById("calcPreset");
  const daysInput = document.getElementById("calcDays");
  const kmInput = document.getElementById("calcKm");
  const kmLabel = document.getElementById("calcKmLabel");
  const totalEl = document.getElementById("calcTotal");
  const subtitleEl = document.getElementById("calcSubtitle");
  const breakdownEl = document.getElementById("calcBreakdown");
  const bookBtn = document.getElementById("calcBookBtn");

  if (!taxiSelect) return;

  taxiSelect.innerHTML = state.taxis
    .map((t) => `<option value="${escapeHtml(t.id)}">${escapeHtml(t.name)} (₹${t.ratePerKm}/km)</option>`)
    .join("");

  let latestEstimate = { total: 0, taxiName: "" };

  function updateCalc() {
    const taxi = state.taxis.find((t) => t.id === taxiSelect.value) || state.taxis[0];
    if (!taxi) return;

    const mode = tripType.value;
    const days = Math.max(1, Number(daysInput.value) || 1);
    const rawKm = Number(kmInput.value) || 300;
    kmLabel.textContent = `${rawKm} km`;

    let total = 0;
    let rows = [];

    if (mode === "airport") {
      const numeric = Number(String(taxi.airportRate || "999").replace(/[^0-9]/g, "")) || 999;
      total = numeric;
      subtitleEl.textContent = "Ahmedabad Sardar Vallabhbhai Patel Airport (AMD) Pick / Drop";
      rows = [
        ["Vehicle", taxi.name],
        ["Transfer Type", "Airport Pick or Drop"],
        ["Parking / Toll", "At actuals if applicable"]
      ];
    } else if (mode === "local") {
      const numeric = Number(String(taxi.localPackage || "1800").replace(/[^0-9]/g, "")) || taxi.ratePerKm * 150;
      total = numeric * days;
      subtitleEl.textContent = "Ahmedabad City Local Sightseeing (8 Hrs / 80 Km per day)";
      rows = [
        ["Vehicle", taxi.name],
        ["Package Rate", `${taxi.localPackage} × ${days} day(s)`],
        ["Extra Km / Hr", `₹${taxi.ratePerKm}/km beyond 80 km`]
      ];
    } else {
      const minBillKm = mode === "round" ? days * (taxi.minKmPerDay || 300) : rawKm;
      const chargeableKm = Math.max(rawKm, minBillKm);
      const kmCharge = chargeableKm * taxi.ratePerKm;
      const driverCharge = days * (taxi.driverAllowance || 300);
      total = kmCharge + driverCharge;
      subtitleEl.textContent =
        mode === "round"
          ? `Outstation Round Trip (${days} day(s) • Min ${taxi.minKmPerDay}/day)`
          : "Outstation One-Way Drop Estimate";
      rows = [
        ["Chargeable Distance", `${chargeableKm} km × ₹${taxi.ratePerKm}/km`],
        ["Base Cab Fare", formatINR(kmCharge)],
        ["Driver Allowance", `${days} day(s) × ₹${taxi.driverAllowance} = ${formatINR(driverCharge)}`],
        ["Toll & State Tax", "On actuals (FASTag)"]
      ];
    }

    totalEl.textContent = formatINR(total);
    breakdownEl.innerHTML = rows
      .map(([k, v]) => `<div class="breakdown-row"><span>${escapeHtml(k)}</span><strong>${escapeHtml(v)}</strong></div>`)
      .join("");

    latestEstimate = { total, taxiName: taxi.name };
  }

  preset.addEventListener("change", () => {
    const val = Number(preset.value);
    if (val > 0) {
      const dist = tripType.value === "round" ? val * 2 : val;
      kmInput.value = Math.min(3000, Math.max(50, dist));
      daysInput.value = dist > 550 ? 2 : 1;
    }
    updateCalc();
  });

  [taxiSelect, tripType, daysInput, kmInput].forEach((el) => {
    el.addEventListener("input", updateCalc);
    el.addEventListener("change", updateCalc);
  });

  bookBtn.addEventListener("click", () => {
    openBookingModal({
      serviceType: tripType.value === "airport" ? "Airport Transfer" : "Outstation Cab",
      itemName: latestEstimate.taxiName,
      estimatedAmount: latestEstimate.total
    });
  });

  updateCalc();
}

window.openItinerary = function (pkgId) {
  const pkg = state.packages.find((p) => p.id === pkgId);
  if (!pkg) return;
  const modal = document.getElementById("itineraryModal");
  const body = document.getElementById("itineraryModalBody");
  body.innerHTML = `
    <div class="modal-header">
      <div>
        <span class="eyebrow" style="margin-bottom:4px;">${escapeHtml(pkg.region)} • ${escapeHtml(pkg.duration)}</span>
        <h3 style="margin:0; color:var(--maroon-dark);">${escapeHtml(pkg.title)}</h3>
      </div>
      <button class="icon-close" onclick="closeItinerary()">✕</button>
    </div>
    <img src="${escapeHtml(resolveImg(pkg.image, "images/pkg-dwarka.jpg"))}" alt="${escapeHtml(pkg.title)}" style="width:100%; height:auto; max-height:340px; object-fit:contain; background:#f7f2eb; border-radius:14px; margin-bottom:14px;" />
    <p style="color:var(--muted); margin-top:0;">${escapeHtml(pkg.description)}</p>
    <div style="display:flex; justify-content:space-between; align-items:center; background:var(--gold-soft); padding:12px 16px; border-radius:12px; margin-bottom:14px;">
      <div>
        <strong style="color:var(--maroon-dark); font-size:1.25rem;">${formatINR(pkg.price)}</strong>
        <span style="font-size:0.82rem; color:var(--muted); display:block;">${escapeHtml(pkg.priceUnit)}</span>
      </div>
      <span class="chip" style="background:#fff;">Vehicle: ${escapeHtml(pkg.vehicleIncluded)}</span>
    </div>
    <h4 style="margin:0 0 8px; color:var(--maroon);">Day-by-Day Itinerary</h4>
    <ul style="padding-left:18px; margin:0 0 14px; display:flex; flex-direction:column; gap:6px; font-size:0.92rem;">
      ${(pkg.itinerary || []).map((d) => `<li>${escapeHtml(d)}</li>`).join("")}
    </ul>
    <h4 style="margin:0 0 8px; color:var(--maroon);">Package Inclusions</h4>
    <div class="chip-list">
      ${(pkg.inclusions || []).map((i) => `<span class="chip">✓ ${escapeHtml(i)}</span>`).join("")}
    </div>
    <div style="display:flex; gap:10px; flex-wrap:wrap;">
      <button class="btn btn-primary" style="flex:1;" onclick='closeItinerary(); openBookingModal(${JSON.stringify({
        serviceType: "Tour Package",
        itemName: pkg.title,
        estimatedAmount: pkg.price
      })})'>Book This Package</button>
      <a class="btn btn-whatsapp" target="_blank" rel="noopener" href="https://wa.me/${state.settings.whatsapp}?text=${encodeURIComponent(
        `Hello ${state.settings.brandName}, please share details for ${pkg.title} (${pkg.duration}).`
      )}">WhatsApp Inquiry</a>
    </div>
  `;
  modal.classList.add("open");
};

window.closeItinerary = function () {
  document.getElementById("itineraryModal").classList.remove("open");
};

window.openBookingModal = function (prefill = {}) {
  const modal = document.getElementById("bookingModal");
  if (prefill.serviceType) document.getElementById("bmServiceType").value = prefill.serviceType;
  if (prefill.itemName) document.getElementById("bmItemName").value = prefill.itemName;
  if (prefill.pickupCity) document.getElementById("bmPickup").value = prefill.pickupCity;
  if (prefill.dropCity) document.getElementById("bmDrop").value = prefill.dropCity;
  if (prefill.estimatedAmount) document.getElementById("bmEstimate").value = prefill.estimatedAmount;
  const dateInput = document.getElementById("bmDate");
  if (!dateInput.value) dateInput.value = new Date().toISOString().slice(0, 10);
  modal.classList.add("open");
};

window.closeBookingModal = function () {
  document.getElementById("bookingModal").classList.remove("open");
};

const API_BASE = window.location.protocol === "file:" ? "http://localhost:5000" : "";

async function submitBooking(payload) {
  try {
    const res = await fetch(API_BASE + "/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Could not submit booking");
    }
    return res.json();
  } catch (err) {
    if (window.location.protocol === "file:") {
      return { id: `BK-LOCAL-${Date.now().toString().slice(-4)}`, ...payload };
    }
    throw err;
  }
}

function initFancyEffects() {
  // 1. Preloader Intro (Logo + Car Driving on Track)
  const preloader = document.getElementById("pagePreloader");
  if (preloader) {
    const hidePreloader = () => {
      preloader.classList.add("done");
      setTimeout(() => preloader.remove(), 650);
    };
    setTimeout(hidePreloader, 1150);
  }

  // 2. Car Cursor Follower & Golden Route Trail (Desktop mouse only)
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const carEl = document.createElement("div");
    carEl.id = "carCursor";
    carEl.className = "car-cursor";
    carEl.innerHTML = `
      <svg width="24" height="14" viewBox="0 0 64 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M8 20L14 10C15.5 7.6 18 6 21 6H38C41.5 6 44.5 7.8 46.5 10.5L53 13C56.5 14 59 16.8 59 20.5V23H6V21.5C6 20.7 6.8 20 8 20Z" fill="#5B142C" stroke="#F5B73B" stroke-width="2.5"/>
        <path d="M18 9H36L42 13H15L18 9Z" fill="#F5B73B"/>
        <circle cx="17" cy="24" r="5" fill="#1E1815" stroke="#FFFFFF" stroke-width="2"/>
        <circle cx="47" cy="24" r="5" fill="#1E1815" stroke="#FFFFFF" stroke-width="2"/>
      </svg>
    `;
    document.body.appendChild(carEl);

    let targetX = -100, targetY = -100;
    let curX = -100, curY = -100;
    let lastSparkAt = 0;
    let tilt = 0;

    window.addEventListener("mousemove", (e) => {
      const dx = e.clientX - targetX;
      targetX = e.clientX;
      targetY = e.clientY;
      tilt = Math.max(-18, Math.min(18, dx * 0.7));

      const now = performance.now();
      if (now - lastSparkAt > 48) {
        lastSparkAt = now;
        const spark = document.createElement("span");
        spark.className = "cursor-spark";
        spark.style.left = `${e.clientX + 20}px`;
        spark.style.top = `${e.clientY + 22}px`;
        document.body.appendChild(spark);
        setTimeout(() => spark.remove(), 550);
      }

      const overInteractive = e.target?.closest("a, button, .card, .feature-card, .info-card, .filter-pill");
      carEl.classList.toggle("hovering", Boolean(overInteractive));
    });

    const animateCursor = () => {
      curX += (targetX + 22 - curX) * 0.22;
      curY += (targetY + 22 - curY) * 0.22;
      tilt *= 0.9;
      carEl.style.transform = `translate(${curX}px, ${curY}px) translate(-50%, -50%) rotate(${tilt.toFixed(1)}deg)`;
      requestAnimationFrame(animateCursor);
    };
    requestAnimationFrame(animateCursor);
  }

  // 3. Interactive Golden Spotlight Hover on All Cards
  document.addEventListener("mousemove", (e) => {
    const card = e.target?.closest(".card, .feature-card, .info-card, .pillar-card, .review-card");
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    card.style.setProperty("--my", `${e.clientY - rect.top}px`);
  });

  // 4. Hero Rotating Highlight Text
  const rotator = document.getElementById("heroRotator");
  if (rotator) {
    const phrases = ["Outstation Cabs", "One-Way Drops", "24×7 Airport Taxis", "Dwarka & Kutch Tours"];
    let idx = 0;
    setInterval(() => {
      rotator.classList.add("fade-out");
      setTimeout(() => {
        idx = (idx + 1) % phrases.length;
        rotator.textContent = phrases[idx];
        rotator.classList.remove("fade-out");
      }, 360);
    }, 2800);
  }

  // 5. Hero Car Switcher Showcase
  const switcherBtns = document.querySelectorAll("#heroCarSwitcher .car-switch-btn");
  const showcaseImg = document.getElementById("heroShowcaseImg");
  const showcaseTitle = document.getElementById("heroShowcaseTitle");
  const showcaseSub = document.getElementById("heroShowcaseSub");
  const showcaseBtn = document.getElementById("heroShowcaseBtn");
  switcherBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      switcherBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (showcaseImg) {
        showcaseImg.classList.add("switching");
        setTimeout(() => {
          showcaseImg.src = btn.dataset.img;
          if (showcaseTitle) showcaseTitle.textContent = btn.dataset.title;
          if (showcaseSub) showcaseSub.textContent = btn.dataset.sub;
          if (showcaseBtn) {
            showcaseBtn.textContent = btn.dataset.rate;
            showcaseBtn.onclick = () => openBookingModal({ serviceType: "Outstation Cab", itemName: btn.dataset.name });
          }
          showcaseImg.classList.remove("switching");
        }, 200);
      }
    });
  });

  // 6. Tabbed Quick Booking Strip
  document.querySelectorAll("#qbTabs .qb-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll("#qbTabs .qb-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const svcInput = document.getElementById("qbServiceType");
      const dropInput = document.getElementById("qbDrop");
      if (svcInput) svcInput.value = tab.dataset.service || "Outstation Cab";
      if (dropInput && tab.dataset.dropPh) dropInput.placeholder = tab.dataset.dropPh;
    });
  });

  // 7. Animated Number Counters
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = Number(el.dataset.count) || 0;
    const suffix = el.dataset.suffix || "";
    const duration = 1200;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = Math.round(target * eased);
      el.textContent = val.toLocaleString("en-IN") + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

let scrollObserver = null;

function observeReveals(scope = document) {
  const targets = scope.querySelectorAll("[data-reveal]:not(.revealed)");
  if (!targets.length) return;

  if (!scrollObserver) {
    scrollObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            scrollObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -45px 0px" }
    );
  }

  targets.forEach((el) => scrollObserver.observe(el));
}

function initScrollProgress() {
  let bar = document.getElementById("scrollProgressBar");
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "scrollProgressBar";
    bar.className = "scroll-progress-bar";
    document.body.appendChild(bar);
  }
  const update = () => {
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
    bar.style.width = `${pct.toFixed(1)}%`;
  };
  window.addEventListener("scroll", update, { passive: true });
  update();
}

function setupInteractions() {
  initFancyEffects();
  initScrollProgress();
  observeReveals(document);
  // Navbar scroll shadow
  const navbar = document.getElementById("navbar");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 20) navbar.classList.add("scrolled");
    else navbar.classList.remove("scrolled");
  });

  // Hero 3D Car Tilt Effect
  const carCard = document.getElementById("heroCarCard");
  if (carCard) {
    carCard.addEventListener("mousemove", (e) => {
      if (window.innerWidth < 768) return;
      const rect = carCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      carCard.style.transform = `rotateY(${x * 9}deg) rotateX(${-y * 7}deg)`;
    });
    carCard.addEventListener("mouseleave", () => {
      carCard.style.transform = "rotateY(0deg) rotateX(0deg)";
    });
  }

  // Mobile Drawer
  const drawer = document.getElementById("mobileDrawer");
  document.getElementById("openDrawerBtn")?.addEventListener("click", () => drawer.classList.add("open"));
  document.getElementById("closeDrawerBtn")?.addEventListener("click", () => drawer.classList.remove("open"));
  drawer?.addEventListener("click", (e) => {
    if (e.target === drawer) drawer.classList.remove("open");
  });
  document.querySelectorAll(".drawer-link").forEach((a) => {
    a.addEventListener("click", () => drawer.classList.remove("open"));
  });

  // Modals close on backdrop
  ["bookingModal", "itineraryModal", "blogModal"].forEach((id) => {
    const m = document.getElementById(id);
    m?.addEventListener("click", (e) => {
      if (e.target === m) m.classList.remove("open");
    });
  });

  // Blog Filters
  document.querySelectorAll("#blogFilters .filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#blogFilters .filter-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderBlog(btn.dataset.blogCat || "All");
    });
  });

  // FAQ Search Filter
  document.getElementById("faqSearchInput")?.addEventListener("input", (e) => {
    const q = (e.target.value || "").toLowerCase().trim();
    document.querySelectorAll("#faqList .faq-item").forEach((item) => {
      const txt = item.textContent.toLowerCase();
      item.style.display = !q || txt.includes(q) ? "" : "none";
    });
  });

  // Fleet Filters
  document.querySelectorAll("#fleetFilters .filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#fleetFilters .filter-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.fleetCategory = btn.dataset.cat;
      renderFleet();
    });
  });

  // Package Filters
  document.querySelectorAll("#pkgFilters .filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#pkgFilters .filter-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.packageRegion = btn.dataset.region;
      renderPackages();
    });
  });

  // FAQ Accordion
  document.querySelectorAll(".faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      item.classList.toggle("open");
    });
  });

  // Scroll Reveal Observer handled by observeReveals()
  observeReveals(document);

  // Quick Book Form
  document.getElementById("quickBookForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      customerName: document.getElementById("qbName").value,
      phone: document.getElementById("qbPhone").value,
      pickupCity: document.getElementById("qbPickup").value,
      dropCity: document.getElementById("qbDrop").value,
      itemName: document.getElementById("qbVehicle").value,
      serviceType: document.getElementById("qbServiceType")?.value || "Outstation Cab"
    };
    try {
      const created = await submitBooking(payload);
      e.target.reset();
      document.getElementById("qbPickup").value = "Ahmedabad";
      showToast(`Booking ${created.id} received! We'll call you shortly on ${payload.phone}.`);
    } catch (err) {
      showToast(err.message);
    }
  });

  // Full Booking Modal Form
  const bmForm = document.getElementById("bookingModalForm");
  bmForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(bmForm);
    const payload = Object.fromEntries(fd.entries());
    try {
      const created = await submitBooking(payload);
      closeBookingModal();
      bmForm.reset();
      showToast(`Confirmed! Inquiry #${created.id} saved. Call 9426458161 for urgent dispatch.`);
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById("contactBookingForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(e.target).entries());
    try {
      const created = await submitBooking(payload);
      e.target.reset();
      showToast(`Inquiry #${created.id} submitted! We will call you shortly on ${payload.phone}.`);
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById("bmWhatsappBtn")?.addEventListener("click", () => {
    const fd = new FormData(bmForm);
    const p = Object.fromEntries(fd.entries());
    const text = `Hello ${state.settings.brandName},\nName: ${p.customerName || "Guest"}\nPhone: ${p.phone || ""}\nService: ${p.serviceType}\nItem: ${p.itemName}\nRoute: ${p.pickupCity} to ${p.dropCity}\nDate: ${p.travelDate}\nPassengers: ${p.passengers}\nNotes: ${p.notes || "-"}`;
    window.open(`https://wa.me/${state.settings.whatsapp}?text=${encodeURIComponent(text)}`, "_blank");
  });
}

const BLOG_POSTS = [
  {
    "id": "blog-pillar-gujarat",
    "category": "Gujarat Guide",
    "featured": true,
    "published": true,
    "readTime": "8 min read",
    "date": "December 2026",
    "title": "Ultimate All-Gujarat Road Trip & Taxi Travel Guide From Ahmedabad (2026–2027)",
    "image": "images/pkg-kutch.jpg",
    "excerpt": "Our flagship 1,250+ word complete Gujarat road trip guide covering Dwarka, Somnath, Statue of Unity, White Rann of Kutch, Sasan Gir, North Gujarat, cab selection, and airport pickups.",
    "content": [
      "Gujarat is one of India's best states for family road trips, spiritual pilgrimages, heritage exploration, and business travel. With wide multi-lane highways, the high-speed National Expressway 1, clean highway food courts, and safe late-night connectivity, traveling by private chauffeur-driven cab from Ahmedabad gives families, senior citizens, and NRI visitors complete freedom over their schedule. Unlike fixed train or bus timetables, hiring a dedicated AC sedan, Toyota Innova Crysta, or Tempo Traveller allows you to stop at iconic stepwells, taste authentic Kathiyawadi or Kutchi cuisine, attend early-morning temple Aartis, and enjoy comfortable doorstep pickups from Sardar Vallabhbhai Patel International Airport (AMD) or any residence in Ahmedabad.",
      "Quick Planning Tip From Our Dispatch Desk: Located right at Shiromani Complex, Opp. National Expressway 1, C.T.M, Hatkeshwar, Ahmedabad, our fleet connects directly onto the Ahmedabad–Vadodara Expressway and Saurashtra/North Gujarat corridors without wasting time in inner-city traffic.",
      "1. Dwarka, Bet Dwarka & Somnath Sacred Jyotirlinga Circuit: The Saurashtra pilgrimage corridor remains the single most requested holiday circuit booked with Ahmedabad Holiday Tours. Covering roughly 1,150 to 1,250 kilometers over 4 to 5 days, this route links two revered Jyotirlingas — Nageshwar and Somnath — alongside the ancient kingdom of Lord Krishna at Dwarka.",
      "Recommended Route & Day-by-Day Flow: Depart Ahmedabad around 6:00 AM via Bagodara, Limbdi, and Rajkot toward Jamnagar. Many travelers enjoy a midday break at Jamnagar's Lakhota Lake and Bala Hanuman Temple before reaching Dwarka by evening in time for Sandhya Aarti at Dwarkadhish Temple. On Day 2, board the morning boat ferry (or cross the Sudarshan Setu cable-stayed bridge) to Bet Dwarka, followed by Gopi Talav, Nageshwar Jyotirlinga, and Rukmini Devi Temple.",
      "On Day 3, drive along the scenic coastal highway from Dwarka to Somnath with a meaningful stop at Porbandar's Kirti Mandir (Mahatma Gandhi's birthplace) and Sudama Temple. Reaching Somnath before sunset lets you experience the Arabian Sea shoreline, Somnath Mahadev Evening Aarti, and the mesmerizing Sound & Light Show. Day 4 can include Bhalka Tirth, Triveni Sangam, and either an excursion to Diu's beaches and Portuguese fort or a wildlife detour to Sasan Gir before returning comfortably to Ahmedabad on Day 5.",
      "2. Statue of Unity (Ekta Nagar / Kevadia) Weekend Escape via Expressway 1: Standing at 182 meters beside the Narmada River, the Statue of Unity is only 200 kilometers from Ahmedabad — making it ideal for both a single-day round trip and a relaxed 2-day weekend getaway. Traveling in a private AC cab via National Expressway 1 through Vadodara and Dabhoi takes approximately 3.5 to 4 hours each way. Book the 153-meter Viewing Gallery pass online in advance, stay back for the Unity Glow Garden and Laser Projection Mapping Show, and pair it with Jungle Safari Park, Valley of Flowers, Cactus Garden, and Narmada Ekta Cruise.",
      "3. White Rann of Kutch, Bhuj & Mandvi Cultural Trail: Between November and February, the Great Rann of Kutch transforms into a shimmering white salt desert stretching to the horizon. From Ahmedabad, the drive to Bhuj is around 340 kilometers (6.5 hours) via Viramgam, Halvad, and Samakhiali. Start Day 1 exploring Bhuj's Aina Mahal, Prag Mahal, Swaminarayan Temple, and Bhujodi handicraft weavers. On Day 2, collect your desert entry permit at Bhirandiyara check-post (carry original Aadhaar/Passport IDs) and visit Nirona village before witnessing sunset and moonrise over the White Desert at Dhordo. Day 3 takes you up to Kalo Dungar and south to Mandvi's Vijay Vilas Palace and golden beach.",
      "4. Sasan Gir Asiatic Lion Safari & Junagadh Girnar Ropeway: Wildlife enthusiasts fly into Ahmedabad Airport specifically to visit Sasan Gir National Park, the last natural refuge of the wild Asiatic Lion. Located roughly 360 kilometers from Ahmedabad (7 hours), Gir pairs naturally with Somnath Temple and Junagadh's Uparkot Fort and Mount Girnar Ropeway. Secure official Gir Jungle Trail Gypsy safari permits weeks ahead for the 6:00 AM slot, or use Devalia Safari Park as a guaranteed-sighting family backup.",
      "5. North Gujarat Heritage & Mount Abu – Udaipur Hill Circuit: Within 2 hours of Ahmedabad lie the 11th-century Modhera Sun Temple and UNESCO World Heritage Rani ki Vav stepwell at Patan. Extending north takes you to Shaktipeeth Ambaji Temple and further into Rajasthan's Aravalli hills at Mount Abu (230 km) and Udaipur (260 km).",
      "6. How to Choose the Right Taxi in Ahmedabad for Your Group: Maruti Swift Dzire / Hyundai Aura (₹11–₹12/km) fits couples, corporate travelers, and airport drops; Maruti Ertiga (₹14/km) is our value 6+1 family MPV; Toyota Innova Crysta (₹18/km) and Hycross (₹22/km) deliver unmatched highway comfort with captain seats; and 17-Seater Tempo Traveller (₹25/km) or Force Urbania (₹32/km) keep large groups together.",
      "7. Transparent Cab Billing & Ahmedabad Airport Pickup Checklist: Always verify four transparent numbers: per-km rate, minimum daily km billing (300 km/day for round trips), daily driver allowance (₹300–₹600/day), and actual FASTag toll/parking receipts. For arrivals at Ahmedabad Airport (Terminal 1 or Terminal 2), share your flight number for live tracking and official GST invoices. Call or WhatsApp 9426458161 anytime 24×7."
    ]
  },
  {
    "id": "blog-dwarka-somnath",
    "category": "Pilgrimage",
    "readTime": "6 min read",
    "date": "December 2026",
    "title": "Complete Ahmedabad to Dwarka & Somnath Road Trip Guide (2026–2027)",
    "image": "images/pkg-dwarka.jpg",
    "published": true,
    "excerpt": "Complete 5-day route guide from Ahmedabad covering Rajkot, Jamnagar, Dwarkadhish Temple, Bet Dwarka ferry & Sudarshan Setu, Nageshwar Jyotirlinga, Porbandar, Somnath Aarti, and best cab options for families.",
    "content": [
      "Planning a sacred pilgrimage from Ahmedabad to Dwarka and Somnath is one of the most fulfilling journeys across Gujarat. Whether you are traveling with elderly parents, visiting as an NRI family, or organizing a group yatra, having a private chauffeur-driven cab allows you to move comfortably at your own pace without rushing for train platforms or bus connections. The entire Saurashtra spiritual circuit covers approximately 1,150 to 1,250 kilometers over 4 to 5 well-paced days.",
      "Day 1 — Ahmedabad to Jamnagar & Dwarka (Approx. 440 km / 8 Hours): We strongly recommend an early 6:00 AM pickup from Ahmedabad via Sarkhej–Bavla–Bagodara–Limbdi–Rajkot–Jamnagar. Breakfast stops near Limbdi or Chotila offer fresh Kathiyawadi snacks, tea, and clean washrooms. By afternoon, you can pause at Jamnagar's serene Lakhota Lake and the famous Bala Hanuman Sankirtan Temple before continuing along the smooth coastal highway to Dwarka. Reaching Dwarka before 5:30 PM lets you check in comfortably, refresh, and attend the unforgettable evening Sandhya Aarti at Dwarkadhish Jagat Mandir beside the Gomti Ghat.",
      "Day 2 — Dwarkadhish, Bet Dwarka Island & Nageshwar Jyotirlinga: Begin early with Mangala or Shringar Darshan at Dwarkadhish Temple, followed by a visit to Gomti Ghat and Sudama Setu. Next, drive 30 km north to Okha to cross over to Bet Dwarka Island — either via the scenic Sudarshan Setu cable-stayed sea bridge or traditional morning boat ferry. Explore the historic Krishna temple at Bet Dwarka before visiting Gopi Talav (famous for sacred Gopi Chandan clay) and Nageshwar Jyotirlinga, one of the twelve revered Jyotirlingas of Lord Shiva. On the return to Dwarka town, stop at Rukmini Devi Temple and watch sunset over the Arabian Sea from Bhadkeshwar Mahadev Temple.",
      "Day 3 — Dwarka to Porbandar & Somnath Jyotirlinga (Approx. 240 km / 4.5 Hours): Leave Dwarka after breakfast along the breezy coastal highway toward Porbandar. Pay tribute at Kirti Mandir (birthplace of Mahatma Gandhi) and the ancient Sudama Temple before proceeding south to Veraval and Prabhas Patan (Somnath). Arriving by 4:00 PM gives your family ample time for Somnath Mahadev Darshan, the evening Aarti, and the dramatic Sound & Light Show illuminated against the Arabian Sea waves.",
      "Day 4 — Triveni Sangam, Bhalka Tirth & Diu or Gir Detour: On Day 4 morning, visit Triveni Sangam (confluence of Hiran, Kapila, and Saraswati rivers), Gita Mandir, and Bhalka Tirth. Many families choose to add a half-day coastal excursion to Diu Fort and Nagoa Beach (about 90 km away) or drive 1 hour inland to Sasan Gir for an Asiatic Lion safari before heading back toward Rajkot or Junagadh.",
      "Day 5 — Return Drive to Ahmedabad: Enjoy an unhurried drive back to Ahmedabad with optional halts at Virpur Jalaram Bapa Temple or Gondal's Naulakha Palace. Our driver ensures timely evening drop at Ahmedabad Airport, Kalupur Railway Station, or your residence.",
      "Choosing the Right Cab & Transparent Budget: For 2 to 3 travelers with moderate luggage, an AC Swift Dzire (₹11/km) or Hyundai Aura (₹12/km) keeps travel highly economical. For 4 to 7 family members or senior citizens who appreciate tall entry height, rear AC vents, and plush captain seats, our Toyota Innova Crysta (₹18/km) or Maruti Ertiga (₹14/km) is the gold standard on Saurashtra highways. For joint families of 10 to 17 guests, our pushback-seat 17-Seater Tempo Traveller (₹25/km) keeps everyone together with dedicated roof/boot luggage space. Always confirm minimum 300 km/day billing, daily driver allowance, and actual FASTag tolls in advance — or call Ahmedabad Holiday Tours at 9426458161 for an all-inclusive package quote with GST invoice.",
      "Temple Timings & Darshan Etiquette for Families: At Dwarkadhish Temple, Mangala Aarti begins early around 6:30 AM, followed by Shringar Darshan, Rajbhog, and Sandhya Aarti in the evening. Note that mobile phones, cameras, and leather belts are strictly prohibited inside the main sanctum; use the temple cloakroom near the entrance. At Somnath Mahadev Temple, Aarti happens three times daily (7:00 AM, 12:00 PM, and 7:00 PM), and the iconic Jay Somnath Sound & Light Show runs nightly around 8:00 PM against the crashing Arabian Sea.",
      "Where to Stay & Authentic Kathiyawadi Dining Stops: In Dwarka, staying near Bhadrakali Road or the Gomti Ghat corridor gives elderly family members a short 5-minute walk to the temple gates. In Somnath (Prabhas Patan), hotels along the Veraval–Somnath bypass offer peaceful sea-breeze views and easy cab parking. Along NH-27 and NH-47, popular highway food plazas near Limbdi, Chotila, and Gondal serve hygienic Gujarati thalis, hot bhajiyas, masala chaas, and Jain-friendly meal options on request.",
      "Essential Packing & Travel Checklist: Carry original Aadhaar or photo ID cards for hotel check-ins and Bet Dwarka ferry boarding, light cotton clothing for coastal daytime humidity, a light shawl for early morning temple breezes (November–February), comfortable slip-on sandals for easy removal at temple shoe stands, and prescribed motion-sickness tablets if traveling with young children along coastal curves.",
      "Why Book With Ahmedabad Holiday Tours (9426458161): Our experienced Saurashtra-route chauffeurs know every temple parking zone, bypass road, and clean rest stop between Ahmedabad, Jamnagar, Dwarka, Porbandar, Diu, and Somnath. We offer customizable 4-day, 5-day, and 7-day packages with Swift Dzire, Ertiga, Innova Crysta, Hycross, and 17-Seater Tempo Travellers — complete with transparent per-km billing or fixed package pricing and official GST invoices."
    ]
  },
  {
    "id": "blog-statue-of-unity",
    "category": "Weekend",
    "readTime": "5 min read",
    "date": "December 2026",
    "title": "Statue of Unity (Ekta Nagar) 2-Day Weekend Itinerary & Express Cab Guide",
    "image": "images/pkg-sou.jpg",
    "published": true,
    "excerpt": "How to travel from Ahmedabad to Kevadia via National Expressway 1 in 3.5 hours, Viewing Gallery ticket slots, Jungle Safari, Laser Show timings, and local transport tips.",
    "content": [
      "Standing 182 meters tall along the picturesque Narmada River valley, the Statue of Unity at Ekta Nagar (Kevadia) has become Gujarat's premier family weekend getaway. Located roughly 200 kilometers from Ahmedabad, it is easily accessible for both a thrilling same-day return trip and a relaxed 2-day, 1-night resort or Tent City stay. When you start from Ahmedabad Holiday Tours' C.T.M / National Expressway 1 dispatch hub, your cab enters the Ahmedabad–Vadodara Expressway within minutes, making the highway drive smooth, fast, and stress-free.",
      "Best Departure Timing & Highway Route: For a same-day or 2-day trip, schedule your Ahmedabad pickup between 6:00 AM and 6:30 AM. The route follows National Expressway 1 toward Vadodara, then connects via Dabhoi and Rajpipla road directly into Ekta Nagar. Total driving time is around 3.5 to 4 hours. Stopping briefly near Vadodara bypass for authentic Gujarati breakfast (fafda-jalebi, Khaman, or masala chai) gets your family to Kevadia right around 10:00 AM when attractions open.",
      "Essential Ticket Booking Tips (Must Read Before You Go): Always book your Statue of Unity Viewing Gallery tickets online in advance through the official portal, especially for weekends, public holidays, and winter vacations. Notice that the Statue of Unity complex remains closed on Mondays for maintenance. Opt for the Express Entry pass if visiting on a Saturday or Sunday to bypass long elevator queues up to the 153-meter observation deck overlooking the Sardar Sarovar Dam.",
      "Day 1 Itinerary — Monument, Museum & Night Glow: Spend your late morning inside the Statue of Unity exhibition hall, audio-visual gallery, and the 153-meter Viewing Gallery. After lunch at the Ekta Food Court, stroll through the colorful Valley of Flowers and Sardar Sarovar Dam viewpoint. As dusk falls around 6:30 PM, walk through the illuminated Unity Glow Garden and secure seating early for the breathtaking Laser Projection Mapping Show narrated onto the monument itself. If staying overnight, check into Narmada Tent City, Fern Sardar Sarovar, or nearby Eco Resorts.",
      "Day 2 Itinerary — Jungle Safari, Cruise & Cactus Garden: Dedicate your second morning to the Sardar Patel Zoological Park & Jungle Safari, home to lions, tigers, giraffes, and exotic birds. Follow this with the Vishwa Van global forest, Butterfly Garden, Cactus & Ekta Nursery, and an optional Narmada Ekta Boat Cruise. Depart Ekta Nagar around 3:30 PM to arrive comfortably back in Ahmedabad by 7:30 PM.",
      "Why Private Cab Beats Self-Driving & Buses: Inside Ekta Nagar, private cars park at designated zones and electric shuttle buses connect attractions, OR you can relax knowing your dedicated Ahmedabad Holiday Tours chauffeur coordinates pickup/drop points smoothly for elderly travelers and young kids. With Swift Dzire at ₹11/km, Ertiga at ₹14/km, and Innova Crysta at ₹18/km (or fixed 2-day round-trip packages), families save energy and enjoy total flexibility. Call 9426458161 to reserve your Kevadia weekend cab or all-inclusive package.",
      "Understanding Ekta Nagar Ticket Categories & Shuttle Zones: The Sardar Vallabhbhai Patel Statue of Unity complex features distinct ticket tiers: Basic Entry (covers museum, exhibition hall, and Valley of Flowers), Viewing Gallery Ticket (grants elevator access up to the 153-meter chest gallery looking out over the Narmada River and Satpura–Vindhya mountain ranges), and Express Entry (saves 60–90 minutes of waiting on busy weekends). Inside Ekta Nagar, free electric pink/green AC shuttle buses loop continuously between parking zones, the monument, Jungle Safari, Children Nutrition Park, Ekta Mall, and Cactus Garden.",
      "Best Time of Year & Weather Advice: October through March offers pleasant 18°C–28°C daytime weather ideal for walking around the Valley of Flowers and open-air Jungle Safari. During April–June summer afternoons, plan indoor museum and viewing gallery visits between 12:00 PM and 4:00 PM, saving outdoor riverfront walks for early morning and after 5:30 PM. Monsoon season (July–September) turns the Narmada hills lush emerald green with overflowing Sardar Sarovar Dam gates — an unforgettable sight for photographers.",
      "Where to Stay Around Kevadia: Depending on your family budget, stay inside the famous Tent City Narmada 1 & 2 for a resort-style cultural evening, choose branded hotels near Ekta Nagar Railway Station, or opt for budget riverside cottages around Garudeshwar. Our C.T.M Hatkeshwar / National Expressway 1 cab hub in Ahmedabad ensures you reach Ekta Nagar refreshed before mid-morning — call 9426458161 to lock in your weekend cab or all-inclusive package."
    ]
  },
  {
    "id": "blog-rann-of-kutch",
    "category": "Weekend",
    "readTime": "5 min read",
    "date": "November 2026",
    "title": "White Rann of Kutch Travel Guide: Best Season, Permits, Bhuj & Mandvi Circuit",
    "image": "images/pkg-kutch.jpg",
    "published": true,
    "excerpt": "Everything you need to know before visiting Dhordo White Desert from Ahmedabad: Rann Utsav full-moon dates, Bhirandiyara permit rules, Kalo Dungar, Nirona craft villages, and Mandvi beach.",
    "content": [
      "Every winter between November and February, the Great Rann of Kutch in western Gujarat transforms into an endless expanse of shimmering white salt crystals stretching cleanly to the horizon. Watching sunset turn the salt desert golden pink — followed by moonrise over the White Rann under clear desert skies — is a bucket-list experience for travelers from across India and abroad. Because Kutch is Gujarat's largest district with scenic highlights spread 60 to 120 kilometers apart, hiring a dedicated AC cab from Ahmedabad is by far the smartest way to explore without missing hidden craft villages.",
      "Ahmedabad to Bhuj Highway Guide (Approx. 340 km / 6.5 Hours): Depart Ahmedabad early morning via Viramgam, Dhrangadhra, Halvad, and Samakhiali onto Bhuj. Highways are wide and smooth with clean dining halts near Halvad and Bhachau. Check into your Bhuj hotel or traditional Kutchi mud-hut Bhunga resort by afternoon.",
      "Day 1 — Royal Palaces & Heritage of Bhuj: Explore Aina Mahal (Hall of Mirrors), Prag Mahal with its towering clock tower views, the intricately carved Swaminarayan Temple, and Bhujodi village — famed for handwoven shawls, embroidery, and Bandhani fabrics. End the evening tasting authentic Kutchi Dabeli and traditional Bajra Rotlo thalis.",
      "Day 2 — Nirona Craft Villages & Dhordo White Rann Sunset: Head north from Bhuj toward Dhordo (approx. 85 km). En route, stop at Nirona village to watch master artisans demonstrate 300-year-old Rogan Painting, copper bell making, and lacquer wood turning. Remember to carry original government photo IDs (Aadhaar or Passport) for every passenger to collect your mandatory Rann entry permit at the Bhirandiyara check-post. Enter Dhordo Tent City by 4:30 PM, enjoy camel cart rides onto the vast white salt flats, watch the unforgettable sunset, and stay for live Kutchi folk music and cultural performances.",
      "Day 3 — Kalo Dungar (Black Hill) & Mandvi Golden Beach: Morning drive to Kalo Dungar — the highest point in Kutch offering sweeping views of the salt desert and India Bridge border zone — plus the fascinating Magnetic Hill optical-illusion stretch. Afterward, drive south to coastal Mandvi (approx. 140 km) to tour the grand sandstone Vijay Vilas Palace, ancient wooden shipbuilding yard, and peaceful Mandvi Windfarm Beach.",
      "Day 4 — Return to Ahmedabad: Visit Mata na Madh or Smritivan Earthquake Memorial Museum in Bhuj before starting your comfortable return drive to Ahmedabad. Let Ahmedabad Holiday Tours arrange your complete 4-Day Rann of Kutch package with Innova Crysta, Ertiga, or Tempo Traveller and vetted Bhunga tent stays — call 9426458161.",
      "Full-Moon Nights vs. Regular Winter Dates in Rann of Kutch: While Rann Utsav attracts huge crowds around Purnima (full-moon) nights when the white salt desert glows like silver snow under moonlight, visiting on weekday non-full-moon dates offers major advantages: lower tent and resort tariffs, unobstructed sunset photography without crowds, and clear Milky Way stargazing after 9:00 PM once floodlights dim.",
      "Authentic Kutchi Handicrafts & Shopping Guide: Kutch is a living museum of Indian textile and metal arts. Beyond Bhujodi's handloom weavers and Nirona's legendary Rogan painting (natural castor-oil paint stretched by stylus onto cloth), visit Ajrakhpur for natural indigo block-printed fabrics and Hodka/Gorewali villages for intricate mirror-work embroidery and mud-mirror Lippan art. Having a private SUV or Tempo Traveller means you can store fragile handicrafts and shopping bags safely in your locked vehicle boot all day.",
      "Essential Permits, Fuel & Mobile Connectivity Tips: Carry physical government photo IDs (Aadhaar, Driving License, or Passport) plus photocopies for the Bhirandiyara permit counter before entering Dhordo. Pack warm sweaters, windbreakers, and socks for December–January nights when desert temperatures drop to 6°C–10°C despite sunny 25°C afternoons. Note that mobile data weakens near Kalo Dungar and border salt flats — download offline maps or rely on our seasoned Kutch-route chauffeurs who know every turn across Bhuj, Dhordo, Lakhpat, Mata na Madh, and Mandvi."
    ]
  },
  {
    "id": "blog-gir-safari",
    "category": "Weekend",
    "readTime": "5 min read",
    "date": "November 2026",
    "title": "Sasan Gir Lion Safari Guide: Permit Zones, Best Timings & Somnath Combo",
    "image": "images/pkg-gir.jpg",
    "published": true,
    "excerpt": "Plan your Gir National Park Asiatic Lion safari from Ahmedabad: difference between Gir Jungle Trail and Devalia Safari Park, best sighting months, Junagadh Girnar Ropeway, and cab routes.",
    "content": [
      "Sasan Gir National Park in Saurashtra is the only natural habitat on Earth where wild Asiatic Lions roam freely across dry teak forests and riverbeds. Located roughly 360 kilometers southwest of Ahmedabad (7 hours via Rajkot and Jetpur/Junagadh), Gir is an extraordinary wildlife getaway that pairs effortlessly with Somnath Jyotirlinga Temple and Junagadh's historic Girnar Hill.",
      "Gir Jungle Trail vs. Devalia Safari Park — Which Should You Book?: Many first-time visitors confuse the two zones. The official Gir Jungle Trail takes open 4x4 Gypsy jeeps deep into core forest routes (Routes 1 to 13) for 3 hours and requires advance online permit booking on the official Gujarat Forest Department portal. Because core permits sell out weeks early during winter and summer vacations, book as soon as your travel dates are fixed! If core permits are full, Devalia Safari Park (Gir Interpretation Zone) is a fenced 4-sq-km sanctuary zone offering guaranteed 45-to-55-minute bus or Gypsy sightings of lions, leopards, and deer — ideal for families with young kids or elderly grandparents.",
      "Best Safari Slots & Seasons: The park stays open from mid-October to mid-June (closed during monsoon June 16 – October 15). The early morning 6:00 AM to 9:00 AM safari slot delivers the best photography light and highest big-cat movement, while 3:00 PM to 6:00 PM is great in cooler winter months (December–February).",
      "Suggested 3-Day Ahmedabad – Gir – Somnath – Junagadh Itinerary: Day 1 features a morning departure from Ahmedabad to Sasan Gir via Rajkot, arriving at your jungle resort by afternoon for lunch, nature walks, and traditional Siddi Dhamal tribal dance in the evening. Day 2 begins with your thrilling 6:00 AM Gir Gypsy Safari, followed by an afternoon drive (just 45 km / 1 hour) to Somnath Jyotirlinga for evening Aarti and Triveni Sangam. On Day 3 morning, drive to Junagadh to experience Asia's longest temple ropeway up Mount Girnar and tour ancient Uparkot Fort and Mahabat Maqbara before returning comfortably to Ahmedabad by night.",
      "Vehicle & Packing Advice: Carry neutral earth-tone clothing, light jackets for chilly morning open-Gypsy rides (Nov–Feb), binoculars, and original photo IDs matching your safari permit. Book a reliable AC Ertiga, Innova Crysta, or Swift Dzire from Ahmedabad Holiday Tours (9426458161) so your chauffeur handles all highway and resort transfers smoothly.",
      "Step-by-Step Guide to Booking Official Gir Safari Permits: All core Gir Jungle Trail Gypsy bookings must be made online in advance using the exact Aadhaar or Passport details of every traveler, including children. Permits open 60 to 90 days ahead of travel dates and get snapped up quickly for Friday–Sunday slots and Diwali/Christmas holidays. After booking your online permit, travelers still report at Sinh Sadan Forest Reception Center in Sasan Gir 45 minutes before departure to pay the mandatory Gypsy vehicle hire and local forest guide fee at the counter.",
      "What Else to See Around Sasan Gir Beyond Lions: Gir National Park hosts over 300 bird species, Indian leopards, sambar deer, chital, nilgai, marsh crocodiles at Kamleshwar Dam, and rare four-horned antelopes. Combining your wildlife stay with a half-day drive to Somnath Jyotirlinga (45 km), Junagadh's ancient Uparkot Fort & Buddhist caves (55 km), and the dramatic Girnar Ropeway makes this 3-day circuit deeply rewarding for every age group.",
      "Choosing Comfortable Family Transport From Ahmedabad: The 360-km highway drive from Ahmedabad through Bagodara, Rajkot, Jetpur, and Junagadh takes roughly 7 hours. Our Toyota Innova Crysta (₹18/km) and Maruti Ertiga (₹14/km) provide generous legroom and chilled dual AC for afternoon drives, ensuring you arrive rested for your dawn jungle safari. Call Ahmedabad Holiday Tours at 9426458161 for complete Gir + Somnath cab and resort packages."
    ]
  },
  {
    "id": "blog-airport-taxi",
    "category": "Cab Tips",
    "readTime": "5 min read",
    "date": "December 2026",
    "title": "Ahmedabad Airport (AMD) 24×7 Taxi Guide for NRI, Family & Corporate Travelers",
    "image": "images/hero-car.jpg",
    "published": true,
    "excerpt": "Complete arrival guide for Terminal 1 & Terminal 2 at Sardar Vallabhbhai Patel International Airport: zero-surge cab rates, direct Expressway 1 transfers to Vadodara/Anand/Surat, and GST billing.",
    "content": [
      "Arriving at Sardar Vallabhbhai Patel International Airport (AMD) after a long international or domestic flight — often between midnight and 5:00 AM with heavy suitcases — can be exhausting if you wait in unpredictable app-cab queues or negotiate inflated last-minute fares. Pre-booking your airport pickup with Ahmedabad Holiday Tours guarantees a clean, air-conditioned cab and a courteous, verified chauffeur waiting outside your terminal before your flight touches down.",
      "Terminal 1 (Domestic) vs. Terminal 2 (International) Pickup Tips: Once your flight lands and you clear baggage claim or customs, simply switch on WhatsApp or call our 24×7 helpline (9426458161). Share your terminal exit gate number, and our driver pulls right up to the pickup lane within 2 to 3 minutes. If your flight is delayed, we track live arrival status so you are never charged cancellation penalties or stranded without a ride.",
      "Direct Outstation Transfers Straight From Ahmedabad Airport: Many NRI families and business executives heading to Anand, Nadiad, Vadodara, Bharuch, Surat, Mehsana, or Rajkot prefer traveling straight from the airport instead of staying overnight in Ahmedabad. From AMD Airport, our cabs quickly join Ring Road and National Expressway 1 (passing our C.T.M Hatkeshwar hub), reaching Anand in 75 minutes, Vadodara in 1 hour 50 minutes, and Surat in 4.5 hours.",
      "Luggage Space & Vehicle Selection for NRI Arrivals: International travelers carrying 4 to 6 large check-in bags should never squeeze into a compact hatchback. Choose our Maruti Ertiga or Toyota Innova Crysta (with optional roof luggage carrier on request!) or Toyota Innova Hycross for maximum comfort. For solo business travelers visiting GIFT City Gandhinagar, SG Highway, or Prahladnagar, our Swift Dzire (₹799+ airport drop) and Hyundai Aura offer punctual, budget-friendly executive rides.",
      "Official GST Invoices & Multi-Day Retention: Corporate travelers and travel managers can request official itemized GST invoices directly from our billing desk for hassle-free expense reimbursement. Need to keep the same cab and driver for an entire week across Gujarat? Call or WhatsApp 9426458161 before you fly.",
      "Why Pre-Booked Airport Cabs Beat App Surge Pricing in Ahmedabad: Late-night international flights from London, Dubai, USA, Singapore, or Toronto frequently land at Terminal 2 between 11:30 PM and 4:30 AM. App aggregators often show long wait times, sudden 2x surge fares, or driver cancellations for outstation drops to Anand, Nadiad, Vadodara, or Mehsana. With Ahmedabad Holiday Tours, your driver is assigned hours in advance with fixed transparent pricing, zero surge fees, and direct phone contact before you board your flight.",
      "Seamless Multi-City Connections Straight From AMD Airport: Our office near C.T.M and National Expressway 1 gives our fleet rapid access to Sardar Patel Ring Road, S.G. Highway, and GIFT City. Whether you need a quick 25-minute hotel drop to Navrangpura, Ashram Road, or Sindhu Bhavan Road, or an immediate 2-hour expressway transfer to Vadodara and Statue of Unity, our cabs handle both short city drops and multi-week NRI Gujarat tours.",
      "Corporate & Executive Travel Perks: Visiting Ahmedabad for Vibrant Gujarat summits, pharma/textile factory inspections in Sanand, Changodar, Vatva, or Ankleshwar, or GIFT City financial meetings? Book our Hyundai Aura, Toyota Innova Crysta, or Innova Hycross on 8-hour/80-km local packages or full-day retention, complete with punctual uniformed chauffeurs and official GST invoices sent directly to your company accounts team."
    ]
  },
  {
    "id": "blog-cab-comparison",
    "category": "Cab Tips",
    "readTime": "5 min read",
    "date": "December 2026",
    "title": "Swift Dzire vs Ertiga vs Innova Crysta vs Tempo Traveller: Choosing the Best Gujarat Cab",
    "image": "images/fleet-tempo.jpg",
    "published": true,
    "excerpt": "Side-by-side comparison of seating capacity, luggage boot space, AC cooling, per-km rates, and highway comfort across our entire Ahmedabad taxi fleet.",
    "content": [
      "Choosing the right vehicle before a multi-day road trip across Gujarat makes a huge difference in passenger comfort, luggage safety, and overall travel budget. Every route — whether a 2-hour sprint down National Expressway 1 to Vadodara or a 1,500-km spiritual journey to Dwarka and Somnath — places different demands on legroom, suspension, and AC performance, especially during Gujarat's warm summer afternoons.",
      "1. Compact & Executive Sedans (Swift Dzire ₹11/km | Hyundai Aura ₹12/km): Designed for 1 to 4 passengers with up to 2–3 medium suitcases. Sedans deliver the lowest per-km cost for airport pickups, corporate meetings in Gandhinagar/GIFT City, and one-way city-to-city drops to Vadodara, Surat, or Rajkot. However, if you have 4 adults with 4 large hard-shell bags, upgrading to an MPV prevents bags from crowding cabin space.",
      "2. Family Value MPV (Maruti Suzuki Ertiga — ₹14/km): Seats up to 6 passengers comfortably (4–5 adults + 1–2 children with luggage, or 6 adults when equipped with a roof carrier). Equipped with second-row ceiling AC vents and light suspension, Ertiga is the smartest budget family vehicle for Statue of Unity, Ambaji, Mount Abu, and weekend Gujarat darshans.",
      "3. Highway Luxury Champion (Toyota Innova Crysta ₹18/km & Hycross ₹22/km): Ask any seasoned Gujarat traveler or senior citizen and they will immediately name the Innova Crysta. Its high ground clearance handles coastal and rural approach roads effortlessly, while independent captain seats (in 7-seater configuration) reduce back fatigue on 6-to-8-hour drives to Dwarka, Somnath, Gir, or Bhuj. The hybrid Innova Hycross elevates cabin silence even further for VIP corporate guests and NRI family tours.",
      "4. Group Travel Coaches (17-Seater Tempo Traveller ₹25/km & Force Urbania ₹32/km): Splitting a large joint family or wedding group into 3 separate cars often causes convoy delays and higher fuel/toll totals. A single 17-Seater AC Tempo Traveller or European-style Force Urbania Luxury Van with pushback recliner seats, individual AC louvers, USB-C ports, and a massive rear luggage compartment keeps everyone laughing and traveling together at a lower cost per person.",
      "Transparent Billing Summary: Regardless of which vehicle you pick from Ahmedabad Holiday Tours, you get clean sanitized interiors, verified uniformed drivers, transparent per-km rates, clear daily driver allowances, and 24×7 dispatch support at 9426458161.",
      "Luggage Capacity & Real-World Seat Comfort Guide: Many travelers underestimate suitcase volume when booking cabs online. A compact Swift Dzire fits 2 large check-in bags plus 2 cabin backpacks comfortably; adding a 4th adult with 4 large suitcases forces bags onto passenger laps. By contrast, a 7-seater Toyota Innova Crysta easily carries 5 adults plus 5 large bags when the third row folds down — or up to 7 passengers when outfitted with a sturdy rooftop luggage carrier on request.",
      "Fuel, AC & Highway Safety Standards Across Our Fleet: Every vehicle operated by Ahmedabad Holiday Tours undergoes routine mechanical checks, tire-tread inspection, deep interior sanitization, and full AC servicing prior to outstation dispatch. All cabs carry valid commercial yellow-board tourist permits, comprehensive passenger insurance, active FASTag balances, first-aid kits, and live GPS tracking.",
      "How to Save Money on Outstation Taxi Bookings in Gujarat: First, book round-trip packages if returning within 1 to 5 days so you avoid paying separate one-way return dead-mileage. Second, share your exact passenger count and bag count upfront on 9426458161 so our dispatch desk recommends the single most cost-effective vehicle — saving both fuel surcharges and unnecessary upgrades. Third, group travelers of 9 to 16 people almost always save 25–35% total cost by choosing one 17-Seater Tempo Traveller or Force Urbania over two separate Innova SUVs."
    ]
  }
];

function renderBlog(category = "All") {
  const grid = document.getElementById("blogGrid");
  const pillarEl = document.getElementById("blogPillarArticle");
  if (!grid && !pillarEl) return;

  const source = state.blogs && state.blogs.length ? state.blogs : BLOG_POSTS;
  const pillar = source.find((b) => b.featured);
  if (pillarEl && pillar) {
    const pWords = (pillar.content || []).join(" ").split(/\s+/).filter(Boolean).length;
    pillarEl.innerHTML = `
      <span class="eyebrow">Featured ${pWords}+ Word Complete Gujarat Guide</span>
      <h2 itemprop="headline">${escapeHtml(pillar.title)}</h2>
      <p style="color:var(--muted); font-size:0.9rem; margin-bottom:18px;">
        Published by <strong>${escapeHtml(state.settings.brandName || "Ahmedabad Holiday Tours")}</strong> • ${escapeHtml(pillar.readTime)} • Dispatch Helpline: <a href="tel:${escapeHtml(state.settings.phone || "9426458161")}" style="color:var(--maroon); font-weight:700;">${escapeHtml(state.settings.phone || "9426458161")}</a>
      </p>
      ${(pillar.content || []).map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
      <div style="margin-top:24px; display:flex; gap:12px; flex-wrap:wrap;">
        <button class="btn btn-primary" onclick='openBookingModal(${JSON.stringify({
          serviceType: "Tour Package",
          itemName: pillar.title
        })})'>Book Your Gujarat Trip</button>
        <a href="routes.html" class="btn btn-outline">Check Route Fares →</a>
        <a href="tel:${escapeHtml(state.settings.phone || "9426458161")}" class="btn btn-gold">Call ${escapeHtml(state.settings.phone || "9426458161")}</a>
      </div>
    `;
  }

  if (!grid) return;
  const cardsSource = source.filter((b) => !b.featured || category !== "All");
  const list = cardsSource.filter((b) => category === "All" || b.category === category);
  grid.innerHTML = list
    .map(
      (b, idx) => `
    <article class="card" data-reveal="zoom" style="--reveal-delay:${(idx % 3) * 110}ms;">
      <div class="card-media">
        <img src="${escapeHtml(resolveImg(b.image, "images/pkg-dwarka.jpg"))}" alt="${escapeHtml(b.title)}" loading="lazy" />
        <span class="card-badge">${escapeHtml(b.category)}</span>
      </div>
      <div class="card-body">
        <div class="card-meta">
          <span>${escapeHtml(b.date)}</span>
          <span>${escapeHtml(b.readTime)}</span>
        </div>
        <h3>${escapeHtml(b.title)}</h3>
        <p class="card-desc">${escapeHtml(b.excerpt)}</p>
        <div class="card-footer">
          <button class="btn btn-primary" onclick="openBlogPost('${escapeHtml(b.id)}')">Read Full Guide</button>
          <button class="btn btn-outline" onclick='openBookingModal(${JSON.stringify({
            serviceType: "Tour Package",
            itemName: b.title
          })})'>Book Trip</button>
        </div>
      </div>
    </article>`
    )
    .join("");
  observeReveals(grid);
}

window.openBlogPost = function (id) {
  const source = state.blogs && state.blogs.length ? state.blogs : BLOG_POSTS;
  const post = source.find((b) => b.id === id);
  if (!post) return;
  const modal = document.getElementById("blogModal");
  const body = document.getElementById("blogModalBody");
  body.style.width = "min(820px, 100%)";
  const words = (post.content || []).join(" ").split(/\s+/).filter(Boolean).length;
  body.innerHTML = `
    <div class="modal-header">
      <div>
        <span class="eyebrow" style="margin-bottom:4px;">${escapeHtml(post.category)} • ${escapeHtml(post.readTime)} • ${words} words</span>
        <h3 style="margin:0; color:var(--maroon-dark);">${escapeHtml(post.title)}</h3>
      </div>
      <button class="icon-close" onclick="closeBlogPost()">✕</button>
    </div>
    <img src="${escapeHtml(resolveImg(post.image, "images/pkg-dwarka.jpg"))}" alt="${escapeHtml(post.title)}" style="width:100%; height:auto; max-height:360px; object-fit:contain; background:#f7f2eb; border-radius:14px; margin-bottom:16px;" />
    <div style="display:flex; flex-direction:column; gap:14px; color:var(--ink); font-size:0.98rem; line-height:1.75; margin-bottom:20px;">
      ${(post.content || []).map((p) => `<p style="margin:0;">${escapeHtml(p)}</p>`).join("")}
    </div>
    <div style="display:flex; gap:10px; flex-wrap:wrap;">
      <button class="btn btn-primary" style="flex:1;" onclick='closeBlogPost(); openBookingModal(${JSON.stringify({
        serviceType: "Tour Package",
        itemName: post.title
      })})'>Plan This Trip With Us</button>
      <a class="btn btn-whatsapp" target="_blank" rel="noopener" href="https://wa.me/${state.settings.whatsapp}?text=${encodeURIComponent(
        `Hello ${state.settings.brandName}, I read your guide "${post.title}" and want a cab/tour quote.`
      )}">Ask on WhatsApp</a>
    </div>
  `;
  modal.classList.add("open");
};

window.closeBlogPost = function () {
  document.getElementById("blogModal")?.classList.remove("open");
};

async function init() {
  setupInteractions();
  try {
    const res = await fetch(API_BASE + "/api/public-data", { cache: "no-store" });
    if (!res.ok) throw new Error("API unavailable");
    const data = await res.json();
    state.settings = data.settings || state.settings;
    state.taxis = data.taxis || [];
    state.packages = data.packages || [];
    state.routes = data.routes || [];
    state.blogs = data.blogs || BLOG_POSTS;
  } catch (err) {
    state.taxis = FALLBACK_PUBLIC_DATA.taxis;
    state.packages = FALLBACK_PUBLIC_DATA.packages;
    state.routes = FALLBACK_PUBLIC_DATA.routes;
    state.blogs = BLOG_POSTS;
  }
  syncBrandInfo();
  renderFleet();
  renderPackages();
  renderRoutes();
  renderBlog();
  initCalculator();
}

init();
