// Phone-only touches for the Android app (loaded when templates render with mobile=True).
(function () {
  "use strict";

  // Settings: one long page is too much on a phone. Show a short list of
  // sections; tapping one opens just that section (address #timer, #sound...),
  // and Back returns to the list.
  const SECTION_NOTES = {
    rhythm: "Starting level, daily goal, auto-start",
    timer: "What the Timer does at zero",
    sound: "Bells, volume, minute pulse",
    // In the order the page lists them (Dark, Light, System), naming System as the page does.
    appearance: "Dark, light or System (follows the phone)",
    notifications: "Alerts when a block ends",
    combinations: "Your own focus and rest lengths",
    // The page keeps the backup too (Save a backup, Restore a backup): say so, or it is hard to find.
    history: "Fix or add past sessions, backups",
    sync: "Sign-in, profile, sync",
    feedback: "Tell the maker what you think",
    about: "Version, updates, restore defaults",
  };

  // Every section the computer has is on the phone too, except these.
  const NOT_ON_PHONE = new Set(["keyboard"]);

  function settingsAsList() {
    if (!document.body.classList.contains("page-settings") || document.body.classList.contains("page-history")) return;
    const nav = document.querySelector(".settings-nav");
    if (!nav) return;
    document.body.classList.add("settings-phone");

    // Until the phone has accounts, there is no Account section to open.
    const local = window.__MUHURTA_LOCAL__;
    if (local && !local.cloudConfigured) NOT_ON_PHONE.add("sync");
    // Only where this phone can actually show them (Android, or the iPhone Home Screen app).
    if (local && !local.notifications) NOT_ON_PHONE.add("notifications");
    // In the browser too: plain iPhone Safari has no notifications at all (the Home Screen app does),
    // and a section whose only line is "This browser can't show notifications" is clutter.
    if (!local && !("Notification" in window)) NOT_ON_PHONE.add("notifications");

    const onPhone = (id) => Boolean(id) && !NOT_ON_PHONE.has(id) && Boolean(document.getElementById(id));

    nav.querySelectorAll(".settings-nav-link").forEach((link) => {
      const id = link.getAttribute("href").slice(1);
      if (!onPhone(id)) { link.remove(); return; }
      const name = link.textContent.trim();
      link.innerHTML = "";
      const text = document.createElement("span");
      text.className = "settings-nav-text";
      const strong = document.createElement("strong");
      strong.textContent = name;
      const note = document.createElement("span");
      text.append(strong);
      if (SECTION_NOTES[id]) {
        note.textContent = SECTION_NOTES[id];
        text.append(note);
      }
      const chev = document.createElement("span");
      chev.className = "settings-nav-chevron";
      chev.setAttribute("aria-hidden", "true");
      link.append(text, chev);
    });

    document.querySelectorAll(".pref-section").forEach((sec) => {
      if (!onPhone(sec.id)) return;
      const back = document.createElement("a");
      back.href = "#";
      back.className = "settings-back";
      back.textContent = "\u2190 Settings";
      back.addEventListener("click", (e) => {
        e.preventDefault();
        if (history.state && history.state.fromList) history.back();
        else location.hash = "";
      });
      sec.prepend(back);
    });

    nav.addEventListener("click", (e) => {
      const link = e.target.closest(".settings-nav-link");
      if (!link) return;
      e.preventDefault();
      history.pushState({ fromList: true }, "", link.getAttribute("href"));
      show();
    });

    function show() {
      const id = location.hash.slice(1);
      const open = onPhone(id) ? document.getElementById(id) : null;
      document.querySelectorAll(".pref-section").forEach((sec) => sec.classList.toggle("is-open", sec === open));
      document.body.dataset.settingsView = open ? "section" : "list";
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", show);
    window.addEventListener("popstate", show);
    show();
  }

  // History: Edit and Delete under every session is a lot to look at; show
  // them for the session you tap.
  document.addEventListener("click", (e) => {
    if (!document.body.classList.contains("page-history")) return;
    if (e.target.closest("button, a, input, select, textarea")) return;
    const item = e.target.closest(".history-item");
    if (!item) return;
    const open = !item.classList.contains("is-open");
    document.querySelectorAll(".history-item.is-open").forEach((el) => el.classList.remove("is-open"));
    item.classList.toggle("is-open", open);
  });

  document.addEventListener("DOMContentLoaded", () => {
    settingsAsList();
  });
})();
