
document.addEventListener("DOMContentLoaded", () => {
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");

  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      nav.classList.toggle("open");
      menuButton.setAttribute(
        "aria-expanded",
        nav.classList.contains("open") ? "true" : "false"
      );
    });
  }

  document.querySelectorAll(".nav-links a").forEach(link => {
    if (link.href === window.location.href) {
      link.classList.add("active");
    }
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".reveal").forEach(el => observer.observe(el));

  document.querySelectorAll("[data-year]").forEach(el => {
    el.textContent = new Date().getFullYear();
  });
});
(() => {
  const path = window.location.pathname;
  const nested = /\/(account|admin)\//.test(path);
  const base = nested ? "../" : "";

  const pages = [
    ["Home", "index.html"],
    ["Marketplace", "products.html"],
    ["Services", "services.html"],
    ["AI Studio", "ai-tools.html"],
    ["Graphics", "graphics.html"],
    ["Learning", "learning.html"],
    ["Membership", "membership.html"]
  ];

  function renderHeader() {
    const target = document.getElementById("site-header");
    if (!target) return;

    const current = path.split("/").pop() || "index.html";

    target.innerHTML = `
      <header class="site-header">
        <div class="container">
          <div class="topbar">
            <a class="brand" href="${base}index.html">
              <img src="${base}assets/images/jr%20max.png"
                   alt="JR MAX logo"
                   onerror="this.style.display='none'">
              <span>JR MAX</span> Business Hub
            </a>

            <button class="menu-toggle" id="menuToggle"
                    type="button" aria-expanded="false"
                    aria-controls="mainNavigation">
              ☰ Menu
            </button>

            <nav class="nav" id="mainNavigation">
              <div class="nav-links">
                ${pages.map(([label, href]) => `
                  <a href="${base}${href}"
                     class="${current === href ? "active" : ""}">
                    ${label}
                  </a>
                `).join("")}
              </div>
              <div class="nav-actions">
                <a class="btn btn-outline" href="${base}account/login.html">Login</a>
                <a class="btn btn-primary" href="${base}account/register.html">Join Now</a>
              </div>
            </nav>
          </div>
        </div>
      </header>
    `;

    const toggle = document.getElementById("menuToggle");
    const nav = document.getElementById("mainNavigation");

    toggle?.addEventListener("click", () => {
      const opened = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(opened));
      toggle.textContent = opened ? "✕ Close" : "☰ Menu";
    });
  }

  function renderFooter() {
    const target = document.getElementById("site-footer");
    if (!target) return;

    target.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <a class="brand" href="${base}index.html">
                <img src="${base}assets/images/jr%20max.png"
                     alt="" onerror="this.style.display='none'">
                <span>JR MAX</span> Business Hub
              </a>
              <p class="muted" style="max-width:360px;margin-top:18px">
                One Platform. Multiple Opportunities.
                Discover digital products, creative services and learning opportunities.
              </p>
            </div>

            <div>
              <h3>Explore</h3>
              <a href="${base}products.html">Marketplace</a>
              <a href="${base}services.html">Services</a>
              <a href="${base}ai-tools.html">AI Studio</a>
              <a href="${base}learning.html">Learning Hub</a>
            </div>

            <div>
              <h3>Account</h3>
              <a href="${base}account/login.html">Login</a>
              <a href="${base}account/register.html">Create Account</a>
              <a href="${base}membership.html">Membership</a>
              <a href="${base}contact.html">Contact</a>
            </div>
          </div>

          <div class="footer-bottom">
            <span>© <span id="footerYear"></span> JR MAX Business Hub.</span>
            <span>One Platform. Multiple Opportunities.</span>
          </div>
        </div>
      </footer>
    `;

    const year = document.getElementById("footerYear");
    if (year) year.textContent = new Date().getFullYear();
  }

  function activateAnimations() {
    const elements = document.querySelectorAll(
      ".card, .section-heading, .hero, .form-card, .admin-panel"
    );

    elements.forEach(element => element.classList.add("reveal"));

    if (!("IntersectionObserver" in window) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      elements.forEach(element => element.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });

    elements.forEach(element => observer.observe(element));
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderHeader();
    renderFooter();
    activateAnimations();
  });
})();