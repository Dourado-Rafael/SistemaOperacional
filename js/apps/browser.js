const BrowserApp = {
    create() {
        const content = `
            <div class="app-browser">
                <div class="browser-toolbar">
                    <button class="browser-back">←</button>
                    <button class="browser-forward">→</button>
                    <button class="browser-refresh">↻</button>
                    <button class="browser-go">→</button>
                    <input type="text" class="browser-url" placeholder="Digite uma URL..." value="https://www.wikipedia.org">
                </div>
                <iframe class="browser-frame" sandbox="allow-scripts allow-same-origin allow-forms"></iframe>
            </div>
        `;

        const { win, pid } = Kernel.createWindow('browser', 'Navegador', content, {
            width: '900px',
            height: '600px'
        });

        const urlInput = win.querySelector('.browser-url');
        const frame = win.querySelector('.browser-frame');
        const backBtn = win.querySelector('.browser-back');
        const forwardBtn = win.querySelector('.browser-forward');
        const refreshBtn = win.querySelector('.browser-refresh');
        const goBtn = win.querySelector('.browser-go');

        const history = [];
        let historyIndex = -1;

        const navigate = (url) => {
            let finalUrl = url;
            if (!url.startsWith('http://') && !url.startsWith('https://')) {
                finalUrl = 'https://' + url;
            }

            frame.src = finalUrl;
            urlInput.value = finalUrl;

            historyIndex++;
            history[historyIndex] = finalUrl;
            history.length = historyIndex + 1;

            win.querySelector('.window-title span').textContent = `Navegador - ${new URL(finalUrl).hostname}`;
        };

        goBtn.addEventListener('click', () => {
            navigate(urlInput.value);
        });

        urlInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                navigate(urlInput.value);
            }
        });

        backBtn.addEventListener('click', () => {
            if (historyIndex > 0) {
                historyIndex--;
                frame.src = history[historyIndex];
                urlInput.value = history[historyIndex];
            }
        });

        forwardBtn.addEventListener('click', () => {
            if (historyIndex < history.length - 1) {
                historyIndex++;
                frame.src = history[historyIndex];
                urlInput.value = history[historyIndex];
            }
        });

        refreshBtn.addEventListener('click', () => {
            frame.src = frame.src;
        });

        frame.addEventListener('load', () => {
            try {
                const title = frame.contentDocument?.title;
                if (title) {
                    win.querySelector('.window-title span').textContent = `Navegador - ${title}`;
                }
            } catch (e) {}
        });

        setTimeout(() => navigate('https://www.wikipedia.org'), 100);

        return win;
    }
};
