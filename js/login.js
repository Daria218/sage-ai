"use strict";

const form = document.getElementById("login-form");
const loginInput = document.getElementById("login");
const passInput = document.getElementById("pass");
const message = document.getElementById("login-msg");

/* Наперед задані облікові записи */
const ACCOUNTS = {
  user: [{ name: "Анна", email: "anna@gmail.com", pass: "12345678" }],
  admin: [{ name: "admin", email: "admin@sage.ai", pass: "Admin2026" }]
};

/* Виводить повідомлення у заданому місці сторінки без перезавантаження */
function showMessage(text, type) {
  message.textContent = text;
  message.dataset.type = type;
}

/* Шукає акаунт за емейлом або іменем і перевіряє пароль */ 
function findAccount(list, login, pass) {
  const l = login.trim().toLowerCase();
  return list.find(a => (a.email === l || a.name.toLowerCase() === l) && a.pass === pass);
}

function onSubmit(event) {
  event.preventDefault(); 
  if (!loginInput.value.trim() || !passInput.value) {
    showMessage("Заповніть обидва поля.", "error");
    return;
  }
  const account = findAccount(ACCOUNTS.user, loginInput.value, passInput.value);
  if (!account) {
    showMessage("Неправильний логін або пароль.", "error");
    return;
  }
  showMessage(`Вітаємо, ${account.name}! Переходимо до кабінету...`, "success");
  setTimeout(() => { window.location.href = "cadinet.html"; }, 1200);
}

form.addEventListener("submit", onSubmit);

const hint = document.getElementById("login-hint");
const LOGIN_FORMAT = /^(?:[^\s@]+@[^\s@]+\.[^\s@]+|[\p{L}\d_'’-]{3,})$/u;

function validateLoginFormat() {
  const value = loginInput.value.trim();
  let error = "";
  if (value === "") {
    error = "Введіть ім'я або емейл.";
  } else if (!LOGIN_FORMAT.test(value)) {
    error = "Це має бути емейл або ім'я від 3 символів без пробілів.";
  }
  hint.textContent = error;
  loginInput.setAttribute("aria-invalid", String(error !== ""));
}

function clearLoginErrors() {
  hint.textContent = "";
  loginInput.removeAttribute("aria-invalid");
  showMessage("", "");
}

loginInput.addEventListener("blur", validateLoginFormat);
loginInput.addEventListener("focus", clearLoginErrors);