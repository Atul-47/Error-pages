export class BaseError extends HTMLElement {
  static get observedAttributes() {
    return ['title', 'message', 'accent', 'home-href', 'cta-text'];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue && this.isConnected) {
      this.render();
    }
  }

  connectedCallback() {
    this.render();
  }

  getProps(defaults = {}) {
    return {
      title: this.getAttribute('title') || defaults.title || 'Error',
      message: this.getAttribute('message') || defaults.message || 'Something went wrong.',
      accent: this.getAttribute('accent') || defaults.accent || '#6366f1',
      homeHref: this.getAttribute('home-href') || defaults.homeHref || '/',
      ctaText: this.getAttribute('cta-text') || defaults.ctaText || 'Back to Home'
    };
  }

  bindNavigation(root) {
    root.querySelectorAll('a[href], [data-navigate]').forEach((el) => {
      el.addEventListener('click', (e) => {
        const to = el.getAttribute('href') || el.dataset.navigate || '/';
        const navEvent = new CustomEvent('navigate', {
          detail: { to },
          bubbles: true,
          composed: true,
          cancelable: true
        });
        // If an SPA router calls e.preventDefault(), stop full-page reload
        if (!this.dispatchEvent(navEvent)) {
          e.preventDefault();
        }
      });
    });
  }
}
