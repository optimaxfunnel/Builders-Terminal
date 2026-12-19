/* Builders Terminal: front-end behaviour for the GoHighLevel export.
   Settings live in window.BT_GHL (set in the site's head code). */
(function () {
  "use strict";
  // Each page snippet includes this script; run it only once per page.
  if (window.__btLoaded) return;
  window.__btLoaded = true;

  var CFG = window.BT_GHL || {};
  var EMBED_BASE = (CFG.embedHost || "https://api.leadconnectorhq.com") + "/widget/";
  var EMBED_SCRIPT = CFG.embedScript || "https://link.msgsndr.com/js/form_embed.js";

  function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }

  function normalisePath(p) {
    p = (p || "/").split("?")[0].split("#")[0].replace(/\/+$/, "");
    return p === "" ? "/" : p;
  }

  /* ---- Internal links ----
     Pages link to each other with paths like "/post-job". Two optional settings make
     that work however the GHL site is set up:
       siteUrl: "https://www.example.co.uk"   -> links become absolute (needed when the
                site lives in a sub-folder, or to test links from GHL's preview)
       paths:   { "/post-job": "/post-a-job" } -> use when a GHL page path differs   */
  var SITE = String(CFG.siteUrl || "").trim().replace(/\/+$/, "");
  var PATHS = CFG.paths || {};
  var SITE_PREFIX = "";
  try { SITE_PREFIX = SITE ? normalisePath(new URL(SITE).pathname).replace(/^\/$/, "") : ""; } catch (e) { SITE_PREFIX = ""; }

  function mapPath(p) {
    return Object.prototype.hasOwnProperty.call(PATHS, p) ? PATHS[p] : p;
  }

  function fixLinks(root) {
    root.querySelectorAll('a[href^="/"]').forEach(function (a) {
      var href = a.getAttribute("href");
      if (href.indexOf("//") === 0) return; // protocol-relative external link
      var cut = href.search(/[?#]/);
      var path = cut === -1 ? href : href.slice(0, cut);
      var rest = cut === -1 ? "" : href.slice(cut);
      var mapped = mapPath(path);
      if (mapped.charAt(0) !== "/" && !/^https?:/i.test(mapped)) mapped = "/" + mapped;
      a.setAttribute("href", /^https?:/i.test(mapped) ? mapped + rest : (SITE || "") + mapped + rest);
    });
  }

  /** The current page's path in our own naming (undoing siteUrl prefix and the paths map). */
  function currentPath() {
    var here = normalisePath(location.pathname);
    if (SITE_PREFIX && here.indexOf(SITE_PREFIX) === 0) here = normalisePath(here.slice(SITE_PREFIX.length));
    for (var k in PATHS) {
      if (Object.prototype.hasOwnProperty.call(PATHS, k) && normalisePath(String(PATHS[k]).replace(/^https?:\/\/[^/]+/i, "")) === here) return k;
    }
    return here;
  }

  /* Highlight the current page in the header and the advice sub-menu. */
  function activeNav(root, path) {
    var here = path || currentPath();
    root.querySelectorAll(".is-active[data-bt-match]").forEach(function (a) {
      a.classList.remove("is-active");
      a.removeAttribute("aria-current");
    });
    root.querySelectorAll("[data-bt-match]").forEach(function (a) {
      var patterns = a.getAttribute("data-bt-match").split("|");
      var hit = patterns.some(function (pat) {
        if (pat === "/") return here === "/" || here === "/home";
        if (pat.slice(-1) === "*") return here.indexOf(pat.slice(0, -1)) === 0;
        if (pat.charAt(0) === "*") return here.slice(-(pat.length - 1)) === pat.slice(1);
        return here === pat;
      });
      if (hit) {
        a.classList.add("is-active");
        a.setAttribute("aria-current", "page");
      }
    });
  }

  /* Login / sign-up links point at the GHL client portal or membership pages. */
  function authLinks(root) {
    root.querySelectorAll("[data-bt-link]").forEach(function (a) {
      var url = CFG[a.getAttribute("data-bt-link")];
      if (url) a.setAttribute("href", url);
      else a.style.display = "none";
    });
    // Sign-up page: show the "Create your account" button when a portal sign-up link is set.
    // With a link but no sign-up form ID, the button replaces the form box.
    root.querySelectorAll("[data-bt-portal]").forEach(function (p) {
      var url = String(CFG[p.getAttribute("data-bt-portal")] || "").trim();
      p.hidden = !url;
      if (url && !String(CFG.signupForm || "").trim()) {
        var box = p.parentElement.querySelector('[data-bt-embed="signupForm"]');
        if (box) box.style.display = "none";
      }
    });
  }

  /* Optional sections (e.g. the "Book a call" box) are hidden until their GHL ID is set. */
  function optionalBlocks(root) {
    root.querySelectorAll("[data-bt-optional]").forEach(function (el) {
      if (!String(CFG[el.getAttribute("data-bt-optional")] || "").trim()) el.hidden = true;
    });
  }

  /* Login page: accounts live in GHL, so "Login" opens the right GHL sign-in page for
     the chosen account type (loginUrl for users, tradesmanLoginUrl for tradesmen). */
  function loginForm(root) {
    root.querySelectorAll("[data-bt-login]").forEach(function (form) {
      var msg = form.querySelector("[data-bt-login-msg]");
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var type = form.querySelector("select").value;
        var url = String((type === "tradesman" ? CFG.tradesmanLoginUrl || CFG.loginUrl : CFG.loginUrl) || "").trim();
        if (url) {
          (window.top || window).location.href = url;
          return;
        }
        msg.hidden = false;
        msg.textContent = "Sign-in isn't connected yet. Add your GHL login link as " +
          (type === "tradesman" ? "tradesmanLoginUrl (or loginUrl)" : "loginUrl") + " in the site settings.";
      });
    });
  }

  function mobileMenu(root) {
    var btn = root.querySelector("[data-bt-menu]");
    var nav = root.querySelector("[data-bt-mobile-nav]");
    if (!btn || !nav) return;
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      btn.querySelector("[data-open]").style.display = open ? "none" : "";
      btn.querySelector("[data-close]").style.display = open ? "" : "none";
    });
  }

  function backToTop(root) {
    var btn = root.querySelector("[data-bt-top]");
    if (!btn) return;
    function onScroll() {
      btn.classList.toggle("is-visible", window.scrollY >= 500);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* Testimonials carousel: 2 per view on desktop, 1 on mobile, autoplay, arrows, dots, swipe. */
  function carousel(root) {
    var el = root.querySelector("[data-bt-carousel]");
    if (!el) return;
    var track = el.querySelector(".bt-track");
    var slides = track.children.length;
    var dotsWrap = root.querySelector("[data-bt-dots]");
    var index = 0;
    var timer = null;
    var mq = window.matchMedia("(min-width: 768px)");

    function perView() { return mq.matches ? 2 : 1; }
    function pages() { return Math.max(1, Math.ceil(slides / perView())); }

    function render() {
      var n = pages();
      if (index >= n) index = 0;
      track.style.transform = "translateX(-" + index * 100 + "%)";
      dotsWrap.innerHTML = "";
      for (var i = 0; i < n; i++) {
        var d = document.createElement("button");
        d.type = "button";
        d.setAttribute("aria-label", "Show testimonials " + (i + 1));
        if (i === index) d.className = "is-active";
        d.addEventListener("click", (function (j) { return function () { go(j); }; })(i));
        dotsWrap.appendChild(d);
      }
      var arrows = root.querySelector("[data-bt-arrows]");
      if (arrows) arrows.style.display = n > 1 ? "" : "none";
      dotsWrap.style.display = n > 1 ? "" : "none";
    }
    function go(i) {
      var n = pages();
      index = ((i % n) + n) % n;
      render();
    }
    function start() { stop(); timer = setInterval(function () { go(index + 1); }, 6000); }
    function stop() { if (timer) clearInterval(timer); }

    root.querySelector("[data-bt-prev]").addEventListener("click", function () { go(index - 1); });
    root.querySelector("[data-bt-next]").addEventListener("click", function () { go(index + 1); });
    el.addEventListener("mouseenter", stop);
    el.addEventListener("mouseleave", start);
    var x0 = null;
    el.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    el.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
      x0 = null;
    });
    (mq.addEventListener ? mq.addEventListener("change", render) : mq.addListener(render));
    render();
    start();
  }

  /* GHL forms, surveys and calendars.
     <div data-bt-embed="postJobSurvey" data-bt-type="survey"> turns into the
     LeadConnector iframe for the ID in BT_GHL.postJobSurvey. The page's own query
     string (e.g. ?job_category=Plumbing) is passed through so GHL can pre-fill fields. */
  var embedScriptLoaded = false;
  function loadEmbedScript() {
    if (embedScriptLoaded || document.querySelector('script[src="' + EMBED_SCRIPT + '"]')) return;
    embedScriptLoaded = true;
    var s = document.createElement("script");
    s.src = EMBED_SCRIPT;
    s.async = true;
    document.body.appendChild(s);
  }

  function embeds(root, query) {
    root.querySelectorAll("[data-bt-embed]").forEach(function (box) {
      var key = box.getAttribute("data-bt-embed");
      var type = box.getAttribute("data-bt-type") || "form"; // form | survey | booking
      var id = (CFG[key] || "").trim();
      if (!id) {
        box.innerHTML =
          '<div class="bt-embed-missing">This ' + (type === "booking" ? "calendar" : type) +
          " isn't connected yet. Add its GHL ID as <code>" + key + "</code> in the site head code.</div>";
        return;
      }
      var params = new URLSearchParams(query === undefined ? location.search : query);
      var extra = box.getAttribute("data-bt-params");
      if (extra) new URLSearchParams(extra).forEach(function (v, k) { if (!params.has(k)) params.set(k, v); });
      var qs = params.toString();
      var frameId = (type === "booking" ? "bt-cal-" : "inline-") + id;
      var iframe = document.createElement("iframe");
      iframe.src = EMBED_BASE + type + "/" + encodeURIComponent(id) + (qs ? "?" + qs : "");
      iframe.id = frameId;
      iframe.title = box.getAttribute("data-bt-title") || "Form";
      iframe.setAttribute("scrolling", type === "booking" ? "no" : "auto");
      iframe.setAttribute("data-layout", "{'id':'INLINE'}");
      iframe.setAttribute("data-trigger-type", "alwaysShow");
      iframe.setAttribute("data-activation-type", "alwaysActivated");
      iframe.setAttribute("data-deactivation-type", "neverDeactivate");
      iframe.setAttribute("data-layout-iframe-id", frameId);
      iframe.setAttribute("data-form-id", id);
      iframe.setAttribute("data-form-name", iframe.title);
      iframe.style.minHeight = (box.getAttribute("data-bt-height") || 560) + "px";
      box.innerHTML = "";
      box.appendChild(iframe);
      loadEmbedScript();
    });
  }

  /* Pictures: built-in drawings by default; BT_GHL.images.<name> swaps in your own photo.
     If a photo link fails to load, the drawing comes back. */
  function images(root) {
    var map = CFG.images || {};
    root.querySelectorAll("[data-bt-img]").forEach(function (el) {
      var url = String(map[el.getAttribute("data-bt-img")] || "").trim();
      if (!url) return;
      var fallback = el.innerHTML;
      var img = document.createElement("img");
      img.alt = el.getAttribute("data-bt-alt") || "";
      img.onerror = function () { el.innerHTML = fallback; el.classList.remove("has-img"); };
      img.src = url;
      el.innerHTML = "";
      el.appendChild(img);
      el.classList.add("has-img");
    });
  }

  function closeMenu(root) {
    var nav = root.querySelector("[data-bt-mobile-nav]");
    var btn = root.querySelector("[data-bt-menu]");
    if (!nav || !btn || !nav.classList.contains("is-open")) return;
    nav.classList.remove("is-open");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "Open menu");
    btn.querySelector("[data-open]").style.display = "";
    btn.querySelector("[data-close]").style.display = "none";
  }

  /* ---- Single-file site ----
     The whole website lives in one file: every page is a <section data-bt-route="/path">,
     and links use "#/path". This shows the right section for the address, keeps the
     back button working, and loads each page's form or calendar when it opens. */
  function router(root) {
    var routes = {};
    root.querySelectorAll("[data-bt-route]").forEach(function (s) { routes[s.getAttribute("data-bt-route")] = s; });
    var header = root.querySelector(".bt-header");
    var current = null;

    function show() {
      var h = decodeURIComponent(location.hash.slice(1));
      if (h && h.charAt(0) !== "/") return; // a plain in-page anchor, not a page change
      var cut = h.indexOf("?");
      var path = normalisePath(cut < 0 ? h : h.slice(0, cut));
      var qs = cut < 0 ? "" : h.slice(cut + 1);
      var sec = routes[path] || routes["/404"] || routes["/"];
      Object.keys(routes).forEach(function (k) { routes[k].hidden = routes[k] !== sec; });
      var isHome = sec === routes["/"];
      root.classList.toggle("bt-home", isHome);
      if (header) header.classList.toggle("bt-header-home", isHome);
      var t = sec.getAttribute("data-bt-title");
      if (t) document.title = t;
      activeNav(root, sec.getAttribute("data-bt-route"));
      closeMenu(root);
      if (sec.getAttribute("data-bt-qs") !== qs) {
        sec.setAttribute("data-bt-qs", qs);
        embeds(sec, qs);
      }
      if (sec !== current) window.scrollTo(0, 0);
      current = sec;
    }

    // "#some-heading" links (article contents) scroll within the page without changing it.
    root.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      var href = a.getAttribute("href");
      if (href === "#" || href.charAt(1) === "/") return;
      var target = document.getElementById(href.slice(1));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    window.addEventListener("hashchange", show);
    show();
  }

  ready(function () {
    document.querySelectorAll("[data-bt-year]").forEach(function (y) { y.textContent = String(new Date().getFullYear()); });
    document.querySelectorAll(".bt").forEach(function (root) {
      var single = root.hasAttribute("data-bt-site");
      if (!single) {
        activeNav(root);
        fixLinks(root);
      }
      authLinks(root);
      optionalBlocks(root);
      loginForm(root);
      images(root);
      mobileMenu(root);
      backToTop(root);
      carousel(root);
      if (single) router(root);
      else embeds(root);
    });
  });
})();
