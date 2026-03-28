/**
 * Cookie-Banner – neues-altersvorsorgedepot.de
 * DSGVO-konform: Consent vor Affiliate-Tracking
 */

(function () {
  const STORAGE_KEY = 'avd_cookie_consent';
  const CONSENT_VERSION = '1';

  // Bereits entschieden?
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    const consent = JSON.parse(saved);
    if (consent.version === CONSENT_VERSION) {
      applyConsent(consent);
      return;
    }
  }

  // Banner einblenden
  createBanner();

  function createBanner() {
    const banner = document.createElement('div');
    banner.id = 'cookie-banner';
    banner.innerHTML = `
      <div class="cb-inner">
        <div class="cb-text">
          <strong>🍪 Cookies & Datenschutz</strong>
          <p>
            Wir verwenden Cookies, um Affiliate-Empfehlungen zuzuordnen und unsere Inhalte zu verbessern.
            Notwendige Cookies sind immer aktiv.
            <a href="/datenschutz.html" class="cb-link">Datenschutzerklärung</a>
          </p>
        </div>
        <div class="cb-actions">
          <button id="cb-decline" class="cb-btn cb-btn-secondary">Nur notwendige</button>
          <button id="cb-settings" class="cb-btn cb-btn-secondary">Einstellungen</button>
          <button id="cb-accept" class="cb-btn cb-btn-primary">Alle akzeptieren</button>
        </div>
      </div>

      <div id="cb-settings-panel" class="cb-settings-panel" style="display:none;">
        <h4>Cookie-Einstellungen</h4>
        <div class="cb-toggle-row">
          <div>
            <span class="cb-toggle-label">Notwendig</span>
            <span class="cb-toggle-desc">Technischer Betrieb der Website</span>
          </div>
          <div class="cb-toggle cb-toggle-on cb-toggle-disabled">An</div>
        </div>
        <div class="cb-toggle-row">
          <div>
            <span class="cb-toggle-label">Affiliate-Tracking</span>
            <span class="cb-toggle-desc">Zuordnung von Empfehlungsprovisionen (Financeads, AWIN)</span>
          </div>
          <label class="cb-switch">
            <input type="checkbox" id="cb-affiliate-toggle" checked>
            <span class="cb-slider"></span>
          </label>
        </div>
        <div class="cb-settings-actions">
          <button id="cb-save-settings" class="cb-btn cb-btn-primary">Auswahl speichern</button>
        </div>
      </div>
    `;

    document.body.appendChild(banner);
    injectStyles();
    bindEvents(banner);
  }

  function bindEvents(banner) {
    document.getElementById('cb-accept').addEventListener('click', function () {
      saveConsent({ necessary: true, affiliate: true });
      hideBanner(banner);
    });

    document.getElementById('cb-decline').addEventListener('click', function () {
      saveConsent({ necessary: true, affiliate: false });
      hideBanner(banner);
    });

    document.getElementById('cb-settings').addEventListener('click', function () {
      const panel = document.getElementById('cb-settings-panel');
      panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
      this.textContent = panel.style.display === 'none' ? 'Einstellungen' : 'Schließen';
    });

    document.getElementById('cb-save-settings').addEventListener('click', function () {
      const affiliate = document.getElementById('cb-affiliate-toggle').checked;
      saveConsent({ necessary: true, affiliate });
      hideBanner(banner);
    });
  }

  function saveConsent(prefs) {
    const consent = {
      version: CONSENT_VERSION,
      date: new Date().toISOString(),
      necessary: prefs.necessary,
      affiliate: prefs.affiliate
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(consent));
    applyConsent(consent);
  }

  function applyConsent(consent) {
    // Affiliate-Tracking nur bei Einwilligung aktivieren
    if (consent.affiliate) {
      window.avdAffiliateConsent = true;
      document.dispatchEvent(new CustomEvent('avd:affiliate-consent'));
    } else {
      window.avdAffiliateConsent = false;
    }
  }

  function hideBanner(banner) {
    banner.style.transform = 'translateY(120%)';
    banner.style.opacity = '0';
    setTimeout(() => banner.remove(), 400);
  }

  function injectStyles() {
    const style = document.createElement('style');
    style.textContent = `
      #cookie-banner {
        position: fixed;
        bottom: 0; left: 0; right: 0;
        background: #1e2433;
        color: #e5e7eb;
        z-index: 9999;
        box-shadow: 0 -4px 24px rgba(0,0,0,0.3);
        transition: transform 0.4s ease, opacity 0.4s ease;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        font-size: 14px;
      }
      .cb-inner {
        max-width: 1100px;
        margin: 0 auto;
        padding: 18px 24px;
        display: flex;
        align-items: center;
        gap: 24px;
        flex-wrap: wrap;
      }
      .cb-text {
        flex: 1;
        min-width: 260px;
      }
      .cb-text strong {
        display: block;
        font-size: 0.95rem;
        color: #fff;
        margin-bottom: 4px;
      }
      .cb-text p {
        margin: 0;
        font-size: 0.82rem;
        color: #9ca3af;
        line-height: 1.5;
      }
      .cb-link {
        color: #60a5fa;
        text-decoration: underline;
      }
      .cb-actions {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
        align-items: center;
      }
      .cb-btn {
        padding: 9px 18px;
        border-radius: 6px;
        font-size: 0.85rem;
        font-weight: 600;
        cursor: pointer;
        border: none;
        white-space: nowrap;
        transition: all 0.15s;
      }
      .cb-btn-primary {
        background: #1a56db;
        color: #fff;
      }
      .cb-btn-primary:hover { background: #1341b0; }
      .cb-btn-secondary {
        background: #374151;
        color: #d1d5db;
      }
      .cb-btn-secondary:hover { background: #4b5563; color: #fff; }

      /* Settings Panel */
      .cb-settings-panel {
        border-top: 1px solid #374151;
        padding: 20px 24px;
        max-width: 1100px;
        margin: 0 auto;
      }
      .cb-settings-panel h4 {
        font-size: 0.9rem;
        font-weight: 700;
        color: #fff;
        margin-bottom: 14px;
      }
      .cb-toggle-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 10px 0;
        border-bottom: 1px solid #374151;
      }
      .cb-toggle-row:last-of-type { border-bottom: none; }
      .cb-toggle-label {
        font-weight: 600;
        color: #e5e7eb;
        font-size: 0.85rem;
        display: block;
      }
      .cb-toggle-desc {
        font-size: 0.75rem;
        color: #6b7280;
      }
      .cb-toggle {
        font-size: 0.75rem;
        font-weight: 700;
        padding: 3px 10px;
        border-radius: 100px;
      }
      .cb-toggle-on { background: #065f46; color: #6ee7b7; }
      .cb-toggle-disabled { opacity: 0.7; }

      /* Toggle Switch */
      .cb-switch {
        position: relative;
        display: inline-block;
        width: 44px;
        height: 24px;
        flex-shrink: 0;
      }
      .cb-switch input { opacity: 0; width: 0; height: 0; }
      .cb-slider {
        position: absolute;
        cursor: pointer;
        inset: 0;
        background: #4b5563;
        border-radius: 24px;
        transition: 0.3s;
      }
      .cb-slider:before {
        content: '';
        position: absolute;
        height: 18px; width: 18px;
        left: 3px; bottom: 3px;
        background: #fff;
        border-radius: 50%;
        transition: 0.3s;
      }
      .cb-switch input:checked + .cb-slider { background: #1a56db; }
      .cb-switch input:checked + .cb-slider:before { transform: translateX(20px); }

      .cb-settings-actions {
        margin-top: 14px;
        text-align: right;
      }

      @media (max-width: 600px) {
        .cb-inner { flex-direction: column; align-items: flex-start; gap: 14px; padding: 16px; }
        .cb-actions { width: 100%; }
        .cb-btn { flex: 1; text-align: center; }
      }
    `;
    document.head.appendChild(style);
  }
})();
