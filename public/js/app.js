const API = '/api/todos';
const GALLERY_API = '/api/todos/gallery';

let todos = [];
let activeStatusFilter = 'all';
let activePriorityFilter = 'all';

// Image staging state
let pendingCreateImages = [];   // [{filename, data}] queued for upload after create
let pendingEditNewImages = [];  // [{filename, data}] to upload on edit save
let pendingEditDeleteIds = [];  // imageId strings to delete on edit save
let currentEditTodo = null;

// Allow data: image URIs that Quill embeds inline (single-user app, controlled data)
DOMPurify.addHook('uponSanitizeAttribute', (node, data) => {
  if (data.attrName === 'src' && typeof data.attrValue === 'string' &&
      data.attrValue.startsWith('data:image/')) {
    data.forceKeepAttr = true;
  }
});
function sanitizeHtml(html) {
  return DOMPurify.sanitize(html);
}

// ── API helpers ──────────────────────────────────────────────
async function fetchTodos() {
  const res = await fetch(API);
  const data = await res.json();
  todos = data.todos;
  renderTodos();
}

async function createTodo(payload) {
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to create todo');
  return res.json();
}

async function updateTodo(id, payload) {
  const res = await fetch(`${API}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to update todo');
  return res.json();
}

async function deleteTodo(id) {
  const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete todo');
  await fetchTodos();
}

async function uploadImage(todoId, imageData) {
  const res = await fetch(`${API}/${todoId}/images`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(imageData),
  });
  if (!res.ok) throw new Error('Failed to upload image');
  return res.json();
}

async function deleteImage(todoId, imageId) {
  const res = await fetch(`${API}/${todoId}/images/${imageId}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete image');
}

async function fetchGallery() {
  const res = await fetch(GALLERY_API);
  const data = await res.json();
  renderGallery(data.images || []);
}

// ── Gallery ───────────────────────────────────────────────────
function renderGallery(images) {
  const grid = document.getElementById('galleryGrid');
  const empty = document.getElementById('galleryEmpty');
  const count = document.getElementById('galleryCount');

  grid.querySelectorAll('.gallery-card').forEach((el) => el.remove());
  count.textContent = images.length ? `${images.length} image${images.length === 1 ? '' : 's'}` : '';

  if (images.length === 0) {
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';

  images.forEach((img) => {
    const card = document.createElement('div');
    card.className = 'gallery-card';
    const thumb = document.createElement('img');
    thumb.src = img.data;
    thumb.alt = img.filename;
    thumb.loading = 'lazy';
    const info = document.createElement('div');
    info.className = 'gallery-card-info';
    info.innerHTML = `
      <div class="gallery-card-filename">${escHtml(img.filename)}</div>
      <div class="gallery-card-todo">From: ${escHtml(img.todoTitle)}</div>
    `;
    card.appendChild(thumb);
    card.appendChild(info);
    card.addEventListener('click', () => openLightbox(img.data, img.filename));
    grid.appendChild(card);
  });
}

// ── Lightbox ──────────────────────────────────────────────────
const lightbox = document.getElementById('lightbox');
const lightboxImg = lightbox.querySelector('.lightbox-img');

function openLightbox(src, alt) {
  lightboxImg.src = src;
  lightboxImg.alt = alt || '';
  lightbox.classList.remove('hidden');
}

lightbox.addEventListener('click', () => lightbox.classList.add('hidden'));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') lightbox.classList.add('hidden');
});

// ── Image helpers ─────────────────────────────────────────────
function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve({ filename: file.name, data: e.target.result });
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function setupDropZone(zoneEl, onImage) {
  zoneEl.addEventListener('dragover', (e) => {
    e.preventDefault();
    zoneEl.classList.add('drag-over');
  });
  zoneEl.addEventListener('dragleave', (e) => {
    if (!zoneEl.contains(e.relatedTarget)) zoneEl.classList.remove('drag-over');
  });
  zoneEl.addEventListener('drop', async (e) => {
    e.preventDefault();
    zoneEl.classList.remove('drag-over');
    const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith('image/'));
    for (const file of files) {
      onImage(await readFileAsBase64(file));
    }
  });
}

function buildPreviewEl(img, onRemove) {
  const item = document.createElement('div');
  item.className = 'image-preview-item';
  const thumb = document.createElement('img');
  thumb.src = img.data;
  thumb.alt = img.filename;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'remove-preview';
  btn.title = 'Remove';
  btn.textContent = '✕';
  btn.addEventListener('click', onRemove);
  item.appendChild(thumb);
  item.appendChild(btn);
  return item;
}

function buildAttachedEl(img, onDelete) {
  const item = document.createElement('div');
  item.className = 'attached-image-item';
  item.dataset.id = img._id;
  const thumb = document.createElement('img');
  thumb.src = img.data;
  thumb.alt = img.filename;
  thumb.addEventListener('click', () => openLightbox(img.data, img.filename));
  const name = document.createElement('div');
  name.className = 'img-filename';
  name.textContent = img.filename;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'delete-image-btn';
  btn.title = 'Remove';
  btn.textContent = '✕';
  btn.addEventListener('click', onDelete);
  item.appendChild(thumb);
  item.appendChild(name);
  item.appendChild(btn);
  return item;
}

// ── Create Form Images ────────────────────────────────────────
const createUploadZone = document.getElementById('createUploadZone');
const createFileInput = document.getElementById('createFileInput');
const createImageList = document.getElementById('createImageList');

function renderCreateImageList() {
  createImageList.innerHTML = '';
  pendingCreateImages.forEach((img, idx) => {
    createImageList.appendChild(buildPreviewEl(img, () => {
      pendingCreateImages.splice(idx, 1);
      renderCreateImageList();
    }));
  });
}

setupDropZone(createUploadZone, (img) => {
  pendingCreateImages.push(img);
  renderCreateImageList();
});

createFileInput.addEventListener('change', async () => {
  for (const file of Array.from(createFileInput.files).filter((f) => f.type.startsWith('image/'))) {
    pendingCreateImages.push(await readFileAsBase64(file));
  }
  renderCreateImageList();
  createFileInput.value = '';
});

// ── Edit Modal Images ─────────────────────────────────────────
const editUploadZone = document.getElementById('editUploadZone');
const editFileInput = document.getElementById('editFileInput');
const editImageList = document.getElementById('editImageList');
const editAttachedImages = document.getElementById('editAttachedImages');

function renderEditAttachedImages() {
  editAttachedImages.innerHTML = '';
  if (!currentEditTodo) return;
  currentEditTodo.images
    .filter((img) => !pendingEditDeleteIds.includes(img._id.toString()))
    .forEach((img) => {
      editAttachedImages.appendChild(buildAttachedEl(img, () => {
        pendingEditDeleteIds.push(img._id.toString());
        renderEditAttachedImages();
      }));
    });
}

function renderEditNewImages() {
  editImageList.innerHTML = '';
  pendingEditNewImages.forEach((img, idx) => {
    editImageList.appendChild(buildPreviewEl(img, () => {
      pendingEditNewImages.splice(idx, 1);
      renderEditNewImages();
    }));
  });
}

setupDropZone(editUploadZone, (img) => {
  pendingEditNewImages.push(img);
  renderEditNewImages();
});

editFileInput.addEventListener('change', async () => {
  for (const file of Array.from(editFileInput.files).filter((f) => f.type.startsWith('image/'))) {
    pendingEditNewImages.push(await readFileAsBase64(file));
  }
  renderEditNewImages();
  editFileInput.value = '';
});

// ── Render Todos ─────────────────────────────────────────────
function renderTodos() {
  const list = document.getElementById('todoList');
  const empty = document.getElementById('emptyState');

  const filtered = todos.filter((t) => {
    const statusOk = activeStatusFilter === 'all' || t.status === activeStatusFilter;
    const priorityOk = activePriorityFilter === 'all' || t.priority === activePriorityFilter;
    return statusOk && priorityOk;
  });

  if (filtered.length === 0) {
    empty.style.display = 'block';
    list.querySelectorAll('.todo-item').forEach((el) => el.remove());
    return;
  }
  empty.style.display = 'none';
  list.querySelectorAll('.todo-item').forEach((el) => el.remove());
  filtered.forEach((todo) => list.appendChild(buildTodoEl(todo)));
}

function buildTodoEl(todo) {
  const el = document.createElement('div');
  el.className = `todo-item${todo.status === 'done' ? ' done-item' : ''}`;
  el.dataset.id = todo._id;
  el.dataset.priority = todo.priority;

  const statusLabel = { todo: 'Todo', 'in-progress': 'In Progress', done: 'Done' }[todo.status];
  const priorityLabel = todo.priority.charAt(0).toUpperCase() + todo.priority.slice(1);

  const descHtml = todo.description
    ? `<div class="todo-desc rich-text-display">${sanitizeHtml(todo.description)}</div>`
    : '';

  el.innerHTML = `
    <div class="todo-content">
      <div class="todo-title">${escHtml(todo.title)}</div>
      ${descHtml}
      <div class="todo-image-strip"></div>
      <div class="todo-drawing-strip"></div>
      <div class="todo-meta">
        <span class="badge badge-priority-${todo.priority}">${priorityLabel}</span>
        <span class="badge badge-status-${todo.status}">${statusLabel}</span>
      </div>
    </div>
    <div class="todo-actions">
      <button class="action-btn draw-btn" title="Draw">✏</button>
      <button class="action-btn edit-btn" title="Edit">✎</button>
      <button class="action-btn delete delete-btn" title="Delete">✕</button>
    </div>
  `;

  // Build image thumbnails with proper event listeners (avoids embedding base64 in data attrs)
  if (todo.images && todo.images.length > 0) {
    const strip = el.querySelector('.todo-image-strip');
    todo.images.forEach((img) => {
      const thumb = document.createElement('img');
      thumb.className = 'todo-image-thumb';
      thumb.src = img.data;
      thumb.alt = img.filename;
      thumb.title = img.filename;
      thumb.addEventListener('click', (e) => {
        e.stopPropagation();
        openLightbox(img.data, img.filename);
      });
      strip.appendChild(thumb);
    });
  }

  // Build drawing thumbnails
  if (todo.drawings && todo.drawings.length > 0) {
    const drawStrip = el.querySelector('.todo-drawing-strip');
    todo.drawings.forEach((drawing) => {
      const wrapper = document.createElement('div');
      wrapper.className = 'todo-drawing-item';

      const thumb = document.createElement('img');
      thumb.className = 'todo-drawing-thumb';
      thumb.src = drawing.data;
      thumb.alt = drawing.filename;
      thumb.title = drawing.filename;
      thumb.addEventListener('click', (e) => {
        e.stopPropagation();
        openLightbox(drawing.data, drawing.filename);
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'delete-drawing-btn';
      delBtn.title = 'Delete drawing';
      delBtn.textContent = '✕';
      delBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (confirm('Delete this drawing?')) {
          await deleteDrawing(todo._id, drawing._id);
          await fetchTodos();
        }
      });

      wrapper.appendChild(thumb);
      wrapper.appendChild(delBtn);
      drawStrip.appendChild(wrapper);
    });
  }

  el.querySelector('.draw-btn').addEventListener('click', () => openDrawingModal(todo));
  el.querySelector('.edit-btn').addEventListener('click', () => openEditModal(todo));
  el.querySelector('.delete-btn').addEventListener('click', () => {
    if (confirm(`Delete "${todo.title}"?`)) deleteTodo(todo._id);
  });

  return el;
}

function escHtml(str) {
  return (str == null ? '' : String(str))
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── Create Form ───────────────────────────────────────────────
const todoForm = document.getElementById('todoForm');
const priorityGroup = document.getElementById('priorityGroup');
const statusGroup = document.getElementById('statusGroup');

function getSelected(group) {
  return group.querySelector('.tag-btn.active')?.dataset.value || '';
}

function initTagGroup(group) {
  group.querySelectorAll('.tag-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      group.querySelectorAll('.tag-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
}
initTagGroup(priorityGroup);
initTagGroup(statusGroup);

todoForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('titleInput').value.trim();
  if (!title) return;

  const todo = await createTodo({
    title,
    description: getQuillHtml(createQuill),
    priority: getSelected(priorityGroup),
    status: getSelected(statusGroup),
  });

  for (const img of pendingCreateImages) {
    await uploadImage(todo._id, img);
  }

  todoForm.reset();
  clearQuill(createQuill);
  pendingCreateImages = [];
  renderCreateImageList();
  priorityGroup.querySelectorAll('.tag-btn').forEach((b) => b.classList.remove('active'));
  priorityGroup.querySelector('[data-value="medium"]').classList.add('active');
  statusGroup.querySelectorAll('.tag-btn').forEach((b) => b.classList.remove('active'));
  statusGroup.querySelector('[data-value="todo"]').classList.add('active');

  await fetchTodos();
});

// ── Edit Modal ────────────────────────────────────────────────
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const editPriorityGroup = document.getElementById('editPriorityGroup');
const editStatusGroup = document.getElementById('editStatusGroup');

initTagGroup(editPriorityGroup);
initTagGroup(editStatusGroup);

function openEditModal(todo) {
  currentEditTodo = todo;
  pendingEditNewImages = [];
  pendingEditDeleteIds = [];

  document.getElementById('editId').value = todo._id;
  document.getElementById('editTitle').value = todo.title;
  setQuillHtml(editQuill, todo.description || '');

  editPriorityGroup.querySelectorAll('.tag-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.value === todo.priority);
  });
  editStatusGroup.querySelectorAll('.tag-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.value === todo.status);
  });

  renderEditAttachedImages();
  renderEditNewImages();
  editModal.classList.remove('hidden');
}

document.getElementById('cancelEdit').addEventListener('click', () => {
  editModal.classList.add('hidden');
});

editModal.addEventListener('click', (e) => {
  if (e.target === editModal) editModal.classList.add('hidden');
});

editForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('editId').value;

  await updateTodo(id, {
    title: document.getElementById('editTitle').value.trim(),
    description: getQuillHtml(editQuill),
    priority: getSelected(editPriorityGroup),
    status: getSelected(editStatusGroup),
  });

  for (const imageId of pendingEditDeleteIds) {
    await deleteImage(id, imageId);
  }
  for (const img of pendingEditNewImages) {
    await uploadImage(id, img);
  }

  await fetchTodos();
  editModal.classList.add('hidden');
});

// ── Filters ───────────────────────────────────────────────────
document.querySelectorAll('.filter-btn[data-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn[data-filter]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    activeStatusFilter = btn.dataset.filter;
    renderTodos();
  });
});

document.querySelectorAll('.filter-btn[data-priority]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn[data-priority]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    activePriorityFilter = btn.dataset.priority;
    renderTodos();
  });
});

// ── View Switching ────────────────────────────────────────────
const homeView = document.getElementById('homeView');
const galleryView = document.getElementById('galleryView');

document.querySelectorAll('.nav-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.nav-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    if (tab.dataset.view === 'home') {
      homeView.classList.remove('hidden');
      galleryView.classList.add('hidden');
    } else {
      homeView.classList.add('hidden');
      galleryView.classList.remove('hidden');
      fetchGallery();
    }
  });
});

// ── Theme Toggle ──────────────────────────────────────────────
const themeToggle = document.getElementById('themeToggle');
const savedTheme = localStorage.getItem('theme') || 'dark';
document.body.className = savedTheme;
themeToggle.textContent = savedTheme === 'dark' ? '🌙' : '☀️';

themeToggle.addEventListener('click', () => {
  const isDark = document.body.classList.contains('dark');
  document.body.className = isDark ? 'light' : 'dark';
  themeToggle.textContent = isDark ? '☀️' : '🌙';
  localStorage.setItem('theme', isDark ? 'light' : 'dark');
});

// ── Drawing API ───────────────────────────────────────────────
async function saveDrawingToTodo(todoId, drawingData) {
  const res = await fetch(`${API}/${todoId}/drawings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(drawingData),
  });
  if (!res.ok) throw new Error('Failed to save drawing');
  return res.json();
}

async function deleteDrawing(todoId, drawingId) {
  const res = await fetch(`${API}/${todoId}/drawings/${drawingId}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete drawing');
}

// ── Drawing Modal ─────────────────────────────────────────────
let currentDrawingTodo = null;
let drawingCanvasInstance = null;

const drawingModal = document.getElementById('drawingModal');
const drawingCanvasEl = document.getElementById('drawingCanvas');

function openDrawingModal(todo) {
  currentDrawingTodo = todo;
  if (!drawingCanvasInstance) {
    drawingCanvasInstance = new DrawingCanvas(drawingCanvasEl);
  } else {
    drawingCanvasInstance.reset();
  }
  document.getElementById('pencilBtn').classList.add('active');
  document.getElementById('eraserBtn').classList.remove('active');
  document.getElementById('colorPicker').value = '#000000';
  drawingModal.classList.remove('hidden');
}

document.getElementById('closeDrawingModal').addEventListener('click', () => {
  drawingModal.classList.add('hidden');
});
document.getElementById('cancelDrawing').addEventListener('click', () => {
  drawingModal.classList.add('hidden');
});
drawingModal.addEventListener('click', (e) => {
  if (e.target === drawingModal) drawingModal.classList.add('hidden');
});

document.getElementById('pencilBtn').addEventListener('click', () => {
  drawingCanvasInstance.setPencil();
  document.getElementById('pencilBtn').classList.add('active');
  document.getElementById('eraserBtn').classList.remove('active');
});

document.getElementById('eraserBtn').addEventListener('click', () => {
  drawingCanvasInstance.setEraser();
  document.getElementById('eraserBtn').classList.add('active');
  document.getElementById('pencilBtn').classList.remove('active');
});

document.getElementById('colorPicker').addEventListener('input', (e) => {
  drawingCanvasInstance.setColor(e.target.value);
  document.getElementById('pencilBtn').classList.add('active');
  document.getElementById('eraserBtn').classList.remove('active');
});

document.getElementById('clearBtn').addEventListener('click', () => {
  drawingCanvasInstance.clear();
});

document.getElementById('undoBtn').addEventListener('click', () => {
  drawingCanvasInstance.undo();
});

document.getElementById('redoBtn').addEventListener('click', () => {
  drawingCanvasInstance.redo();
});

document.getElementById('saveDrawingBtn').addEventListener('click', async () => {
  const dataUrl = drawingCanvasInstance.save();
  const drawingCount = (currentDrawingTodo.drawings ? currentDrawingTodo.drawings.length : 0) + 1;
  const filename = `drawing_${drawingCount}.png`;
  try {
    await saveDrawingToTodo(currentDrawingTodo._id, { filename, data: dataUrl });
    drawingModal.classList.add('hidden');
    await fetchTodos();
  } catch (err) {
    alert('Failed to save drawing. Please try again.');
  }
});

// ── Init ──────────────────────────────────────────────────────
fetchTodos();
