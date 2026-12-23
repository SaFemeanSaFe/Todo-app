// 1. Элементы
const list = document.querySelector(".task-list");
const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const counter = document.querySelector("#counter");

// Константы
const STORAGE_KEY = "tasks";

// 2. Состояние
let tasks = loadTasks();
let editingId = null;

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
    text = document.createElement("label");
    text.className = "task__text";
    text.htmlFor = checkbox.id;
    text.textContent = task.text;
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

function render() {
  list.replaceChildren();
  tasks.forEach((task) => list.append(createTaskElement(task)));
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
}

function addTask(text) {
  const trimmed = text.trim();
  if (trimmed === "") return;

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

function startEdit(id) {
  editingId = id;
  render();
}

function cancelEdit() {
  editingId = null;
  render();
}

function saveEdit(id, newText) {
  if (editingId !== id) return;
  editingId = null;

  const trimmed = newText.trim();
  if (trimmed === "") {
    render();
    return;
  }

  updateTasks(
    tasks.map((task) => (task.id === id ? { ...task, text: trimmed } : task))
  );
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

  toggleTask(getTaskId(event.target));
});

list.addEventListener("keydown", (event) => {
  if (!event.target.matches(".task__edit-input")) return;

  if (event.key === "Enter") {
    saveEdit(getTaskId(event.target), event.target.value);
  }
  if (event.key === "Escape") {
    cancelEdit();
  }
});

list.addEventListener("focusout", (event) => {
  if (!event.target.matches(".task__edit-input")) return;

  saveEdit(getTaskId(event.target), event.target.value);
});

// 5. Старт
render();