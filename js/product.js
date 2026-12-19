// ==============================
// SINGLE PRODUCT LOAD (ID + SLUG SUPPORT)
// ==============================

function slugifyClient(text = "") {
    return String(text)
        .toLowerCase()
        .trim()
        .replace(/&/g, "-and-")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function getSlugFromPath() {
    const parts = window.location.pathname.split("/").filter(Boolean);
    const productsIndex = parts.indexOf("products");

    if (productsIndex !== -1 && parts[productsIndex + 1]) {
        return decodeURIComponent(parts[productsIndex + 1]).replace(/\/+$/, "");
    }
    return null;
}

const params = new URLSearchParams(window.location.search);
const productId = params.get("id");
const productSlug = getSlugFromPath();

// ==============================
// PRODUCT LOAD
// ==============================

window.productsPromise
    .then(async products => {

        const product = products.find(item => {
            if (productSlug) {
                return slugifyClient(item.name) === productSlug;
            }
            return item.id == productId;
        });

        if (!product) {
            console.log("Product Not Found");
            return;
        }

        const cleanSlug = slugifyClient(product.name);
        const cleanProductUrl = `${window.location.origin}/products/${cleanSlug}/`;

        const canonicalUrl = document.getElementById("canonical-url");
        if (canonicalUrl) {
            canonicalUrl.href = cleanProductUrl;
        }

        // ==============================
        // PRODUCT STRUCTURED DATA
        // ==============================

        const productSchema = document.getElementById("product-schema");

        if (productSchema && product && product.name && product.price != null) {
            const rawImage = product.images ? product.images[0] : product.image;
            const productImage = window.location.origin + "/" + String(rawImage || "").replace(/^\/+/, "");

            productSchema.textContent = JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Product",
                "name": String(product.name),
                "image": [productImage],
                "description": String(product.shortDescription || product.name),
                "sku": String(product.id),
                "url": cleanProductUrl,
                "mainEntityOfPage": {
                    "@type": "WebPage",
                    "@id": cleanProductUrl
                },
                "offers": {
                    "@type": "Offer",
                    "url": cleanProductUrl,
                    "priceCurrency": "PKR",
                    "price": Number(product.price),
                    "availability": "https://schema.org/InStock"
                }
            });
        }

        // ==============================
        // LOAD REVIEWS
        // ==============================

        await loadReviews();

        // ==============================
        // OPEN GRAPH
        // ==============================

        const ogTitle = document.getElementById("og-title");
        const ogDescription = document.getElementById("og-description");
        const ogUrl = document.getElementById("og-url");
        const ogImage = document.getElementById("og-image");

        if (ogTitle) {
            ogTitle.content = `${product.name} | Touch On Screen`;
        }

        if (ogDescription) {
            ogDescription.content =
                `Buy ${product.name} in Pakistan with discreet packaging and fast delivery from Touch On Screen.`;
        }

        if (ogUrl) {
            ogUrl.content = cleanProductUrl;
        }

        if (ogImage) {
            const rawOgImage = product.images ? product.images[0] : product.image;
            ogImage.content =
                window.location.origin + "/" + String(rawOgImage || "").replace(/^\/+/, "");
        }

        // ==============================
        // PRODUCT RATING
        // ==============================

        renderProductRating(product.id, "product-rating");

        // ==============================
        // PRODUCT IMAGES
        // ==============================

        const mainImage = document.getElementById("product-image");
        const thumbnails = document.getElementById("product-thumbnails");
        const images = product.images || [product.image];

        galleryImages = images;

           if (mainImage) {
            mainImage.src = "/" + String(images[0] || "").replace(/^\/+/, "");
        }

        if (thumbnails) {
            thumbnails.innerHTML = "";

            if (images.length > 1) {
                images.forEach(img => {
            thumbnails.innerHTML += `
                        <img
                           src="/${String(img || "").replace(/^\/+/, "")}"
                           class="thumb"
                           alt="${product.name}"
                           decoding="async"
                        >
                    `;
                });

                document.querySelectorAll(".thumb").forEach(thumb => {
                    thumb.addEventListener("click", function () {
                        mainImage.src = this.src;
                    });
                });
            } else {
                thumbnails.style.display = "none";
            }
        }

        // ==============================
        // PRODUCT INFORMATION
        // ==============================

        document.getElementById("product-name").textContent = product.name;
        document.getElementById("product-price").textContent = "Rs. " + Number(product.price);
        document.getElementById("product-short-description").textContent =
            product.shortDescription || "Product details coming soon";

        // ==============================
        // BUY NOW
        // ==============================

                document.getElementById("buy-now-btn").href = `/order.html?id=${product.id}`;

        // ==============================
        // LONG DESCRIPTION
        // ==============================

        const longDescription = document.getElementById("product-long-description");
        if (longDescription) {
            longDescription.innerHTML = product.longDescription || "Full description coming soon";
        }

        // ==============================
        // PRODUCT TAGS
        // ==============================

        const tagsContainer = document.getElementById("product-tags");
        if (tagsContainer && product.tags) {
            tagsContainer.innerHTML = product.tags.map(tag =>
                `<span class="tag">${tag}</span>`
            ).join("");
        }

        // ==============================
        // RELATED PRODUCTS
        // ==============================

        const relatedContainer = document.getElementById("related-products");
        if (relatedContainer) {
            const relatedProducts = products.filter(item =>
                item.category === product.category &&
                item.id != product.id
            ).slice(0, 4);

            relatedContainer.innerHTML = "";

            relatedProducts.forEach(item => {
                relatedContainer.innerHTML += `
                    <div class="product-card">
                        <img
                           src="/${String(item.images ? item.images[0] : item.image || "").replace(/^\/+/, "")}"
                           alt="${item.name}"
                           loading="lazy"
                           decoding="async"
                        >
                        <h3>${item.name}</h3>
                        <div id="related-rating-${item.id}"></div>
                        <p>Rs. ${Number(item.price)}</p>
                        <a href="/products/${slugifyClient(item.name)}/">
                           View Product
                        </a>
                    </div>
                `;

                renderProductRating(item.id, `related-rating-${item.id}`);
            });
        }

        // ==============================
        // SHOW PRODUCT REVIEWS
        // ==============================

        const productReviews = getProductReviews(product.id);
        const reviewsList = document.getElementById("reviews-list");

        if (reviewsList) {
            reviewsList.innerHTML = "";

            if (productReviews.length === 0) {
                reviewsList.innerHTML = "<p>No reviews yet.</p>";
            } else {
                productReviews.forEach(review => {
                    reviewsList.innerHTML += `
                        <div class="review-item">
                            <div class="product-stars">
                                ${renderStars(review.rating)}
                            </div>
                            <h4>${review.name}</h4>
                            ${review.email ? `<p class="review-email">${review.email}</p>` : ""}
                            <p>${review.comment}</p>
                        </div>
                    `;
                });
            }
        }

        // ==============================
        // ADD TO CART
        // ==============================

        const addToCartBtn = document.getElementById("add-to-cart-btn");

        if (addToCartBtn) {
            addToCartBtn.addEventListener("click", function () {
                let cart = JSON.parse(localStorage.getItem("cart")) || [];
                const existing = cart.find(item => item.id == product.id);

                if (existing) {
                    existing.quantity += 1;
                } else {
                    cart.push({
                        id: product.id,
                        name: product.name,
                        price: Number(product.price),
                        images: product.images || [product.image],
                        quantity: 1
                    });
                }

                                localStorage.setItem("cart", JSON.stringify(cart));
                window.location.href = "/cart.html";
            });
        }

        // ==============================
        // HEADER WISHLIST ICON
        // ==============================

        const wishlistLinks = document.querySelectorAll('a[title="Wishlist"]');

        wishlistLinks.forEach(link => {
            link.addEventListener("click", function (e) {
                e.preventDefault();

                let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
                const exists = wishlist.find(item => item.id == product.id);

                if (exists) {
                    alert("Product is already in your Wishlist ❤️");
                    return;
                }

                wishlist.push({
                    id: product.id,
                    name: product.name,
                    price: Number(product.price),
                    images: product.images || [product.image]
                });

                localStorage.setItem("wishlist", JSON.stringify(wishlist));
                alert("Product added to Wishlist ❤️");
            });
        });
    })
    .catch(error => {
        console.error("Product Load Error:", error);
    });

// ==============================
// PRODUCT TABS
// ==============================

const tabButtons = document.querySelectorAll(".tab-btn");
const descriptionSection = document.getElementById("description-section");
const reviewsSection = document.getElementById("product-reviews");

tabButtons.forEach(button => {
    button.addEventListener("click", function () {
        tabButtons.forEach(btn => btn.classList.remove("active"));
        this.classList.add("active");

        if (this.dataset.tab === "description") {
            descriptionSection.style.display = "block";
            reviewsSection.style.display = "none";
        } else {
            descriptionSection.style.display = "none";
            reviewsSection.style.display = "block";
        }
    });
});
