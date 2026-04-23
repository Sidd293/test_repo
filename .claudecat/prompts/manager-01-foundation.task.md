This project is being built incrementally in prioritized slices.

Overall user goal: Create a todo app with image uploads and drawing feature with rich text like editor feature.

Project scope: Complex/Full-featured

Additional context from user:
- What fields should each todo include? Priority/status
- How should users create drawings? On individual todos
- Where can users add images? Attach to todos, Image gallery section, Inline in rich text
- What formatting should rich text support? Bold/italic/underline, Headings, Lists, Code blocks, Tables, Links/embeds
- Who uses this app? Just me (single user), Keep the glassmorphism with dark/light theme.
Roadmap strategy: Start with core todo CRUD and priority/status tracking. Layer in rich text editing, then image management, then drawing. Finish with glassmorphism theming. Each slice is independently valuable and builds on the previous.
Current slice: #1 (Foundation: Core Todo CRUD with Priority & Status)

Read /workspace/.claudecat/roadmap.json before writing anything.
Read /workspace/README.md first if it exists so you preserve the current product state.
Read /workspace/spec.md if it exists, then update it for this slice.
Design ONLY the current slice while keeping the app runnable after this step.
Your spec must reflect the cumulative architecture after this slice, but the file changes list should focus on what needs to change now.
Produce spec.md and your handoff.

Slice title: Foundation: Core Todo CRUD with Priority & Status
Description: Build a working todo app with create/read/update/delete, priority field (low/medium/high), and status field (todo/in-progress/done). Simple list view with inline editing. Basic styling.
User value: Can organize tasks by priority and track their completion status
Depends on: none
Acceptance criteria: - Add/delete todos - Edit todo title and mark status (todo/in-progress/done) - Filter or display priority level (low/medium/high) - Data persists on refresh (localStorage or DB) - App is visually functional and navigable
Manager notes: This slice establishes the app skeleton. Keep scope tight: no rich text, no images, no drawing yet. Focus on the data model and basic UI that subsequent slices will enhance.
Coder notes: Set up project structure (frontend framework choice), data schema for todo (id, title, description, priority, status, createdAt), CRUD operations, and a simple list view. Use localStorage for persistence initially.
DevOps notes: No deployment yet. This runs locally. Ensure build/dev server is working and hot-reload enabled.

Keep the slice vertically integrated: a small but complete feature, not just plumbing.