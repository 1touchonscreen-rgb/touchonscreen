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

// product.html پڑھو
let template = fs.readFileSync("product.html", "utf-8");

// relative کو absolute کرو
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
const products = JSON.parse(fs.readFileSync("data/products.json", "utf-8"));

for (const p of products) {
    const slug = slugify(p.name || "");
    if (!slug) continue;
    const folder = path.join("products", slug);
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(path.join(folder, "index.html"), template);
    console.log("Created:", folder);
}

console.log("Done! Total:", products.length);