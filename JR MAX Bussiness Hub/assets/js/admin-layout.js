(() => {
  const links = [
    ["Dashboard", "dashboard.html", "▦"],
    ["Products", "products.html", "◈"],
    ["Services", "services.html", "✦"],
    ["Orders", "orders.html", "▤"],
    ["Payments", "payments.html", "₹"],
    ["Customers", "customers.html", "♙"],
    ["Settings", "settings.html", "⚙"]
  ];

  document.addEventListener("DOMContentLoaded", () => {
    const current = location.pathname.split("/").pop();

    const shell = document.getElementById("adminShell");
    if (!shell) return;

    shell.innerHTML = `
      <aside class="admin-sidebar">
        <a class="brand" href="../index.html">
          <img src="../assets/images/jr%20max.png" alt="JR MAX"
               onerror="this.style.display='none'">
          <span>JR MAX</span>
        </a>

        <p class="eyebrow" style="margin-top:32px">CONTROL CENTER</p>

        <nav aria-label="Admin navigation">
          ${links.map(([label, href, icon]) => `
            <a href="${href}" class="${current === href ? "active" : ""}">
              <span>${icon}</span> ${label}
            </a>
          `).join("")}
        </nav>

        <div style="margin-top:30px">
          <a href="../index.html">↗ View Website</a>
          <a href="#" id="adminLogoutButton">⇥ Logout</a>
        </div>
      </aside>

      <main class="admin-main">
        <div class="admin-top">
          <div>
            <span class="eyebrow">JR MAX BUSINESS HUB</span>
            <h2 style="margin:0">Admin Control Center</h2>
          </div>
          <span class="status-label">Secure Admin Area</span>
        </div>
        <div id="adminPageContent"></div>
      </main>
    `;

    document.getElementById("adminLogoutButton")
      ?.addEventListener("click", async event => {
        event.preventDefault();
        if (typeof window.adminLogout === "function") {
          await window.adminLogout();
        }
      });
  });
})();