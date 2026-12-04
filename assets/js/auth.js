
const db = window.jrMaxDB;

async function registerCustomer(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const message = form.querySelector(".form-message");
  const name = form.full_name.value.trim();
  const email = form.email.value.trim();
  const password = form.password.value;

  message.textContent = "Creating your account...";
  message.className = "form-message";

  const { data, error } = await db.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name },
      emailRedirectTo: `${window.location.origin}/account/login.html`
    }
  });

  if (error) {
    message.textContent = error.message;
    message.classList.add("error");
    return;
  }

  message.textContent = data.session
    ? "Account created successfully. You can now sign in."
    : "Account created. Please verify your email before signing in.";

  message.classList.add("success");
  form.reset();
}

async function loginCustomer(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const message = form.querySelector(".form-message");

  message.textContent = "Signing in...";
  message.className = "form-message";

  const { data, error } = await db.auth.signInWithPassword({
    email: form.email.value.trim(),
    password: form.password.value
  });

  if (error) {
    message.textContent = error.message;
    message.classList.add("error");
    return;
  }

  window.location.href = "my-account.html";
}

async function logoutUser() {
  const { error } = await db.auth.signOut();

  if (error) {
    alert(error.message);
    return;
  }

  window.location.href = "/account/login.html";
}

async function getCurrentUser() {
  const { data: { user }, error } = await db.auth.getUser();

  if (error || !user) {
    window.location.href = "/account/login.html";
    return null;
  }

  return user;
}
(() => {
  function getSafeNext(defaultPath) {
    const requested = new URLSearchParams(location.search).get("next");

    if (!requested) return defaultPath;

    // Only allow relative paths on this website.
    if (
      requested.startsWith("/") ||
      requested.startsWith("\\") ||
      /^[a-z]+:/i.test(requested) ||
      requested.startsWith("//")
    ) {
      return defaultPath;
    }

    return requested;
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

  function setLoading(form, loading, label) {
    const button = form.querySelector('[type="submit"]');
    if (!button) return;

    if (loading) {
      button.dataset.originalText = button.textContent;
      button.disabled = true;
      button.textContent = label;
    } else {
      button.disabled = false;
      button.textContent = button.dataset.originalText || "Submit";
    }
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
      const db = await window.jrMaxReady;

      const { data, error } = await db.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name }
        }
      });

      if (error) throw error;

      if (data.session) {
        showMessage(form, "Account created successfully.", "success");
        location.href = getSafeNext("my-account.html");
      } else {
        showMessage(
          form,
          "Registration received. Check your email for the confirmation link.",
          "success"
        );
      }
    } catch (error) {
      console.error(error);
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
      showMessage(form, "Enter your email and password.");
      return;
    }

    setLoading(form, true, "Signing in...");

    try {
      const db = await window.jrMaxReady;

      const { error } = await db.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      showMessage(form, "Login successful.", "success");
      location.href = getSafeNext("my-account.html");
    } catch (error) {
      console.error(error);
      showMessage(form, error.message || "Login failed.");
    } finally {
      setLoading(form, false);
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    const registerForm = document.getElementById("registerForm");
    const loginForm = document.getElementById("loginForm");

    if (registerForm) {
      registerForm.addEventListener("submit", window.registerCustomer);
    }

    if (loginForm) {
      loginForm.addEventListener("submit", window.loginCustomer);
    }
    const db = window.jrMaxDB;

if (!db) {
    throw new Error("Supabase client is not initialized.");
}

const { data, error } = await db.auth.signUp({
    email: email,
    password: password,
    options: {
        data: {
            full_name: fullName
        }
    }
});

if (error) throw error;
  });
})();
