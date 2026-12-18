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
