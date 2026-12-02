/* Logan Graves site: count-ups, reveal, active nav. No dependencies. */
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO = "IntersectionObserver" in window;

  /* Count-ups: the HTML holds the exact figure. We animate from zero and
     always finish by writing that exact original text back. */
  function parse(text) {
    var m = text.match(/^([^\d]*)([\d,]*\.?\d+)(.*)$/);
    if (!m) return null;
    var raw = m[2];
    var dec = raw.indexOf(".") > -1 ? raw.split(".")[1].length : 0;
    return { pre: m[1], val: parseFloat(raw.replace(/,/g, "")), dec: dec, comma: raw.indexOf(",") > -1, post: m[3] };
  }
  function fmt(n, p) {
    var s = n.toFixed(p.dec);
    if (p.comma) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return p.pre + s + p.post;
  }
  function run(el) {
    var final = el.getAttribute("data-final");
    var p = parse(final);
    if (!p) { el.textContent = final; return; }
    var dur = 600, t0 = null;
    function step(t) {
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / dur);
      var e = 1 - Math.pow(1 - k, 3); // ease-out cubic
      el.textContent = k < 1 ? fmt(p.val * e, p) : final;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counts = Array.prototype.slice.call(document.querySelectorAll(".count"));
  if (!reduce && hasIO && counts.length) {
    counts.forEach(function (el) {
      var final = el.textContent;
      var p = parse(final);
      if (!p) return;
      el.setAttribute("data-final", final);
      el.textContent = fmt(0, p);
    });
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && en.target.hasAttribute("data-final")) {
          cio.unobserve(en.target);
          run(en.target);
        }
      });
    }, { threshold: 0.5 });
    counts.forEach(function (el) { if (el.hasAttribute("data-final")) cio.observe(el); });
  }

  /* One-time reveal */
  var reveals = document.querySelectorAll(".reveal");
  if (!reduce && hasIO) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); rio.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    Array.prototype.forEach.call(reveals, function (el) { rio.observe(el); });
  } else {
    Array.prototype.forEach.call(reveals, function (el) { el.classList.add("in"); });
  }

  /* Active nav item follows the section in view */
  var links = document.querySelectorAll(".nav a[href^='#']");
  if (hasIO && links.length) {
    var map = {};
    Array.prototype.forEach.call(links, function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var nio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        Array.prototype.forEach.call(links, function (a) { a.removeAttribute("aria-current"); });
        var a = map[en.target.id];
        if (a) {
          a.setAttribute("aria-current", "true");
          var nav = a.closest(".nav");
          if (nav && nav.scrollWidth > nav.clientWidth) {
            nav.scrollTo({ left: a.offsetLeft - 16, behavior: reduce ? "auto" : "smooth" });
          }
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) nio.observe(s); });
  }
  /* Client-strip links open a collapsed case before jumping to it */
  function openTarget() {
    var id = location.hash.slice(1); if (!id) return;
    var el = document.getElementById(id); if (!el) return;
    var d = el.tagName === "DETAILS" ? el : el.closest("details");
    if (d && !d.open) { d.open = true; el.scrollIntoView(); }
  }
  window.addEventListener("hashchange", openTarget);
  openTarget();
})();
