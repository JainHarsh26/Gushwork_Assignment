/**
 * Site interactions: main nav dropdown, mobile drawer, product gallery carousel,
 * Section 4 FAQ accordion, catalogue form (client-side placeholder),
 * Section 5 applications carousel (scroll + prev/next).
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

    /* Section 4: FAQ accordion (single-expand: opening one item closes the others) */
    var faqRoot = document.querySelector("[data-faq-accordion]");
    if (faqRoot) {
        var faqItems = faqRoot.querySelectorAll("[data-faq-item]");

        function setFaqItemOpen(item, open) {
            var trigger = item.querySelector("[data-faq-trigger]");
            var panel = item.querySelector("[data-faq-panel]");
            item.classList.toggle("is-open", open);
            if (trigger) trigger.setAttribute("aria-expanded", open ? "true" : "false");
            if (panel) panel.setAttribute("aria-hidden", open ? "false" : "true");
        }

        faqItems.forEach(function (item) {
            var trigger = item.querySelector("[data-faq-trigger]");
            if (!trigger) return;

            trigger.addEventListener("click", function () {
                var willOpen = !item.classList.contains("is-open");
                faqItems.forEach(function (other) {
                    setFaqItemOpen(other, other === item ? willOpen : false);
                });
            });
        });
    }

    /* Catalogue CTA: hook up when you have a backend; for now prevent empty submits */
    var catalogueForm = document.getElementById("catalogue-form");
    if (catalogueForm) {
        catalogueForm.addEventListener("submit", function (e) {
            e.preventDefault();
            if (!catalogueForm.checkValidity()) {
                catalogueForm.reportValidity();
                return;
            }
            /* Replace with fetch() to your API or email service */
            catalogueForm.reset();
        });
    }

    /* Section 5: applications row — scroll-snap viewport + arrow buttons */
    var appsVp = document.querySelector("[data-apps-viewport]");
    var appsPrev = document.querySelector("[data-apps-prev]");
    var appsNext = document.querySelector("[data-apps-next]");
    if (appsVp && appsPrev && appsNext) {
        function appsScrollStep() {
            var card = appsVp.querySelector(".application-card");
            if (!card) return 0;
            var g = window.getComputedStyle(appsVp).gap;
            var gap = parseFloat(g, 10) || 20;
            return card.getBoundingClientRect().width + gap;
        }

        function appsUpdateNavState() {
            var maxScroll = appsVp.scrollWidth - appsVp.clientWidth;
            var sl = appsVp.scrollLeft;
            var eps = 3;
            appsPrev.disabled = sl <= eps;
            appsNext.disabled = sl >= maxScroll - eps;
        }

        appsPrev.addEventListener("click", function () {
            appsVp.scrollBy({ left: -appsScrollStep(), behavior: "smooth" });
        });
        appsNext.addEventListener("click", function () {
            appsVp.scrollBy({ left: appsScrollStep(), behavior: "smooth" });
        });
        appsVp.addEventListener("scroll", function () {
            window.requestAnimationFrame(appsUpdateNavState);
        });
        window.addEventListener("resize", appsUpdateNavState);
        appsUpdateNavState();

        appsVp.addEventListener("keydown", function (e) {
            if (e.key === "ArrowLeft") {
                e.preventDefault();
                appsVp.scrollBy({ left: -appsScrollStep(), behavior: "smooth" });
            } else if (e.key === "ArrowRight") {
                e.preventDefault();
                appsVp.scrollBy({ left: appsScrollStep(), behavior: "smooth" });
            }
        });
    }
})();
