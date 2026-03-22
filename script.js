/**
 * Site interactions: main nav dropdown, mobile drawer, product gallery carousel.
 * Section 2 (technical specs) is static markup/CSS only — smooth scroll uses CSS on <html>.
 */
(function () {
    "use strict";

    /* Products dropdown */
    var dropdown = document.querySelector(".nav-dropdown");
    var menuBtn = document.getElementById("products-menu-btn");
    var menu = document.getElementById("products-menu");

    function closeDropdown() {
        if (!dropdown || !menuBtn || !menu) return;
        dropdown.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
        menu.hidden = true;
    }

    function toggleDropdown() {
        if (!dropdown || !menuBtn || !menu) return;
        var open = dropdown.classList.toggle("is-open");
        menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
        menu.hidden = !open;
    }

    if (menuBtn && menu) {
        menuBtn.addEventListener("click", function (e) {
            e.stopPropagation();
            toggleDropdown();
        });

        document.addEventListener("click", function (e) {
            if (dropdown && !dropdown.contains(e.target)) closeDropdown();
        });

        menu.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", closeDropdown);
        });
    }

    /* Mobile nav */
    var nav = document.querySelector(".nav");
    var navToggle = document.querySelector(".nav-toggle");

    function setNavOpen(open) {
        if (!nav || !navToggle) return;
        nav.classList.toggle("is-open", open);
        navToggle.setAttribute("aria-expanded", open ? "true" : "false");
        document.body.classList.toggle("nav-open", open);
    }

    if (navToggle && nav) {
        navToggle.addEventListener("click", function () {
            setNavOpen(!nav.classList.contains("is-open"));
        });

        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape") {
                setNavOpen(false);
                closeDropdown();
            }
        });

        document.body.addEventListener("click", function (e) {
            if (
                window.innerWidth <= 900 &&
                nav.classList.contains("is-open") &&
                !nav.contains(e.target) &&
                !navToggle.contains(e.target)
            ) {
                setNavOpen(false);
            }
        });
    }

    /* Image carousel (same asset for all slides — swap URLs when you have more images) */
    var root = document.querySelector("[data-carousel]");
    if (root) {
        var mainImg = root.querySelector("[data-carousel-main]");
        var thumbs = root.querySelectorAll("[data-carousel-thumb]");
        var prevBtn = root.querySelector("[data-carousel-prev]");
        var nextBtn = root.querySelector("[data-carousel-next]");

        var slides = Array.prototype.map.call(thumbs, function (t) {
            var img = t.querySelector("img");
            return img ? img.getAttribute("src") : "";
        });

        var index = 0;

        function goTo(i) {
            var n = slides.length;
            if (!n || !mainImg) return;
            index = ((i % n) + n) % n;
            mainImg.src = slides[index];
            thumbs.forEach(function (thumb, j) {
                var active = j === index;
                thumb.classList.toggle("is-active", active);
                thumb.setAttribute("aria-selected", active ? "true" : "false");
            });
        }

        if (prevBtn) prevBtn.addEventListener("click", function () { goTo(index - 1); });
        if (nextBtn) nextBtn.addEventListener("click", function () { goTo(index + 1); });

        thumbs.forEach(function (thumb, i) {
            thumb.addEventListener("click", function () { goTo(i); });
        });
    }

    window.addEventListener("resize", function () {
        if (window.innerWidth > 900 && nav && nav.classList.contains("is-open")) {
            setNavOpen(false);
        }
    });
})();
