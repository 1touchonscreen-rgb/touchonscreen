
const fs = require("fs");
const path = require("path");

function slugify(text = "") {
    return String(text)
        .toLowerCase()
        .trim()
        .replace(/&/g, "-and-")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

// HTML special characters محفوظ کرو
function escapeHtml(text = "") {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

// product.html پڑھو
let template = fs.readFileSync("product.html", "utf-8");

// relative راستوں کو absolute کرو
template = template
    .replaceAll('href="css/', 'href="/css/')
    .replaceAll('href="js/', 'href="/js/')
    .replaceAll('src="js/', 'src="/js/')
    .replaceAll('src="images/', 'src="/images/')
    .replaceAll('href="images/', 'href="/images/')
    .replaceAll('href="index.html"', 'href="/index.html"')
    .replaceAll('href="shop.html"', 'href="/shop.html"')
    .replaceAll('href="about.html"', 'href="/about.html"')
    .replaceAll('href="contact.html"', 'href="/contact.html"')
    .replaceAll('href="category.html"', 'href="/category.html"')
    .replaceAll('href="wishlist.html"', 'href="/wishlist.html"')
    .replaceAll('href="login.html"', 'href="/login.html"')
    .replaceAll('href="cart.html"', 'href="/cart.html"');

// products.json پڑھو
const products = JSON.parse(
    fs.readFileSync("data/products.json", "utf-8")
);

for (const p of products) {

    const slug = slugify(p.name || "");
    if (!slug) continue;

    // موجودہ پروڈکٹ لنک برقرار رکھو
    const productUrl =
        `https://touchonscreen.com/products/${slug}/`;

    // پروڈکٹ کی اصل تصویر
    const rawImage = p.images?.[0] || p.image || "";

    const imagePath = String(rawImage)
        .replace(/^\/+/, "")
        .split("/")
        .map(encodeURIComponent)
        .join("/");

    const imageUrl = imagePath
        ? `https://touchonscreen.com/${imagePath}`
        : "";

    const title = `${p.name} | Touch On Screen`;

    const description =
        p.shortDescription ||
        `Buy ${p.name} in Pakistan with discreet packaging and fast delivery from Touch On Screen.`;

    // ہر پروڈکٹ کے لیے الگ OG معلومات
    let html = template;

    html = html
        .replace(
            '<meta name="description" id="meta-description"',
            `<meta name="description" id="meta-description"`
        )
        .replace(
            'content="View product details, price, reviews, and ordering information from Touch On Screen with discreet delivery across Pakistan.">',
            `content="${escapeHtml(description)}">`
        )
        .replace(
            '<link rel="canonical" id="canonical-url" href="">',
            `<link rel="canonical" id="canonical-url" href="${productUrl}">`
        )
        .replace(
            '<meta property="og:title" id="og-title" content="">',
            `<meta property="og:title" id="og-title" content="${escapeHtml(title)}">`
        )
        .replace(
            '<meta property="og:description" id="og-description" content="">',
            `<meta property="og:description" id="og-description" content="${escapeHtml(description)}">`
        )
        .replace(
            '<meta property="og:url" id="og-url" content="">',
            `<meta property="og:url" id="og-url" content="${productUrl}">`
        )
        .replace(
            '<meta property="og:image" id="og-image" content="">',
            `<meta property="og:image" id="og-image" content="${imageUrl}">`
        );

    // Twitter / X Card معلومات
    html = html.replace(
        "</head>",
        `
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(title)}">
<meta name="twitter:description" content="${escapeHtml(description)}">
<meta name="twitter:image" content="${imageUrl}">
</head>`
    );

    // پروڈکٹ فولڈر بناؤ
    const folder = path.join("products", slug);

    fs.mkdirSync(folder, { recursive: true });

    // پروڈکٹ HTML محفوظ کرو
    fs.writeFileSync(
        path.join(folder, "index.html"),
        html,
        "utf-8"
    );

    console.log("Created:", folder);
}

console.log("Done! Total:", products.length);
