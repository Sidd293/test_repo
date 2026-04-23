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
Current slice: #2 (Rich Text Editor for Todo Descriptions)

Read /workspace/.claudecat/roadmap.json before writing anything.
Read /workspace/README.md first if it exists so you preserve the current product state.
Read /workspace/spec.md if it exists, then update it for this slice.
Design ONLY the current slice while keeping the app runnable after this step.
Your spec must reflect the cumulative architecture after this slice, but the file changes list should focus on what needs to change now.
Produce spec.md and your handoff.

Slice title: Rich Text Editor for Todo Descriptions
Description: Replace plain text descriptions with a rich text editor. Support bold, italic, underline, headings, lists, code blocks, tables, and links/embeds. Display rich text in todo view.
User value: Can format todo descriptions for clarity and better organization (e.g., notes, subpoints, code snippets)
Depends on: foundation
Acceptance criteria: - Rich text editor appears in todo creation/edit modal - Bold, italic, underline formatting works - Headings (h1-h3), bullet lists, numbered lists supported - Code blocks with syntax highlighting - Tables insertable and editable - Links insertable and clickable - Rich text displays correctly in todo view - Content persists across refreshes
Manager notes: Choose a battle-tested rich text library (e.g., TipTap, Draft.js, Slate). This slice focuses on description editing only—don't add image/embed features yet (save for Slice 3).
Coder notes: Integrate rich text editor library. Update todo schema to store HTML/JSON from editor. Implement toolbar UI for formatting. Test rendering in todo list and detail views.
DevOps notes: Add editor library to dependencies. No new deployment changes yet.

Keep the slice vertically integrated: a small but complete feature, not just plumbing.