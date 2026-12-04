(() => {
  const ADMIN_ROLES = {
    super_admin: "Super Admin",
    manager: "Manager",
    support: "Support",
    finance: "Finance"
  };

  window.ADMIN_ROLES = ADMIN_ROLES;

  window.requireAdmin = async function (
    allowedRoles = Object.keys(ADMIN_ROLES)
  ) {
    try {
      const db = await window.jrMaxReady;

      const { data: authData, error: authError } =
        await db.auth.getUser();

      if (authError || !authData?.user) {
        location.replace("index.html");
        throw new Error("Please sign in to continue.");
      }

      const user = authData.user;

      const { data: roleData, error: roleError } = await db
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();

      if (roleError) {
        throw new Error("Admin role verification failed: " + roleError.message);
      }

      const role = roleData?.role;

      if (!role || !allowedRoles.includes(role)) {
        await db.auth.signOut();
        location.replace("index.html");
        throw new Error("You do not have permission to access this page.");
      }

      window.currentAdmin = {
        id: user.id,
        email: user.email,
        role,
        roleName: ADMIN_ROLES[role]
      };

      return window.currentAdmin;

    } catch (error) {
      console.error("Admin authentication:", error);
      throw error;
    }
  };

  window.adminLogout = async function () {
    const db = await window.jrMaxReady;
    const { error } = await db.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    location.replace("index.html");
  };

  window.loadAdminDashboard = async function () {
    const db = await window.jrMaxReady;

    const tables = [
      ["products", "products"],
      ["orders", "orders"],
      ["service_requests", "service_requests"],
      ["profiles", "customers"]
    ];

    const results = await Promise.all(
      tables.map(async ([table, label]) => {
        const { count, error } = await db
          .from(table)
          .select("*", { count: "exact", head: true });

        return {
          label,
          count: error ? null : count,
          error: error?.message || null
        };
      })
    );

    return results;
  };
})();