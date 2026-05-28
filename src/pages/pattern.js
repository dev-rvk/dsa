/**
 * Pattern Detail Page — Tabs for overview, problems, notes, resources
 * With editable signals, edit/delete resources, priority notes
 */

import { getPattern, updatePattern, getNotes, deleteNote } from '../lib/api.js';

const ICONS = {
  back: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>`,
  plus: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  edit: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  trash: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
  youtube: `<svg width="20" height="20" viewBox="0 0 24 24" fill="#e24b4a"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>`,
  globe: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
  noteIcon: `<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="opacity:0.4"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
  save: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>`,
  cancel: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  externalLink: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7"/><path d="M7 7h10v10"/></svg>`,
};

const PRIORITY_LABELS = { high: '🔴 High', medium: '🟡 Medium', low: '🔵 Low', none: 'None' };

export async function renderPattern(container, { slug }) {
  // Loading state
  container.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:var(--sp-4);">
      <div class="skeleton" style="width:200px; height:28px;"></div>
      <div class="skeleton" style="width:100%; height:200px;"></div>
    </div>`;

  let pattern;
  try {
    pattern = await getPattern(slug);
  } catch {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🔍</div>
        <div class="empty-title">Pattern not found</div>
        <div class="empty-desc">The pattern "${escapeHtml(slug)}" doesn't exist.</div>
        <a href="#/" class="btn btn-secondary" style="margin-top:var(--sp-4)">← Back to Home</a>
      </div>`;
    return;
  }

  let notes = [];
  try {
    notes = await getNotes(slug);
  } catch { /* No notes yet */ }

  let activeTab = 'overview';
  let editingSignals = false;

  function render() {
    const completedCount = (pattern.problems || []).filter(p => p.completed).length;
    const totalProblems = (pattern.problems || []).length;

    container.innerHTML = `
      <a href="#/" class="back-btn-float">${ICONS.back} Back to Patterns</a>

      <div class="pattern-page-header">
        <div class="pattern-page-dot" style="background:${pattern.color}"></div>
        <h1 class="pattern-page-title">${escapeHtml(pattern.name)}</h1>
      </div>
      <div class="pattern-page-category">${pattern.category} · ${completedCount}/${totalProblems} problems completed</div>

      <div class="tab-bar" id="tab-bar">
        <button class="tab-btn ${activeTab === 'overview' ? 'active' : ''}" data-tab="overview">Overview</button>
        <button class="tab-btn ${activeTab === 'problems' ? 'active' : ''}" data-tab="problems">Problems (${totalProblems})</button>
        <button class="tab-btn ${activeTab === 'notes' ? 'active' : ''}" data-tab="notes">Notes (${notes.length})</button>
        <button class="tab-btn ${activeTab === 'resources' ? 'active' : ''}" data-tab="resources">Resources</button>
      </div>

      <!-- Overview Tab -->
      <div class="tab-panel ${activeTab === 'overview' ? 'active' : ''}" id="panel-overview">
        <div class="signals-section">
          <div style="display:flex; align-items:center; justify-content:space-between;">
            <div class="section-label" style="margin-top:0">When to use this pattern</div>
            ${!editingSignals ? `
              <button class="btn btn-ghost btn-sm edit-signals-btn" id="edit-signals-btn" title="Edit signals">
                ${ICONS.edit} Edit
              </button>
            ` : ''}
          </div>

          ${editingSignals ? `
            <textarea class="signal-edit-textarea" id="signals-textarea"
                      placeholder="One signal per line...">${(pattern.signals || []).join('\n')}</textarea>
            <div style="display:flex; gap:var(--sp-2); margin-top:var(--sp-2);">
              <button class="btn btn-primary btn-sm" id="save-signals-btn">${ICONS.save} Save</button>
              <button class="btn btn-ghost btn-sm" id="cancel-signals-btn">${ICONS.cancel} Cancel</button>
            </div>
          ` : `
            ${(pattern.signals || []).map(s => `
              <div class="signal-item" style="margin-bottom:var(--sp-2);">
                <div class="signal-dot" style="background:${pattern.color}"></div>
                <span class="signal-text" style="font-size:var(--fs-base)">${escapeHtml(s)}</span>
              </div>
            `).join('')}
          `}
        </div>

        <div class="divider"></div>

        <div class="section-label">Quick Progress</div>
        <div style="display:flex; gap:var(--sp-4); flex-wrap:wrap; margin-top:var(--sp-2);">
          <div style="background:var(--bg-secondary); border:1px solid var(--border-secondary); border-radius:var(--radius-lg); padding:var(--sp-4); flex:1; min-width:140px; text-align:center;">
            <div style="font-size:var(--fs-2xl); font-weight:var(--fw-bold); color:${pattern.color}">${completedCount}</div>
            <div style="font-size:var(--fs-sm); color:var(--text-tertiary)">Completed</div>
          </div>
          <div style="background:var(--bg-secondary); border:1px solid var(--border-secondary); border-radius:var(--radius-lg); padding:var(--sp-4); flex:1; min-width:140px; text-align:center;">
            <div style="font-size:var(--fs-2xl); font-weight:var(--fw-bold); color:var(--text-primary)">${totalProblems - completedCount}</div>
            <div style="font-size:var(--fs-sm); color:var(--text-tertiary)">Remaining</div>
          </div>
          <div style="background:var(--bg-secondary); border:1px solid var(--border-secondary); border-radius:var(--radius-lg); padding:var(--sp-4); flex:1; min-width:140px; text-align:center;">
            <div style="font-size:var(--fs-2xl); font-weight:var(--fw-bold); color:var(--accent)">${notes.length}</div>
            <div style="font-size:var(--fs-sm); color:var(--text-tertiary)">Notes</div>
          </div>
        </div>
      </div>

      <!-- Problems Tab -->
      <div class="tab-panel ${activeTab === 'problems' ? 'active' : ''}" id="panel-problems">
        <div id="problems-list">
          ${(pattern.problems || []).map((p, i) => renderProblem(p, i)).join('')}
        </div>

        <div class="add-problem-form" id="add-problem-form">
          <input class="input" type="text" id="new-problem-name" placeholder="Problem name" autocomplete="off">
          <select class="input" id="new-problem-diff" style="flex:0 0 auto; width:120px;">
            <option value="easy">Easy</option>
            <option value="medium" selected>Medium</option>
            <option value="hard">Hard</option>
          </select>
          <input class="input" type="text" id="new-problem-slug" placeholder="leetcode-slug (optional)" autocomplete="off" style="flex:0.7;">
          <button class="btn btn-primary" id="add-problem-btn">${ICONS.plus} Add</button>
        </div>
      </div>

      <!-- Notes Tab -->
      <div class="tab-panel ${activeTab === 'notes' ? 'active' : ''}" id="panel-notes">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--sp-4);">
          <div class="section-label" style="margin:0">Your Notes</div>
          <a href="#/pattern/${slug}/note/new" class="btn btn-primary btn-sm">${ICONS.plus} New Note</a>
        </div>

        ${notes.length > 0 ? `
          <div class="notes-grid" id="notes-grid">
            ${notes.map(n => {
              const priority = n.priority || 'none';
              return `
                <div class="note-card priority-${priority}" data-note-id="${n.id}" data-note-action="open">
                  <div class="note-card-title">${escapeHtml(n.title)}</div>
                  <div class="note-card-preview">${escapeHtml(n.preview)}</div>
                  <div class="note-card-meta">
                    <span>${n.updatedAt ? formatDate(n.updatedAt) : 'No date'}</span>
                    <div class="note-card-actions">
                      <button class="btn btn-ghost btn-sm" data-note-id="${n.id}" data-note-action="delete"
                              style="color:var(--color-danger); padding:2px;" title="Move to trash">${ICONS.trash}</button>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="empty-state">
            <div class="empty-icon">${ICONS.noteIcon}</div>
            <div class="empty-title">No notes yet</div>
            <div class="empty-desc">Create your first note to start documenting this pattern.</div>
          </div>
        `}
      </div>

      <!-- Resources Tab -->
      <div class="tab-panel ${activeTab === 'resources' ? 'active' : ''}" id="panel-resources">
        <div id="resources-list">
          ${(pattern.resources || []).map((r, i) => `
            <div class="resource-item" id="resource-${i}">
              <div class="resource-icon">${r.type === 'youtube' ? ICONS.youtube : ICONS.globe}</div>
              <a class="resource-link" href="${r.url}" target="_blank" rel="noopener">
                <div class="resource-info">
                  <div class="resource-title">${escapeHtml(r.title)}</div>
                  <div class="resource-url">${escapeHtml(r.url)}</div>
                </div>
              </a>
              <div class="resource-actions">
                <button class="btn btn-ghost btn-sm" data-res-action="edit" data-res-idx="${i}" title="Edit resource">${ICONS.edit}</button>
                <button class="btn btn-ghost btn-sm" data-res-action="delete" data-res-idx="${i}" title="Delete resource"
                        style="color:var(--color-danger);">${ICONS.trash}</button>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="add-resource-form" id="add-resource-form" style="margin-top:var(--sp-4);">
          <input class="input" type="text" id="new-resource-title" placeholder="Resource title" autocomplete="off">
          <input class="input" type="url" id="new-resource-url" placeholder="https://..." autocomplete="off">
          <button class="btn btn-primary" id="add-resource-btn">${ICONS.plus} Add</button>
        </div>
      </div>

      <!-- Edit Resource Dialog -->
      <dialog class="modal" id="edit-resource-dialog">
        <div class="modal-title">Edit Resource</div>
        <div style="display:flex; flex-direction:column; gap:var(--sp-3);">
          <input class="input" type="text" id="edit-res-title" placeholder="Title" autocomplete="off">
          <input class="input" type="url" id="edit-res-url" placeholder="URL" autocomplete="off">
        </div>
        <div class="modal-actions">
          <button class="btn btn-ghost" id="edit-res-cancel">Cancel</button>
          <button class="btn btn-primary" id="edit-res-save">${ICONS.save} Save</button>
        </div>
      </dialog>
    `;

    attachEventListeners();
  }

  function renderProblem(p, index) {
    const diffClass = `badge-${p.difficulty}`;
    const slug_url = p.leetcodeSlug
      ? `https://leetcode.com/problems/${p.leetcodeSlug}/`
      : '#';

    return `
      <div class="problem-item ${p.completed ? 'completed' : ''}" id="problem-${index}">
        <label class="checkbox-wrapper" style="margin-top:2px;">
          <input type="checkbox" ${p.completed ? 'checked' : ''} data-problem-idx="${index}">
        </label>
        <div class="problem-content">
          <div class="problem-top">
            <a class="problem-name" href="${slug_url}" target="_blank" rel="noopener">${escapeHtml(p.name)}</a>
            <span class="badge ${diffClass}">${p.difficulty}</span>
            ${p.completed ? '<span style="font-size:var(--fs-xs); color:var(--color-success);">✓</span>' : ''}
          </div>
          ${p.notes ? `
            <div class="problem-notes" style="margin-top:var(--sp-2);">
              <div style="font-size:var(--fs-sm); color:var(--text-secondary); line-height:var(--lh-normal);">${escapeHtml(p.notes)}</div>
            </div>
          ` : ''}
          <button class="btn btn-ghost btn-sm problem-notes-toggle" data-problem-idx="${index}"
                  style="margin-top:var(--sp-1); font-size:var(--fs-xs);">
            ${p.notes ? `${ICONS.edit} Edit Notes` : '📝 Add Notes'}
          </button>
          <div class="problem-notes-editor" id="problem-notes-editor-${index}" style="display:none; margin-top:var(--sp-2);">
            <textarea class="textarea" data-problem-idx="${index}" style="min-height:60px; font-size:var(--fs-sm);"
                      placeholder="Your approach, key insights...">${escapeHtml(p.notes || '')}</textarea>
            <div style="display:flex; gap:var(--sp-2); margin-top:var(--sp-2);">
              <button class="btn btn-primary btn-sm" data-save-notes="${index}">${ICONS.save} Save</button>
              <button class="btn btn-ghost btn-sm" data-cancel-notes="${index}">Cancel</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function attachEventListeners() {
    // Tab switching
    container.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        container.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        document.getElementById(`panel-${activeTab}`).classList.add('active');
      });
    });

    // Edit signals button
    const editSignalsBtn = document.getElementById('edit-signals-btn');
    if (editSignalsBtn) {
      editSignalsBtn.addEventListener('click', () => {
        editingSignals = true;
        render();
      });
    }

    // Save signals
    const saveSignalsBtn = document.getElementById('save-signals-btn');
    if (saveSignalsBtn) {
      saveSignalsBtn.addEventListener('click', async () => {
        const textarea = document.getElementById('signals-textarea');
        const newSignals = textarea.value.split('\n').map(s => s.trim()).filter(s => s);
        pattern.signals = newSignals;
        editingSignals = false;
        await savePattern();
        render();
      });
    }

    // Cancel signals edit
    const cancelSignalsBtn = document.getElementById('cancel-signals-btn');
    if (cancelSignalsBtn) {
      cancelSignalsBtn.addEventListener('click', () => {
        editingSignals = false;
        render();
      });
    }

    // Problem checkbox toggle
    container.querySelectorAll('input[data-problem-idx]').forEach(cb => {
      cb.addEventListener('change', async () => {
        const idx = parseInt(cb.dataset.problemIdx);
        pattern.problems[idx].completed = cb.checked;
        await savePattern();
        render();
      });
    });

    // Problem notes toggle
    container.querySelectorAll('.problem-notes-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = btn.dataset.problemIdx;
        const editor = document.getElementById(`problem-notes-editor-${idx}`);
        editor.style.display = editor.style.display === 'none' ? 'block' : 'none';
      });
    });

    // Save problem notes
    container.querySelectorAll('[data-save-notes]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const idx = parseInt(btn.dataset.saveNotes);
        const textarea = container.querySelector(`textarea[data-problem-idx="${idx}"]`);
        pattern.problems[idx].notes = textarea.value;
        await savePattern();
        render();
      });
    });

    // Cancel problem notes
    container.querySelectorAll('[data-cancel-notes]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = btn.dataset.cancelNotes;
        document.getElementById(`problem-notes-editor-${idx}`).style.display = 'none';
      });
    });

    // Add new problem
    const addProblemBtn = document.getElementById('add-problem-btn');
    if (addProblemBtn) {
      addProblemBtn.addEventListener('click', async () => {
        const nameInput = document.getElementById('new-problem-name');
        const diffSelect = document.getElementById('new-problem-diff');
        const slugInput = document.getElementById('new-problem-slug');
        const name = nameInput.value.trim();
        if (!name) return;
        const leetcodeSlug = slugInput.value.trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (!pattern.problems) pattern.problems = [];
        pattern.problems.push({ name, difficulty: diffSelect.value, leetcodeSlug, completed: false, notes: '' });
        await savePattern();
        nameInput.value = '';
        slugInput.value = '';
        render();
      });
    }

    // Resource actions (edit/delete)
    container.querySelectorAll('[data-res-action]').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const action = btn.dataset.resAction;
        const idx = parseInt(btn.dataset.resIdx);

        if (action === 'delete') {
          if (confirm('Delete this resource?')) {
            pattern.resources.splice(idx, 1);
            await savePattern();
            render();
          }
        } else if (action === 'edit') {
          const dialog = document.getElementById('edit-resource-dialog');
          const titleInput = document.getElementById('edit-res-title');
          const urlInput = document.getElementById('edit-res-url');
          titleInput.value = pattern.resources[idx].title;
          urlInput.value = pattern.resources[idx].url;
          dialog.dataset.editIdx = idx;
          dialog.showModal();
        }
      });
    });

    // Edit resource dialog
    const editResDialog = document.getElementById('edit-resource-dialog');
    const editResCancel = document.getElementById('edit-res-cancel');
    const editResSave = document.getElementById('edit-res-save');

    if (editResCancel) {
      editResCancel.addEventListener('click', () => editResDialog.close());
    }
    if (editResSave) {
      editResSave.addEventListener('click', async () => {
        const idx = parseInt(editResDialog.dataset.editIdx);
        const title = document.getElementById('edit-res-title').value.trim();
        const url = document.getElementById('edit-res-url').value.trim();
        if (title && url) {
          const type = url.includes('youtube.com') || url.includes('youtu.be') ? 'youtube' : 'website';
          pattern.resources[idx] = { title, url, type };
          await savePattern();
          editResDialog.close();
          render();
        }
      });
    }

    // Add new resource
    const addResourceBtn = document.getElementById('add-resource-btn');
    if (addResourceBtn) {
      addResourceBtn.addEventListener('click', async () => {
        const titleInput = document.getElementById('new-resource-title');
        const urlInput = document.getElementById('new-resource-url');
        const title = titleInput.value.trim();
        const url = urlInput.value.trim();
        if (!title || !url) return;
        const type = url.includes('youtube.com') || url.includes('youtu.be') ? 'youtube' : 'website';
        if (!pattern.resources) pattern.resources = [];
        pattern.resources.push({ title, url, type });
        await savePattern();
        titleInput.value = '';
        urlInput.value = '';
        render();
      });
    }

    // Note card actions
    container.querySelectorAll('[data-note-action]').forEach(el => {
      el.addEventListener('click', async (e) => {
        const action = el.dataset.noteAction;
        const noteId = el.dataset.noteId;
        if (action === 'delete') {
          e.stopPropagation();
          if (confirm('Move this note to trash?')) {
            await deleteNote(slug, noteId);
            notes = notes.filter(n => n.id !== noteId);
            render();
            showToast('Note moved to trash');
          }
        } else if (action === 'open') {
          window.location.hash = `#/pattern/${slug}/note/${noteId}`;
        }
      });
    });
  }

  async function savePattern() {
    try {
      await updatePattern(slug, pattern);
    } catch (err) {
      showToast('Failed to save: ' + err.message, 'error');
    }
  }

  render();
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text || '';
  return div.innerHTML;
}

function formatDate(isoString) {
  const d = new Date(isoString);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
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
