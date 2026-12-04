
(() => {
  "use strict";

  function getSafeNext(defaultPath) {
    const requested = new URLSearchParams(location.search).get("next");

    if (!requested) return defaultPath;

    try {
      const destination = new URL(requested, location.href);

      if (destination.origin !== location.origin) {
        return defaultPath;
      }

      return destination.href;
    } catch {
      return defaultPath;
    }
  }

  function showMessage(form, message, type = "error") {
    let output = form.querySelector(".form-message");

    if (!output) {
      output = document.createElement("p");
      output.className = "form-message";
      output.setAttribute("role", "status");
      form.appendChild(output);
    }

    output.textContent = message;
    output.className = `form-message ${type}`;
  }

  function setLoading(form, loading, label = "Submit") {
    const button = form.querySelector('[type="submit"]');
    if (!button) return;

    if (loading) {
      if (!button.dataset.originalText) {
        button.dataset.originalText = button.textContent;
      }

      button.disabled = true;
      button.textContent = label;
    } else {
      button.disabled = false;
      button.textContent =
        button.dataset.originalText || "Submit";
    }
  }

  async function getDatabase() {
    if (window.jrMaxReady) {
      return await window.jrMaxReady;
    }

    if (window.jrMaxDB) {
      return window.jrMaxDB;
    }

    throw new Error(
      "Supabase is not connected. Please check supabase-config.js."
    );
  }

  window.registerCustomer = async function (event) {
    event.preventDefault();

    const form = event.currentTarget;

    const name = form.querySelector('[name="full_name"]')?.value.trim();
    const email = form.querySelector('[name="email"]')?.value.trim();
    const password = form.querySelector('[name="password"]')?.value;

    if (!name || !email || !password) {
      showMessage(form, "Please complete all required fields.");
      return;
    }

    if (password.length < 8) {
      showMessage(form, "Password must contain at least 8 characters.");
      return;
    }

    setLoading(form, true, "Creating account...");

    try {
      const db = await getDatabase();

      const { data, error } = await db.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name },
          emailRedirectTo:
            `${location.origin}/account/login.html`
        }
      });

      if (error) throw error;

      if (data.session) {
        showMessage(form, "Account created successfully.", "success");
        location.href = getSafeNext("my-account.html");
      } else {
        showMessage(
          form,
          "Account created! Please check your email to verify your account.",
          "success"
        );
      }
    } catch (error) {
      console.error("Registration error:", error);
      showMessage(form, error.message || "Registration failed.");
    } finally {
      setLoading(form, false);
    }
  };

  window.loginCustomer = async function (event) {
    event.preventDefault();

    const form = event.currentTarget;

    const email = form.querySelector('[name="email"]')?.value.trim();
    const password = form.querySelector('[name="password"]')?.value;

    if (!email || !password) {
      showMessage(form, "Enter your email address and password.");
      return;
    }

    setLoading(form, true, "Signing in...");

    try {
      const db = await getDatabase();

      const { data, error } = await db.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      if (!data.user) {
        throw new Error("Login failed. Please try again.");
      }

      showMessage(form, "Login successful! Redirecting...", "success");

      location.href = getSafeNext("my-account.html");

    } catch (error) {
      console.error("Login error:", error);
      showMessage(form, error.message || "Unable to sign in.");
      setLoading(form, false);
    }
  };

  window.logoutUser = async function () {
    try {
      const db = await getDatabase();
      const { error } = await db.auth.signOut();

      if (error) throw error;

      location.href = "/account/login.html";
    } catch (error) {
      console.error("Logout error:", error);
      alert(error.message || "Unable to sign out.");
    }
  };

  window.getCurrentUser = async function () {
    try {
      const db = await getDatabase();
      const { data, error } = await db.auth.getUser();

      if (error || !data.user) {
        location.href = "/account/login.html";
        return null;
      }

      return data.user;
    } catch (error) {
      console.error("Authentication check:", error);
      location.href = "/account/login.html";
      return null;
    }
  };

  function initializeAuthForms() {
    const registerForm = document.getElementById("registerForm");
    const loginForm = document.getElementById("loginForm");

    if (registerForm) {
      registerForm.addEventListener("submit", window.registerCustomer);
    }

    if (loginForm) {
      loginForm.addEventListener("submit", window.loginCustomer);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeAuthForms);
  } else {
    initializeAuthForms();
  }

})();
