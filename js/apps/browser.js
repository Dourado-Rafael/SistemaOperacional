const BrowserApp = {
  create() {
    const content = `
<div class="app-browser">
<div class="browser-toolbar">
<button class="browser-back" title="Voltar">←</button>
<button class="browser-forward" title="Avançar">→</button>
<button class="browser-refresh" title="Atualizar">↻</button>
<input type="text" class="browser-url" placeholder="Digite uma URL ou termo de busca..." value="https://html.duckduckgo.com/html/">
<button class="browser-go" title="Ir">→</button>
<span class="browser-status"></span>
</div>
<div class="browser-content">
<iframe class="browser-frame" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"></iframe>
<div class="browser-loading" style="display:none;">
<div class="browser-spinner"></div>
<span>Carregando...</span>
</div>
<div class="browser-offline" style="display:none;">
<p>🔌 Backend offline</p>
<p style="font-size:12px;color:#888;">Para navegar em sites como Google, inicie o servidor proxy:</p>
<div class="browser-offline-instructions">
<code>cd server && npm install && npm start</code>
</div>
<p style="font-size:11px;margin-top:10px;">Ou use sites que permitem iframe (Wikipedia, DuckDuckGo)</p>
</div>
<div class="browser-error" style="display:none;">
<p>⚠️ Erro ao carregar página</p>
<p class="browser-error-details" style="font-size:12px;color:#888;"></p>
<div class="browser-error-actions">
<button class="browser-open-new">🔗 Abrir em nova aba</button>
<button class="browser-retry">🔄 Tentar novamente</button>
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
    const offlineEl = win.querySelector('.browser-offline');
    const errorEl = win.querySelector('.browser-error');
    const openNewBtn = win.querySelector('.browser-open-new');
    const retryBtn = win.querySelector('.browser-retry');

    const history = [];
    let historyIndex = -1;
    let currentUrl = '';
    let backendOnline = false;
    const BACKEND_URL = 'http://localhost:3000';

    const showLoading = (show) => {
      loadingEl.style.display = show ? 'flex' : 'none';
      frame.style.display = show ? 'none' : 'block';
    };

    const showOffline = (show) => {
      offlineEl.style.display = show ? 'flex' : 'none';
      frame.style.display = show ? 'none' : 'block';
    };

    const showError = (show, message = '') => {
      errorEl.style.display = show ? 'flex' : 'none';
      frame.style.display = show ? 'none' : 'block';
      if (message) {
        win.querySelector('.browser-error-details').textContent = message;
      }
    };

    const hideAll = () => {
      showLoading(false);
      showOffline(false);
      showError(false);
      frame.style.display = 'block';
    };

    const updateButtons = () => {
      backBtn.disabled = historyIndex <= 0;
      forwardBtn.disabled = historyIndex >= history.length - 1;
      backBtn.style.opacity = backBtn.disabled ? '0.5' : '1';
      forwardBtn.style.opacity = forwardBtn.disabled ? '0.5' : '1';
    };

    const updateStatus = () => {
      if (backendOnline) {
        statusEl.textContent = '🟢 Proxy ativo';
        statusEl.style.color = '#27ca40';
      } else {
        statusEl.textContent = '🔴 Proxy offline';
        statusEl.style.color = '#e94560';
      }
    };

    const checkBackend = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/health`, {
          method: 'GET',
          mode: 'cors',
          signal: AbortSignal.timeout(2000)
        });
        backendOnline = response.ok;
      } catch (e) {
        backendOnline = false;
      }
      updateStatus();
      return backendOnline;
    };

    const navigate = async (url) => {
      let finalUrl = url.trim();
      if (!finalUrl) return;

      if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://')) {
        if (finalUrl.includes('.') && !finalUrl.includes(' ')) {
          finalUrl = 'https://' + finalUrl;
        } else {
          finalUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(finalUrl)}`;
        }
      }

      if (finalUrl.includes('google.com/search')) {
        const urlObj = new URL(finalUrl);
        const query = urlObj.searchParams.get('q') || '';
        finalUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
      }

      if (finalUrl.includes('duckduckgo.com/') && !finalUrl.includes('html.duckduckgo.com')) {
        const urlObj = new URL(finalUrl);
        const query = urlObj.searchParams.get('q') || '';
        finalUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
      }

      currentUrl = finalUrl;
      showLoading(true);
      showOffline(false);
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

      if (backendOnline) {
        frame.src = `${BACKEND_URL}/proxy?url=${encodeURIComponent(finalUrl)}`;
      } else {
        const isOnline = await checkBackend();
        if (isOnline) {
          frame.src = `${BACKEND_URL}/proxy?url=${encodeURIComponent(finalUrl)}`;
        } else {
          showLoading(false);
          showOffline(true);
        }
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

    retryBtn.addEventListener('click', () => {
      if (currentUrl) {
        navigate(currentUrl);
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

    frame.addEventListener('error', (e) => {
      showLoading(false);
      showError(true, 'Falha ao carregar a página');
    });

    checkBackend().then(() => {
      setTimeout(() => navigate('https://html.duckduckgo.com/html/'), 100);
    });

    return win;
  }
};
