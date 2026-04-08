const NotepadApp = {
    create() {
        const content = `
            <div class="app-notepad">
                <div class="notepad-toolbar">
                    <button class="notepad-new">Novo</button>
                    <button class="notepad-open">Abrir</button>
                    <button class="notepad-save">Salvar</button>
                </div>
                <textarea class="notepad-textarea" placeholder="Digite aqui..."></textarea>
            </div>
        `;

        const { win, pid } = Kernel.createWindow('notepad', 'Bloco de Notas', content, {
            width: '650px',
            height: '500px'
        });

        const textarea = win.querySelector('.notepad-textarea');
        const newBtn = win.querySelector('.notepad-new');
        const openBtn = win.querySelector('.notepad-open');
        const saveBtn = win.querySelector('.notepad-save');

        let currentFile = null;

        newBtn.addEventListener('click', () => {
            if (textarea.value && !confirm('Descartar alterações?')) return;
            textarea.value = '';
            currentFile = null;
            win.querySelector('.window-title span').textContent = 'Bloco de Notas - Sem título';
        });

        openBtn.addEventListener('click', () => {
            const fileName = prompt('Nome do arquivo (caminho completo a partir de /):');
            if (!fileName) return;

            const pathParts = fileName.split('/').filter(p => p);
            const fileNameOnly = pathParts.pop();
            
            const originalPath = [...FileSystem.currentPath];
            FileSystem.currentPath = ['root'];
            
            pathParts.forEach(part => {
                FileSystem.changeDir(part);
            });

            const content = FileSystem.read(fileNameOnly);
            FileSystem.currentPath = originalPath;

            if (content !== null) {
                textarea.value = content;
                currentFile = fileName;
                win.querySelector('.window-title span').textContent = `Bloco de Notas - ${fileName}`;
            } else {
                alert('Arquivo não encontrado');
            }
        });

        saveBtn.addEventListener('click', () => {
            const fileName = currentFile || prompt('Nome do arquivo:');
            if (!fileName) return;

            const pathParts = fileName.split('/').filter(p => p);
            const fileNameOnly = pathParts.pop();
            
            const originalPath = [...FileSystem.currentPath];
            FileSystem.currentPath = ['root'];
            
            pathParts.forEach(part => {
                if (!FileSystem.exists(part)) {
                    FileSystem.mkdir(part);
                }
                FileSystem.changeDir(part);
            });

            if (FileSystem.exists(fileNameOnly)) {
                FileSystem.write(fileNameOnly, textarea.value);
            } else {
                FileSystem.touch(fileNameOnly, textarea.value);
            }

            FileSystem.currentPath = originalPath;
            currentFile = fileName;
            win.querySelector('.window-title span').textContent = `Bloco de Notas - ${fileName}`;
            alert('Arquivo salvo!');
        });

        return win;
    }
};
