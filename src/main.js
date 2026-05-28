/**
 * Main Application Bootstrap
 * Sets up the router, configures markdown, and initializes the app
 */

import { Router } from './lib/router.js';
import { configureMarked } from './lib/markdown.js';
import { renderHome } from './pages/home.js';
import { renderPattern } from './pages/pattern.js';
import { renderNoteEditor } from './pages/note-editor.js';

// Configure marked.js with custom renderers
configureMarked();

// Detect revise mode (static GitHub Pages deploy)
const isReviseMode = document.querySelector('meta[name="dsa-mode"]')?.content === 'revise';
if (isReviseMode) {
  document.body.classList.add('revise-mode');
}

// Initialize router
const router = new Router();

router
  .add('/', async (container) => {
    await renderHome(container);
  })
  .add('/pattern/:slug', async (container, params) => {
    await renderPattern(container, params);
  })
  .add('/pattern/:slug/note/:id', async (container, params) => {
    await renderNoteEditor(container, params);
  });

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  // Ctrl+K / Cmd+K → Focus search (if on home page)
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    const searchInput = document.getElementById('pattern-search');
    if (searchInput) {
      e.preventDefault();
      searchInput.focus();
    }
  }
});

// Start the router
router.start();

console.log('%c🚀 DSA Tracker loaded', 'color: #d4a574; font-weight: bold; font-size: 14px;');
