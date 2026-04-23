This project is being built incrementally in small complete slices.

Overall user goal: Create a todo app with image uploads and drawing feature with rich text like editor feature.

Project scope: Complex/Full-featured

Additional context from user:
- What fields should each todo include? Priority/status
- How should users create drawings? On individual todos
- Where can users add images? Attach to todos, Image gallery section, Inline in rich text
- What formatting should rich text support? Bold/italic/underline, Headings, Lists, Code blocks, Tables, Links/embeds
- Who uses this app? Just me (single user), Keep the glassmorphism with dark/light theme.
Current slice: #3 (Image Upload & Gallery)

Read /workspace/README.md FIRST if it exists to understand the current project.
Then read /workspace/.claudecat/roadmap.json and /workspace/spec.md.
Implement ONLY the current slice while preserving everything already working.
Modify existing files rather than rewriting from scratch where possible.
Keep the project runnable after this slice completes.
Update README.md so it describes the cumulative product state after this slice.
Run the install step to catch errors. Then write your handoff.

Slice title: Image Upload & Gallery
Description: Add image upload capability. Attach images to todos, display inline in rich text, and maintain a dedicated image gallery view. Support drag-and-drop uploads.
User value: Can enrich todos with visuals and have a central gallery to browse all uploaded images
Depends on: foundation, rich-text-editor
Acceptance criteria: - Upload images via file picker or drag-and-drop - Attach images to todo (stored with todo data) - Insert images inline into rich text descriptions - Images display in todo view (inline and attached) - Dedicated gallery page showing all uploaded images - Images persist (localStorage with base64 or file API) - Basic image preview in gallery
Manager notes: Keep image storage simple (localStorage with base64 or IndexedDB initially). Don't over-engineer—single user means no server needed. Gallery should be a simple grid view.
Coder notes: Implement file input + drag-drop handlers. Store images as base64 or blob URLs. Update todo schema to include imageArray. Add gallery view that fetches all images. Integrate image insertion into rich text editor toolbar.
DevOps notes: Monitor localStorage size limits; may need IndexedDB if users upload many images. No server required yet.

If this slice depends on earlier slices, assume they are already present on disk and build on top of them.