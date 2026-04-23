This project is being built incrementally in small complete slices.

Overall user goal: Create a todo app with image uploads and drawing feature with rich text like editor feature.

Project scope: Complex/Full-featured

Additional context from user:
- What fields should each todo include? Priority/status
- How should users create drawings? On individual todos
- Where can users add images? Attach to todos, Image gallery section, Inline in rich text
- What formatting should rich text support? Bold/italic/underline, Headings, Lists, Code blocks, Tables, Links/embeds
- Who uses this app? Just me (single user), Keep the glassmorphism with dark/light theme.
Current slice: #1 (Foundation: Core Todo CRUD with Priority & Status)

Read /workspace/README.md FIRST if it exists to understand the current project.
Then read /workspace/.claudecat/roadmap.json and /workspace/spec.md.
Implement ONLY the current slice while preserving everything already working.
Modify existing files rather than rewriting from scratch where possible.
Keep the project runnable after this slice completes.
Update README.md so it describes the cumulative product state after this slice.
Run the install step to catch errors. Then write your handoff.

Slice title: Foundation: Core Todo CRUD with Priority & Status
Description: Build a working todo app with create/read/update/delete, priority field (low/medium/high), and status field (todo/in-progress/done). Simple list view with inline editing. Basic styling.
User value: Can organize tasks by priority and track their completion status
Depends on: none
Acceptance criteria: - Add/delete todos - Edit todo title and mark status (todo/in-progress/done) - Filter or display priority level (low/medium/high) - Data persists on refresh (localStorage or DB) - App is visually functional and navigable
Manager notes: This slice establishes the app skeleton. Keep scope tight: no rich text, no images, no drawing yet. Focus on the data model and basic UI that subsequent slices will enhance.
Coder notes: Set up project structure (frontend framework choice), data schema for todo (id, title, description, priority, status, createdAt), CRUD operations, and a simple list view. Use localStorage for persistence initially.
DevOps notes: No deployment yet. This runs locally. Ensure build/dev server is working and hot-reload enabled.

If this slice depends on earlier slices, assume they are already present on disk and build on top of them.