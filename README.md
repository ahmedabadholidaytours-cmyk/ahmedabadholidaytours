# Ahmedabad Holiday Tours

Official website, booking portal, Admin Panel, and GST Invoice Creator for **Ahmedabad Holiday Tours** (`9426458161`) — All Gujarat Cab Services & Holiday Tour Packages.

## Features
- **Public Multi-Page SEO Website**:
  - `Home` (`/`), `About Us` (`/about`), `All Taxis` (`/taxis`), `Tour Packages` (`/packages`), `Gujarat Routes & Fare Calculator` (`/routes`), `Blog` (`/blog`), `FAQs` (`/faqs`), `Contact` (`/contact`)
  - Animated Hero Car showcase, 3D hover effects, mobile drawer & bottom bar, JSON-LD structured data, `/sitemap.xml`, and `/robots.txt`
- **Admin Panel & Invoice Creator** (`/admin`):
  - Manage Bookings, Taxis (with image upload), Tour Packages (with image upload), Gujarat Routes, Long-Form Blog Posts, and Brand/Social Settings
  - GST & Non-GST Invoice Creator with live A4 preview, Print / Save PDF, and WhatsApp bill sharing
- **Zero-Dependency Node.js Server**: Runs natively on Node.js (`v20+` / `v24`) with persistent JSON storage in `server/data/db.json`.

## Run Locally
```bash
npm start
```
Or double-click `START_WEBSITE.bat` on Windows.

- Website: `http://localhost:5000`
- Admin Panel: `http://localhost:5000/admin`
