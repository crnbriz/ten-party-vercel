(() => {
  const ROUTES = {
    // Main election modes (#mode)
    "/": { mode: "parl", hash: "first" },
    "/parliament": { mode: "parl", hash: "first" },
    "/parliament/districts": { mode: "parl", hash: "dist" },
    "/presidential": { mode: "pres" },
    "/referendum": { mode: "ref", hash: "ref" },

    // Presidential voting systems (#sys)
    "/presidential/plurality": { mode: "pres", sys: "1" },
    "/presidential/condorcet": { mode: "pres", sys: "2" },
    "/presidential/ranked-choice": { mode: "pres", sys: "3" },
    "/presidential/two-round-national": { mode: "pres", sys: "4" },
    "/presidential/two-round-state": { mode: "pres", sys: "5" },

    // Full-screen overlays (#xnav)
    "/election-night": { overlay: "night" },
    "/side-by-side": { overlay: "cmp" },
    "/campaign": { overlay: "camp" },
    "/quiz": { overlay: "quiz" },

    // Collapsible control panels (details.sw) & sections
    "/swing": { panelIndex: 0 },
    "/factions": { panelIndex: 1 },
    "/preferences": { panelIndex: 2 },
    "/incumbency": { panelIndex: 3 },
    "/turnout": { panelIndex: 4 },
    "/tickets": { mode: "pres", panelId: "ptkbox" },
    "/coalitions": { mode: "parl", scrollTo: "#talks" },
    "/states": { scrollTo: "#cols" },
    "/head-to-head": { mode: "pres", scrollTo: "#mx" }
  };

  const SYS_PATHS = {
    "1": "/presidential/plurality",
    "2": "/presidential/condorcet",
    "3": "/presidential/ranked-choice",
    "4": "/presidential/two-round-national",
    "5": "/presidential/two-round-state"
  };

  const OVERLAY_PATHS = {
    night: "/election-night",
    cmp: "/side-by-side",
    camp: "/campaign",
    quiz: "/quiz"
  };

  const PANEL_PATHS = ["/swing", "/factions", "/preferences", "/incumbency", "/turnout"];

  let syncing = false;

  function setPath(path, replace = false) {
    if (syncing || location.pathname === path) return;
    history[replace ? "replaceState" : "pushState"](null, "", path + location.search);
  }

  function closeOverlayIfOpen() {
    const closeBtn = document.getElementById("xclose");
    const ov = document.getElementById("xov");
    if (ov && !ov.hidden && closeBtn) closeBtn.click();
  }

  function applyRoute(pathname) {
    const clean = pathname.replace(/\/+$/, "") || "/";
    syncing = true;

    try {
      // Dynamic party map routes: /map/spd, /map/grn, /map/nl, etc.
      if (clean.startsWith("/map/")) {
        const partyId = clean.slice(5).toLowerCase();
        closeOverlayIfOpen();
        const tabBtn = document.querySelector(`#tabs button[data-id="${partyId}"]`);
        if (tabBtn) tabBtn.click();
        else location.hash = partyId;
        return;
      }

      // Dynamic custom presidential matchup: /race/spd-grn-nl-af
      if (clean.startsWith("/race/")) {
        closeOverlayIfOpen();
        location.hash = "race-" + clean.slice(6).toLowerCase();
        return;
      }

      const cfg = ROUTES[clean];
      if (!cfg) return;

      if (cfg.overlay) {
        const btn = document.querySelector(`#xnav button[data-x="${cfg.overlay}"]`);
        if (btn) btn.click();
        return;
      }

      closeOverlayIfOpen();

      if (cfg.mode) {
        const modeBtn = document.querySelector(`#mode button[data-m="${cfg.mode}"]`);
        if (modeBtn) modeBtn.click();
      }

      if (cfg.hash) {
        location.hash = cfg.hash;
      }

      if (cfg.sys) {
        setTimeout(() => {
          const sysBtn = document.querySelector(`#sys button[data-s="${cfg.sys}"]`);
          if (sysBtn) sysBtn.click();
        }, 40);
      }

      if (typeof cfg.panelIndex === "number") {
        const panels = document.querySelectorAll("details.sw");
        const target = panels[cfg.panelIndex];
        if (target) {
          target.open = true;
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }

      if (cfg.panelId) {
        const target = document.getElementById(cfg.panelId);
        if (target) {
          target.open = true;
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }

      if (cfg.scrollTo) {
        setTimeout(() => {
          const el = document.querySelector(cfg.scrollTo);
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 60);
      }
    } finally {
      setTimeout(() => { syncing = false; }, 100);
    }
  }

  // Sync clicks back to clean URLs
  document.addEventListener("click", (e) => {
    if (syncing) return;

    const modeBtn = e.target.closest("#mode button[data-m]");
    if (modeBtn) {
      const m = modeBtn.dataset.m;
      setPath(m === "pres" ? "/presidential" : m === "ref" ? "/referendum" : "/parliament");
      return;
    }

    const xBtn = e.target.closest("#xnav button[data-x]");
    if (xBtn && OVERLAY_PATHS[xBtn.dataset.x]) {
      setPath(OVERLAY_PATHS[xBtn.dataset.x]);
      return;
    }

    if (e.target.closest("#xclose")) {
      setPath("/parliament");
      return;
    }

    const sysBtn = e.target.closest("#sys button[data-s]");
    if (sysBtn && SYS_PATHS[sysBtn.dataset.s]) {
      setPath(SYS_PATHS[sysBtn.dataset.s]);
      return;
    }

    const tabBtn = e.target.closest("#tabs button[data-id]");
    if (tabBtn) {
      const id = tabBtn.dataset.id;
      setPath(id === "first" ? "/parliament" : id === "dist" ? "/parliament/districts" : `/map/${id}`);
      return;
    }

    const summary = e.target.closest("details.sw > summary");
    if (summary) {
      const det = summary.parentElement;
      if (det.id === "ptkbox") {
        setPath("/tickets");
      } else {
        const idx = Array.from(document.querySelectorAll("details.sw")).indexOf(det);
        if (PANEL_PATHS[idx]) setPath(PANEL_PATHS[idx]);
      }
    }
  });

  window.addEventListener("popstate", () => applyRoute(location.pathname));

  const boot = () => setTimeout(() => applyRoute(location.pathname), 120);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
