"use strict";

const grid = document.querySelector("#reviews .grid");
const pager = document.querySelector("#reviews .pager");

if (grid && pager) {
  let page = Number(pager.dataset.page);
  const pages = Number(pager.dataset.pages);

  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn alt";
  const note = document.createElement("p");
  note.className = "form-msg";
  note.setAttribute("role", "status");

  function render() {
    button.disabled = false;
    button.textContent = "Показати ще";
    pager.replaceChildren(page < pages ? button : "Показано всі відгуки");
  }

  async function loadMore() {
    button.disabled = true;
    button.textContent = "Завантаження...";
    note.textContent = "";
    try {
      const res = await fetch(`/api/fragments/reviews?page=${page + 1}`);
      if (!res.ok) throw new Error(`Сервер відповів помилкою (статус ${res.status}).`);
      grid.insertAdjacentHTML("beforeend", await res.text());
      page += 1;
      render();
    } catch (err) {
      note.dataset.type = "error";
      note.textContent = err instanceof TypeError ? "Немає з'єднання із сервером." : err.message;
      pager.append(note);
      button.disabled = false;
      button.textContent = "Спробувати ще раз";
    }
  }

  button.addEventListener("click", loadMore);
  render();
}