"use strict";
const api = "https://provisio-feedback.provisio.workers.dev";
const supportURL = "";
const support = document.querySelector("#support");
if (/^https:\/\/send\.monobank\.ua\/jar\/[a-zA-Z0-9]+$/.test(supportURL)) {
  support.href = supportURL;
  support.hidden = false;
}
const form = document.querySelector("#message"),
  reply = document.querySelector("#reply"),
  send = form.querySelector("button"),
  field = form.querySelector("fieldset");
let token = "",
  widget,
  posting = false;
const fallback = crypto.randomUUID?.();
function browserID() {
  try {
    const id = localStorage.getItem("pvFeedback") || fallback;
    localStorage.setItem("pvFeedback", id);
    return id;
  } catch {
    return fallback;
  }
}
form.onsubmit = async (e) => {
  e.preventDefault();
  if (!token || posting) return;
  const data = new FormData(form);
  if (data.get("message").trim().length < 10) {
    reply.textContent = "Опишіть ситуацію трохи докладніше.";
    return;
  }
  posting = true;
  field.disabled = true;
  reply.textContent = "Надсилаємо…";
  try {
    const r = await fetch(api + "/feedback", {
      method: "POST",
      signal: AbortSignal.timeout(24000),
      credentials: "omit",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: data.get("topic"),
        message: data.get("message"),
        contact: data.get("contact"),
        token,
        device: browserID(),
      }),
    });
    if (r.status === 204) {
      form.reset();
      reply.textContent = "Дякую! Повідомлення надіслано.";
    } else if (r.status === 429)
      reply.textContent =
        "Повторне повідомлення або забагато спроб. Зачекайте перед наступним зверненням.";
    else throw Error();
  } catch {
    reply.textContent = "Доставку не підтверджено. Текст залишився у формі.";
  } finally {
    posting = false;
    field.disabled = false;
    token = "";
    send.disabled = true;
    turnstile.reset(widget);
  }
};
async function prepareFeedback() {
  try {
    const ready = await fetch(api + "/status", {
      credentials: "omit",
      signal: AbortSignal.timeout(7000),
    });
    if (ready.status !== 204) return;
    const script = document.createElement("script");
    script.src =
      "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.onload = () =>
      turnstile.ready(() => {
        document.querySelector("#feedback").hidden = false;
        document.querySelector('nav a[href="#feedback"]').hidden = false;
        field.disabled = false;
        reply.textContent = "";
        widget = turnstile.render("#challenge", {
          sitekey: "0x4AAAAAAHEFbrARQa9OEhQR",
          action: "feedback",
          language: "uk",
          size: "flexible",
          callback: (value) => {
            token = value;
            send.disabled = false;
          },
          "expired-callback": () => {
            token = "";
            send.disabled = true;
          },
          "error-callback": () => {
            token = "";
            send.disabled = true;
            reply.textContent = "Перевірка не вдалася. Оновіть сторінку.";
          },
        });
      });
    document.head.append(script);
  } catch {}
}
if (location.protocol === "https:") prepareFeedback();
