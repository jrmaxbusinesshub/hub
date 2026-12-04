(() => {
  const dbReady = () => window.jrMaxReady;

  const escapeHTML = value => String(value ?? "").replace(
    /[&<>"']/g,
    char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]
  );

  const formatDate = value => {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? "—"
      : date.toLocaleString("en-IN");
  };

  const money = value =>
    "₹" + Number(value || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2
    });

  const message = (text, type = "success") => {
    const el = document.getElementById("moduleMessage");
    if (!el) return;
    el.textContent = text;
    el.className = `form-message ${type}`;
  };

  const table = (headers, rows) => `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>${headers.map(h => `<th>${h}</th>`).join("")}</tr>
        </thead>
        <tbody>
          ${rows || `<tr><td colspan="${headers.length}">No records found.</td></tr>`}
        </tbody>
      </table>
    </div>
  `;

  const statusOptions = statuses => statuses.map(status =>
    `<option value="${escapeHTML(status)}">${escapeHTML(status)}</option>`
  ).join("");

  async function requireModuleAccess(roles = ["super_admin", "manager", "support", "finance"]) {
    await dbReady();

    if (typeof window.requireAdmin !== "function") {
      throw new Error("Admin authentication module is missing.");
    }

    await window.requireAdmin(roles);
  }

  async function loadServices() {
    const root = document.getElementById("adminPageContent");
    root.innerHTML = `
      <h2>Service Requests</h2>
      <p class="muted">Review customer enquiries and update their progress.</p>
      <p id="moduleMessage" class="form-message"></p>
      <div class="admin-panel">
        <div class="table-wrap" id="serviceTable">Loading requests...</div>
      </div>
    `;

    const { data, error } = await window.jrMaxDB
      .from("service_requests")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    const rows = (data || []).map(item => `
      <tr>
        <td>${escapeHTML(item.customer_name || "Customer")}</td>
        <td>${escapeHTML(item.email || "—")}</td>
        <td>${escapeHTML(item.service_type || "—")}</td>
        <td>${escapeHTML(item.description || "")}</td>
        <td>
          <select class="form-control service-status"
                  data-id="${escapeHTML(item.id)}">
            ${statusOptions(["Pending", "Reviewed", "In Progress", "Completed", "Cancelled"])}
          </select>
        </td>
        <td>${formatDate(item.created_at)}</td>
        <td>
          <button class="btn btn-outline save-service"
                  data-id="${escapeHTML(item.id)}">Save</button>
        </td>
      </tr>
    `).join("");

    document.getElementById("serviceTable").innerHTML =
      table(["Customer", "Email", "Service", "Description", "Status", "Date", "Action"], rows);

    for (const item of data || []) {
      const select = document.querySelector(
        `.service-status[data-id="${CSS.escape(String(item.id))}"]`
      );
      if (select) select.value = item.status || "Pending";
    }

    document.querySelectorAll(".save-service").forEach(button => {
      button.addEventListener("click", async () => {
        const id = button.dataset.id;
        const select = document.querySelector(
          `.service-status[data-id="${CSS.escape(id)}"]`
        );
        if (!select) return;

        button.disabled = true;
        const { error } = await window.jrMaxDB
          .from("service_requests")
          .update({ status: select.value })
          .eq("id", id);

        button.disabled = false;
        if (error) return message(error.message, "error");
        message("Service request updated.");
      });
    });
  }

  async function loadOrders() {
    const root = document.getElementById("adminPageContent");
    root.innerHTML = `
      <h2>Order Management</h2>
      <p class="muted">View customer orders and update order progress.</p>
      <p id="moduleMessage" class="form-message"></p>
      <div class="admin-panel">
        <div id="orderTable">Loading orders...</div>
      </div>
    `;

    const { data, error } = await window.jrMaxDB
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    const rows = (data || []).map(order => `
      <tr>
        <td>${escapeHTML(order.id)}</td>
        <td>${escapeHTML(order.customer_name || "Customer")}</td>
        <td>${money(order.total_amount)}</td>
        <td>
          <select class="form-control order-status"
                  data-id="${escapeHTML(order.id)}">
            ${statusOptions(["Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"])}
          </select>
        </td>
        <td>${formatDate(order.created_at)}</td>
        <td>
          <button class="btn btn-outline save-order"
                  data-id="${escapeHTML(order.id)}">Update</button>
        </td>
      </tr>
    `).join("");

    document.getElementById("orderTable").innerHTML =
      table(["Order ID", "Customer", "Total", "Status", "Date", "Action"], rows);

    for (const order of data || []) {
      const select = document.querySelector(
        `.order-status[data-id="${CSS.escape(String(order.id))}"]`
      );
      if (select) select.value = order.status || "Pending";
    }

    document.querySelectorAll(".save-order").forEach(button => {
      button.addEventListener("click", async () => {
        const id = button.dataset.id;
        const select = document.querySelector(
          `.order-status[data-id="${CSS.escape(id)}"]`
        );
        if (!select) return;

        button.disabled = true;
        const { error } = await window.jrMaxDB
          .from("orders")
          .update({ status: select.value })
          .eq("id", id);

        button.disabled = false;
        if (error) return message(error.message, "error");
        message("Order status updated.");
      });
    });
  }

  async function loadPayments() {
    const root = document.getElementById("adminPageContent");
    root.innerHTML = `
      <h2>Payment Records</h2>
      <p class="muted">Review payment records stored in the payments table.</p>
      <p id="moduleMessage" class="form-message"></p>
      <div class="admin-panel" id="paymentTable">Loading payments...</div>
    `;

    const { data, error } = await window.jrMaxDB
      .from("payments")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    const rows = (data || []).map(payment => `
      <tr>
        <td>${escapeHTML(payment.id)}</td>
        <td>${escapeHTML(payment.order_id || "—")}</td>
        <td>${money(payment.amount)}</td>
        <td>${escapeHTML(payment.payment_method || "—")}</td>
        <td>${escapeHTML(payment.transaction_id || "—")}</td>
        <td>${escapeHTML(payment.status || "—")}</td>
        <td>${formatDate(payment.created_at)}</td>
      </tr>
    `).join("");

    document.getElementById("paymentTable").innerHTML =
      table(["Payment ID", "Order ID", "Amount", "Method", "Reference", "Status", "Date"], rows);
  }

  async function loadCustomers() {
    const root = document.getElementById("adminPageContent");
    root.innerHTML = `
      <h2>Customer Management</h2>
      <p class="muted">Registered customer profiles.</p>
      <div class="admin-panel" id="customerTable">Loading customers...</div>
    `;


    const { data, error } = await window.jrMaxDB
  .from("profiles")
  .select("id,full_name,phone")
  .order("full_name", { ascending: true });

    const rows = (data || []).map(customer => `
      <tr>
        <td>${escapeHTML(customer.full_name || "Customer")}</td>
        <td>${escapeHTML(customer.phone || "—")}</td>
        <td>${escapeHTML(customer.id)}</td>
        <td>${formatDate(customer.created_at)}</td>
      </tr>
    `).join("");

    document.getElementById("customerTable").innerHTML =
      table(["Name", "Phone", "User ID", "Joined"], rows);
      
  }

  async function loadSettings() {
    const root = document.getElementById("adminPageContent");
    root.innerHTML = `
      <h2>Platform Settings</h2>
      <p class="muted">Manage basic JR MAX Business Hub platform information.</p>
      <p id="moduleMessage" class="form-message"></p>

      <form class="admin-panel" id="settingsForm">
        <div class="form-group">
          <label for="settingName">Platform name</label>
          <input class="form-control" id="settingName" maxlength="120" required>
        </div>

        <div class="form-group">
          <label for="settingTagline">Tagline</label>
          <input class="form-control" id="settingTagline" maxlength="200" required>
        </div>

        <div class="form-group">
          <label for="settingEmail">Contact email</label>
          <input class="form-control" id="settingEmail" type="email" maxlength="254">
        </div>

        <button class="btn btn-primary" type="submit">Save Settings</button>
      </form>

      <div class="admin-panel">
        <h3>Admin Roles</h3>
        <p class="muted">
          Super Admin: full platform administration.
          Manager: products and service operations.
          Support: customer support.
          Finance: payment records.
        </p>
        <p class="muted">Admin role assignments must be managed securely in Supabase.</p>
      </div>
    `;

    const { data, error } = await window.jrMaxDB
      .from("platform_settings")
      .select("setting_key,setting_value");

    if (error) throw error;

    const values = Object.fromEntries(
      (data || []).map(row => [row.setting_key, row.setting_value])
    );

    document.getElementById("settingName").value =
      values.platform_name || "JR MAX Business Hub";

    document.getElementById("settingTagline").value =
      values.tagline || "One Platform. Multiple Opportunities.";

    document.getElementById("settingEmail").value =
      values.contact_email || "";

    document.getElementById("settingsForm").addEventListener("submit", async event => {
      event.preventDefault();

      const settings = [
        ["platform_name", document.getElementById("settingName").value.trim()],
        ["tagline", document.getElementById("settingTagline").value.trim()],
        ["contact_email", document.getElementById("settingEmail").value.trim()]
      ];

      for (const [setting_key, setting_value] of settings) {
        const { error } = await window.jrMaxDB
          .from("platform_settings")
          .upsert({ setting_key, setting_value }, { onConflict: "setting_key" });

        if (error) return message(error.message, "error");
      }

      message("Platform settings saved.");
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    try {
      const page = location.pathname.split("/").pop();

      const pages = {
        "services.html": {
          roles: ["super_admin", "manager", "support"],
          load: loadServices
        },
        "orders.html": {
          roles: ["super_admin", "manager", "support"],
          load: loadOrders
        },
        "payments.html": {
          roles: ["super_admin", "finance"],
          load: loadPayments
        },
        "customers.html": {
          roles: ["super_admin", "manager", "support"],
          load: loadCustomers
        },
        "settings.html": {
          roles: ["super_admin"],
          load: loadSettings
        }
      };

      const config = pages[page];
      if (!config) return;

      await requireModuleAccess(config.roles);
      await config.load();
    } catch (error) {
      console.error(error);
      const root = document.getElementById("adminPageContent");
      if (root) {
        root.innerHTML = `
          <div class="card">
            <h3>Unable to load this admin page</h3>
            <p class="error">${escapeHTML(error.message)}</p>
            <p class="muted">Check your admin role and Supabase table permissions.</p>
          </div>
        `;
      }
    }
  });
})();