// 1. Элементы
const list = document.querySelector(".task-list");
const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");

// Константы
const STORAGE_KEY = "tasks";

// 2. Состояние
let tasks = loadTasks();

// 3. Функции
function createTaskElement(task) {
  const li = document.createElement("li");
  li.className = "task";
  li.dataset.id = task.id;

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task__checkbox";
  checkbox.id = `task-${task.id}`;
  checkbox.checked = task.completed;

  const text = document.createElement("label");
  text.className = "task__text";
  text.htmlFor = checkbox.id;
  text.textContent = task.text;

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
}

function addTask(text) {
  const trimmed = text.trim();
  if (trimmed === "") return;

  tasks = [...tasks, { id: Date.now(), text: trimmed, completed: false }];
  render();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  render();
}

function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  addTask(input.value);
  input.value = "";
  input.focus();
});

function getTaskId(element) {
  return Number(element.closest(".task").dataset.id);
}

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

//Обработчик
list.addEventListener("click", (event) => {
  const deleteButton = event.target.closest(".task__delete");
  if (!deleteButton) return;

  if (!confirm("Удалить задачу?")) return;

  deleteTask(getTaskId(deleteButton));
});

list.addEventListener("change", (event) => {
  if (!event.target.matches(".task__checkbox")) return;

  toggleTask(getTaskId(event.target));
});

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

function updateTasks(newTasks) {
  tasks = newTasks;
  saveTasks();
  render();
}

// 4. Старт
render();