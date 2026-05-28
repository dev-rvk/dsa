/**
 * Markdown helpers — Configure marked.js for rendering with code blocks
 */

/** Configure marked with custom renderer for our code blocks */
export function configureMarked() {
  if (typeof marked === 'undefined') return;

  const renderer = new marked.Renderer();

  // Custom code block rendering with copy button and lang label
  renderer.code = function({ text, lang }) {
    const language = lang || 'plaintext';
    let highlighted = text;

    // Use Prism.js if available
    if (typeof Prism !== 'undefined' && Prism.languages[language]) {
      highlighted = Prism.highlight(text, Prism.languages[language], language);
    } else {
      highlighted = escapeHtml(text);
    }

    const lines = highlighted.split('\n');
    const numberedLines = lines.map((line, i) =>
      `<span class="code-line"><span class="line-number">${i + 1}</span>${line}</span>`
    ).join('\n');

    return `
      <div class="code-block-wrapper">
        <div class="code-block-header">
          <span class="code-block-lang">${escapeHtml(language)}</span>
          <button class="code-block-copy" onclick="copyCodeBlock(this)" aria-label="Copy code">Copy</button>
        </div>
        <div class="code-block-body">
          <pre><code class="language-${language}" data-raw="${encodeURIComponent(text)}">${numberedLines}</code></pre>
        </div>
      </div>`;
  };

  // Custom blockquote rendering for callouts
  renderer.blockquote = function({ text }) {
    // Check for callout patterns like [!IMPORTANT], [!NOTE], etc.
    const calloutMatch = text.match(/^\s*<p>\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/);
    if (calloutMatch) {
      const type = calloutMatch[1].toLowerCase();
      const content = text.replace(calloutMatch[0], '<p>');
      return `<div class="callout-${type}">${content}</div>`;
    }
    return `<blockquote>${text}</blockquote>`;
  };

  marked.setOptions({
    renderer,
    breaks: true,
    gfm: true,
  });
}

/** Render markdown string to HTML */
export function renderMarkdown(md) {
  if (typeof marked === 'undefined') return escapeHtml(md);
  return marked.parse(md);
}

/** Escape HTML entities */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/** Global code copy handler */
window.copyCodeBlock = async function(button) {
  const wrapper = button.closest('.code-block-wrapper');
  const code = wrapper.querySelector('code');
  const raw = decodeURIComponent(code.dataset.raw || '');

  try {
    await navigator.clipboard.writeText(raw);
    button.textContent = 'Copied!';
    setTimeout(() => { button.textContent = 'Copy'; }, 2000);
  } catch {
    button.textContent = 'Failed';
    setTimeout(() => { button.textContent = 'Copy'; }, 2000);
  }
};
