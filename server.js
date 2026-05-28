/**
 * Express Backend — File I/O API for DSA Tracker
 *
 * Serves the Vite-built frontend and provides REST endpoints
 * for reading/writing pattern data, notes, and uploaded assets.
 */

import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const PATTERNS_DIR = path.join(DATA_DIR, 'patterns');
const NOTES_DIR = path.join(DATA_DIR, 'notes');
const TRASH_DIR = path.join(DATA_DIR, 'trash');

const app = express();
const PORT = 3737;

app.use(express.json({ limit: '10mb' }));

// ── Ensure data directories exist ──
async function ensureDirs() {
  await fs.mkdir(PATTERNS_DIR, { recursive: true });
  await fs.mkdir(NOTES_DIR, { recursive: true });
  await fs.mkdir(TRASH_DIR, { recursive: true });
}

/** Move a file or folder to the trash directory under today's date */
async function moveToTrash(filePath) {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const trashDayDir = path.join(TRASH_DIR, today);
  await fs.mkdir(trashDayDir, { recursive: true });

  const basename = path.basename(filePath);
  const destPath = path.join(trashDayDir, `${Date.now()}-${basename}`);

  await fs.rename(filePath, destPath);
  return destPath;
}

// ── Multer config for file uploads ──
const upload = multer({
  storage: multer.diskStorage({
    destination: async (req, _file, cb) => {
      const pattern = req.params.pattern;
      const assetsDir = path.join(NOTES_DIR, pattern, 'assets');
      await fs.mkdir(assetsDir, { recursive: true });
      cb(null, assetsDir);
    },
    filename: (_req, file, cb) => {
      const timestamp = Date.now();
      const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
      cb(null, `${timestamp}-${safeName}`);
    },
  }),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
});

// ══════════════════════════════════════════════
// API Routes
// ══════════════════════════════════════════════

// ── GET /api/patterns — List all patterns ──
app.get('/api/patterns', async (_req, res) => {
  try {
    const files = await fs.readdir(PATTERNS_DIR).catch(() => []);
    const patterns = [];

    for (const file of files) {
      if (!file.endsWith('.json')) continue;
      const content = await fs.readFile(path.join(PATTERNS_DIR, file), 'utf-8');
      patterns.push(JSON.parse(content));
    }

    // Sort by original order (use an index field)
    patterns.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    res.json(patterns);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/patterns/:slug — Get single pattern ──
app.get('/api/patterns/:slug', async (req, res) => {
  try {
    const filePath = path.join(PATTERNS_DIR, `${req.params.slug}.json`);
    const content = await fs.readFile(filePath, 'utf-8');
    res.json(JSON.parse(content));
  } catch (err) {
    if (err.code === 'ENOENT') {
      return res.status(404).json({ error: 'Pattern not found' });
    }
    res.status(500).json({ error: err.message });
  }
});

// ── PUT /api/patterns/:slug — Update pattern ──
app.put('/api/patterns/:slug', async (req, res) => {
  try {
    const filePath = path.join(PATTERNS_DIR, `${req.params.slug}.json`);
    await fs.writeFile(filePath, JSON.stringify(req.body, null, 2), 'utf-8');
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/seed — Seed initial pattern data ──
app.post('/api/seed', async (req, res) => {
  try {
    const { patterns } = req.body;
    if (!patterns || !Array.isArray(patterns)) {
      return res.status(400).json({ error: 'patterns array required' });
    }

    for (let i = 0; i < patterns.length; i++) {
      const p = { ...patterns[i], order: i };
      const filePath = path.join(PATTERNS_DIR, `${p.slug}.json`);

      // Only seed if file doesn't exist (don't overwrite user data)
      try {
        await fs.access(filePath);
      } catch {
        await fs.writeFile(filePath, JSON.stringify(p, null, 2), 'utf-8');
      }
    }

    res.json({ success: true, seeded: patterns.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/notes/:pattern — List notes for a pattern ──
app.get('/api/notes/:pattern', async (req, res) => {
  try {
    const notesDir = path.join(NOTES_DIR, req.params.pattern);
    await fs.mkdir(notesDir, { recursive: true });
    const files = await fs.readdir(notesDir).catch(() => []);

    const notes = [];
    for (const file of files) {
      if (!file.endsWith('.md')) continue;

      const content = await fs.readFile(path.join(notesDir, file), 'utf-8');
      const { frontmatter, body } = parseFrontmatter(content);

      notes.push({
        id: file.replace('.md', ''),
        title: frontmatter.title || file.replace('.md', ''),
        preview: body.slice(0, 200).replace(/[#*_\n]/g, ' ').trim(),
        createdAt: frontmatter.createdAt || null,
        updatedAt: frontmatter.updatedAt || null,
        tags: frontmatter.tags || [],
        priority: frontmatter.priority || 'none',
      });
    }

    notes.sort((a, b) => {
      const da = a.updatedAt || a.createdAt || '';
      const db = b.updatedAt || b.createdAt || '';
      return db.localeCompare(da);
    });

    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/notes/:pattern/:noteId — Get note content ──
app.get('/api/notes/:pattern/:noteId', async (req, res) => {
  try {
    const filePath = path.join(NOTES_DIR, req.params.pattern, `${req.params.noteId}.md`);
    const content = await fs.readFile(filePath, 'utf-8');
    const { frontmatter, body } = parseFrontmatter(content);
    res.json({ id: req.params.noteId, ...frontmatter, content: body });
  } catch (err) {
    if (err.code === 'ENOENT') {
      return res.status(404).json({ error: 'Note not found' });
    }
    res.status(500).json({ error: err.message });
  }
});

// ── PUT /api/notes/:pattern/:noteId — Save/update note ──
app.put('/api/notes/:pattern/:noteId', async (req, res) => {
  try {
    const notesDir = path.join(NOTES_DIR, req.params.pattern);
    await fs.mkdir(notesDir, { recursive: true });

    const { title, content, tags, annotations } = req.body;
    const filePath = path.join(notesDir, `${req.params.noteId}.md`);

    // Check if file exists for createdAt
    let createdAt;
    try {
      const existing = await fs.readFile(filePath, 'utf-8');
      const { frontmatter } = parseFrontmatter(existing);
      createdAt = frontmatter.createdAt;
    } catch {
      createdAt = new Date().toISOString();
    }

    const frontmatter = {
      title: title || 'Untitled',
      createdAt,
      updatedAt: new Date().toISOString(),
      tags: tags || [],
      annotations: annotations || [],
      priority: req.body.priority || 'none',
    };

    const mdContent = buildFrontmatter(frontmatter) + '\n' + (content || '');
    await fs.writeFile(filePath, mdContent, 'utf-8');

    res.json({ success: true, id: req.params.noteId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── DELETE /api/notes/:pattern/:noteId — Soft-delete note (move to trash) ──
app.delete('/api/notes/:pattern/:noteId', async (req, res) => {
  try {
    const filePath = path.join(NOTES_DIR, req.params.pattern, `${req.params.noteId}.md`);
    await moveToTrash(filePath);
    res.json({ success: true, trashedTo: 'data/trash/' });
  } catch (err) {
    if (err.code === 'ENOENT') {
      return res.status(404).json({ error: 'Note not found' });
    }
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/upload/:pattern — Upload file (image/PDF) ──
app.post('/api/upload/:pattern', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const relativePath = `/api/assets/${req.params.pattern}/${req.file.filename}`;
  res.json({
    success: true,
    filename: req.file.filename,
    path: relativePath,
    originalName: req.file.originalname,
  });
});

// ── GET /api/assets/:pattern/* — Serve uploaded assets ──
app.get('/api/assets/:pattern/*', async (req, res) => {
  const filename = req.params[0];
  const filePath = path.join(NOTES_DIR, req.params.pattern, 'assets', filename);

  try {
    await fs.access(filePath);
    res.sendFile(filePath);
  } catch {
    res.status(404).json({ error: 'Asset not found' });
  }
});

// ══════════════════════════════════════════════
// Frontmatter helpers
// ══════════════════════════════════════════════

function parseFrontmatter(content) {
  const match = content.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) return { frontmatter: {}, body: content };

  const frontmatter = {};
  const lines = match[1].split('\n');

  for (const line of lines) {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim();
    let value = line.slice(colonIdx + 1).trim();

    // Parse arrays
    if (value.startsWith('[') && value.endsWith(']')) {
      try { value = JSON.parse(value); } catch { /* keep as string */ }
    }
    frontmatter[key] = value;
  }

  return { frontmatter, body: match[2] };
}

function buildFrontmatter(data) {
  let fm = '---\n';
  for (const [key, value] of Object.entries(data)) {
    if (Array.isArray(value)) {
      fm += `${key}: ${JSON.stringify(value)}\n`;
    } else {
      fm += `${key}: ${value}\n`;
    }
  }
  fm += '---';
  return fm;
}

// ══════════════════════════════════════════════
// Serve Frontend (Vite dev or built files)
// ══════════════════════════════════════════════

async function startServer() {
  await ensureDirs();

  if (process.env.NODE_ENV === 'production') {
    // Serve built files
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  } else {
    // Use Vite dev server as middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, () => {
    console.log(`\n  🚀 DSA Tracker running at http://localhost:${PORT}\n`);
  });
}

startServer().catch(console.error);
