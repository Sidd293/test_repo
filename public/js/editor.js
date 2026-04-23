const TOOLBAR_OPTIONS = [
  [{ header: [1, 2, 3, false] }],
  ['bold', 'italic', 'underline', 'strike'],
  [{ list: 'ordered' }, { list: 'bullet' }],
  ['blockquote', 'code-block'],
  ['link', 'image'],
  ['clean'],
];

// Reads a selected image file and inserts it as base64 into the given quill instance
function makeImageHandler(quill) {
  return function () {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const range = quill.getSelection(true);
        quill.insertEmbed(range.index, 'image', e.target.result);
        quill.setSelection(range.index + 1);
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };
}

const createQuill = new Quill('#createEditor', {
  theme: 'snow',
  placeholder: 'Description (optional)',
  modules: { toolbar: TOOLBAR_OPTIONS },
});
createQuill.getModule('toolbar').addHandler('image', makeImageHandler(createQuill));

const editQuill = new Quill('#editEditorContainer', {
  theme: 'snow',
  placeholder: 'Description',
  modules: { toolbar: TOOLBAR_OPTIONS },
});
editQuill.getModule('toolbar').addHandler('image', makeImageHandler(editQuill));

function getQuillHtml(quill) {
  const html = quill.root.innerHTML;
  return html === '<p><br></p>' ? '' : html;
}

function setQuillHtml(quill, html) {
  if (html) {
    quill.clipboard.dangerouslyPasteHTML(html);
  } else {
    quill.setContents([]);
  }
}

function clearQuill(quill) {
  quill.setContents([]);
}
