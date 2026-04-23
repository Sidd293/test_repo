# Todo App

Single-user todo application with priority/status tracking, rich text descriptions (Quill.js), image uploads, an image gallery, per-todo canvas drawing, and glassmorphic dark/light theming (future).

## Current State (Slice #4 — Per-Todo Drawing Canvas)

Core CRUD with priority & status. Todo descriptions use a Quill.js rich text editor. Images can be attached to todos via file picker or drag-and-drop; they are stored as base64 data URLs in MongoDB. Inline images can be embedded directly in rich text via the Quill image toolbar button. A dedicated Gallery view shows all images from all todos in a grid with lightbox preview. Each todo has a "Draw" button that opens a canvas drawing modal (pencil, eraser, color picker, undo/redo, clear). Completed drawings are saved as PNG base64 in the `drawings` array and displayed as thumbnails on the todo card.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node 20 (Alpine) |
| Database | MongoDB 7 (via Mongoose) |
| Backend | Express.js |
| Frontend | Vanilla HTML/CSS/JS |
| Rich Text | Quill.js 1.3.7 (CDN) |
| Drawing | HTML5 Canvas API (built-in) |
| Sanitization | DOMPurify 3 (CDN) |
| Container | Docker Compose |

## File Structure

```
/
├── server.js                   Entry point; Express setup, MongoDB connection, static serving
├── package.json                Node dependencies (express, mongoose, cors)
├── Dockerfile                  Node 20 Alpine image
├── docker-compose.yml          app + db services
├── .dockerignore
├── .gitignore
├── models/
│   └── Todo.js                 Mongoose schema: title, description, priority, status, images[], drawings[], timestamps
├── routes/
│   └── todos.js                REST API: CRUD + image attach/delete + gallery fetch + drawing save/delete
└── public/
    ├── index.html              SPA: nav tabs (Home/Gallery), add form, todo list, edit modal, drawing modal, lightbox
    ├── css/style.css           CSS variables, layout, badges, modals, Quill overrides, gallery, drawing canvas/toolbar
    ├── js/editor.js            Quill instances (create + edit); image toolbar handler; get/set/clear helpers
    ├── js/drawing.js           DrawingCanvas class: canvas setup, mouse/touch handlers, undo/redo stack, save-to-PNG
    └── js/app.js               All app logic: fetch, render, filters, image upload, gallery, drawing modal, view switching
```

## API Endpoints

### GET /api/todos
Returns all todos sorted by `createdAt` descending. Each todo includes its `images` array.

### POST /api/todos
Create a new todo. `images` defaults to empty.
```json
{ "title": "Buy groceries", "description": "<p><strong>Milk</strong></p>", "priority": "high", "status": "todo" }
```

### PUT /api/todos/:id
Update title, description, priority, status. Returns updated document.

### DELETE /api/todos/:id
Delete todo (all attached images deleted with it). Returns 204.

### POST /api/todos/:id/images
Attach an image to a todo. Returns 201 with the new image subdocument.
```json
{ "filename": "photo.jpg", "data": "data:image/jpeg;base64,..." }
```

### DELETE /api/todos/:id/images/:imageId
Remove an image from a todo. Returns 200 with updated todo.

### POST /api/todos/:id/drawings
Save a drawing to a todo. Returns 201 with the new drawing subdocument.
```json
{ "filename": "drawing_1.png", "data": "data:image/png;base64,..." }
```

### DELETE /api/todos/:id/drawings/:drawingId
Remove a drawing from a todo. Returns 200 with updated todo.

### GET /api/todos/gallery
Returns all images from all todos, sorted newest first, with parent todo context.
```json
{
  "images": [
    { "_id": "...", "filename": "photo.jpg", "data": "data:image/jpeg;base64,...",
      "uploadedAt": "...", "todoId": "...", "todoTitle": "Buy groceries" }
  ]
}
```

## Database Schema

**Collection:** `todos`

| Field | Type | Constraints |
|-------|------|-------------|
| `_id` | ObjectId | auto |
| `title` | String | required, maxlength 200 |
| `description` | String | optional, stores Quill HTML (including inline base64 images) |
| `priority` | String | enum: low/medium/high, default: medium |
| `status` | String | enum: todo/in-progress/done, default: todo |
| `images` | Array | subdocuments: `{filename, data (base64), uploadedAt}` |
| `drawings` | Array | subdocuments: `{filename, data (base64 PNG), createdAt}` |
| `createdAt` | Date | auto |
| `updatedAt` | Date | auto |

## Environment Variables

| Variable | Default | Purpose |
|----------|---------|---------|
| `MONGODB_URI` | `mongodb://db:27017/appdb` | MongoDB connection string |
| `PORT` | `3000` | HTTP listen port |

## How to Run

```bash
docker compose up --build
```

App available at `http://localhost:3000` (or via orchestrator reverse proxy).

## Key Implementation Decisions

- **Images as base64 in MongoDB**: No file system or external storage needed. Each image stored as a data URL string in the `images` subdocument array. MongoDB 16MB document limit is the practical cap.
- **Inline images in Quill**: The image toolbar button uses a custom handler that reads the file as base64 and inserts it directly into Quill HTML via `insertEmbed`. The base64 string is stored in the `description` field when the todo is saved.
- **DOMPurify hook for data: URIs**: DOMPurify 3 strips `data:` URIs from `src` attributes by default. A `uponSanitizeAttribute` hook re-applies safe `data:image/` URIs so inline images render correctly in the todo list.
- **Staged image changes in edit modal**: New images are held in `pendingEditNewImages[]` and deletions in `pendingEditDeleteIds[]`. These are applied only when "Save Changes" is submitted, so canceling the modal leaves the todo unchanged.
- **Gallery at `/api/todos/gallery`**: Mounted within the todos router to avoid modifying server.js routing. Minor path deviation from spec's `/api/gallery`.
- **JSON body limit 50MB**: `express.json({ limit: '50mb' })` is required to handle base64-encoded image payloads (a 1 MB image becomes ~1.3 MB base64).
- **Lightbox**: Click any image thumbnail in the todo list or gallery to open a full-screen lightbox. Dismiss by clicking or pressing Escape.
- **Two Quill instances**: One for the add form, one for the edit modal. Both initialized on page load. Custom image handlers attached via `addHandler('image', ...)` after initialization.
- **Filter state in JS memory**: Status and priority filters applied client-side — no extra API calls.
- **Theme persisted in localStorage**: Survives page refresh.
- **DrawingCanvas class**: Self-contained class in `drawing.js`. Manages canvas 2D context, tool state, and undo/redo stack (max 20 states). Initialized lazily on first "Draw" click; subsequent clicks call `reset()`.
- **Eraser via composite operation**: `globalCompositeOperation = "destination-out"` erases pixels; switched back to `"source-over"` for pencil.
- **Drawing save as PNG**: `canvas.toDataURL("image/png")` composited onto a white background (so erased areas become white, not transparent) before uploading to the server.
- **Drawings separate from images**: Stored in `drawings[]`, conceptually distinct from `images[]`. Both display as thumbnails on the todo card; drawings have a delete button on hover.

## Known Limitations / Future Ideas

- **No table support**: Quill 1.x has no native table module.
- **No image compression**: Images stored as-is. Large images inflate MongoDB document size and slow initial load. A future slice could resize/compress client-side before upload.
- **Gallery path**: Gallery is at `/api/todos/gallery` not `/api/gallery` per spec — mounted in the todos router.
- **No drawing editing**: Once saved, a drawing cannot be edited in-place. User must delete and redraw.
- **Undo/redo is session-only**: Undo stack is not persisted; lost when modal is closed or reset.
- **Slice #5 — Glassmorphism**: Swap CSS variable values; add `backdrop-filter: blur`; full dark/light polish.
- No pagination — fine for personal use.
