import { initialSeed } from "../../server/data/seed.js";

const DB_KEY = "aht_database_v1";
const ROUTES_SEED_VERSION = 2;
const DEFAULT_SECRET = "ahmedabad-holiday-tours-9426458161";

// Ephemeral fallback when AHT_DB KV namespace is not yet bound
let memoryDb = null;

function cloneSeed() {
  return JSON.parse(JSON.stringify(initialSeed));
}

async function readDb(env) {
  if (env && env.AHT_DB) {
    const raw = await env.AHT_DB.get(DB_KEY);
    if (raw) {
      const db = JSON.parse(raw);
      let changed = false;
      if (db.routesVersion !== ROUTES_SEED_VERSION) {
        db.routes = cloneSeed().routes;
        db.routesVersion = ROUTES_SEED_VERSION;
        changed = true;
      }
      if (!db.packagesPriceRemoved && Array.isArray(db.packages)) {
        db.packages = db.packages.map(({ price, priceUnit, ...rest }) => rest);
        db.packagesPriceRemoved = true;
        changed = true;
      }
      if (changed) {
        await env.AHT_DB.put(DB_KEY, JSON.stringify(db));
      }
      return { db, kvMissing: false };
    }
    const seeded = cloneSeed();
    seeded.routesVersion = ROUTES_SEED_VERSION;
    seeded.packagesPriceRemoved = true;
    await env.AHT_DB.put(DB_KEY, JSON.stringify(seeded));
    return { db: seeded, kvMissing: false };
  }
  if (!memoryDb) {
    memoryDb = cloneSeed();
    memoryDb.routesVersion = ROUTES_SEED_VERSION;
  }
  return { db: memoryDb, kvMissing: true };
}

async function writeDb(env, data) {
  if (env && env.AHT_DB) {
    await env.AHT_DB.put(DB_KEY, JSON.stringify(data));
    return;
  }
  memoryDb = data;
}

function toBase64Url(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function signPayload(payloadB64, secret) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payloadB64));
  return toBase64Url(new Uint8Array(sig));
}

async function createToken(env) {
  const secret = (env && env.AHT_SECRET) || DEFAULT_SECRET;
  const enc = new TextEncoder();
  const payloadB64 = toBase64Url(enc.encode(JSON.stringify({ role: "admin", iat: Date.now() })));
  const sig = await signPayload(payloadB64, secret);
  return `${payloadB64}.${sig}`;
}

async function verifyToken(token, env) {
  if (!token || typeof token !== "string" || !token.includes(".")) return false;
  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return false;
  const secret = (env && env.AHT_SECRET) || DEFAULT_SECRET;
  const expected = await signPayload(payloadB64, secret);
  return sig === expected;
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type, x-admin-token",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS"
    }
  });
}

function sanitizePublicSettings(settings) {
  const { adminPassword, ...rest } = settings || {};
  return rest;
}

function listDefaultImages(db) {
  const base = [
    "images/hero-car.jpg",
    "images/fleet-sedan.jpg",
    "images/fleet-tempo.jpg",
    "images/pkg-dwarka.jpg",
    "images/pkg-sou.jpg",
    "images/pkg-kutch.jpg",
    "images/pkg-gir.jpg"
  ];
  const fromItems = [
    ...(db.taxis || []).map((t) => t.image),
    ...(db.packages || []).map((p) => p.image),
    ...(db.blogs || []).map((b) => b.image)
  ].filter(Boolean);
  return Array.from(new Set([...base, ...fromItems]));
}

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const pathname = url.pathname;

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type, x-admin-token",
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS"
      }
    });
  }

  let body = {};
  if (request.method === "POST" || request.method === "PUT") {
    const text = await request.text();
    if (text.trim()) {
      try {
        body = JSON.parse(text);
      } catch {
        return json({ error: "Invalid JSON body" }, 400);
      }
    }
  }

  if (request.method === "GET" && pathname === "/api/health") {
    return json({ status: "ok", brand: "Ahmedabad Holiday Tours", edge: true });
  }

  if (request.method === "GET" && pathname === "/api/public-data") {
    const { db } = await readDb(env);
    return json({
      settings: sanitizePublicSettings(db.settings),
      taxis: (db.taxis || []).filter((t) => t.available !== false),
      packages: (db.packages || []).filter((p) => p.active !== false),
      routes: db.routes || [],
      blogs: (db.blogs || []).filter((b) => b.published !== false)
    });
  }

  if (request.method === "POST" && pathname === "/api/bookings") {
    if (!body.customerName || !body.phone) {
      return json({ error: "Customer name and phone number are required." }, 400);
    }
    const { db } = await readDb(env);
    const nextNum = 101 + (db.bookings || []).length;
    const booking = {
      id: `BK-2026-${nextNum}`,
      customerName: String(body.customerName).trim(),
      phone: String(body.phone).trim(),
      email: String(body.email || "").trim(),
      serviceType: body.serviceType || "Outstation Cab",
      itemName: body.itemName || "Custom Gujarat Cab",
      pickupCity: body.pickupCity || "Ahmedabad",
      dropCity: body.dropCity || "Gujarat Tour",
      travelDate: body.travelDate || new Date().toISOString().slice(0, 10),
      returnDate: body.returnDate || "",
      passengers: Number(body.passengers) || 4,
      estimatedAmount: Number(body.estimatedAmount) || 0,
      notes: String(body.notes || "").trim(),
      status: "Pending",
      createdAt: new Date().toISOString()
    };
    db.bookings.unshift(booking);
    await writeDb(env, db);
    return json(booking, 201);
  }

  if (request.method === "POST" && pathname === "/api/admin/login") {
    const { db } = await readDb(env);
    if (body.password !== db.settings.adminPassword) {
      return json({ error: "Incorrect admin password." }, 401);
    }
    const token = await createToken(env);
    return json({ token, brandName: db.settings.brandName });
  }

  if (request.method === "POST" && pathname === "/api/admin/logout") {
    return json({ ok: true });
  }

  if (pathname.startsWith("/api/admin/")) {
    const token = request.headers.get("x-admin-token");
    if (!(await verifyToken(token, env))) {
      return json({ error: "Unauthorized. Please log in as admin." }, 401);
    }

    const { db, kvMissing } = await readDb(env);

    if (request.method === "POST" && pathname === "/api/admin/upload-image") {
      if (!String(body.dataUrl || "").startsWith("data:image/")) {
        return json({ error: "Invalid image format. Use JPG, PNG, or WebP." }, 400);
      }
      return json({ imagePath: body.dataUrl }, 201);
    }

    if (request.method === "GET" && pathname === "/api/admin/images") {
      return json({ images: listDefaultImages(db) });
    }

    if (request.method === "GET" && pathname === "/api/admin/all") {
      return json({
        settings: sanitizePublicSettings(db.settings),
        taxis: db.taxis || [],
        packages: db.packages || [],
        routes: db.routes || [],
        bookings: db.bookings || [],
        invoices: db.invoices || [],
        blogs: db.blogs || [],
        galleryImages: listDefaultImages(db),
        kvMissing
      });
    }

    if (request.method === "PUT" && pathname === "/api/admin/settings") {
      const { newAdminPassword, ...updates } = body;
      db.settings = { ...db.settings, ...updates };
      if (newAdminPassword && String(newAdminPassword).trim().length >= 4) {
        db.settings.adminPassword = String(newAdminPassword).trim();
      }
      await writeDb(env, db);
      return json(sanitizePublicSettings(db.settings));
    }

    // Taxis CRUD
    if (pathname === "/api/admin/taxis" && request.method === "POST") {
      const item = {
        ...body,
        id: body.id || `taxi-${Date.now()}`,
        ratePerKm: Number(body.ratePerKm) || 12,
        minKmPerDay: Number(body.minKmPerDay) || 300,
        driverAllowance: Number(body.driverAllowance) || 300,
        ac: body.ac !== false,
        available: body.available !== false,
        image: body.image || "images/fleet-sedan.jpg",
        features: Array.isArray(body.features) ? body.features : []
      };
      db.taxis.push(item);
      await writeDb(env, db);
      return json(item, 201);
    }

    if (pathname.startsWith("/api/admin/taxis/")) {
      const id = decodeURIComponent(pathname.replace("/api/admin/taxis/", ""));
      if (request.method === "PUT") {
        const idx = db.taxis.findIndex((t) => t.id === id);
        if (idx === -1) return json({ error: "Taxi not found" }, 404);
        db.taxis[idx] = {
          ...db.taxis[idx],
          ...body,
          ratePerKm: Number(body.ratePerKm ?? db.taxis[idx].ratePerKm),
          minKmPerDay: Number(body.minKmPerDay ?? db.taxis[idx].minKmPerDay),
          driverAllowance: Number(body.driverAllowance ?? db.taxis[idx].driverAllowance)
        };
        await writeDb(env, db);
        return json(db.taxis[idx]);
      }
      if (request.method === "DELETE") {
        db.taxis = db.taxis.filter((t) => t.id !== id);
        await writeDb(env, db);
        return json({ ok: true });
      }
    }

    // Packages CRUD
    if (pathname === "/api/admin/packages" && request.method === "POST") {
      const title = body.title || "Custom Gujarat Tour";
      const slug = body.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const item = {
        ...body,
        id: body.id || `pkg-${Date.now()}`,
        slug,
        rating: Number(body.rating) || 4.9,
        featured: Boolean(body.featured),
        active: body.active !== false,
        image: body.image || "images/pkg-dwarka.jpg",
        highlights: Array.isArray(body.highlights) ? body.highlights : [],
        inclusions: Array.isArray(body.inclusions) ? body.inclusions : [],
        itinerary: Array.isArray(body.itinerary) ? body.itinerary : []
      };
      db.packages.push(item);
      await writeDb(env, db);
      return json(item, 201);
    }

    if (pathname.startsWith("/api/admin/packages/")) {
      const id = decodeURIComponent(pathname.replace("/api/admin/packages/", ""));
      if (request.method === "PUT") {
        const idx = db.packages.findIndex((p) => p.id === id);
        if (idx === -1) return json({ error: "Package not found" }, 404);
        const { price, priceUnit, ...restBody } = body;
        const { price: _oldPrice, priceUnit: _oldUnit, ...existing } = db.packages[idx];
        db.packages[idx] = { ...existing, ...restBody };
        await writeDb(env, db);
        return json(db.packages[idx]);
      }
      if (request.method === "DELETE") {
        db.packages = db.packages.filter((p) => p.id !== id);
        await writeDb(env, db);
        return json({ ok: true });
      }
    }

    // Blogs CRUD
    if (pathname === "/api/admin/blogs" && request.method === "POST") {
      if (!Array.isArray(db.blogs)) db.blogs = [];
      const paragraphs = Array.isArray(body.content)
        ? body.content
        : String(body.content || "").split(/\n\s*\n|\n/).map((s) => s.trim()).filter(Boolean);
      const wordCount = paragraphs.join(" ").split(/\s+/).filter(Boolean).length;
      const item = {
        id: body.id || `blog-${Date.now()}`,
        category: body.category || "Gujarat Guide",
        readTime: body.readTime || `${Math.max(3, Math.ceil(wordCount / 160))} min read`,
        date: body.date || new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" }),
        title: body.title || "Gujarat Travel Guide",
        image: body.image || "images/pkg-dwarka.jpg",
        excerpt: body.excerpt || "",
        content: paragraphs,
        published: body.published !== false
      };
      db.blogs.unshift(item);
      await writeDb(env, db);
      return json(item, 201);
    }

    if (pathname.startsWith("/api/admin/blogs/")) {
      const id = decodeURIComponent(pathname.replace("/api/admin/blogs/", ""));
      if (!Array.isArray(db.blogs)) db.blogs = [];
      if (request.method === "PUT") {
        const idx = db.blogs.findIndex((b) => b.id === id);
        if (idx === -1) return json({ error: "Blog post not found" }, 404);
        const paragraphs = Array.isArray(body.content)
          ? body.content
          : typeof body.content === "string"
            ? body.content.split(/\n\s*\n|\n/).map((s) => s.trim()).filter(Boolean)
            : db.blogs[idx].content;
        const wordCount = paragraphs.join(" ").split(/\s+/).filter(Boolean).length;
        db.blogs[idx] = {
          ...db.blogs[idx],
          ...body,
          content: paragraphs,
          readTime: body.readTime || `${Math.max(3, Math.ceil(wordCount / 160))} min read`
        };
        await writeDb(env, db);
        return json(db.blogs[idx]);
      }
      if (request.method === "DELETE") {
        db.blogs = db.blogs.filter((b) => b.id !== id);
        await writeDb(env, db);
        return json({ ok: true });
      }
    }

    // Routes CRUD
    if (pathname === "/api/admin/routes" && request.method === "POST") {
      const item = {
        id: `route-${Date.now()}`,
        from: body.from || "Ahmedabad",
        to: body.to || "",
        distanceKm: Number(body.distanceKm) || 100,
        duration: body.duration || "2 hrs",
        sedanFare: Number(body.sedanFare) || 1500,
        suvFare: Number(body.suvFare) || 2200,
        popular: body.popular !== false
      };
      db.routes.push(item);
      await writeDb(env, db);
      return json(item, 201);
    }

    if (pathname.startsWith("/api/admin/routes/")) {
      const id = decodeURIComponent(pathname.replace("/api/admin/routes/", ""));
      if (request.method === "PUT") {
        const idx = db.routes.findIndex((r) => r.id === id);
        if (idx === -1) return json({ error: "Route not found" }, 404);
        db.routes[idx] = {
          ...db.routes[idx],
          ...body,
          distanceKm: Number(body.distanceKm ?? db.routes[idx].distanceKm),
          sedanFare: Number(body.sedanFare ?? db.routes[idx].sedanFare),
          suvFare: Number(body.suvFare ?? db.routes[idx].suvFare)
        };
        await writeDb(env, db);
        return json(db.routes[idx]);
      }
      if (request.method === "DELETE") {
        db.routes = db.routes.filter((r) => r.id !== id);
        await writeDb(env, db);
        return json({ ok: true });
      }
    }

    // Bookings
    if (pathname.startsWith("/api/admin/bookings/")) {
      const id = decodeURIComponent(pathname.replace("/api/admin/bookings/", ""));
      if (request.method === "PUT") {
        const idx = db.bookings.findIndex((b) => b.id === id);
        if (idx === -1) return json({ error: "Booking not found" }, 404);
        db.bookings[idx] = { ...db.bookings[idx], ...body };
        await writeDb(env, db);
        return json(db.bookings[idx]);
      }
      if (request.method === "DELETE") {
        db.bookings = db.bookings.filter((b) => b.id !== id);
        await writeDb(env, db);
        return json({ ok: true });
      }
    }

    // Invoices
    if (pathname === "/api/admin/invoices" && request.method === "POST") {
      const seq = db.settings.nextInvoiceSeq || 1002;
      const prefix = db.settings.invoicePrefix || "AHT";
      const year = new Date().getFullYear();
      const invoice = {
        ...body,
        id: `INV-${prefix}-${seq}-${Date.now().toString().slice(-4)}`,
        invoiceNumber: body.invoiceNumber || `${prefix}-${year}-${seq}`,
        invoiceDate: body.invoiceDate || new Date().toISOString().slice(0, 10),
        discount: Number(body.discount) || 0,
        gstRate: Number(body.gstRate ?? 5),
        advancePaid: Number(body.advancePaid) || 0,
        items: Array.isArray(body.items) ? body.items : []
      };
      db.invoices.unshift(invoice);
      db.settings.nextInvoiceSeq = seq + 1;
      await writeDb(env, db);
      return json(invoice, 201);
    }

    if (pathname.startsWith("/api/admin/invoices/")) {
      const id = decodeURIComponent(pathname.replace("/api/admin/invoices/", ""));
      if (request.method === "PUT") {
        const idx = db.invoices.findIndex((i) => i.id === id);
        if (idx === -1) return json({ error: "Invoice not found" }, 404);
        db.invoices[idx] = { ...db.invoices[idx], ...body };
        await writeDb(env, db);
        return json(db.invoices[idx]);
      }
      if (request.method === "DELETE") {
        db.invoices = db.invoices.filter((i) => i.id !== id);
        await writeDb(env, db);
        return json({ ok: true });
      }
    }
  }

  return json({ error: "API endpoint not found" }, 404);
}
