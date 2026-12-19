import json
import os
import re

def slugify(text=""):
    text = str(text).lower().strip()
    text = text.replace("&", "-and-")
    text = re.sub(r'[^a-z0-9]+', '-', text)
    return text.strip("-")

# product.html پڑھو
with open("product.html", "r", encoding="utf-8") as f:
    template = f.read()

# relative راستوں کو absolute کرو
template = template.replace('href="css/', 'href="/css/')
template = template.replace('href="js/', 'href="/js/')
template = template.replace('src="js/', 'src="/js/')
template = template.replace('src="images/', 'src="/images/')
template = template.replace('href="images/', 'href="/images/')
template = template.replace('href="index.html"', 'href="/index.html"')
template = template.replace('href="shop.html"', 'href="/shop.html"')
template = template.replace('href="about.html"', 'href="/about.html"')
template = template.replace('href="contact.html"', 'href="/contact.html"')
template = template.replace('href="category.html"', 'href="/category.html"')
template = template.replace('href="wishlist.html"', 'href="/wishlist.html"')
template = template.replace('href="login.html"', 'href="/login.html"')
template = template.replace('href="cart.html"', 'href="/cart.html"')

# products.json پڑھو
with open("data/products.json", "r", encoding="utf-8") as f:
    products = json.load(f)

for p in products:
    slug = slugify(p.get("name", ""))
    if not slug:
        continue
    folder = os.path.join("products", slug)
    os.makedirs(folder, exist_ok=True)
    with open(os.path.join(folder, "index.html"), "w", encoding="utf-8") as out:
        out.write(template)
    print("Created:", folder)

print("Done! Total:", len(products))