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
Current slice: #4 (Per-Todo Drawing Canvas)

Read /workspace/.claudecat/roadmap.json before writing anything.
Read /workspace/README.md first if it exists so you preserve the current product state.
Read /workspace/spec.md if it exists, then update it for this slice.
Design ONLY the current slice while keeping the app runnable after this step.
Your spec must reflect the cumulative architecture after this slice, but the file changes list should focus on what needs to change now.
Produce spec.md and your handoff.

Slice title: Per-Todo Drawing Canvas
Description: Add a canvas drawing tool to individual todos. Users can sketch, draw, erase. Save drawings as images and attach to the todo.
User value: Can sketch ideas, diagrams, or quick doodles directly on todos without leaving the app
Depends on: foundation
Acceptance criteria: - Drawing canvas accessible from todo (modal or inline) - Pencil/brush tool with color picker - Eraser tool - Clear canvas option - Save drawing as image and attach to todo - Display saved drawing in todo view - Undo/redo for drawing actions
Manager notes: Keep drawing simple—basic pencil, eraser, color picker, and undo/redo. Don't build a full design tool. Focus on quick sketching UX.
Coder notes: Use HTML5 Canvas API. Create a drawing component with mouse/touch event handlers. Implement undo stack. Save canvas as PNG/image and attach to todo data. Consider touch support for mobile.
DevOps notes: No external dependencies required; Canvas API is built-in. Monitor performance on low-end devices.

Keep the slice vertically integrated: a small but complete feature, not just plumbing.