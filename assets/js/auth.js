
(() => {
  "use strict";

  // JR MAX Business Hub GitHub Pages base path
  const BASE_PATH = "/hub/";

  function siteUrl(path = "") {
    return new URL(path.replace(/^\/+/, ""), location.origin + BASE_PATH).href;
  }

  function getSafeNext(defaultPath) {
    const requested = new URLSearchParams(location.search).get("next");

    if (!requested) return siteUrl(defaultPath);

    try {
      const destination = new URL(requested, location.href);
      const base = new URL(BASE_PATH, location.origin);

      // Only allow destinations inside /hub/
      if (
        destination.origin !== location.origin ||
        !destination.pathname.startsWith(base.pathname) ||
        destination.pathname.startsWith("//")
      ) {
        return siteUrl(defaultPath);
      }

      return destination.href;
    } catch {
      return siteUrl(defaultPath);
    }
  }

  function showMessage(form, message, type = "error") {
    let output = form.querySelector(".form-message");

    if (!output) {
      output = document.createElement("p");
      output.className = "form-message";
      output.setAttribute("role", "status");
      output.setAttribute("aria-live", "polite");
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
      button.textContent = button.dataset.originalText || "Submit";
    }
  }

  async function getDatabase() {
    if (window.jrMaxReady) {
      const db = await window.jrMaxReady;
      if (db?.auth) return db;
    }

    if (window.jrMaxDB?.auth) return window.jrMaxDB;

    throw new Error(
      "Supabase is not connected. Check supabase-config.js and script loading order."
    );
  }

  // CUSTOMER REGISTRATION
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
          emailRedirectTo: siteUrl("account/login.html")
        }
      });

      if (error) throw error;

      if (data.session) {
        showMessage(form, "Account created successfully!", "success");
        location.assign(getSafeNext("account/my-account.html"));
      } else {
        showMessage(
          form,
          "Account created! Please confirm your email before signing in.",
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

  // CUSTOMER LOGIN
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

      location.assign(getSafeNext("account/my-account.html"));

    } catch (error) {
      console.error("Login error:", error);

      let message = error.message || "Unable to sign in.";

      if (/email not confirmed/i.test(message)) {
        message = "Please verify your email before signing in. Check your inbox or resend the confirmation email.";
      }

      showMessage(form, message, "error");
      setLoading(form, false);
    }
  };

  // RESEND VERIFICATION EMAIL
  window.resendVerificationEmail = async function () {
    const form = document.getElementById("loginForm");
    if (!form) return;

    const email = form.querySelector('[name="email"]')?.value.trim();

    if (!email) {
      showMessage(form, "Enter your email address first.");
      return;
    }

    const button = document.getElementById("resendConfirmationBtn");
    if (button) {
      button.disabled = true;
      button.textContent = "Sending...";
    }

    try {
      const db = await getDatabase();

      const { error } = await db.auth.resend({
        type: "signup",
        email,
        options: {
          emailRedirectTo: siteUrl("account/login.html")
        }
      });

      if (error) throw error;

      showMessage(
        form,
        "Verification email requested. Check your inbox and spam folder.",
        "success"
      );

    } catch (error) {
      console.error("Resend email error:", error);
      showMessage(form, error.message || "Unable to resend email.");
    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = "Resend Verification Email";
      }
    }
  };

  // LOGOUT
  window.logoutUser = async function () {
    try {
      const db = await getDatabase();
      const { error } = await db.auth.signOut();

      if (error) throw error;

      location.assign(siteUrl("account/login.html"));

    } catch (error) {
      console.error("Logout error:", error);
      alert(error.message || "Unable to sign out.");
    }
  };

  // CURRENT USER
  window.getCurrentUser = async function () {
    try {
      const db = await getDatabase();
      const { data, error } = await db.auth.getUser();

      if (error || !data.user) {
        location.assign(siteUrl("account/login.html"));
        return null;
      }

      return data.user;

    } catch (error) {
      console.error("Authentication check:", error);
      location.assign(siteUrl("account/login.html"));
      return null;
    }
  };

  // INITIALIZE FORMS
  function initializeAuthForms() {
    const registerForm = document.getElementById("registerForm");
    const loginForm = document.getElementById("loginForm");

    if (registerForm && !registerForm.dataset.authBound) {
      registerForm.addEventListener("submit", window.registerCustomer);
      registerForm.dataset.authBound = "true";
    }

    if (loginForm && !loginForm.dataset.authBound) {
      loginForm.addEventListener("submit", window.loginCustomer);
      loginForm.dataset.authBound = "true";
    }

    const resendButton = document.getElementById("resendConfirmationBtn");

    if (resendButton && !resendButton.dataset.authBound) {
      resendButton.addEventListener("click", window.resendVerificationEmail);
      resendButton.dataset.authBound = "true";
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeAuthForms);
  } else {
    initializeAuthForms();
  }

})();
