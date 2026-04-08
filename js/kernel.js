const Kernel = {
    processes: {},
    pidCounter: 0,
    activeWindow: null,
    zIndex: 100,
    eventBus: {},

    on(event, callback) {
        if (!this.eventBus[event]) this.eventBus[event] = [];
        this.eventBus[event].push(callback);
    },

    emit(event, data) {
        if (this.eventBus[event]) {
            this.eventBus[event].forEach(cb => cb(data));
        }
    },

    createProcess(appName, config = {}) {
        const pid = ++this.pidCounter;
        const process = {
            pid,
            name: appName,
            window: null,
            minimized: false,
            maximized: false
        };
        this.processes[pid] = process;
        return process;
    },

    killProcess(pid) {
        if (this.processes[pid]) {
            const process = this.processes[pid];
            if (process.window) {
                process.window.remove();
            }
            delete this.processes[pid];
            Taskbar.update();
            this.emit('processKilled', { pid, name: process.name });
        }
    },

    createWindow(appName, title, content, config = {}) {
        const process = this.createProcess(appName, config);
        const win = document.createElement('div');
        win.className = 'window';
        win.id = `window-${process.pid}`;
        win.style.zIndex = ++this.zIndex;
        win.style.width = config.width || '600px';
        win.style.height = config.height || '400px';
        win.style.left = `${50 + (process.pid % 5) * 30}px`;
        win.style.top = `${50 + (process.pid % 5) * 30}px`;

        const icon = Apps[appName]?.icon || '';

        win.innerHTML = `
            <div class="window-header">
                <div class="window-title">
                    ${icon}
                    <span>${title}</span>
                </div>
                <div class="window-controls">
                    <button class="window-btn minimize" title="Minimizar"></button>
                    <button class="window-btn maximize" title="Maximizar"></button>
                    <button class="window-btn close" title="Fechar"></button>
                </div>
            </div>
            <div class="window-content">${content}</div>
            <div class="resize-handle"></div>
        `;

        document.getElementById('windows-container').appendChild(win);
        process.window = win;

        this.setupWindowControls(win, process);
        this.setupDraggable(win);
        this.setupResizable(win);

        win.addEventListener('mousedown', () => {
            this.focusWindow(process.pid);
        });

        this.focusWindow(process.pid);
        Taskbar.update();

        this.emit('windowCreated', { pid: process.pid, name: appName });

        return { win, pid: process.pid };
    },

    setupWindowControls(win, process) {
        const closeBtn = win.querySelector('.window-btn.close');
        const minBtn = win.querySelector('.window-btn.minimize');
        const maxBtn = win.querySelector('.window-btn.maximize');

        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.killProcess(process.pid);
        });

        minBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.minimizeWindow(process.pid);
        });

        maxBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleMaximize(process.pid);
        });

        win.querySelector('.window-header').addEventListener('dblclick', () => {
            this.toggleMaximize(process.pid);
        });
    },

    setupDraggable(win) {
        const header = win.querySelector('.window-header');
        let isDragging = false;
        let startX, startY, initialX, initialY;

        header.addEventListener('mousedown', (e) => {
            if (e.target.classList.contains('window-btn')) return;
            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            initialX = win.offsetLeft;
            initialY = win.offsetTop;
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging || win.classList.contains('maximized')) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            win.style.left = `${initialX + dx}px`;
            win.style.top = `${initialY + dy}px`;
        });

        document.addEventListener('mouseup', () => {
            isDragging = false;
        });
    },

    setupResizable(win) {
        const handle = win.querySelector('.resize-handle');
        let isResizing = false;
        let startX, startY, startWidth, startHeight;

        handle.addEventListener('mousedown', (e) => {
            if (win.classList.contains('maximized')) return;
            isResizing = true;
            startX = e.clientX;
            startY = e.clientY;
            startWidth = win.offsetWidth;
            startHeight = win.offsetHeight;
            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (!isResizing) return;
            const newWidth = startWidth + (e.clientX - startX);
            const newHeight = startHeight + (e.clientY - startY);
            win.style.width = `${Math.max(300, newWidth)}px`;
            win.style.height = `${Math.max(200, newHeight)}px`;
        });

        document.addEventListener('mouseup', () => {
            isResizing = false;
        });
    },

    focusWindow(pid) {
        const process = this.processes[pid];
        if (process && process.window) {
            process.window.style.zIndex = ++this.zIndex;
            this.activeWindow = pid;
            Taskbar.setActive(pid);
        }
    },

    minimizeWindow(pid) {
        const process = this.processes[pid];
        if (process) {
            process.minimized = true;
            process.window.classList.add('minimized');
            Taskbar.update();
        }
    },

    restoreWindow(pid) {
        const process = this.processes[pid];
        if (process) {
            process.minimized = false;
            process.window.classList.remove('minimized');
            this.focusWindow(pid);
            Taskbar.update();
        }
    },

    toggleMaximize(pid) {
        const process = this.processes[pid];
        if (process) {
            process.maximized = !process.maximized;
            process.window.classList.toggle('maximized');
        }
    }
};
