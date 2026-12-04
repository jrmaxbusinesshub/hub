
const productAdminDB = window.jrMaxDB;
let productAdminRole = null;
let adminProductCache = [];

function adminSafe(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[c]);
}

async function initProductAdmin() {
  const access = await requireAdmin(["super_admin", "manager"]);
  if (!access) return;

  productAdminRole = access.role;

  const { data: categories, error } = await productAdminDB
    .from("categories")
    .select("id,name")
    .order("name");

  if (!error && categories) {
    document.getElementById("category").innerHTML =
      '<option value="">Uncategorized</option>' +
      categories.map(c => `<option value="${adminSafe(c.id)}">${adminSafe(c.name)}</option>`).join("");
  }

  await loadAdminProducts();
}

async function loadAdminProducts() {
  const body = document.getElementById("adminProductRows");

  const { data, error } = await productAdminDB
    .from("products")
    .select("id,title,slug,price,is_active,compare_price,description,image_url,category_id")
    .order("created_at", { ascending: false });

  if (error) {
    body.innerHTML = `<tr><td colspan="4">${adminSafe(error.message)}</td></tr>`;
    return;
  }

  adminProductCache = data || [];

  body.innerHTML = data.length ? data.map(p => `
    <tr>
      <td><strong>${adminSafe(p.title)}</strong><br><small class="muted">${adminSafe(p.slug)}</small></td>
      <td>₹${Number(p.price).toFixed(2)}</td>
      <td>${p.is_active ? "Active" : "Draft"}</td>
      <td>
        <button class="btn btn-outline" type="button" onclick="editAdminProduct('${p.id}')">Edit</button>
        <button class="btn btn-outline" type="button" onclick="toggleAdminProduct('${p.id}',${!p.is_active})">${p.is_active ? "Unpublish" : "Publish"}</button>
      </td>
    </tr>
  `).join("") : "<tr><td colspan='4'>No products added yet.</td></tr>";
}

function editAdminProduct(id) {
  const p = adminProductCache.find(item => item.id === id);
  if (!p) return;

  document.getElementById("productId").value = p.id;
  document.getElementById("title").value = p.title;
  document.getElementById("slug").value = p.slug;
  document.getElementById("category").value = p.category_id || "";
  document.getElementById("price").value = p.price;
  document.getElementById("comparePrice").value = p.compare_price || "";
  document.getElementById("imageUrl").value = p.image_url || "";
  document.getElementById("description").value = p.description || "";
  document.getElementById("activeProduct").checked = p.is_active;

  document.getElementById("editorHeading").textContent = "Edit product";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetProductForm() {
  document.getElementById("productForm").reset();
  document.getElementById("productId").value = "";
  document.getElementById("editorHeading").textContent = "Add new product";
  document.getElementById("productMessage").textContent = "";
}

document.getElementById("title").addEventListener("input", event => {
  const slugInput = document.getElementById("slug");
  if (!document.getElementById("productId").value) {
    slugInput.value = event.target.value.toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }
});

document.getElementById("productForm").addEventListener("submit", async event => {
  event.preventDefault();

  const message = document.getElementById("productMessage");
  message.className = "form-message";
  message.textContent = "Saving product...";

  const id = document.getElementById("productId").value;

  const payload = {
    title: document.getElementById("title").value.trim(),
    slug: document.getElementById("slug").value.trim(),
    category_id: document.getElementById("category").value || null,
    price: Number(document.getElementById("price").value),
    compare_price: document.getElementById("comparePrice").value
      ? Number(document.getElementById("comparePrice").value)
      : null,
    image_url: document.getElementById("imageUrl").value.trim() || null,
    description: document.getElementById("description").value.trim(),
    is_active: document.getElementById("activeProduct").checked
  };

  if (!payload.title || !payload.slug || !Number.isFinite(payload.price) || payload.price < 0) {
    message.textContent = "Enter a valid title, slug and price.";
    message.classList.add("error");
    return;
  }

  const result = id
    ? await productAdminDB.from("products").update(payload).eq("id", id)
    : await productAdminDB.from("products").insert(payload);

  if (result.error) {
    message.textContent = result.error.message;
    message.classList.add("error");
    return;
  }

  message.textContent = "Product saved successfully.";
  message.classList.add("success");
  resetProductForm();
  await loadAdminProducts();
});

async function toggleAdminProduct(id, active) {
  if (!confirm(active ? "Publish this product?" : "Unpublish this product?")) return;

  const { error } = await productAdminDB
    .from("products")
    .update({ is_active: active })
    .eq("id", id);

  if (error) {
    alert(error.message);
    return;
  }

  await loadAdminProducts();
}

initProductAdmin();
