const FileManagerApp = {
    create() {
        const content = `
            <div class="app-filemanager">
                <div class="fm-toolbar">
                    <button class="fm-back">← Voltar</button>
                    <button class="fm-home">🏠 Home</button>
                    <input type="text" class="fm-path" readonly>
                    <button class="fm-new-folder">📁 Nova Pasta</button>
                    <button class="fm-new-file">📄 Novo Arquivo</button>
                </div>
                <div class="fm-content"></div>
            </div>
        `;

        const { win, pid } = Kernel.createWindow('filemanager', 'Arquivos', content, {
            width: '800px',
            height: '500px'
        });

        const pathInput = win.querySelector('.fm-path');
        const contentArea = win.querySelector('.fm-content');
        const backBtn = win.querySelector('.fm-back');
        const homeBtn = win.querySelector('.fm-home');
        const newFolderBtn = win.querySelector('.fm-new-folder');
        const newFileBtn = win.querySelector('.fm-new-file');

        let currentPath = ['root', 'Desktop'];

        const render = () => {
            const originalPath = [...FileSystem.currentPath];
            FileSystem.currentPath = currentPath;
            pathInput.value = '/' + currentPath.slice(1).join('/');

            const items = FileSystem.list();
            contentArea.innerHTML = '';

            if (items.length === 0) {
                contentArea.innerHTML = '<div style="padding: 20px; color: var(--text-secondary);">Pasta vazia</div>';
            }

            items.forEach(item => {
                const el = document.createElement('div');
                el.className = 'fm-item';
                el.innerHTML = `
                    ${item.type === 'folder' 
                        ? '<svg viewBox="0 0 24 24"><path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-4z"/></svg>'
                        : '<svg viewBox="0 0 24 24"><path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm4 18H6V4h7v5h5v11z"/></svg>'
                    }
                    <span>${item.name}</span>
                `;

                el.addEventListener('dblclick', () => {
                    if (item.type === 'folder') {
                        currentPath.push(item.name);
                        render();
                    } else {
                        Apps.notepad.create();
                        setTimeout(() => {
                            const lastWin = Object.values(Kernel.processes).pop();
                            if (lastWin) {
                                const textarea = lastWin.window.querySelector('.notepad-textarea');
                                const content = FileSystem.read(item.name);
                                if (content && textarea) {
                                    textarea.value = content;
                                }
                            }
                        }, 100);
                    }
                });

                el.addEventListener('click', (e) => {
                    e.stopPropagation();
                    contentArea.querySelectorAll('.fm-item').forEach(i => i.classList.remove('selected'));
                    el.classList.add('selected');
                });

                el.addEventListener('contextmenu', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const menu = document.getElementById('context-menu');
                    menu.innerHTML = `
                        <div class="context-item" data-action="open">Abrir</div>
                        <div class="context-item" data-action="rename">Renomear</div>
                        <div class="context-item" data-action="delete" style="color: var(--accent);">Excluir</div>
                    `;
                    menu.style.left = `${e.clientX}px`;
                    menu.style.top = `${e.clientY}px`;
                    menu.classList.remove('hidden');

                    menu.querySelectorAll('.context-item').forEach(mi => {
                        mi.addEventListener('click', () => {
                            menu.classList.add('hidden');
                            const action = mi.dataset.action;

                            if (action === 'open') {
                                if (item.type === 'folder') {
                                    currentPath.push(item.name);
                                    render();
                                }
                            } else if (action === 'rename') {
                                const newName = prompt('Novo nome:', item.name);
                                if (newName && newName !== item.name) {
                                    const content = item.type === 'file' ? FileSystem.read(item.name) : null;
                                    FileSystem.remove(item.name);
                                    if (item.type === 'folder') {
                                        FileSystem.mkdir(newName);
                                    } else {
                                        FileSystem.touch(newName, content || '');
                                    }
                                    render();
                                }
                            } else if (action === 'delete') {
                                if (confirm(`Excluir "${item.name}"?`)) {
                                    FileSystem.remove(item.name);
                                    render();
                                }
                            }
                        });
                    });
                });

                contentArea.appendChild(el);
            });

            FileSystem.currentPath = originalPath;
        };

        backBtn.addEventListener('click', () => {
            if (currentPath.length > 1) {
                currentPath.pop();
                render();
            }
        });

        homeBtn.addEventListener('click', () => {
            currentPath = ['root', 'Desktop'];
            render();
        });

        newFolderBtn.addEventListener('click', () => {
            const name = prompt('Nome da pasta:');
            if (name) {
                const originalPath = [...FileSystem.currentPath];
                FileSystem.currentPath = currentPath;
                FileSystem.mkdir(name);
                FileSystem.currentPath = originalPath;
                render();
            }
        });

        newFileBtn.addEventListener('click', () => {
            const name = prompt('Nome do arquivo:');
            if (name) {
                const originalPath = [...FileSystem.currentPath];
                FileSystem.currentPath = currentPath;
                FileSystem.touch(name, '');
                FileSystem.currentPath = originalPath;
                render();
            }
        });

        contentArea.addEventListener('click', () => {
            contentArea.querySelectorAll('.fm-item').forEach(i => i.classList.remove('selected'));
        });

        render();
        return win;
    }
};
