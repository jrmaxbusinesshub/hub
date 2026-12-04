
const productDB = window.jrMaxDB;
let marketplaceProducts = [];

function productEscape(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[c]);
}

async function loadMarketplace() {
  const status = document.getElementById("productStatus");
  const grid = document.getElementById("productGrid");

  const { data, error } = await productDB
    .from("products")
    .select("id,title,slug,description,price,compare_price,image_url,category_id,categories(name)")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) {
    status.textContent = "Unable to load products: " + error.message;
    return;
  }

  marketplaceProducts = data || [];
  status.textContent = marketplaceProducts.length
    ? `${marketplaceProducts.length} products available`
    : "New products are coming soon.";

  const { data: categories } = await productDB
    .from("categories")
    .select("id,name")
    .eq("is_active", true)
    .order("name");

  const filter = document.getElementById("categoryFilter");
  if (categories) {
    filter.innerHTML = '<option value="">All categories</option>' +
      categories.map(c => `<option value="${productEscape(c.id)}">${productEscape(c.name)}</option>`).join("");
  }

  renderMarketplace();
}

function renderMarketplace() {
  const grid = document.getElementById("productGrid");
  const search = document.getElementById("productSearch").value.toLowerCase().trim();
  const category = document.getElementById("categoryFilter").value;

  const filtered = marketplaceProducts.filter(p =>
    (!search || (p.title + " " + (p.description || "")).toLowerCase().includes(search)) &&
    (!category || p.category_id === category)
  );

  grid.innerHTML = filtered.length ? filtered.map(p => {
    const image = p.image_url
      ? `<img src="${productEscape(p.image_url)}" alt="${productEscape(p.title)}" loading="lazy" style="width:100%;height:180px;object-fit:cover;border-radius:12px;margin-bottom:18px">`
      : `<div class="card-icon" style="width:100%;height:150px">✦</div>`;

    const oldPrice = p.compare_price && Number(p.compare_price) > Number(p.price)
      ? `<del class="muted">₹${Number(p.compare_price).toFixed(2)}</del>`
      : "";

    return `
      <article class="card">
        ${image}
        <span class="eyebrow">${productEscape(p.categories?.name || "Digital product")}</span>
        <h3>${productEscape(p.title)}</h3>
        <p>${productEscape(p.description || "Explore this digital resource.")}</p>
        <div style="display:flex;align-items:center;gap:10px;margin:18px 0">
          <strong class="gradient-text">₹${Number(p.price).toFixed(2)}</strong>
          ${oldPrice}
        </div>
        <button class="btn btn-primary full-width" onclick="startProductEnquiry('${productEscape(p.id)}')">
          Enquire about product
        </button>
      </article>
    `;
  }).join("") : '<p class="muted">No products match your search.</p>';
}

async function startProductEnquiry(productId) {
  const product = marketplaceProducts.find(p => p.id === productId);
  if (!product) return;

  const { data: { user } } = await productDB.auth.getUser();

  if (!user) {
    sessionStorage.setItem("jrmax_pending_product", productId);
    window.location.href = "account/login.html";
    return;
  }

  window.location.href = "contact.html?product=" + encodeURIComponent(product.slug);
}

document.getElementById("productSearch").addEventListener("input", renderMarketplace);
document.getElementById("categoryFilter").addEventListener("change", renderMarketplace);

loadMarketplace();
