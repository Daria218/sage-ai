"use strict";

const PLAN_NAMES = { free: "Free", plus: "Plus", business: "Business" };

const form = document.getElementById("register-form");
const pass = document.getElementById("pass");
const pass2 = document.getElementById("pass2");
const passMsg = document.getElementById("pass-msg");
const regMsg = document.getElementById("reg-msg");
const planInfo = document.getElementById("plan-info");

/* Показати тариф, обраний у вікні на сторінці тарифів */
const plan = new URLSearchParams(window.location.search).get("plan");
planInfo.textContent = PLAN_NAMES[plan] ? `Обраний тариф: ${PLAN_NAMES[plan]}` : "";

/* Подія input: перевірка збігу паролів під час введення */
function checkMatch() {
  const mismatch = pass2.value !== "" && pass.value !== pass2.value;
  passMsg.textContent = mismatch ? "Паролі не збігаються." : "";
  pass2.setAttribute("aria-invalid", String(mismatch));
}
pass.addEventListener("input", checkMatch);
pass2.addEventListener("input", checkMatch);

/* Подія submit: остаточна перевірка й повідомлення */
form.addEventListener("submit", function (event) {
  event.preventDefault();
  if (pass.value !== pass2.value) {
    passMsg.textContent = "Паролі не збігаються.";
    return;
  }
  regMsg.dataset.type = "success";
  regMsg.textContent = "Реєстрація успішна! Переходимо до входу...";
  setTimeout(() => { window.location.href = "login.html"; }, 1200);
});