"use strict";

const taskInput = document.getElementById("taskInput");
const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");
const filters = [...document.querySelectorAll(".filter")];
const taskCount = document.getElementById("taskCount");
const completedCount = document.getElementById("completedCount");
const clearCompletedButton = document.getElementById("clearCompleted");

const STORAGE_KEY = "tasks";
let currentFilter = "all";

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved)
      ? saved.filter(task => task && typeof task.text === "string")
        .map((task, index) => ({
          id: task.id ?? `legacy-${index}`,
          text: task.text.slice(0, 180),
          completed: Boolean(task.completed)
        }))
      : [];
  } catch {
    return [];
  }
}

let tasks = loadTasks();

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    emptyMessage.textContent = "تعذّر حفظ المهام في هذا المتصفح.";
  }
}

function updateSummary() {
  const completed = tasks.filter(task => task.completed).length;
  taskCount.textContent = `${tasks.length} مهام`;
  completedCount.textContent = `${completed} مكتملة`;
  clearCompletedButton.hidden = completed === 0;
}

function renderTasks() {
  taskList.replaceChildren();
  const visibleTasks = tasks.filter(task => {
    if (currentFilter === "completed") return task.completed;
    if (currentFilter === "pending") return !task.completed;
    return true;
  });

  visibleTasks.forEach(task => {
    const item = document.createElement("li");
    item.className = `task${task.completed ? " completed" : ""}`;

    const label = document.createElement("span");
    label.textContent = task.text;

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const doneButton = document.createElement("button");
    doneButton.type = "button";
    doneButton.className = "done";
    doneButton.textContent = task.completed ? "تراجع" : "✓";
    doneButton.setAttribute("aria-label", task.completed ? "إلغاء إكمال المهمة" : "إكمال المهمة");
    doneButton.addEventListener("click", () => {
      task.completed = !task.completed;
      saveTasks();
      renderTasks();
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete";
    deleteButton.textContent = "حذف";
    deleteButton.setAttribute("aria-label", `حذف المهمة: ${task.text}`);
    deleteButton.addEventListener("click", () => {
      tasks = tasks.filter(entry => entry.id !== task.id);
      saveTasks();
      renderTasks();
    });

    actions.append(doneButton, deleteButton);
    item.append(label, actions);
    taskList.append(item);
  });

  emptyMessage.hidden = visibleTasks.length !== 0;
  emptyMessage.textContent = tasks.length === 0
    ? "لا توجد مهام حاليًا ✨"
    : "لا توجد مهام في هذا التصنيف.";
  updateSummary();
}

taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) {
    taskInput.focus();
    return;
  }

  tasks.unshift({
    id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`,
    text,
    completed: false
  });
  saveTasks();
  taskInput.value = "";
  currentFilter = "all";
  filters.forEach(button => {
    const active = button.dataset.filter === "all";
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  renderTasks();
  taskInput.focus();
});

filters.forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filters.forEach(filter => {
      const active = filter === button;
      filter.classList.toggle("active", active);
      filter.setAttribute("aria-pressed", String(active));
    });
    renderTasks();
  });
});

clearCompletedButton.addEventListener("click", () => {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  renderTasks();
});

renderTasks();