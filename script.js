/* MEDUSA CUT & SHAVE — motion (GSAP 3.12.5 + ScrollTrigger)
   - ?static=1  -> alle animatie uit
   - prefers-reduced-motion -> alle animatie uit
   - safety timeout: als GSAP niet laadt, blijft alles gewoon zichtbaar */

(function () {
  "use strict";

  // ---------- meander-patroon vullen (ook zonder GSAP) ----------
  var MEANDER_SVG =
    '<svg width="60" height="30" viewBox="0 0 60 30" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<path d="M0 25 H10 V5 H30 V15 H20 V10 H15 V20 H35 V5 H55 V25 H60" ' +
    'fill="none" stroke="currentColor" stroke-width="2"/></svg>';

  var tracks = document.querySelectorAll(".meander-track");
  tracks.forEach(function (track) {
    var reps = Math.ceil((window.innerWidth * 2) / 60) + 2;
    var html = "";
    for (var i = 0; i < reps; i++) html += MEANDER_SVG;
    track.innerHTML = html;
  });

  // ---------- kill-switches ----------
  var params = new URLSearchParams(window.location.search);
  var staticMode = params.get("static") === "1";
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function revealAll() {
    document.documentElement.classList.add("no-anim");
  }

  if (staticMode || reducedMotion) {
    revealAll();
    return;
  }

  // Safety timeout: als GSAP na 2,5 s niet geladen/gestart is -> alles tonen
  var started = false;
  setTimeout(function () {
    if (!started) revealAll();
  }, 2500);

  function init() {
    if (!window.gsap || !window.ScrollTrigger) {
      revealAll();
      return;
    }

    try {
      gsap.registerPlugin(ScrollTrigger);
      started = true;

      // ---------- hero: titel in losse letters ----------
      var title = document.getElementById("heroTitle");
      if (title) {
        var text = title.textContent;
        title.textContent = "";
        text.split("").forEach(function (ch) {
          var span = document.createElement("span");
          span.className = "char";
          span.textContent = ch;
          title.appendChild(span);
        });
      }

      var intro = gsap.timeline({ defaults: { ease: "power3.out" } });

      // Extra vangnet: als de intro na 4 s wandkloktijd nog niet klaar is
      // (gethrottlede tab, bevroren rAF), spring dan naar de eindstand.
      // Staat de hele GSAP-ticker stil, toon dan direct alle content.
      var frame0 = gsap.ticker.frame;
      setTimeout(function () {
        if (intro.progress() < 1) intro.progress(1);
        if (gsap.ticker.frame - frame0 < 10) revealAll();
      }, 4000);
      intro
        .from(".hero-eyebrow", { y: 18, opacity: 0, duration: 0.7 })
        .from(".hero-title .char", {
          yPercent: 110,
          opacity: 0,
          duration: 0.9,
          stagger: 0.055,
          ease: "power4.out"
        }, "-=0.3")
        .from(".hero-sub span", { y: 14, opacity: 0, duration: 0.6, stagger: 0.08 }, "-=0.45")
        .from(".hero-rating", { y: 14, opacity: 0, duration: 0.6 }, "-=0.3")
        .from(".hero-cta .btn", { y: 16, opacity: 0, duration: 0.55, stagger: 0.07 }, "-=0.35")
        .from(".scroll-hint", { opacity: 0, duration: 0.8 }, "-=0.2");

      // slang: lijn tekenen tijdens intro
      var snakePath = document.getElementById("snakePath");
      if (snakePath && snakePath.getTotalLength) {
        var len = snakePath.getTotalLength();
        gsap.set(snakePath, { strokeDasharray: len, strokeDashoffset: len });
        intro.to(snakePath, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut" }, "-=1.1");
      }

      // hero ghost-tekst: trage parallax bij scroll
      gsap.to(".hero-ghost", {
        yPercent: 28,
        opacity: 0.3,
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
      });

      // ---------- meanders: horizontale scrub ----------
      document.querySelectorAll(".meander").forEach(function (band, i) {
        gsap.to(band.querySelector(".meander-track"), {
          x: (i % 2 === 0 ? -1 : 1) * 260,
          ease: "none",
          scrollTrigger: { trigger: band, start: "top bottom", end: "bottom top", scrub: 1 }
        });
      });

      // ---------- reveals per sectie ----------
      document.querySelectorAll("[data-reveal-group]").forEach(function (group) {
        var items = group.querySelectorAll("[data-reveal]");
        if (!items.length) return;
        gsap.from(items, {
          y: 34,
          opacity: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: { trigger: group, start: "top 74%", once: true }
        });
      });

      // ---------- 4,9: cinematisch inzoomen ----------
      var rating = document.getElementById("ratingHuge");
      if (rating) {
        gsap.fromTo(rating,
          { scale: 0.6, opacity: 0.15 },
          {
            scale: 1,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ".rating-band",
              start: "top 90%",
              end: "center 55%",
              scrub: 0.6
            }
          });
      }
    } catch (e) {
      revealAll();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
