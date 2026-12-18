/*jslint browser, long, white */
function setupNavigation(nav) {
    const button = nav.querySelector("button");
    const groups = nav.querySelectorAll("details");
    const desktop = window.matchMedia("(min-width:940px)");

    function show(open) {
        button.setAttribute("aria-expanded", String(open));
        groups.forEach(function (item) {
            item.open = open;
        });
    }

    button.addEventListener("click", function () {
        show(button.getAttribute("aria-expanded") !== "true");
    });
    groups.forEach(function (item) {
        item.addEventListener("mouseenter", function () {
            if (desktop.matches) {
                show(false);
                item.open = true;
            }
        });
        item.addEventListener("mouseleave", function () {
            if (desktop.matches) {
                item.open = false;
            }
        });
    });
    nav.addEventListener("focusout", function (event) {
        if (event.relatedTarget && !nav.contains(event.relatedTarget)) {
            show(false);
        }
    });
    desktop.addEventListener("change", function () {
        show(false);
    });
    document.addEventListener("click", function (event) {
        if (!nav.contains(event.target) || event.target.closest("a")) {
            show(false);
        }
    });
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && (nav.querySelector("details[open]") || button.getAttribute("aria-expanded") === "true")) {
            show(false);
            if (desktop.matches) {
                nav.querySelector("a").focus();
            } else {
                button.focus();
            }
        }
    });
}

export default Object.freeze(setupNavigation);
