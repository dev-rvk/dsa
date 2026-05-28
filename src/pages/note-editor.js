/**
 * Note Editor — Single-pane rich text editor (Google Docs style)
 * No split/code/edit tabs — everything via toolbar buttons and rendered output.
 * Features: priority colors, collapsible sections, annotations, image paste, PDF upload
 */

import { getNote, saveNote, uploadFile } from '../lib/api.js';
import { renderMarkdown } from '../lib/markdown.js';
import { storage } from '../lib/storage.js';

/** SVG Icons for toolbar — properly sized */
const ICONS = {
  heading: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 12h12"/><path d="M6 4v16"/><path d="M18 4v16"/></svg>`,
  bold: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/><path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/></svg>`,
  italic: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="4" x2="10" y2="4"/><line x1="14" y1="20" x2="5" y2="20"/><line x1="15" y1="4" x2="9" y2="20"/></svg>`,
  code: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
  codeBlock: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><path d="M8 10l4 4 4-4"/></svg>`,
  list: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></svg>`,
  link: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
  image: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
  pdf: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
  quote: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V21z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3z"/></svg>`,
  dropdown: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/><rect x="3" y="3" width="18" height="18" rx="2"/></svg>`,
  annotate: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`,
  save: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>`,
  back: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>`,
  hr: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="12" x2="21" y2="12"/></svg>`,
  table: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/></svg>`,
};

const PRIORITY_OPTIONS = [
  { value: 'none',   color: 'var(--text-muted)', label: 'Default' },
  { value: 'high',   color: 'var(--color-danger)', label: 'High Priority' },
  { value: 'medium', color: 'var(--color-warning)', label: 'Medium Priority' },
  { value: 'low',    color: 'var(--color-info)', label: 'Low Priority' },
];

export async function renderNoteEditor(container, { slug, id }) {
  const isNew = id === 'new';
  const noteId = isNew ? `note-${Date.now()}` : id;

  let title = '';
  let content = '';
  let annotations = [];
  let priority = 'none';
  let saveState = 'saved';
  let autoSaveTimer = null;
  let isEditing = true; // whether we're in markdown source editing or preview mode

  // Load existing note or draft
  if (!isNew) {
    try {
      const note = await getNote(slug, noteId);
      title = note.title || '';
      content = note.content || '';
      priority = note.priority || 'none';
      annotations = (typeof note.annotations === 'string')
        ? JSON.parse(note.annotations || '[]')
        : (note.annotations || []);
    } catch {
      const draft = storage.getDraft(slug, noteId);
      if (draft) content = draft.content;
    }
  } else {
    const draft = storage.getDraft(slug, noteId);
    if (draft) content = draft.content;
  }

  function render() {
    const saveLabel = saveState === 'saving' ? 'Saving…'
      : saveState === 'unsaved' ? 'Unsaved'
      : 'Saved';

    container.innerHTML = `
      <a href="#/pattern/${slug}" class="back-btn-float">${ICONS.back} Back to ${slug.replace(/-/g, ' ')}</a>

      <!-- Title -->
      <input class="editor-title-input" type="text" id="note-title"
             placeholder="Note title…" value="${escapeHtml(title)}" autocomplete="off">

      <!-- Toolbar -->
      <div class="editor-toolbar">
        <div class="editor-toolbar-left">
          <button class="toolbar-btn" data-action="heading" data-tooltip="Heading (## )">${ICONS.heading}</button>
          <button class="toolbar-btn" data-action="bold" data-tooltip="Bold (**text**)">${ICONS.bold}</button>
          <button class="toolbar-btn" data-action="italic" data-tooltip="Italic (_text_)">${ICONS.italic}</button>
          <div class="toolbar-separator"></div>
          <button class="toolbar-btn" data-action="code" data-tooltip="Inline code">${ICONS.code}</button>
          <button class="toolbar-btn" data-action="codeBlock" data-tooltip="Code block">${ICONS.codeBlock}</button>
          <div class="toolbar-separator"></div>
          <button class="toolbar-btn" data-action="list" data-tooltip="Bullet list">${ICONS.list}</button>
          <button class="toolbar-btn" data-action="quote" data-tooltip="Blockquote">${ICONS.quote}</button>
          <button class="toolbar-btn" data-action="hr" data-tooltip="Horizontal rule">${ICONS.hr}</button>
          <button class="toolbar-btn" data-action="table" data-tooltip="Insert table">${ICONS.table}</button>
          <div class="toolbar-separator"></div>
          <button class="toolbar-btn" data-action="link" data-tooltip="Insert link">${ICONS.link}</button>
          <button class="toolbar-btn" data-action="image" data-tooltip="Upload image">${ICONS.image}</button>
          <button class="toolbar-btn" data-action="pdf" data-tooltip="Attach PDF">${ICONS.pdf}</button>
          <div class="toolbar-separator"></div>
          <button class="toolbar-btn" data-action="dropdown" data-tooltip="Collapsible section">${ICONS.dropdown}</button>
          <button class="toolbar-btn" data-action="annotate" data-tooltip="Add annotation" style="color:var(--accent)">${ICONS.annotate}</button>
        </div>

        <div class="editor-toolbar-right">
          <div class="priority-picker" id="priority-picker">
            ${PRIORITY_OPTIONS.map(p => `
              <div class="priority-dot p-${p.value} ${priority === p.value ? 'active' : ''}"
                   data-priority="${p.value}" title="${p.label}"></div>
            `).join('')}
          </div>

          <div class="save-indicator ${saveState}" id="save-indicator">
            ${saveState === 'saved' ? '✓' : saveState === 'saving' ? '⟳' : '●'} ${saveLabel}
          </div>

          <button class="btn btn-primary btn-sm" id="save-btn">${ICONS.save} Save</button>
        </div>
      </div>

      <!-- Single content area: shows rendered markdown -->
      <div class="editor-content-area markdown-body" id="editor-content" contenteditable="false"></div>

      <!-- Hidden textarea for markdown source editing -->
      <textarea class="editor-source-hidden" id="editor-source">${escapeHtml(content)}</textarea>

      <!-- Hidden file inputs -->
      <input type="file" id="image-upload" accept="image/*" style="display:none">
      <input type="file" id="pdf-upload" accept=".pdf" style="display:none">

      <!-- Source Edit Modal -->
      <dialog class="modal" id="source-dialog" style="max-width:700px;">
        <div class="modal-title">Edit Markdown Source</div>
        <textarea class="textarea" id="source-edit-textarea"
                  style="width:100%; min-height:400px; font-family:var(--font-mono); font-size:var(--fs-sm); line-height:var(--lh-relaxed); tab-size:2;"
                  spellcheck="true"></textarea>
        <div class="modal-actions">
          <button class="btn btn-ghost" id="source-cancel">Cancel</button>
          <button class="btn btn-primary" id="source-apply">${ICONS.save} Apply Changes</button>
        </div>
      </dialog>

      <!-- Annotation Dialog -->
      <dialog class="modal" id="annotation-dialog">
        <div class="modal-title">Add Annotation</div>
        <p style="font-size:var(--fs-sm); color:var(--text-secondary); margin-bottom:var(--sp-3);">
          Type the exact text to annotate, then your annotation note.
        </p>
        <input class="input" type="text" id="annotation-target" placeholder="Text to annotate…" autocomplete="off"
               style="margin-bottom:var(--sp-3);">
        <textarea class="textarea" id="annotation-text" placeholder="Your annotation note…"
                  style="min-height:100px;"></textarea>
        <div class="modal-actions">
          <button class="btn btn-ghost" id="annotation-cancel">Cancel</button>
          <button class="btn btn-primary" id="annotation-save">Add Annotation</button>
        </div>
      </dialog>
    `;

    updatePreview();
    attachEditorEvents();
  }

  function updatePreview() {
    const preview = document.getElementById('editor-content');
    if (!preview) return;

    let renderedHtml = renderMarkdown(content);
    renderedHtml = applyAnnotations(renderedHtml, annotations);
    preview.innerHTML = renderedHtml;
  }

  function applyAnnotations(html, annos) {
    if (!annos || annos.length === 0) return html;
    for (const anno of annos) {
      if (anno.type === 'inline' && anno.text && anno.target) {
        const escapedTarget = escapeRegex(anno.target);
        const re = new RegExp(`(${escapedTarget})`, 'g');
        html = html.replace(re, (match) =>
          `<span class="annotation-range" title="${escapeHtml(anno.text)}">${match}<span class="annotation-dot"></span></span>`
        );
      }
    }
    return html;
  }

  function markUnsaved() {
    saveState = 'unsaved';
    const indicator = document.getElementById('save-indicator');
    if (indicator) {
      indicator.className = 'save-indicator unsaved';
      indicator.innerHTML = '● Unsaved';
    }
    storage.saveDraft(slug, noteId, content);
    clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(() => doSave(), 30000);
  }

  async function doSave() {
    saveState = 'saving';
    const indicator = document.getElementById('save-indicator');
    if (indicator) {
      indicator.className = 'save-indicator saving';
      indicator.innerHTML = '⟳ Saving…';
    }

    try {
      const titleInput = document.getElementById('note-title');
      title = titleInput ? titleInput.value : title;

      await saveNote(slug, noteId, {
        title: title || 'Untitled Note',
        content,
        tags: [],
        annotations,
        priority,
      });

      storage.clearDraft(slug, noteId);
      saveState = 'saved';

      if (indicator) {
        indicator.className = 'save-indicator saved';
        indicator.innerHTML = '✓ Saved';
      }

      if (isNew && window.location.hash === `#/pattern/${slug}/note/new`) {
        history.replaceState(null, '', `#/pattern/${slug}/note/${noteId}`);
      }
    } catch (err) {
      saveState = 'unsaved';
      if (indicator) {
        indicator.className = 'save-indicator unsaved';
        indicator.innerHTML = '✗ Save failed';
      }
      showToast('Failed to save: ' + err.message, 'error');
    }
  }

  function insertMarkdown(text) {
    content += text;
    document.getElementById('editor-source').value = content;
    markUnsaved();
    updatePreview();
  }

  function openSourceEdit() {
    const dialog = document.getElementById('source-dialog');
    const textarea = document.getElementById('source-edit-textarea');
    textarea.value = content;
    dialog.showModal();

    textarea.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const s = textarea.selectionStart;
        const end = textarea.selectionEnd;
        textarea.value = textarea.value.substring(0, s) + '  ' + textarea.value.substring(end);
        textarea.selectionStart = textarea.selectionEnd = s + 2;
      }
    }, { once: false });
  }

  function attachEditorEvents() {
    const titleInput = document.getElementById('note-title');
    const contentArea = document.getElementById('editor-content');

    // Title change
    if (titleInput) {
      titleInput.addEventListener('input', () => {
        title = titleInput.value;
        markUnsaved();
      });
    }

    // Click on content area opens source editor for that block
    if (contentArea) {
      contentArea.addEventListener('dblclick', () => {
        openSourceEdit();
      });
    }

    // Save button
    document.getElementById('save-btn')?.addEventListener('click', () => doSave());

    // Ctrl+S
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        doSave();
      }
    });

    // Priority picker
    container.querySelectorAll('.priority-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        priority = dot.dataset.priority;
        container.querySelectorAll('.priority-dot').forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
        markUnsaved();
      });
    });

    // Toolbar buttons
    container.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        handleToolbarAction(btn.dataset.action);
      });
    });

    // Image upload
    document.getElementById('image-upload')?.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const result = await uploadFile(slug, file);
        insertMarkdown(`\n![${file.name}](${result.path})\n`);
      } catch (err) {
        showToast('Upload failed: ' + err.message, 'error');
      }
      e.target.value = '';
    });

    // PDF upload
    document.getElementById('pdf-upload')?.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const result = await uploadFile(slug, file);
        insertMarkdown(`\n📄 [${file.name}](${result.path})\n\n<div class="pdf-viewer"><iframe src="${result.path}" title="${file.name}"></iframe></div>\n`);
      } catch (err) {
        showToast('Upload failed: ' + err.message, 'error');
      }
      e.target.value = '';
    });

    // Paste handler — images from clipboard
    document.addEventListener('paste', async (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          e.preventDefault();
          const file = item.getAsFile();
          if (!file) continue;
          try {
            const result = await uploadFile(slug, file);
            insertMarkdown(`\n![Pasted image](${result.path})\n`);
          } catch (err) {
            showToast('Paste upload failed: ' + err.message, 'error');
          }
          break;
        }
      }
    });

    // Source edit dialog
    document.getElementById('source-cancel')?.addEventListener('click', () => {
      document.getElementById('source-dialog').close();
    });
    document.getElementById('source-apply')?.addEventListener('click', () => {
      const textarea = document.getElementById('source-edit-textarea');
      content = textarea.value;
      document.getElementById('editor-source').value = content;
      document.getElementById('source-dialog').close();
      markUnsaved();
      updatePreview();
    });

    // Annotation dialog
    document.getElementById('annotation-cancel')?.addEventListener('click', () => {
      document.getElementById('annotation-dialog').close();
    });
    document.getElementById('annotation-save')?.addEventListener('click', () => {
      const target = document.getElementById('annotation-target').value.trim();
      const text = document.getElementById('annotation-text').value.trim();
      if (target && text) {
        annotations.push({ type: 'inline', target, text, createdAt: new Date().toISOString() });
        markUnsaved();
        updatePreview();
        document.getElementById('annotation-dialog').close();
        document.getElementById('annotation-target').value = '';
        document.getElementById('annotation-text').value = '';
        showToast('Annotation added');
      }
    });
  }

  function handleToolbarAction(action) {
    switch (action) {
      case 'heading':
        promptInsert('Heading text:', (val) => `\n## ${val}\n`);
        break;
      case 'bold':
        promptInsert('Bold text:', (val) => `**${val}**`);
        break;
      case 'italic':
        promptInsert('Italic text:', (val) => `_${val}_`);
        break;
      case 'code':
        promptInsert('Inline code:', (val) => `\`${val}\``);
        break;
      case 'codeBlock':
        promptInsert('Language (e.g. python, javascript):', (lang) => {
          const code = prompt('Code:') || '// code here';
          return `\n\`\`\`${lang}\n${code}\n\`\`\`\n`;
        });
        break;
      case 'list':
        promptInsert('List items (comma-separated):', (val) => {
          return '\n' + val.split(',').map(s => `- ${s.trim()}`).join('\n') + '\n';
        });
        break;
      case 'link':
        promptInsert('Link text:', (text) => {
          const url = prompt('URL:') || '#';
          return `[${text}](${url})`;
        });
        break;
      case 'image':
        document.getElementById('image-upload')?.click();
        break;
      case 'pdf':
        document.getElementById('pdf-upload')?.click();
        break;
      case 'quote':
        promptInsert('Quote text:', (val) => `\n> ${val}\n`);
        break;
      case 'hr':
        insertMarkdown('\n---\n');
        break;
      case 'table':
        insertMarkdown('\n| Column 1 | Column 2 | Column 3 |\n| --- | --- | --- |\n| Cell 1 | Cell 2 | Cell 3 |\n');
        break;
      case 'dropdown':
        promptInsert('Section header:', (header) => {
          const body = prompt('Section content:') || 'Content here...';
          return `\n<details>\n<summary>${header}</summary>\n\n${body}\n\n</details>\n`;
        });
        break;
      case 'annotate':
        document.getElementById('annotation-dialog')?.showModal();
        break;
    }
  }

  function promptInsert(msg, formatter) {
    const val = prompt(msg);
    if (val) {
      const result = formatter(val);
      if (result) insertMarkdown(result);
    }
  }

  render();
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text || '';
  return div.innerHTML;
}

function escapeRegex(str) {
  return (str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function showToast(message, type = 'success') {
  let tc = document.querySelector('.toast-container');
  if (!tc) { tc = document.createElement('div'); tc.className = 'toast-container'; document.body.appendChild(tc); }
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  tc.appendChild(toast);
  setTimeout(() => { toast.style.animation = 'toast-out var(--duration-normal) var(--ease-out) forwards'; setTimeout(() => toast.remove(), 300); }, 3000);
}
