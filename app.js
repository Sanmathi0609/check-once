const toastEl = document.getElementById("toast");
const exportBtn = document.getElementById("export");
const STORAGE_KEY = "checkonce_tasks";
const THEME_KEY = "checkonce_theme";
const themeBtn = document.getElementById("theme-toggle");

const greetingEl = document.getElementById("greeting");
const form = document.getElementById("form");
const textInput = document.getElementById("text");
const priorityInput = document.getElementById("priority");
const dueInput = document.getElementById("due");
const list = document.getElementById("list");
const countEl = document.getElementById("count");
const barFill = document.getElementById("bar-fill");
const filtersEl = document.getElementById("filters");
const searchInput = document.getElementById("search");
const clearBtn = document.getElementById("clear");
const emptyEl = document.getElementById("empty");

let tasks = load();
let filter = "all";
let query = "";

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return [];
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
function getVisible() {
  return tasks.filter(function (t) {
    if (filter === "active" && t.done) return false;
    if (filter === "done" && !t.done) return false;
    if (query && !t.text.toLowerCase().includes(query)) return false;
    return true;
  });
}
function todayString() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + m + "-" + day;
}

function formatDate(str) {
  const parts = str.split("-");
  return parts[2] + "/" + parts[1] + "/" + parts[0];
}
function showGreeting() {
  const h = new Date().getHours();
  let word = "Good evening";
  if (h < 12) word = "Good morning";
  else if (h < 17) word = "Good afternoon";
  greetingEl.textContent = word + "! Let's check things off.";
}
function render() {
  list.innerHTML = "";

  getVisible().forEach(function (t) {
    const li = document.createElement("li");
    li.dataset.id = t.id;
    if (t.done) li.classList.add("done");

    const text = document.createElement("span");
    text.className = "text";
    text.textContent = t.text;

    const tag = document.createElement("span");
    tag.className = "tag " + t.priority;
    tag.textContent = t.priority;

    const toggle = document.createElement("button");
    toggle.dataset.action = "toggle";
    toggle.textContent = t.done ? "Undo" : "Done";

    const del = document.createElement("button");
    del.dataset.action = "delete";
    del.textContent = "Delete";

    const due = document.createElement("span");
due.className = "due";
if (t.due) {
  due.textContent = "Due " + formatDate(t.due);
  if (!t.done && t.due < todayString()) {
    due.classList.add("overdue");
    due.textContent += " (overdue)";
  }
}

li.append(toggle, text, tag, due, del);
    list.append(li);
  });

    const left = tasks.filter(function (t) { return !t.done; }).length;
  const total = tasks.length;
  const doneCount = total - left;

  countEl.textContent = left + " left · " + doneCount + " of " + total + " done";
  barFill.style.width = total ? (doneCount / total * 100) + "%" : "0%";
  emptyEl.hidden = getVisible().length > 0;
}

form.addEventListener("submit", function (e) {
  e.preventDefault();
  const text = textInput.value.trim();
  if (!text) return;

  tasks.push({
    id: Date.now(),
    text: text,
    done: false,
    priority: priorityInput.value,
    due: dueInput.value
  });

  textInput.value = "";
  dueInput.value = "";
  save();
  render();
});

list.addEventListener("click", function (e) {
  const action = e.target.dataset.action;
  if (!action) return;

  const id = Number(e.target.closest("li").dataset.id);

  if (action === "delete") {
  const index = tasks.findIndex(function (t) { return t.id === id; });
  showToast(tasks[index], index);
  tasks = tasks.filter(function (t) { return t.id !== id; });
}
  if (action === "toggle") {
    const task = tasks.find(function (t) { return t.id === id; });
    task.done = !task.done;
  }

  save();
  render();
});
filtersEl.addEventListener("click", function (e) {
  const f = e.target.dataset.filter;
  if (!f) return;
  filter = f;
  filtersEl.querySelectorAll("button").forEach(function (b) {
    b.classList.toggle("active", b.dataset.filter === f);
  });
  render();
});

searchInput.addEventListener("input", function () {
  query = searchInput.value.trim().toLowerCase();
  render();
});

clearBtn.addEventListener("click", function () {
  tasks = tasks.filter(function (t) { return !t.done; });
  save();
  render();
});
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeBtn.textContent = theme === "dark" ? "Light mode" : "Dark mode";
}
function loadTheme() {
  try {
    return localStorage.getItem(THEME_KEY) || "light";
  } catch (e) {
    return "light";
  }
}
themeBtn.addEventListener("click", function () {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
});
let lastDeleted = null;
let undoTimer = null;

function showToast(task, index) {
  lastDeleted = { task: task, index: index };

  toastEl.textContent = "";
  const msg = document.createElement("span");
  msg.textContent = "Task deleted";
  const undo = document.createElement("button");
  undo.type = "button";
  undo.id = "undo";
  undo.textContent = "Undo";
  toastEl.append(msg, undo);

  toastEl.hidden = false;
  clearTimeout(undoTimer);
  undoTimer = setTimeout(hideToast, 5000);
}

function hideToast() {
  toastEl.hidden = true;
  lastDeleted = null;
}

toastEl.addEventListener("click", function (e) {
  if (e.target.id !== "undo" || !lastDeleted) return;
  tasks.splice(lastDeleted.index, 0, lastDeleted.task);
  save();
  render();
  hideToast();
});
exportBtn.addEventListener("click", function () {
  const json = JSON.stringify(tasks, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "check-once-tasks.json";
  a.click();

  URL.revokeObjectURL(url);
});
showGreeting();
applyTheme(loadTheme());
render();