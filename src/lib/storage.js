/**
 * LocalStorage helpers — Draft caching and UI state
 */

const PREFIX = 'dsa-tracker:';

export const storage = {
  /** Get a value from localStorage */
  get(key) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  /** Set a value in localStorage */
  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      // Storage full — silently fail
    }
  },

  /** Remove a key */
  remove(key) {
    localStorage.removeItem(PREFIX + key);
  },

  /** Save editor draft */
  saveDraft(patternSlug, noteId, content) {
    this.set(`draft:${patternSlug}:${noteId}`, {
      content,
      timestamp: Date.now(),
    });
  },

  /** Get editor draft */
  getDraft(patternSlug, noteId) {
    return this.get(`draft:${patternSlug}:${noteId}`);
  },

  /** Clear editor draft */
  clearDraft(patternSlug, noteId) {
    this.remove(`draft:${patternSlug}:${noteId}`);
  },

  /** Save card expanded state */
  setCardOpen(index, open) {
    const state = this.get('cardStates') || {};
    state[index] = open;
    this.set('cardStates', state);
  },

  /** Get card expanded states */
  getCardStates() {
    return this.get('cardStates') || {};
  },
};
