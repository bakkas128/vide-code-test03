import { db } from './firebase.js';
import {
  ref,
  push,
  onValue,
  update,
  remove,
} from 'https://www.gstatic.com/firebasejs/12.15.0/firebase-database.js';

const todosRef = ref(db, 'todos');

const addForm = document.getElementById('addForm');
const todoInput = document.getElementById('todoInput');
const todoList = document.getElementById('todoList');
const emptyMessage = document.getElementById('emptyMessage');
const todoCount = document.getElementById('todoCount');
const bulkActions = document.getElementById('bulkActions');
const selectedCount = document.getElementById('selectedCount');
const deleteSelectedBtn = document.getElementById('deleteSelectedBtn');
const deleteModal = document.getElementById('deleteModal');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');

let todos = [];
let selectedIds = new Set();
let pendingDeleteIds = [];

onValue(todosRef, (snapshot) => {
  const data = snapshot.val();
  todos = data
    ? Object.entries(data).map(([id, todo]) => ({ id, ...todo }))
    : [];
  todos.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  const existingIds = new Set(todos.map((t) => t.id));
  selectedIds = new Set([...selectedIds].filter((id) => existingIds.has(id)));

  renderTodos();
});

function updateStats() {
  todoCount.textContent = `${todos.length}개의 할일`;
  emptyMessage.classList.toggle('hidden', todos.length > 0);
}

function updateBulkActions() {
  const count = selectedIds.size;
  bulkActions.classList.toggle('hidden', count === 0);
  selectedCount.textContent = `${count}개 선택됨`;
}

function renderTodos() {
  todoList.innerHTML = '';

  todos.forEach((todo) => {
    const li = document.createElement('li');
    li.className = 'todo-item';
    li.dataset.id = todo.id;
    const isSelected = selectedIds.has(todo.id);

    li.innerHTML = `
      <input type="checkbox" class="todo-checkbox" ${isSelected ? 'checked' : ''} aria-label="할일 선택">
      <span class="todo-text">${escapeHtml(todo.text)}</span>
      <div class="todo-actions">
        <button type="button" class="btn btn-edit">수정</button>
        <button type="button" class="btn btn-delete">삭제</button>
      </div>
      <form class="edit-form">
        <input type="text" class="edit-input" value="${escapeHtml(todo.text)}" maxlength="200">
        <button type="submit" class="btn btn-save">저장</button>
        <button type="button" class="btn btn-cancel">취소</button>
      </form>
    `;

    const checkbox = li.querySelector('.todo-checkbox');
    const editBtn = li.querySelector('.btn-edit');
    const deleteBtn = li.querySelector('.btn-delete');
    const editForm = li.querySelector('.edit-form');
    const editInput = li.querySelector('.edit-input');
    const cancelBtn = li.querySelector('.btn-cancel');

    checkbox.addEventListener('change', () => {
      if (checkbox.checked) {
        selectedIds.add(todo.id);
      } else {
        selectedIds.delete(todo.id);
      }
      updateBulkActions();
    });
    editBtn.addEventListener('click', () => startEdit(li, editInput));
    deleteBtn.addEventListener('click', () => showDeleteConfirm([todo.id]));
    cancelBtn.addEventListener('click', () => cancelEdit(li, todo.text));
    editForm.addEventListener('submit', (e) => {
      e.preventDefault();
      saveEdit(todo.id, editInput.value.trim(), li);
    });

    todoList.appendChild(li);
  });

  updateStats();
  updateBulkActions();
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function showDeleteConfirm(ids) {
  pendingDeleteIds = ids;
  deleteModal.classList.remove('hidden');
}

function hideDeleteConfirm() {
  pendingDeleteIds = [];
  deleteModal.classList.add('hidden');
}

async function confirmDelete() {
  const ids = [...pendingDeleteIds];
  hideDeleteConfirm();

  await Promise.all(ids.map((id) => remove(ref(db, `todos/${id}`))));

  ids.forEach((id) => selectedIds.delete(id));
  updateBulkActions();
}

async function addTodo(text) {
  if (!text) return;

  await push(todosRef, {
    text,
    createdAt: Date.now(),
  });
}

function startEdit(li, editInput) {
  li.classList.add('editing');
  editInput.focus();
  editInput.select();
}

function cancelEdit(li, originalText) {
  li.classList.remove('editing');
  li.querySelector('.edit-input').value = originalText;
}

async function saveEdit(id, newText, li) {
  if (!newText) return;

  await update(ref(db, `todos/${id}`), { text: newText });
  li.classList.remove('editing');
}

addForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (text) {
    await addTodo(text);
    todoInput.value = '';
    todoInput.focus();
  }
});

deleteSelectedBtn.addEventListener('click', () => {
  if (selectedIds.size > 0) {
    showDeleteConfirm([...selectedIds]);
  }
});

confirmDeleteBtn.addEventListener('click', confirmDelete);
cancelDeleteBtn.addEventListener('click', hideDeleteConfirm);

deleteModal.addEventListener('click', (e) => {
  if (e.target === deleteModal) {
    hideDeleteConfirm();
  }
});
