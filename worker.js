import { onRequest as handleApiRequest } from "./functions/api/[[path]].js";

const CLEAN_HTML_ROUTES = {
  "/": "/index.html",
  "/index": "/index.html",
  "/about": "/about.html",
  "/taxis": "/taxis.html",
  "/packages": "/packages.html",
  "/routes": "/routes.html",
  "/blog": "/blog.html",
  "/faqs": "/faqs.html",
  "/contact": "/contact.html",
  "/admin": "/admin.html"
};

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    // 1. Handle all /api/* routes
    if (pathname.startsWith("/api/")) {
      return handleApiRequest({ request, env, ctx });
    }

    // 2. Dynamic robots.txt & sitemap.xml
    if (pathname === "/robots.txt") {
      return new Response(
        `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${url.origin}/sitemap.xml\n`,
        { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" } }
      );
    }

    if (pathname === "/sitemap.xml") {
      const urls = ["/", "/about.html", "/taxis.html", "/packages.html", "/routes.html", "/blog.html", "/faqs.html", "/contact.html"];
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
        .map((u) => `  <url>\n    <loc>${url.origin}${u}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${u === "/" ? "1.0" : "0.85"}</priority>\n  </url>`)
        .join("\n")}\n</urlset>`;
      return new Response(xml, { status: 200, headers: { "Content-Type": "application/xml; charset=utf-8" } });
    }

    // 3. Static Assets via Cloudflare ASSETS binding
    if (env && env.ASSETS) {
      const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
      if (CLEAN_HTML_ROUTES[normalized]) {
        const assetUrl = new URL(CLEAN_HTML_ROUTES[normalized], url.origin);
        return env.ASSETS.fetch(new Request(assetUrl.toString(), request));
      }
      const res = await env.ASSETS.fetch(request);
      if (res.status !== 404) return res;
      const fallbackUrl = new URL("/index.html", url.origin);
      return env.ASSETS.fetch(new Request(fallbackUrl.toString(), request));
    }

    return new Response("Not Found", { status: 404 });
  }
};
