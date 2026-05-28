/**
 * SPA Router — Hash-based routing with View Transitions API support
 */

export class Router {
  constructor() {
    this.routes = new Map();
    this.currentRoute = null;
    this.onNavigate = null;
    window.addEventListener('hashchange', () => this._handleRoute());
  }

  /** Register a route pattern with its handler */
  add(pattern, handler) {
    this.routes.set(pattern, handler);
    return this;
  }

  /** Parse route params from a pattern like /pattern/:slug */
  _matchRoute(hash) {
    const path = hash.replace('#', '') || '/';

    for (const [pattern, handler] of this.routes) {
      const patternParts = pattern.split('/');
      const pathParts = path.split('/');

      if (patternParts.length !== pathParts.length) continue;

      const params = {};
      let match = true;

      for (let i = 0; i < patternParts.length; i++) {
        if (patternParts[i].startsWith(':')) {
          params[patternParts[i].slice(1)] = decodeURIComponent(pathParts[i]);
        } else if (patternParts[i] !== pathParts[i]) {
          match = false;
          break;
        }
      }

      if (match) return { handler, params };
    }
    return null;
  }

  /** Handle route change with optional View Transition */
  async _handleRoute() {
    const hash = window.location.hash || '#/';
    const match = this._matchRoute(hash);

    if (!match) {
      window.location.hash = '#/';
      return;
    }

    this.currentRoute = hash;

    const container = document.getElementById('app-content');
    const backBtn = document.getElementById('nav-back');

    // Show/hide back button based on route depth
    if (backBtn) {
      backBtn.style.display = hash === '#/' ? 'none' : 'inline-flex';
    }

    // Use View Transitions API if available
    if (document.startViewTransition) {
      document.startViewTransition(async () => {
        container.innerHTML = '';
        await match.handler(container, match.params);
      });
    } else {
      container.innerHTML = '';
      await match.handler(container, match.params);
    }

    // Scroll to top on route change
    window.scrollTo(0, 0);

    if (this.onNavigate) {
      this.onNavigate(hash, match.params);
    }
  }

  /** Start the router */
  start() {
    this._handleRoute();
  }

  /** Navigate programmatically */
  navigate(path) {
    window.location.hash = path;
  }
}
