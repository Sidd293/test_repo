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
Current slice: #3 (Image Upload & Gallery)

Read /workspace/.claudecat/roadmap.json before writing anything.
Read /workspace/README.md first if it exists so you preserve the current product state.
Read /workspace/spec.md if it exists, then update it for this slice.
Design ONLY the current slice while keeping the app runnable after this step.
Your spec must reflect the cumulative architecture after this slice, but the file changes list should focus on what needs to change now.
Produce spec.md and your handoff.

Slice title: Image Upload & Gallery
Description: Add image upload capability. Attach images to todos, display inline in rich text, and maintain a dedicated image gallery view. Support drag-and-drop uploads.
User value: Can enrich todos with visuals and have a central gallery to browse all uploaded images
Depends on: foundation, rich-text-editor
Acceptance criteria: - Upload images via file picker or drag-and-drop - Attach images to todo (stored with todo data) - Insert images inline into rich text descriptions - Images display in todo view (inline and attached) - Dedicated gallery page showing all uploaded images - Images persist (localStorage with base64 or file API) - Basic image preview in gallery
Manager notes: Keep image storage simple (localStorage with base64 or IndexedDB initially). Don't over-engineer—single user means no server needed. Gallery should be a simple grid view.
Coder notes: Implement file input + drag-drop handlers. Store images as base64 or blob URLs. Update todo schema to include imageArray. Add gallery view that fetches all images. Integrate image insertion into rich text editor toolbar.
DevOps notes: Monitor localStorage size limits; may need IndexedDB if users upload many images. No server required yet.

Keep the slice vertically integrated: a small but complete feature, not just plumbing.