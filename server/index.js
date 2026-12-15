import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { readDb, writeDb } from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const PORT = Number(process.env.PORT) || 5000;
const TOKEN_SECRET = process.env.AHT_SECRET || "ahmedabad-holiday-tours-9426458161";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8"
};

function createToken() {
  const payload = Buffer.from(JSON.stringify({ role: "admin", iat: Date.now() })).toString("base64url");
  const sig = crypto.createHmac("sha256", TOKEN_SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) return false;
  const [payload, sig] = token.split(".");
  const expected = crypto.createHmac("sha256", TOKEN_SECRET).update(payload).digest("base64url");
  try {
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch {
    return false;
  }
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store, no-cache, must-revalidate",
    "Pragma": "no-cache",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, x-admin-token",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS"
  });
  res.end(body);
}

function sendText(res, status, contentType, body) {
  res.writeHead(status, { "Content-Type": contentType });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > 10 * 1024 * 1024) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      raw += chunk;
    });
    req.on("end", () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function sanitizePublicSettings(settings) {
  const { adminPassword, ...rest } = settings;
  return rest;
}

function getRequestOrigin(req) {
  const host = (req?.headers?.["x-forwarded-host"] || req?.headers?.host || "").split(",")[0].trim();
  const rawProto = (req?.headers?.["x-forwarded-proto"] || "").split(",")[0].trim();
  if (!host || host.startsWith("localhost") || host.startsWith("127.0.0.1")) {
    return null;
  }
  const proto = rawProto === "http" ? "https" : rawProto || "https";
  return `${proto}://${host}`;
}

function serveStatic(res, filePath, req) {
  const safePath = path.normalize(filePath);
  if (!safePath.startsWith(PUBLIC_DIR) || !fs.existsSync(safePath)) {
    return false;
  }
  const stat = fs.statSync(safePath);
  if (stat.isDirectory()) return false;
  const ext = path.extname(safePath).toLowerCase();
  const mime = MIME_TYPES[ext] || "application/octet-stream";
  const headers = { "Content-Type": mime, "Content-Length": stat.size };
  if ([".html", ".js", ".css"].includes(ext)) {
    headers["Cache-Control"] = "no-store, no-cache, must-revalidate";
    headers["Pragma"] = "no-cache";
  }
  if (ext === ".html") {
    let html = fs.readFileSync(safePath, "utf-8");
    const liveOrigin = getRequestOrigin(req);
    if (liveOrigin) {
      html = html.replace(/https:\/\/www\.ahmedabadholidaytours\.com/g, liveOrigin);
    }
    headers["Content-Length"] = Buffer.byteLength(html, "utf-8");
    res.writeHead(200, headers);
    res.end(html);
    return true;
  }
  res.writeHead(200, headers);
  fs.createReadStream(safePath).pipe(res);
  return true;
}

async function handleApi(req, res, pathname) {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type, x-admin-token",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS"
    });
    return res.end();
  }

  // Health
  if (req.method === "GET" && pathname === "/api/health") {
    return sendJson(res, 200, { status: "ok", brand: "Ahmedabad Holiday Tours" });
  }

  // Public bootstrap data
  if (req.method === "GET" && pathname === "/api/public-data") {
    const db = readDb();
    return sendJson(res, 200, {
      settings: sanitizePublicSettings(db.settings),
      taxis: db.taxis.filter((t) => t.available !== false),
      packages: db.packages.filter((p) => p.active !== false),
      routes: db.routes,
      blogs: (db.blogs || []).filter((b) => b.published !== false)
    });
  }

  // Public booking inquiry
  if (req.method === "POST" && pathname === "/api/bookings") {
    const payload = await readJsonBody(req);
    if (!payload.customerName || !payload.phone) {
      return sendJson(res, 400, { error: "Customer name and phone number are required." });
    }
    const db = readDb();
    const nextNum = 101 + db.bookings.length;
    const booking = {
      id: `BK-2026-${nextNum}`,
      customerName: String(payload.customerName).trim(),
      phone: String(payload.phone).trim(),
      email: String(payload.email || "").trim(),
      serviceType: payload.serviceType || "Outstation Cab",
      itemName: payload.itemName || "Custom Gujarat Cab",
      pickupCity: payload.pickupCity || "Ahmedabad",
      dropCity: payload.dropCity || "Gujarat Tour",
      travelDate: payload.travelDate || new Date().toISOString().slice(0, 10),
      returnDate: payload.returnDate || "",
      passengers: Number(payload.passengers) || 4,
      estimatedAmount: Number(payload.estimatedAmount) || 0,
      notes: String(payload.notes || "").trim(),
      status: "Pending",
      createdAt: new Date().toISOString()
    };
    db.bookings.unshift(booking);
    writeDb(db);
    return sendJson(res, 201, booking);
  }

  // Admin Login
  if (req.method === "POST" && pathname === "/api/admin/login") {
    const { password } = await readJsonBody(req);
    const db = readDb();
    if (password !== db.settings.adminPassword) {
      return sendJson(res, 401, { error: "Incorrect admin password." });
    }
    return sendJson(res, 200, { token: createToken(), brandName: db.settings.brandName });
  }

  if (req.method === "POST" && pathname === "/api/admin/logout") {
    return sendJson(res, 200, { ok: true });
  }

  // All remaining /api/admin/* require valid token
  if (pathname.startsWith("/api/admin/")) {
    const token = req.headers["x-admin-token"];
    if (!verifyToken(token)) {
      return sendJson(res, 401, { error: "Unauthorized. Please log in as admin." });
    }

    // Helper to list all gallery images
    const listGalleryImages = () => {
      const imagesDir = path.join(PUBLIC_DIR, "images");
      const uploadsDir = path.join(imagesDir, "uploads");
      const out = [];
      if (fs.existsSync(imagesDir)) {
        for (const f of fs.readdirSync(imagesDir)) {
          if (/\.(jpg|jpeg|png|webp|gif)$/i.test(f) && f !== "logo.jpg") {
            out.push(`images/${f}`);
          }
        }
      }
      if (fs.existsSync(uploadsDir)) {
        for (const f of fs.readdirSync(uploadsDir)) {
          if (/\.(jpg|jpeg|png|webp|gif)$/i.test(f)) {
            out.push(`images/uploads/${f}`);
          }
        }
      }
      return out;
    };

    // Upload image from Admin
    if (req.method === "POST" && pathname === "/api/admin/upload-image") {
      const { filename, dataUrl } = await readJsonBody(req);
      const match = String(dataUrl || "").match(/^data:image\/(jpeg|jpg|png|webp|gif);base64,(.+)$/i);
      if (!match) {
        return sendJson(res, 400, { error: "Invalid image format. Use JPG, PNG, or WebP." });
      }
      const ext = match[1].toLowerCase() === "jpeg" ? "jpg" : match[1].toLowerCase();
      const baseName = String(filename || "photo")
        .replace(/\.[^.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, "-")
        .slice(0, 40) || "photo";
      const finalName = `${Date.now()}-${baseName}.${ext}`;
      const uploadsDir = path.join(PUBLIC_DIR, "images", "uploads");
      fs.mkdirSync(uploadsDir, { recursive: true });
      fs.writeFileSync(path.join(uploadsDir, finalName), Buffer.from(match[2], "base64"));
      return sendJson(res, 201, { imagePath: `images/uploads/${finalName}` });
    }

    if (req.method === "GET" && pathname === "/api/admin/images") {
      return sendJson(res, 200, { images: listGalleryImages() });
    }

    // Dashboard full read
    if (req.method === "GET" && pathname === "/api/admin/all") {
      const db = readDb();
      return sendJson(res, 200, {
        settings: sanitizePublicSettings(db.settings),
        taxis: db.taxis,
        packages: db.packages,
        routes: db.routes,
        bookings: db.bookings,
        invoices: db.invoices,
        blogs: db.blogs || [],
        galleryImages: listGalleryImages()
      });
    }

    // Settings update
    if (req.method === "PUT" && pathname === "/api/admin/settings") {
      const db = readDb();
      const { newAdminPassword, ...updates } = await readJsonBody(req);
      db.settings = { ...db.settings, ...updates };
      if (newAdminPassword && String(newAdminPassword).trim().length >= 4) {
        db.settings.adminPassword = String(newAdminPassword).trim();
      }
      writeDb(db);
      return sendJson(res, 200, sanitizePublicSettings(db.settings));
    }

    // Taxis CRUD
    if (pathname === "/api/admin/taxis" && req.method === "POST") {
      const db = readDb();
      const body = await readJsonBody(req);
      const item = {
        ...body,
        id: body.id || `taxi-${Date.now()}`,
        ratePerKm: Number(body.ratePerKm) || 12,
        minKmPerDay: Number(body.minKmPerDay) || 300,
        driverAllowance: Number(body.driverAllowance) || 300,
        ac: body.ac !== false,
        available: body.available !== false,
        image: body.image || "/images/fleet-sedan.jpg",
        features: Array.isArray(body.features) ? body.features : []
      };
      db.taxis.push(item);
      writeDb(db);
      return sendJson(res, 201, item);
    }

    if (pathname.startsWith("/api/admin/taxis/")) {
      const id = decodeURIComponent(pathname.replace("/api/admin/taxis/", ""));
      const db = readDb();
      if (req.method === "PUT") {
        const body = await readJsonBody(req);
        const idx = db.taxis.findIndex((t) => t.id === id);
        if (idx === -1) return sendJson(res, 404, { error: "Taxi not found" });
        db.taxis[idx] = {
          ...db.taxis[idx],
          ...body,
          ratePerKm: Number(body.ratePerKm ?? db.taxis[idx].ratePerKm),
          minKmPerDay: Number(body.minKmPerDay ?? db.taxis[idx].minKmPerDay),
          driverAllowance: Number(body.driverAllowance ?? db.taxis[idx].driverAllowance)
        };
        writeDb(db);
        return sendJson(res, 200, db.taxis[idx]);
      }
      if (req.method === "DELETE") {
        db.taxis = db.taxis.filter((t) => t.id !== id);
        writeDb(db);
        return sendJson(res, 200, { ok: true });
      }
    }

    // Packages CRUD
    if (pathname === "/api/admin/packages" && req.method === "POST") {
      const db = readDb();
      const body = await readJsonBody(req);
      const title = body.title || "Custom Gujarat Tour";
      const slug =
        body.slug ||
        title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
      const item = {
        ...body,
        id: body.id || `pkg-${Date.now()}`,
        slug,
        rating: Number(body.rating) || 4.9,
        featured: Boolean(body.featured),
        active: body.active !== false,
        image: body.image || "/images/pkg-dwarka.jpg",
        highlights: Array.isArray(body.highlights) ? body.highlights : [],
        inclusions: Array.isArray(body.inclusions) ? body.inclusions : [],
        itinerary: Array.isArray(body.itinerary) ? body.itinerary : []
      };
      db.packages.push(item);
      writeDb(db);
      return sendJson(res, 201, item);
    }

    if (pathname.startsWith("/api/admin/packages/")) {
      const id = decodeURIComponent(pathname.replace("/api/admin/packages/", ""));
      const db = readDb();
      if (req.method === "PUT") {
        const body = await readJsonBody(req);
        const idx = db.packages.findIndex((p) => p.id === id);
        if (idx === -1) return sendJson(res, 404, { error: "Package not found" });
        const { price, priceUnit, ...restBody } = body;
        const { price: _oldPrice, priceUnit: _oldUnit, ...existing } = db.packages[idx];
        db.packages[idx] = {
          ...existing,
          ...restBody
        };
        writeDb(db);
        return sendJson(res, 200, db.packages[idx]);
      }
      if (req.method === "DELETE") {
        db.packages = db.packages.filter((p) => p.id !== id);
        writeDb(db);
        return sendJson(res, 200, { ok: true });
      }
    }

    // Blogs CRUD
    if (pathname === "/api/admin/blogs" && req.method === "POST") {
      const db = readDb();
      if (!Array.isArray(db.blogs)) db.blogs = [];
      const body = await readJsonBody(req);
      const paragraphs = Array.isArray(body.content)
        ? body.content
        : String(body.content || "").split(/\n\s*\n|\n/).map((s) => s.trim()).filter(Boolean);
      const wordCount = paragraphs.join(" ").split(/\s+/).filter(Boolean).length;
      const readTime = body.readTime || `${Math.max(3, Math.ceil(wordCount / 160))} min read`;
      const item = {
        id: body.id || `blog-${Date.now()}`,
        category: body.category || "Gujarat Guide",
        readTime,
        date: body.date || new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" }),
        title: body.title || "Gujarat Travel Guide",
        image: body.image || "images/pkg-dwarka.jpg",
        excerpt: body.excerpt || "",
        content: paragraphs,
        published: body.published !== false
      };
      db.blogs.unshift(item);
      writeDb(db);
      return sendJson(res, 201, item);
    }

    if (pathname.startsWith("/api/admin/blogs/")) {
      const id = decodeURIComponent(pathname.replace("/api/admin/blogs/", ""));
      const db = readDb();
      if (!Array.isArray(db.blogs)) db.blogs = [];
      if (req.method === "PUT") {
        const body = await readJsonBody(req);
        const idx = db.blogs.findIndex((b) => b.id === id);
        if (idx === -1) return sendJson(res, 404, { error: "Blog post not found" });
        const paragraphs = Array.isArray(body.content)
          ? body.content
          : typeof body.content === "string"
            ? body.content.split(/\n\s*\n|\n/).map((s) => s.trim()).filter(Boolean)
            : db.blogs[idx].content;
        const wordCount = paragraphs.join(" ").split(/\s+/).filter(Boolean).length;
        const readTime = body.readTime || `${Math.max(3, Math.ceil(wordCount / 160))} min read`;
        db.blogs[idx] = {
          ...db.blogs[idx],
          ...body,
          content: paragraphs,
          readTime
        };
        writeDb(db);
        return sendJson(res, 200, db.blogs[idx]);
      }
      if (req.method === "DELETE") {
        db.blogs = db.blogs.filter((b) => b.id !== id);
        writeDb(db);
        return sendJson(res, 200, { ok: true });
      }
    }

    // Routes CRUD
    if (pathname === "/api/admin/routes" && req.method === "POST") {
      const db = readDb();
      const body = await readJsonBody(req);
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
      writeDb(db);
      return sendJson(res, 201, item);
    }

    if (pathname.startsWith("/api/admin/routes/")) {
      const id = decodeURIComponent(pathname.replace("/api/admin/routes/", ""));
      const db = readDb();
      if (req.method === "PUT") {
        const body = await readJsonBody(req);
        const idx = db.routes.findIndex((r) => r.id === id);
        if (idx === -1) return sendJson(res, 404, { error: "Route not found" });
        db.routes[idx] = {
          ...db.routes[idx],
          ...body,
          distanceKm: Number(body.distanceKm ?? db.routes[idx].distanceKm),
          sedanFare: Number(body.sedanFare ?? db.routes[idx].sedanFare),
          suvFare: Number(body.suvFare ?? db.routes[idx].suvFare)
        };
        writeDb(db);
        return sendJson(res, 200, db.routes[idx]);
      }
      if (req.method === "DELETE") {
        db.routes = db.routes.filter((r) => r.id !== id);
        writeDb(db);
        return sendJson(res, 200, { ok: true });
      }
    }

    // Bookings Update / Delete
    if (pathname.startsWith("/api/admin/bookings/")) {
      const id = decodeURIComponent(pathname.replace("/api/admin/bookings/", ""));
      const db = readDb();
      if (req.method === "PUT") {
        const body = await readJsonBody(req);
        const idx = db.bookings.findIndex((b) => b.id === id);
        if (idx === -1) return sendJson(res, 404, { error: "Booking not found" });
        db.bookings[idx] = { ...db.bookings[idx], ...body };
        writeDb(db);
        return sendJson(res, 200, db.bookings[idx]);
      }
      if (req.method === "DELETE") {
        db.bookings = db.bookings.filter((b) => b.id !== id);
        writeDb(db);
        return sendJson(res, 200, { ok: true });
      }
    }

    // Invoices CRUD
    if (pathname === "/api/admin/invoices" && req.method === "POST") {
      const db = readDb();
      const body = await readJsonBody(req);
      const seq = db.settings.nextInvoiceSeq || 1002;
      const prefix = db.settings.invoicePrefix || "AHT";
      const year = new Date().getFullYear();
      const invoiceNumber = body.invoiceNumber || `${prefix}-${year}-${seq}`;

      const invoice = {
        ...body,
        id: `INV-${prefix}-${seq}-${Date.now().toString().slice(-4)}`,
        invoiceNumber,
        invoiceDate: body.invoiceDate || new Date().toISOString().slice(0, 10),
        discount: Number(body.discount) || 0,
        gstRate: Number(body.gstRate ?? 5),
        advancePaid: Number(body.advancePaid) || 0,
        items: Array.isArray(body.items) ? body.items : []
      };
      db.invoices.unshift(invoice);
      db.settings.nextInvoiceSeq = seq + 1;
      writeDb(db);
      return sendJson(res, 201, invoice);
    }

    if (pathname.startsWith("/api/admin/invoices/")) {
      const id = decodeURIComponent(pathname.replace("/api/admin/invoices/", ""));
      const db = readDb();
      if (req.method === "PUT") {
        const body = await readJsonBody(req);
        const idx = db.invoices.findIndex((i) => i.id === id);
        if (idx === -1) return sendJson(res, 404, { error: "Invoice not found" });
        db.invoices[idx] = { ...db.invoices[idx], ...body };
        writeDb(db);
        return sendJson(res, 200, db.invoices[idx]);
      }
      if (req.method === "DELETE") {
        db.invoices = db.invoices.filter((i) => i.id !== id);
        writeDb(db);
        return sendJson(res, 200, { ok: true });
      }
    }
  }

  return sendJson(res, 404, { error: "API endpoint not found" });
}

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const pathname = reqUrl.pathname;

    if (pathname.startsWith("/api/")) {
      return await handleApi(req, res, pathname);
    }

    if (pathname === "/robots.txt") {
      return sendText(
        res,
        200,
        "text/plain; charset=utf-8",
        "User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: https://www.ahmedabadholidaytours.com/sitemap.xml\n"
      );
    }

    if (pathname === "/sitemap.xml") {
      const db = readDb();
      const base = (db.settings.website || "https://www.ahmedabadholidaytours.com").replace(/\/$/, "");
      const urls = ["/", "/about.html", "/taxis.html", "/packages.html", "/routes.html", "/blog.html", "/faqs.html", "/contact.html"];
      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${base}${u}</loc>
    <changefreq>weekly</changefreq>
    <priority>${u === "/" ? "1.0" : "0.85"}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;
      return sendText(res, 200, "application/xml; charset=utf-8", xml);
    }

    const cleanPageMap = {
      "/": "index.html",
      "/index": "index.html",
      "/about": "about.html",
      "/taxis": "taxis.html",
      "/packages": "packages.html",
      "/routes": "routes.html",
      "/blog": "blog.html",
      "/faqs": "faqs.html",
      "/contact": "contact.html",
      "/admin": "admin.html"
    };
    const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
    if (cleanPageMap[normalizedPath]) {
      if (serveStatic(res, path.join(PUBLIC_DIR, cleanPageMap[normalizedPath]), req)) return;
    }

    const candidate = path.join(PUBLIC_DIR, pathname.replace(/^\/+/, ""));
    if (serveStatic(res, candidate, req)) return;

    // Fallback to index.html for unknown non-asset paths
    if (serveStatic(res, path.join(PUBLIC_DIR, "index.html"), req)) return;

    sendText(res, 404, "text/plain; charset=utf-8", "Not Found");
  } catch (err) {
    console.error("Server error:", err);
    sendJson(res, 500, { error: err.message || "Internal server error" });
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Ahmedabad Holiday Tours server running at http://localhost:${PORT}`);
});
