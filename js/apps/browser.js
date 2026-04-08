const BrowserApp = {
  create() {
    const content = `
<div class="app-browser">
<div class="browser-toolbar">
<button class="browser-back" title="Voltar">←</button>
<button class="browser-forward" title="Avançar">→</button>
<button class="browser-refresh" title="Atualizar">↻</button>
<input type="text" class="browser-url" placeholder="Digite uma URL ou termo de busca..." value="https://www.wikipedia.org">
<button class="browser-go" title="Ir">→</button>
<span class="browser-status"></span>
</div>
<div class="browser-content">
<iframe class="browser-frame" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"></iframe>
<div class="browser-loading" style="display:none;">
<div class="browser-spinner"></div>
<span>Carregando...</span>
</div>
<div class="browser-error" style="display:none;">
<p>⚠️ Este site não pode ser exibido diretamente.</p>
<p style="font-size:12px;color:#888;">Sites como Google bloqueiam exibição em iframes por segurança.</p>
<div class="browser-error-actions">
<button class="browser-open-new">🔗 Abrir em nova aba</button>
</div>
</div>
</div>
</div>
`;

    const { win, pid } = Kernel.createWindow('browser', 'Navegador', content, {
      width: '950px',
      height: '650px'
    });

    const urlInput = win.querySelector('.browser-url');
    const frame = win.querySelector('.browser-frame');
    const backBtn = win.querySelector('.browser-back');
    const forwardBtn = win.querySelector('.browser-forward');
    const refreshBtn = win.querySelector('.browser-refresh');
    const goBtn = win.querySelector('.browser-go');
    const statusEl = win.querySelector('.browser-status');
    const loadingEl = win.querySelector('.browser-loading');
    const errorEl = win.querySelector('.browser-error');
    const openNewBtn = win.querySelector('.browser-open-new');

    const history = [];
    let historyIndex = -1;
    let currentUrl = '';

    const showLoading = (show) => {
      loadingEl.style.display = show ? 'flex' : 'none';
      frame.style.display = show ? 'none' : 'block';
    };

    const showError = (show) => {
      errorEl.style.display = show ? 'flex' : 'none';
      frame.style.display = show ? 'none' : 'block';
    };

    const updateButtons = () => {
      backBtn.disabled = historyIndex <= 0;
      forwardBtn.disabled = historyIndex >= history.length - 1;
      backBtn.style.opacity = backBtn.disabled ? '0.5' : '1';
      forwardBtn.style.opacity = forwardBtn.disabled ? '0.5' : '1';
    };

    const needsError = (url) => {
      const blockedDomains = [
        'google.com', 'youtube.com', 'facebook.com', 'twitter.com', 'x.com',
        'instagram.com', 'github.com', 'stackoverflow.com', 'reddit.com',
        'linkedin.com', 'amazon.com', 'netflix.com', 'microsoft.com', 'apple.com'
      ];
      try {
        const hostname = new URL(url).hostname.replace('www.', '');
        return blockedDomains.some(d => hostname === d || hostname.endsWith('.' + d));
      } catch { return false; }
    };

    const navigate = (url) => {
      let finalUrl = url.trim();
      if (!finalUrl) return;

      if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://')) {
        if (finalUrl.includes('.') && !finalUrl.includes(' ')) {
          finalUrl = 'https://' + finalUrl;
        } else {
          finalUrl = `https://duckduckgo.com/?q=${encodeURIComponent(finalUrl)}`;
        }
      }

      currentUrl = finalUrl;
      showLoading(true);
      showError(false);
      urlInput.value = finalUrl;

      historyIndex++;
      history[historyIndex] = finalUrl;
      history.length = historyIndex + 1;

      updateButtons();

      try {
        const hostname = new URL(finalUrl).hostname;
        win.querySelector('.window-title span').textContent = `Navegador - ${hostname}`;
      } catch (e) {
        win.querySelector('.window-title span').textContent = 'Navegador';
      }

      if (needsError(finalUrl)) {
        setTimeout(() => showError(true), 500);
      } else {
        frame.src = finalUrl;
      }
    };

    goBtn.addEventListener('click', () => navigate(urlInput.value));

    urlInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        navigate(urlInput.value);
      }
    });

    backBtn.addEventListener('click', () => {
      if (historyIndex > 0) {
        historyIndex--;
        navigate(history[historyIndex]);
      }
    });

    forwardBtn.addEventListener('click', () => {
      if (historyIndex < history.length - 1) {
        historyIndex++;
        navigate(history[historyIndex]);
      }
    });

    refreshBtn.addEventListener('click', () => {
      if (currentUrl) {
        navigate(currentUrl);
      }
    });

    openNewBtn.addEventListener('click', () => {
      if (currentUrl) {
        window.open(currentUrl, '_blank');
      }
    });

    frame.addEventListener('load', () => {
      showLoading(false);
      try {
        const doc = frame.contentDocument;
        if (doc && doc.title) {
          win.querySelector('.window-title span').textContent = `Navegador - ${doc.title}`;
        }
      } catch (e) {}
    });

    frame.addEventListener('error', () => {
      showLoading(false);
      showError(true);
    });

    setTimeout(() => navigate('https://www.wikipedia.org'), 100);

    return win;
  }
};
