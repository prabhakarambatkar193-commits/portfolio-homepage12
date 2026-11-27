const STORAGE_KEYS = {
  TODOS: "todos",
  FILTER: "todoFilter",
};

const VALID_FILTERS = ["all", "active", "completed"];

const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");
const filterButtons = document.querySelectorAll(".filter-btn");

let todos = loadTodos();
let currentFilter = loadSavedFilter();

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TODOS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEYS.TODOS, JSON.stringify(todos));
}

function loadSavedFilter() {
  const saved = localStorage.getItem(STORAGE_KEYS.FILTER);
  return VALID_FILTERS.includes(saved) ? saved : "all";
}

function saveFilter(filter) {
  localStorage.setItem(STORAGE_KEYS.FILTER, filter);
}

// Determines whether a task should be visible for the given filter
function shouldShowTask(todo, filter) {
  if (filter === "active") return !todo.completed;
  if (filter === "completed") return todo.completed;
  return true;
}

// Shows or hides rendered task elements based on their completed state
function applyTaskVisibility(filter) {
  const items = todoList.querySelectorAll(".todo-item");
  items.forEach((item) => {
    const isCompleted = item.dataset.completed === "true";
    const matches =
      filter === "all" ||
      (filter === "active" && !isCompleted) ||
      (filter === "completed" && isCompleted);

    item.classList.toggle("hidden", !matches);
  });
}

// Updates filter button active styling and persists the filter
function updateFilterUI(filter) {
  filterButtons.forEach((btn) => {
    const isSelected = btn.dataset.filter === filter;
    btn.classList.toggle("active", isSelected);
    btn.setAttribute("aria-pressed", String(isSelected));
  });
}

function setFilter(filter) {
  currentFilter = VALID_FILTERS.includes(filter) ? filter : "all";
  saveFilter(currentFilter);
  updateFilterUI(currentFilter);
  applyTaskVisibility(currentFilter);
}

function renderTodos() {
  todoList.innerHTML = "";

  todos.forEach((todo) => {
    const li = document.createElement("li");
    li.className = `todo-item${todo.completed ? " completed" : ""}`;
    li.dataset.id = String(todo.id);
    li.dataset.completed = String(todo.completed);

    const leftDiv = document.createElement("div");
    leftDiv.className = "todo-left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.completed;
    checkbox.addEventListener("change", () => toggleTodo(todo.id));

    const span = document.createElement("span");
    span.className = "todo-text";
    span.textContent = todo.text;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteTodo(todo.id));

    leftDiv.append(checkbox, span);
    li.append(leftDiv, deleteBtn);
    todoList.appendChild(li);
  });

  applyTaskVisibility(currentFilter);
}

function addTodo(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  todos.push({
    id: Date.now(),
    text: trimmed,
    completed: false,
  });

  saveTodos();
  renderTodos();
}

function toggleTodo(id) {
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, completed: !todo.completed } : todo
  );

  saveTodos();
  renderTodos();
}

function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);

  saveTodos();
  renderTodos();
}

// Attach click listeners to the three filter buttons
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setFilter(button.dataset.filter);
  });
});

todoForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addTodo(todoInput.value);
  todoInput.value = "";
  todoInput.focus();
});

// Initial render with saved filter
updateFilterUI(currentFilter);
renderTodos();