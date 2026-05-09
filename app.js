/**
 * app.js — To-Do List Web App
 * Features: Add, Complete, Delete, Filter tasks | localStorage persistence
 */

// ─────────────────── State ───────────────────

let tasks = [];
let currentFilter = 'all';

// ─────────────────── DOM Elements ───────────────────

const taskInput      = document.getElementById('taskInput');
const addBtn         = document.getElementById('addBtn');
const taskList       = document.getElementById('taskList');
const taskCount      = document.getElementById('taskCount');
const clearCompleted = document.getElementById('clearCompleted');
const emptyState     = document.getElementById('emptyState');
const filterBtns     = document.querySelectorAll('.filter-btn');

// ─────────────────── Init ───────────────────

function init() {
  loadFromStorage();
  render();

  addBtn.addEventListener('click', handleAdd);
  taskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleAdd();
  });

  clearCompleted.addEventListener('click', handleClearCompleted);

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      render();
    });
  });
}

// ─────────────────── Handlers ───────────────────

function handleAdd() {
  const text = taskInput.value.trim();
  if (!text) return;

  const newTask = {
    id: Date.now(),
    text,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  tasks.unshift(newTask);
  taskInput.value = '';
  saveToStorage();
  render();
  taskInput.focus();
}

function handleToggle(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
  saveToStorage();
  render();
}

function handleDelete(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveToStorage();
  render();
}

function handleClearCompleted() {
  tasks = tasks.filter(t => !t.completed);
  saveToStorage();
  render();
}

// ─────────────────── Render ───────────────────

function render() {
  const filtered = getFiltered();
  taskList.innerHTML = '';

  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
    filtered.forEach(task => {
      taskList.appendChild(createTaskElement(task));
    });
  }

  updateCount();
}

function getFiltered() {
  switch (currentFilter) {
    case 'active':    return tasks.filter(t => !t.completed);
    case 'completed': return tasks.filter(t => t.completed);
    default:          return tasks;
  }
}

function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = 'task-item';
  li.dataset.id = task.id;

  // Checkbox
  const checkbox = document.createElement('div');
  checkbox.className = `task-checkbox ${task.completed ? 'checked' : ''}`;
  checkbox.title = task.completed ? 'Mark incomplete' : 'Mark complete';
  checkbox.addEventListener('click', () => handleToggle(task.id));

  // Text
  const span = document.createElement('span');
  span.className = `task-text ${task.completed ? 'done' : ''}`;
  span.textContent = task.text;

  // Delete button
  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'delete-btn';
  deleteBtn.innerHTML = '&times;';
  deleteBtn.title = 'Delete task';
  deleteBtn.addEventListener('click', () => handleDelete(task.id));

  li.append(checkbox, span, deleteBtn);
  return li;
}

function updateCount() {
  const active = tasks.filter(t => !t.completed).length;
  taskCount.textContent = `${active} task${active !== 1 ? 's' : ''} left`;
}

// ─────────────────── localStorage ───────────────────

function saveToStorage() {
  localStorage.setItem('todo_tasks', JSON.stringify(tasks));
}

function loadFromStorage() {
  try {
    const stored = localStorage.getItem('todo_tasks');
    tasks = stored ? JSON.parse(stored) : getDefaultTasks();
  } catch {
    tasks = getDefaultTasks();
  }
}

function getDefaultTasks() {
  return [
    { id: 1, text: 'Buy groceries 🛒', completed: false, createdAt: new Date().toISOString() },
    { id: 2, text: 'Read a book 📚', completed: true,  createdAt: new Date().toISOString() },
    { id: 3, text: 'Go for a walk 🚶', completed: false, createdAt: new Date().toISOString() },
  ];
}

// ─────────────────── Start ───────────────────

init();
