/*jslint browser, long, white */
import setupNavigation from "./navigation.js";
import setupCarousel from "./carousel.js";
import setupContact from "./contact.js";

setupNavigation(document.querySelector("nav"));
setupCarousel(document.querySelector(".paper"));
setupContact(document.querySelector("form"));

/*jslint browser, long, white */
function setupCarousel(root) {
    const viewport = root.querySelector("ul");
    const items = Array.from(viewport.children);
    const count = root.querySelector("b");
    let active = 0;

    function adjust() {
        viewport.style.height = items[active].offsetHeight + "px";
    }

    function synchronize() {
        const index = Math.round(viewport.scrollLeft / viewport.clientWidth);
        if (items[index]) {
            active = index;
            count.textContent = String(active + 1).padStart(2, "0");
            adjust();
        }
    }

    function jump(delta) {
        const index = (active + items.length + delta) % items.length;
        viewport.scrollLeft = index * viewport.clientWidth;
        synchronize();
    }

    const observer = new window.IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting && entry.intersectionRect.width > viewport.clientWidth / 2) {
                synchronize();
            }
        });
    }, {root: viewport, threshold: [0, 0.1, 0.25, 0.5, 0.75, 1]});

    items.forEach(function (item) {
        observer.observe(item);
    });
    root.querySelectorAll("button").forEach(function (button, index) {
        button.addEventListener("click", function () {
            jump(index === 0 ? -1 : 1);
        });
    });
    root.addEventListener("keydown", function (event) {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            jump(event.key === "ArrowRight" ? 1 : -1);
        }
    });
    viewport.addEventListener("scrollend", synchronize);
    window.addEventListener("resize", function () {
        jump(0);
    });
    window.addEventListener("load", adjust);
    document.fonts.ready.then(adjust);
    adjust();
}

export default Object.freeze(setupCarousel);

/*jslint browser, long, white */
import config from "../config/form.js";

function setupContact(form) {
    const phone = form.elements.phone;
    const notice = form.querySelector("output");
    const send = form.querySelector("button");
    phone.addEventListener("input", function () {
        const size = phone.value.replace(/\D/g, "").length;
        const valid = size >= 7 && size <= 15 && !(/[^0-9+ ()\-]/).test(phone.value);
        phone.setCustomValidity(valid ? "" : "Проверьте номер телефона.");
    });

    form.addEventListener("submit", async function (event) {
        event.preventDefault();
        if (!config.endpoint) {
            notice.value = "Заявка не отправлена. Добавьте адрес Formcarry в настройках.";
            return;
        }
        notice.value = "Отправляем заявку…";
        send.disabled = true;
        try {
            const response = await window.fetch(config.endpoint, {
                body: new FormData(form),
                headers: {Accept: "application/json"},
                method: "POST",
                signal: window.AbortSignal.timeout(20000)
            });
            const answer = await response.json();
            if (!response.ok || answer.status !== "success" || answer.code !== 200) {
                notice.value = "Сервис отклонил заявку. Проверьте данные и повторите попытку.";
                return;
            }
            notice.value = "Спасибо! Заявка принята.";
            form.reset();
        } catch {
            notice.value = "Нет подтверждения от сервиса. Попробуйте отправить заявку ещё раз.";
        } finally {
            send.disabled = false;
        }
    });
}

export default Object.freeze(setupContact);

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
