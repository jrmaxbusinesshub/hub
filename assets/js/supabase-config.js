
/* JR MAX Business Hub
   Browser-safe Supabase configuration.
*/

const SUPABASE_URL = "https://kbvvjprmtadvbxriticx.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_evcU7MDudAv5pLoHQ-ie7g_vBxSN8EQ";

if (!window.supabase) {
  throw new Error("Supabase library did not load.");
}

window.jrMaxDB = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true
    }
  }
);
(function () {
  const SUPABASE_URL = "https://kbvvjprmtadvbxriticx.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_evcU7MDudAv5pLoHQ-ie7g_vBxSN8EQ";

  function initialise() {
    if (!window.supabase || typeof window.supabase.createClient !== "function") {
      throw new Error("Supabase library could not be loaded.");
    }

    if (!window.jrMaxDB) {
      window.jrMaxDB = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY,
        {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true
          }
        }
      );
    }

    return window.jrMaxDB;
  }

  window.jrMaxReady = new Promise((resolve, reject) => {
    try {
      if (window.supabase?.createClient) {
        resolve(initialise());
        return;
      }

      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
      script.async = true;

      script.onload = () => {
        try {
          resolve(initialise());
        } catch (error) {
          reject(error);
        }
      };

      script.onerror = () => reject(
        new Error("Unable to load the Supabase JavaScript library.")
      );

      document.head.appendChild(script);
    } catch (error) {
      reject(error);
    }
  });

  window.jrMaxReady.catch(error => {
    console.error("JR MAX Supabase initialisation failed:", error);
  });
})();