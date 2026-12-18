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
