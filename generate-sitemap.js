const fs = require("fs");

function slugify(text = "") {
    return String(text)
        .toLowerCase()
        .trim()
        .replace(/&/g, "-and-")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

const base = "https://touchonscreen.com";

const products = JSON.parse(fs.readFileSync("data/products.json", "utf-8"));

let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n\n`;

// Main pages
const pages = ["", "shop.html", "about.html", "contact.html", "wishlist.html", "cart.html"];
for (const p of pages) {
    xml += `    <url>\n        <loc>${base}/${p}</loc>\n    </url>\n\n`;
}

// Categories - products.json se unique categories
const cats = [...new Set(products.map(p => p.category).filter(Boolean))];
for (const c of cats) {
    xml += `    <url>\n        <loc>${base}/category.html?cat=${c}</loc>\n    </url>\n\n`;
}

// Products - naye slug wale links
for (const p of products) {
    const slug = slugify(p.name || "");
    if (!slug) continue;
    xml += `    <url>\n        <loc>${base}/products/${slug}/</loc>\n    </url>\n\n`;
}

xml += `</urlset>`;

fs.writeFileSync("sitemap.xml", xml);
console.log("Sitemap Done! Total Products:", products.length);