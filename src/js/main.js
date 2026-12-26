// 1. Элементы
const list = document.querySelector(".task-list");
const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const counter = document.querySelector("#counter");
const filters = document.querySelector(".filters");
const clearButton = document.querySelector(".footer__clear");

// Константы
const STORAGE_KEY = "tasks";

// 2. Состояние
let tasks = loadTasks();
let editingId = null;
let filter = "all";

// 3. Функции
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function updateTasks(newTasks) {
  tasks = newTasks;
  saveTasks();
  render();
}

function getTaskId(element) {
  return Number(element.closest(".task").dataset.id);
}

function createTextElement(task) {
  const label = document.createElement("label");
  label.className = "task__text";
  label.htmlFor = `task-${task.id}`;
  label.textContent = task.text;
  return label;
}

function createTaskElement(task) {
  const li = document.createElement("li");
  li.className = "task";
  li.dataset.id = task.id;

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task__checkbox";
  checkbox.id = `task-${task.id}`;
  checkbox.checked = task.completed;

  let text;
  if (task.id === editingId) {
    text = document.createElement("input");
    text.type = "text";
    text.className = "task__edit-input";
    text.value = task.text;
    text.setAttribute("aria-label", "Редактирование задачи");
  } else {
    text = createTextElement(task);
  }

  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.className = "task__edit";
  editButton.textContent = "Редактировать";

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "task__delete";
  deleteButton.textContent = "Удалить";

  li.append(checkbox, text, editButton, deleteButton);
  return li;
}

function getVisibleTasks() {
  if (filter === "active") return tasks.filter((task) => !task.completed);
  if (filter === "completed") return tasks.filter((task) => task.completed);
  return tasks;
}

function setFilter(newFilter) {
  filter = newFilter;
  filters.querySelectorAll(".filters__button").forEach((button) => {
    button.setAttribute("aria-pressed", button.dataset.filter === filter);
  });
  render();
}

function render() {
  list.replaceChildren();
  getVisibleTasks().forEach((task) => list.append(createTaskElement(task)));
  updateCounter();

  const editInput = list.querySelector(".task__edit-input");
  if (editInput) {
    editInput.focus();
    editInput.select();
  }
}

function updateCounter() {
  const left = tasks.filter((task) => !task.completed).length;
  counter.textContent = `Осталось: ${left}`;
  clearButton.disabled = left === tasks.length;
}

function addTask(text) {
  const trimmed = text.trim();
  if (trimmed === "") return;

  // иначе новая задача не будет видна
  if (filter === "completed") setFilter("all");

  updateTasks([...tasks, { id: Date.now(), text: trimmed, completed: false }]);
}

function deleteTask(id) {
  updateTasks(tasks.filter((task) => task.id !== id));
}

function toggleTask(id) {
  updateTasks(
    tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    )
  );
}

function clearCompleted() {
  updateTasks(tasks.filter((task) => !task.completed));
}

function startEdit(id) {
  editingId = id;
  render();
}

function cancelEdit() {
  editingId = null;
  render();
}

function saveEdit(id, editInput) {
  if (editingId !== id) return;
  editingId = null;

  const trimmed = editInput.value.trim();
  if (trimmed !== "") {
    tasks = tasks.map((task) =>
      task.id === id ? { ...task, text: trimmed } : task
    );
    saveTasks();
  }

  // Меняем только поле на текст: полный render() удалил бы кнопку,
  // по которой сейчас кликают, и первый клик пропал бы
  editInput.replaceWith(createTextElement(tasks.find((task) => task.id === id)));
}

// 4. Обработчики
form.addEventListener("submit", (event) => {
  event.preventDefault();
  addTask(input.value);
  input.value = "";
  input.focus();
});

list.addEventListener("click", (event) => {
  const deleteButton = event.target.closest(".task__delete");
  if (deleteButton) {
    deleteTask(getTaskId(deleteButton));
    return;
  }

  const editButton = event.target.closest(".task__edit");
  if (editButton) {
    startEdit(getTaskId(editButton));
  }
});

list.addEventListener("change", (event) => {
  if (!event.target.matches(".task__checkbox")) return;

  const id = getTaskId(event.target);
  toggleTask(id);
  // render() пересоздаёт список, возвращаем фокус для работы с клавиатуры
  list.querySelector(`#task-${id}`)?.focus();
});

list.addEventListener("keydown", (event) => {
  if (!event.target.matches(".task__edit-input")) return;

  if (event.key === "Enter") {
    saveEdit(getTaskId(event.target), event.target);
  }
  if (event.key === "Escape") {
    cancelEdit();
  }
});

list.addEventListener("focusout", (event) => {
  if (!event.target.matches(".task__edit-input")) return;

  saveEdit(getTaskId(event.target), event.target);
});

filters.addEventListener("click", (event) => {
  const button = event.target.closest(".filters__button");
  if (button) setFilter(button.dataset.filter);
});

clearButton.addEventListener("click", () => {
  if (confirm("Удалить все выполненные задачи?")) clearCompleted();
});

// 5. Старт
render();