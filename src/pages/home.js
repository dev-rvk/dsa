/**
 * Home Page — Search bar + expandable pattern cards (fixed: independent expansion)
 */

import { getPatterns, seedPatterns } from '../lib/api.js';
import { PATTERNS_SEED, CATEGORIES } from '../data/patterns-seed.js';
import { storage } from '../lib/storage.js';

/** SVG Icons — proper inline SVGs */
const ICONS = {
  chevron: `<svg class="card-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>`,
  youtube: `<svg width="16" height="16" viewBox="0 0 24 24" fill="#e24b4a"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>`,
  link: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
  arrow: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>`,
  search: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
};

export async function renderHome(container) {
  // Seed patterns if needed
  try {
    await seedPatterns(PATTERNS_SEED);
  } catch {
    // Seed may already exist
  }

  // Fetch patterns
  let patterns = [];
  try {
    patterns = await getPatterns();
  } catch {
    patterns = PATTERNS_SEED;
  }

  let activeTag = 'all';
  let searchQuery = '';

  container.innerHTML = `
    <div class="home-header">
      <h1 class="home-title">DSA <span class="accent">Pattern Tracker</span></h1>
      <p class="home-subtitle">Track your progress, write notes, and master algorithms</p>
    </div>

    <div class="search-toolbar" id="search-toolbar">
      <div style="position:relative; flex:1; min-width:180px; display:flex; align-items:center;">
        <span style="position:absolute; left:12px; color:var(--text-muted); display:flex; pointer-events:none;">${ICONS.search}</span>
        <input class="input" type="text" id="pattern-search" placeholder="Search patterns, problems..."
               style="padding-left: 36px;" autocomplete="off">
      </div>
      ${CATEGORIES.map(c => `
        <button class="filter-btn ${c.id === 'all' ? 'active' : ''}"
                data-tag="${c.id}" id="filter-${c.id}">${c.label}</button>
      `).join('')}
    </div>

    <div class="pattern-count" id="pattern-count">Showing ${patterns.length} patterns</div>

    <div class="pattern-grid" id="pattern-grid"></div>

    <div class="stuck-banner" id="stuck-banner">
      <span>⚡</span>
      <span><strong>Stuck rule:</strong> 20 min no progress → read the solution, close it, rewrite from memory. This beats 2 hours of frustration every time.</span>
    </div>
  `;

  const grid = document.getElementById('pattern-grid');
  const countEl = document.getElementById('pattern-count');
  const searchInput = document.getElementById('pattern-search');

  // Render cards
  function renderCards() {
    const q = searchQuery.toLowerCase();
    const cardStates = storage.getCardStates();

    let shown = 0;
    const html = patterns.map((p) => {
      // Filter
      const matchTag = activeTag === 'all' || p.category === activeTag;
      const matchSearch = !q || p.name.toLowerCase().includes(q) ||
        (p.problems || []).some(pr => pr.name.toLowerCase().includes(q)) ||
        (p.signals || []).some(s => s.toLowerCase().includes(q));

      if (!matchTag || !matchSearch) return '';
      shown++;

      const isOpen = cardStates[p.slug] || false;
      const problems = p.problems || [];
      const completedCount = problems.filter(pr => pr.completed).length;
      const totalProblems = problems.length;
      const progressPct = totalProblems > 0 ? Math.round((completedCount / totalProblems) * 100) : 0;

      return `
        <div class="card ${isOpen ? 'open' : ''}" id="card-${p.slug}" data-slug="${p.slug}">
          <div class="card-header" data-toggle="${p.slug}">
            <div class="card-header-left">
              <div class="card-dot" style="background:${p.color}"></div>
              <span class="card-title">${escapeHtml(p.name)}</span>
              ${completedCount > 0 ? `
                <span class="badge badge-easy" style="margin-left:4px; font-size:10px;">
                  ${completedCount}/${totalProblems}
                </span>
              ` : ''}
            </div>
            ${ICONS.chevron}
          </div>
          <div class="card-body">
            <div class="section-label">Use when you see</div>
            ${(p.signals || []).map(s => `
              <div class="signal-item">
                <div class="signal-dot" style="background:${p.color}"></div>
                <span class="signal-text">${escapeHtml(s)}</span>
              </div>
            `).join('')}

            <div class="section-label">Classic Problems</div>
            <div class="tag-list">
              ${problems.map(pr => `
                <a class="tag ${pr.completed ? 'badge-easy' : ''}"
                   href="https://leetcode.com/problems/${pr.leetcodeSlug}/"
                   target="_blank" rel="noopener"
                   title="${pr.difficulty} — ${pr.completed ? 'Completed ✓' : 'Not done'}"
                >${escapeHtml(pr.name)}</a>
              `).join('')}
            </div>

            ${progressPct > 0 ? `
              <div style="margin-top:var(--sp-3);">
                <div style="display:flex; justify-content:space-between; font-size:var(--fs-xs); color:var(--text-tertiary); margin-bottom:4px;">
                  <span>Progress</span>
                  <span>${progressPct}%</span>
                </div>
                <div style="height:4px; background:var(--bg-primary); border-radius:var(--radius-full); overflow:hidden;">
                  <div style="height:100%; width:${progressPct}%; background:${p.color}; border-radius:var(--radius-full); transition:width 0.3s ease;"></div>
                </div>
              </div>
            ` : ''}

            <div class="card-actions">
              ${(p.resources || []).map(r => `
                <a class="resource-btn" href="${r.url}" target="_blank" rel="noopener">
                  ${r.type === 'youtube' ? ICONS.youtube : ICONS.link}
                  <span>${escapeHtml(r.title)}</span>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7"/><path d="M7 7h10v10"/></svg>
                </a>
              `).join('')}
              <a class="card-open-btn" href="#/pattern/${p.slug}">
                Open Details ${ICONS.arrow}
              </a>
            </div>
          </div>
        </div>
      `;
    }).join('');

    grid.innerHTML = html;
    countEl.textContent = `Showing ${shown} pattern${shown !== 1 ? 's' : ''}`;
  }

  renderCards();

  // Event delegation for card toggle and filter buttons
  container.addEventListener('click', (e) => {
    // Card toggle
    const toggleTarget = e.target.closest('[data-toggle]');
    if (toggleTarget) {
      // Prevent toggle when clicking links inside card-body
      if (e.target.closest('.card-body')) return;

      const slug = toggleTarget.dataset.toggle;
      const card = document.getElementById(`card-${slug}`);
      if (card) {
        const isOpen = card.classList.toggle('open');
        storage.setCardOpen(slug, isOpen);
      }
      return;
    }

    // Filter button
    const filterBtn = e.target.closest('.filter-btn');
    if (filterBtn) {
      activeTag = filterBtn.dataset.tag;
      container.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      filterBtn.classList.add('active');
      renderCards();
      return;
    }
  });

  // Search input
  let debounceTimer;
  searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      searchQuery = searchInput.value;
      renderCards();
    }, 150);
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text || '';
  return div.innerHTML;
}
