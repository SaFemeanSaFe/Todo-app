// 1. Элементы
const list = document.querySelector(".task-list");

// 2. Состояние
let tasks = [
  { id: 1, text: "Купить хлеб", completed: false },
  { id: 2, text: "Выучить JavaScript", completed: true },
];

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

// 4. Старт
render();