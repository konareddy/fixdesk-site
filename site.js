// EagleDesk site: the little behaviour every page shares. Each part only runs when its elements are on the page.
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var WORKER = "https://eagledesk-feedback.eagledesk.workers.dev/waitlist";

  // Links from before the site had separate pages (ads, videos, emails) pointed at sections of the home page
  var OLD = { download: "download.html", pricing: "pricing.html", editions: "pricing.html", cloud: "pricing.html#cloud",
    book: "demo.html#book", demo: "demo.html", features: "product.html#features", product: "product.html",
    how: "product.html", tour: "product.html#tour", workspaces: "product.html#workspaces", why: "./#why",
    faq: "faq.html", safety: "security.html", who: "./#who" };
  var h = location.hash.slice(1);
  if (document.body.classList.contains("home") && OLD[h] && OLD[h] !== "./#" + h) { location.replace(OLD[h] + location.search); return; }

  function ready(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }
  ready(function () {
    $$(".yr").forEach(function (e) { e.textContent = new Date().getFullYear(); });

    // phone menu
    var t = $("#navToggle"), m = $("#navMenu");
    if (t && m) {
      t.onclick = function () { var o = t.getAttribute("aria-expanded") !== "true"; t.setAttribute("aria-expanded", o); m.classList.toggle("open", o); t.textContent = o ? "Close" : "Menu"; };
      addEventListener("keydown", function (e) { if (e.key === "Escape" && m.classList.contains("open")) { t.click(); t.focus(); } });
    }

    // click a screenshot to see it full size
    var lb = $("#lb");
    if (lb) {
      var im = $("img", lb);
      $$("button.frame").forEach(function (b) {
        b.addEventListener("click", function () {
          var i = $("img", b); im.src = i.currentSrc || i.src; im.alt = i.alt; lb.showModal();
          if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "zoom-" + i.src.split("/").pop(), title: "Screenshot enlarged", event: true });
        });
      });
      lb.addEventListener("click", function () { lb.close(); });
    }

    // the demo video: loads from YouTube (no-cookie) only when someone presses play
    var pl = $("#player");
    if (pl) {
      var tabs = $$(".player-tabs button"), frame = $(".frame", pl), poster = $(".poster", pl);
      var play = function (v) {
        tabs.forEach(function (b) { b.classList.toggle("on", b.dataset.v === v); b.setAttribute("aria-pressed", b.dataset.v === v); });
        frame.innerHTML = '<iframe title="EagleDesk demo video" src="https://www.youtube-nocookie.com/embed/' + v +
          '?autoplay=1&rel=0&modestbranding=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
      };
      tabs.forEach(function (b) { b.onclick = function () { play(b.dataset.v); }; });
      if (poster) poster.onclick = function () { play($(".player-tabs button.on").dataset.v); };
    }

    // forms -> the feedback Worker (a labelled issue in the private repo)
    function form(id, msgId, kind, busy, idle, done) {
      var f = document.getElementById(id); if (!f) return;
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        var msg = document.getElementById(msgId), btn = $("button", f), data = {};
        new FormData(f).forEach(function (v, k) { data[k] = v; });
        if (kind) data.kind = kind;
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email || "")) { msg.textContent = "Please enter a valid email address."; msg.className = "fine wl-err"; return; }
        btn.disabled = true; btn.textContent = busy;
        fetch(WORKER, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
          .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || "Something went wrong - please try again."); }); })
          .then(function () { f.innerHTML = done; })
          .catch(function (x) { msg.textContent = x.message; msg.className = "fine wl-err"; btn.disabled = false; btn.textContent = idle; });
      });
    }
    form("wl", "wlMsg", "", "Joining…", "Join the waitlist",
      '<div class="wl-done"><b>You\'re on the list.</b><p>Thanks - we\'ll let you know when EagleDesk Cloud opens.</p></div>');
    form("bk", "bkMsg", "demo", "Sending…", "Book a demo",
      '<div class="wl-done"><b>Thanks - your team demo request is in.</b><p>The EagleDesk team will be in touch within one business day to schedule it.</p></div>');

    // support: copy the address
    var cc = $("#ctCopy");
    if (cc) cc.onclick = function (e) {
      navigator.clipboard.writeText("support@eagledesk.app").then(function () { e.target.textContent = "Copied"; setTimeout(function () { e.target.textContent = "Copy address"; }, 2000); },
        function () { var r = document.createRange(); r.selectNodeContents($("#ctAddr")); getSelection().removeAllRanges(); getSelection().addRange(r); });
    };
  });
})();
