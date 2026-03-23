/**
 * Site interactions: main nav dropdown, mobile drawer, product gallery carousel,
 * Section 4 FAQ accordion, catalogue form (client-side placeholder),
 * Section 5 applications carousel (scroll + prev/next),
 * Section 6 manufacturing process tabs (image arrows step through same steps),
 * Section 7 testimonials carousel (scroll + prev/next). Sections 8–9 are markup/CSS only.
 * Section 10 contact form (client-side validation / placeholder submit). Section 11 is static footer.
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

    /* Section 6: manufacturing tabs + prev/next (same hero image for every step) */
    var mfgRoot = document.querySelector("[data-mfg-root]");
    if (mfgRoot) {
        var mfgTabs = mfgRoot.querySelectorAll("[data-mfg-tab]");
        var mfgPanels = mfgRoot.querySelectorAll("[data-mfg-panel]");
        var mfgPrev = mfgRoot.querySelector("[data-mfg-prev]");
        var mfgNext = mfgRoot.querySelector("[data-mfg-next]");
        var mfgCount = mfgTabs.length;
        var mfgIndex = 0;

        function mfgGoTo(i, scrollTab) {
            if (!mfgCount) return;
            mfgIndex = (i % mfgCount + mfgCount) % mfgCount;
            mfgTabs.forEach(function (tab, j) {
                var on = j === mfgIndex;
                tab.classList.toggle("is-active", on);
                tab.setAttribute("aria-selected", on ? "true" : "false");
                tab.tabIndex = on ? 0 : -1;
                if (on && scrollTab !== false) {
                    tab.scrollIntoView({ inline: "nearest", block: "nearest", behavior: "smooth" });
                }
            });
            mfgPanels.forEach(function (panel, j) {
                var on = j === mfgIndex;
                if (on) {
                    panel.removeAttribute("hidden");
                } else {
                    panel.setAttribute("hidden", "");
                }
                panel.classList.toggle("is-active", on);
            });
        }

        mfgTabs.forEach(function (tab, j) {
            tab.addEventListener("click", function () {
                mfgGoTo(j, true);
            });
        });

        if (mfgPrev) {
            mfgPrev.addEventListener("click", function () {
                mfgGoTo(mfgIndex - 1, true);
            });
        }
        if (mfgNext) {
            mfgNext.addEventListener("click", function () {
                mfgGoTo(mfgIndex + 1, true);
            });
        }

        mfgGoTo(0, false);
    }

    /* Section 7: testimonials row — same scroll pattern as applications */
    var tVp = document.querySelector("[data-testimonials-viewport]");
    var tPrev = document.querySelector("[data-testimonials-prev]");
    var tNext = document.querySelector("[data-testimonials-next]");
    if (tVp && tPrev && tNext) {
        function tScrollStep() {
            var card = tVp.querySelector(".testimonial-card");
            if (!card) return 0;
            var g = window.getComputedStyle(tVp).gap;
            var gap = parseFloat(g, 10) || 20;
            return card.getBoundingClientRect().width + gap;
        }

        function tUpdateNav() {
            var maxScroll = tVp.scrollWidth - tVp.clientWidth;
            var sl = tVp.scrollLeft;
            var eps = 3;
            tPrev.disabled = sl <= eps;
            tNext.disabled = sl >= maxScroll - eps;
        }

        tPrev.addEventListener("click", function () {
            tVp.scrollBy({ left: -tScrollStep(), behavior: "smooth" });
        });
        tNext.addEventListener("click", function () {
            tVp.scrollBy({ left: tScrollStep(), behavior: "smooth" });
        });
        tVp.addEventListener("scroll", function () {
            window.requestAnimationFrame(tUpdateNav);
        });
        window.addEventListener("resize", tUpdateNav);
        tUpdateNav();

        tVp.addEventListener("keydown", function (e) {
            if (e.key === "ArrowLeft") {
                e.preventDefault();
                tVp.scrollBy({ left: -tScrollStep(), behavior: "smooth" });
            } else if (e.key === "ArrowRight") {
                e.preventDefault();
                tVp.scrollBy({ left: tScrollStep(), behavior: "smooth" });
            }
        });
    }

    var contactQuoteForm = document.getElementById("contact-quote-form");
    if (contactQuoteForm) {
        contactQuoteForm.addEventListener("submit", function (e) {
            e.preventDefault();
            if (!contactQuoteForm.checkValidity()) {
                contactQuoteForm.reportValidity();
                return;
            }
            /* Replace with fetch() to your CRM or email API */
            contactQuoteForm.reset();
        });
    }
})();
