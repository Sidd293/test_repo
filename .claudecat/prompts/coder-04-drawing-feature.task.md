This project is being built incrementally in small complete slices.

Overall user goal: Create a todo app with image uploads and drawing feature with rich text like editor feature.

Project scope: Complex/Full-featured

Additional context from user:
- What fields should each todo include? Priority/status
- How should users create drawings? On individual todos
- Where can users add images? Attach to todos, Image gallery section, Inline in rich text
- What formatting should rich text support? Bold/italic/underline, Headings, Lists, Code blocks, Tables, Links/embeds
- Who uses this app? Just me (single user), Keep the glassmorphism with dark/light theme.
Current slice: #4 (Per-Todo Drawing Canvas)

Read /workspace/README.md FIRST if it exists to understand the current project.
Then read /workspace/.claudecat/roadmap.json and /workspace/spec.md.
Implement ONLY the current slice while preserving everything already working.
Modify existing files rather than rewriting from scratch where possible.
Keep the project runnable after this slice completes.
Update README.md so it describes the cumulative product state after this slice.
Run the install step to catch errors. Then write your handoff.

Slice title: Per-Todo Drawing Canvas
Description: Add a canvas drawing tool to individual todos. Users can sketch, draw, erase. Save drawings as images and attach to the todo.
User value: Can sketch ideas, diagrams, or quick doodles directly on todos without leaving the app
Depends on: foundation
Acceptance criteria: - Drawing canvas accessible from todo (modal or inline) - Pencil/brush tool with color picker - Eraser tool - Clear canvas option - Save drawing as image and attach to todo - Display saved drawing in todo view - Undo/redo for drawing actions
Manager notes: Keep drawing simple—basic pencil, eraser, color picker, and undo/redo. Don't build a full design tool. Focus on quick sketching UX.
Coder notes: Use HTML5 Canvas API. Create a drawing component with mouse/touch event handlers. Implement undo stack. Save canvas as PNG/image and attach to todo data. Consider touch support for mobile.
DevOps notes: No external dependencies required; Canvas API is built-in. Monitor performance on low-end devices.

If this slice depends on earlier slices, assume they are already present on disk and build on top of them.