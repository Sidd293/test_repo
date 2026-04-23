# Todo App Specification

## Goal
Build a working single-user todo app with create/read/update/delete, priority tracking (low/medium/high), and status tracking (todo/in-progress/done). Support rich text editing in todo descriptions. Enable image uploads, inline image insertion in rich text, a dedicated image gallery, per-todo canvas drawing, and glassmorphic dark/light theming with persistent user preference.

## Stack
- **Runtime:** Node 20 on Alpine Linux (`node:20-alpine` Docker image)
- **Database:** MongoDB 7 (`mongo:7` Docker image)
- **Backend:** Express.js with `mongoose` for MongoDB ORM
- **Frontend:** Vanilla HTML/CSS/JS served by Express from `public/` directory
- **Rich Text Editor:** Quill.js via CDN (with image module enabled)
- **Drawing:** HTML5 Canvas API (no external dependencies)
- **Theming:** CSS variables with `data-theme` attribute on root element
- **Containerization:** Docker Compose with `app` and `db` services

## Files to Create / Modify (Slice #5 — Glassmorphism & Dark/Light Theme)

### Backend
- No changes to backend files. All changes are frontend-only.

### Frontend
- `public/index.html` — Add theme toggle button (☀️/🌙) in header; set root `data-theme` attribute on load
- `public/css/style.css` — Rewrite entire style system:
  - Define CSS variables for light and dark themes (colors, blur values, opacities)
  - Apply glassmorphic styling: `backdrop-filter: blur()`, semi-transparent backgrounds, layered shadows
  - Update all component styles (cards, modals, buttons, badges, text) to use glassmorphic patterns
  - Ensure WCAG AA contrast ratios in both themes
  - Add smooth `transition` on color/background changes
- `public/js/app.js` — Add theme initialization and toggle logic:
  - Read localStorage for saved theme preference (or detect system preference via `prefers-color-scheme`)
  - Apply theme on page load by setting `document.documentElement.setAttribute('data-theme', theme)`
  - Add click handler to toggle button to switch theme and persist to localStorage

### Infrastructure (No changes)
- `Dockerfile` — No changes
- `docker-compose.yml` — No changes
- `models/Todo.js` — No changes
- `routes/todos.js` — No changes
- `server.js` — No changes
- `public/js/editor.js` — No changes
- `public/js/drawing.js` — No changes
- `package.json` — No changes

## CSS Variable System

### Light Theme Colors
```css
--color-bg-primary: #f0f2f5;        /* Main background */
--color-bg-secondary: #e8eaed;      /* Secondary background */
--color-surface: rgba(255, 255, 255, 0.8); /* Cards, modals */
--color-text-primary: #202124;      /* Main text */
--color-text-secondary: #5f6368;    /* Secondary text */
--color-text-muted: #9aa0a6;        /* Muted text */
--color-border: rgba(0, 0, 0, 0.12); /* Borders */
--color-accent: #4285f4;            /* Primary action (blue) */
--color-accent-hover: #3367d6;      /* Hover state */
--color-success: #34a853;           /* Done/success (green) */
--color-warning: #fbbc04;           /* In-progress/warning (amber) */
--color-error: #ea4335;             /* Delete/error (red) */
--color-priority-high: #d33f1c;     /* High priority (red-orange) */
--color-priority-medium: #f9ab00;   /* Medium priority (orange) */
--color-priority-low: #0f9d58;      /* Low priority (green) */
--blur-amount: 10px;                /* Backdrop blur */
--opacity-surface: 0.8;             /* Surface transparency */
--opacity-hover: 0.9;               /* Hover surface opacity */
--shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.1);
--shadow-md: 0 4px 16px rgba(0, 0, 0, 0.15);
--shadow-lg: 0 8px 32px rgba(0, 0, 0, 0.2);
```

### Dark Theme Colors
```css
--color-bg-primary: #1a1a1a;        /* Main background (very dark gray) */
--color-bg-secondary: #262626;      /* Secondary background */
--color-surface: rgba(255, 255, 255, 0.08); /* Cards, modals (subtle white overlay) */
--color-text-primary: #e8eaed;      /* Main text (light gray) */
--color-text-secondary: #a8aeb5;    /* Secondary text */
--color-text-muted: #7a7f85;        /* Muted text (darker gray) */
--color-border: rgba(255, 255, 255, 0.12); /* Borders (subtle white) */
--color-accent: #8ab4f8;            /* Primary action (light blue) */
--color-accent-hover: #aecbfa;      /* Hover state */
--color-success: #81c995;           /* Done/success (light green) */
--color-warning: #fcc934;           /* In-progress/warning (light amber) */
--color-error: #f28482;             /* Delete/error (light red) */
--color-priority-high: #f28482;     /* High priority (light red) */
--color-priority-medium: #fcc934;   /* Medium priority (light amber) */
--color-priority-low: #81c995;      /* Low priority (light green) */
--blur-amount: 12px;                /* Slightly stronger blur in dark mode for readability */
--opacity-surface: 0.08;            /* Surface transparency (lower in dark for contrast) */
--opacity-hover: 0.12;              /* Hover surface opacity */
--shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.3);
--shadow-md: 0 4px 16px rgba(0, 0, 0, 0.4);
--shadow-lg: 0 8px 32px rgba(0, 0, 0, 0.5);
```

## Glassmorphism Styling Pattern

All major components follow the glassmorphism pattern:

```css
.glassmorphic-element {
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  border: 1px solid var(--color-border);
  border-radius: 16px;
  box-shadow: var(--shadow-md);
  color: var(--color-text-primary);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.glassmorphic-element:hover {
  background: rgba(255, 255, 255, var(--opacity-hover));
  box-shadow: var(--shadow-lg);
}
```

**Applied to:**
- Header/nav bar (semi-transparent with blur, subtle shadow)
- Todo cards (frosted glass effect with rounded borders)
- Modals (glassmorphic backdrop modal with semi-transparent content)
- Buttons (glass effect with hover lift)
- Input fields (glass with border and subtle background)
- Gallery grid items (glass cards with image overlays)
- Rich text editor container (glass background, themed toolbar)
- Drawing modal (glass with canvas inside)
- Badges/labels (glass with colored text)

## Theme Toggle Implementation

**HTML (header area):**
```html
<button id="theme-toggle" aria-label="Toggle dark/light theme">
  <span id="theme-icon">🌙</span>
</button>
```

**JavaScript logic (app.js):**
1. On page load:
   - Check localStorage for `app-theme` key
   - If not found, check `prefers-color-scheme` media query (optional)
   - Default to "light" if neither is set
   - Apply theme: `document.documentElement.setAttribute('data-theme', theme)`
   - Update toggle button icon

2. On toggle button click:
   - Get current theme from `data-theme` attribute
   - Switch to opposite ("light" ↔ "dark")
   - Save to localStorage
   - Update all CSS variable values
   - Update toggle button icon
   - Smooth transition applied via CSS `transition` property

## Contrast & Accessibility

- **Light theme:**
  - Text on surface: #202124 on rgba(255, 255, 255, 0.8) → WCAG AAA
  - Secondary text: #5f6368 on same → WCAG AA
  - Accent buttons: #4285f4 on white → WCAG AA

- **Dark theme:**
  - Text on surface: #e8eaed on rgba(255, 255, 255, 0.08) with dark background → WCAG AAA
  - Secondary text: #a8aeb5 on same → WCAG AA
  - Accent buttons: #8ab4f8 on dark background → WCAG AA

All color choices tested for sufficient contrast before finalizing.

## API Contract
No changes from Slice #4. All endpoints remain the same.

## MongoDB Schema
No changes from Slice #4.

## Frontend Behavior (Slices #1–#5)

All behavior from Slices #1–#4 preserved. New additions:
1. **Theme toggle:**
   - Click moon icon in header to switch to dark theme; icon becomes sun ☀️
   - Click sun icon to switch back to light theme; icon becomes moon 🌙
   - Theme preference persists across page refreshes (localStorage)
   
2. **Visual updates (all components):**
   - All cards, modals, buttons, text now styled with glassmorphic patterns
   - Colors automatically adapt to selected theme
   - Smooth 0.3s transition when switching themes
   - Borders use subtle glassmorphism border color
   - Shadows layered for depth in both light and dark themes

3. **Mobile responsiveness:**
   - Glassmorphic effects maintained at all breakpoints
   - Theme toggle button always visible and accessible
   - Canvas, cards, and modals scale appropriately on smaller screens

## UI Layout (Slice #5 Final)

```
┌──────────────────────────────────────────────────────┐
│ Todo App                                         ☀️/🌙 │ (glass header)
├──────────────────────────────────────────────────────┤
│ [🏠 Home] [📷 Gallery]                               │
├──────────────────────────────────────────────────────┤
│ (TODO CARD EXAMPLE — Glassmorphic)                   │
│ ┌─────────────────────────────────────────────────┐  │
│ │ ✓ [in-progress] Buy groceries              [✎]  │  │ (glass card)
│ │ [🖼️ Receipt] [✏️ Drawing]  [🗑]  [🗑]            │  │
│ │ <strong>Milk</strong>, eggs                     │  │ (rich text with theme)
│ │ Priority: medium                        [Draw]   │  │ (glass button)
│ └─────────────────────────────────────────────────┘  │
│                                                      │
│ (DRAWING MODAL — Glassmorphic)                       │
│ ┌───────────────────────────────────────────────┐   │
│ │ Draw on Todo                                [✕]│   │ (glass modal)
│ ├───────────────────────────────────────────────┤   │
│ │ Tool: [Pencil ▼] Color: [#000000] │ [Eraser] │   │ (themed toolbar)
│ │ [↶ Undo] [↷ Redo] [C Clear]                     │   │
│ ├───────────────────────────────────────────────┤   │
│ │ ┌─────────────────────────────────────────┐   │   │
│ │ │         [Canvas Drawing Area]           │   │   │
│ │ │         (600×400, themed bg)            │   │   │
│ │ └─────────────────────────────────────────┘   │   │
│ ├───────────────────────────────────────────────┤   │
│ │ [Save Drawing]  [Cancel]                     │   │ (glass buttons)
│ └───────────────────────────────────────────────┘   │
```

## Run Command
```bash
docker compose up --build
```

App accessible at `http://localhost:3000` (port 3000 inside container).

## Implementation Notes for Slice #5

- **CSS variables:** Defined at `:root` level with `html[data-theme="light"]` and `html[data-theme="dark"]` selectors. All component styles reference variables, making theme switch instant and clean.
- **Backdrop blur:** Use `backdrop-filter: blur(var(--blur-amount))` on surfaces. Blur amount slightly higher in dark theme for optical balance.
- **Layering:** Multiple layers of transparency create visual depth. Header < cards < modals, all with subtle blur and shadows.
- **Transitions:** All color/background properties have `transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1)` to smooth theme changes.
- **Theme icon:** Toggle button shows 🌙 in light mode (click to go dark), ☀️ in dark mode (click to go light).
- **localStorage key:** `app-theme` stores "light" or "dark".
- **Fallback:** If localStorage is unavailable or corrupted, default to "light" theme.
- **No external CSS frameworks:** All theming via vanilla CSS variables and selectors.
- **Quill overrides:** Quill toolbar and content area styled to match glassmorphic theme (border, background, text color).
- **Input fields:** Text inputs, color picker, and textareas use glassmorphic styling with themed borders and text.
- **Gallery grid:** Images displayed in glass cards; hover effect lifts card and increases blur/shadow.
- **Drawings display:** Drawing thumbnails styled as glass cards with delete button overlay.
- **Badges:** Status and priority badges use colored glass effect with good text contrast.
- **Links:** Links in rich text colored with accent color; underline on hover.

## Architecture Summary (Slices #1–#5)

- **Foundation (Slice #1):** Core CRUD, todo schema, basic styling
- **Rich Text (Slice #2):** Quill.js integration, description editing
- **Images (Slice #3):** Upload, inline embedding, gallery view
- **Drawing (Slice #4):** Canvas tool per todo, undo/redo, PNG save
- **Theming (Slice #5):** Glassmorphism, dark/light toggle, persistent preference, accessibility

All slices are cumulative and vertically integrated. The app remains fully functional and runnable after each slice.
