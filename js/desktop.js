const Apps = {
    terminal: {
        name: 'Terminal',
        icon: `<svg viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V8h16v10zm-9-6l-4 4h3v2h4v-2h3l-4-4z"/></svg>`,
        create: function() { return TerminalApp.create(); }
    },
    notepad: {
        name: 'Bloco de Notas',
        icon: `<svg viewBox="0 0 24 24"><path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm4 18H6V4h7v5h5v11z"/></svg>`,
        create: function() { return NotepadApp.create(); }
    },
    calculator: {
        name: 'Calculadora',
        icon: `<svg viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zM6.25 7.72h5v1.5h-5zM13 15.75h5v1.5h-5zM13 13.25h5v1.5h-5zM8 18h1.5v-2h2v-1.5h-2v-2H8v2H6V16h2zM14.09 10.95l1.41-1.41 1.41 1.41 1.06-1.06-1.41-1.42 1.41-1.41L16.91 6l-1.41 1.41L14.09 6l-1.06 1.06 1.41 1.41-1.41 1.42z"/></svg>`,
        create: function() { return CalculatorApp.create(); }
    },
    filemanager: {
        name: 'Arquivos',
        icon: `<svg viewBox="0 0 24 24"><path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-4z"/></svg>`,
        create: function() { return FileManagerApp.create(); }
    },
    browser: {
        name: 'Navegador',
        icon: `<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>`,
        create: function() { return BrowserApp.create(); }
    }
};

const Desktop = {
    icons: [
        { app: 'terminal', x: 0, y: 0 },
        { app: 'notepad', x: 0, y: 1 },
        { app: 'calculator', x: 0, y: 2 },
        { app: 'filemanager', x: 0, y: 3 },
        { app: 'browser', x: 0, y: 4 }
    ],

    init() {
        this.render();
        this.setupContextMenu();
    },

    render() {
        const container = document.getElementById('desktop-icons');
        container.innerHTML = '';

        this.icons.forEach(iconData => {
            const app = Apps[iconData.app];
            if (!app) return;

            const icon = document.createElement('div');
            icon.className = 'desktop-icon';
            icon.innerHTML = `
                ${app.icon}
                <span>${app.name}</span>
            `;

            icon.addEventListener('dblclick', () => {
                app.create();
            });

            icon.addEventListener('click', (e) => {
                document.querySelectorAll('.desktop-icon').forEach(i => i.classList.remove('selected'));
                icon.classList.add('selected');
            });

            container.appendChild(icon);
        });
    },

    setupContextMenu() {
        const desktop = document.getElementById('desktop');

        desktop.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            const menu = document.getElementById('context-menu');
            menu.innerHTML = `
                <div class="context-item" data-action="refresh">Atualizar</div>
                <div class="context-item" data-action="new-folder">Nova Pasta</div>
                <div class="context-item" data-action="new-file">Novo Arquivo</div>
                <div class="context-item" data-action="terminal">Abrir Terminal</div>
            `;
            menu.style.left = `${e.clientX}px`;
            menu.style.top = `${e.clientY}px`;
            menu.classList.remove('hidden');

            menu.querySelectorAll('.context-item').forEach(item => {
                item.addEventListener('click', () => {
                    menu.classList.add('hidden');
                    this.handleContextAction(item.dataset.action);
                });
            });
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('#context-menu')) {
                document.getElementById('context-menu').classList.add('hidden');
            }
        });
    },

    handleContextAction(action) {
        switch(action) {
            case 'refresh':
                location.reload();
                break;
            case 'new-folder':
                const folderName = prompt('Nome da pasta:');
                if (folderName) {
                    FileSystem.changeDir('Desktop');
                    FileSystem.mkdir(folderName);
                    FileSystem.currentPath = ['root'];
                }
                break;
            case 'new-file':
                const fileName = prompt('Nome do arquivo:');
                if (fileName) {
                    FileSystem.changeDir('Desktop');
                    FileSystem.touch(fileName, '');
                    FileSystem.currentPath = ['root'];
                }
                break;
            case 'terminal':
                Apps.terminal.create();
                break;
        }
    }
};
