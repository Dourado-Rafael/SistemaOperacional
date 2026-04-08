const FileSystem = {
    root: {
        type: 'folder',
        name: 'root',
        children: {
            'Desktop': { type: 'folder', name: 'Desktop', children: {} },
            'Documentos': { 
                type: 'folder', 
                name: 'Documentos', 
                children: {
                    'notas.txt': { type: 'file', name: 'notas.txt', content: 'Minhas notas pessoais...' },
                    'todo.txt': { type: 'file', name: 'todo.txt', content: '1. Aprender WebOS\n2. Criar apps\n3. Dominaer o mundo' }
                } 
            },
            'Downloads': { type: 'folder', name: 'Downloads', children: {} },
            'Imagens': { type: 'folder', name: 'Imagens', children: {} },
            'Música': { type: 'folder', name: 'Música', children: {} },
            'Vídeos': { type: 'folder', name: 'Vídeos', children: {} },
            'sistema': {
                type: 'folder',
                name: 'sistema',
                children: {
                    'readme.txt': { type: 'file', name: 'readme.txt', content: 'Bem-vindo ao WebOS!\n\nEste é um sistema operacional simulado.\n\nComandos disponíveis no terminal:\n- ls: lista arquivos\n- cd: muda diretório\n- mkdir: cria pasta\n- rm: remove arquivo/pasta\n- cat: mostra conteúdo\n- echo: escreve texto\n- clear: limpa tela\n- pwd: mostra caminho atual\n- whoami: mostra usuário' }
                }
            }
        }
    },

    currentPath: ['root'],

    init() {
        const saved = localStorage.getItem('webos-filesystem');
        if (saved) {
            try {
                this.root = JSON.parse(saved);
            } catch (e) {
                console.log('Filesystem reset');
            }
        }
    },

    save() {
        localStorage.setItem('webos-filesystem', JSON.stringify(this.root));
    },

    resolvePath(pathArray) {
        let current = this.root;
        for (let i = 1; i < pathArray.length; i++) {
            const segment = pathArray[i];
            if (current.children && current.children[segment]) {
                current = current.children[segment];
            } else {
                return null;
            }
        }
        return current;
    },

    getCurrentFolder() {
        return this.resolvePath(this.currentPath);
    },

    list(path = null) {
        const folder = path ? this.resolvePath(path) : this.getCurrentFolder();
        if (!folder || folder.type !== 'folder') return [];
        return Object.values(folder.children || {});
    },

    changeDir(folderName) {
        if (folderName === '..') {
            if (this.currentPath.length > 1) {
                this.currentPath.pop();
            }
            return true;
        }

        const folder = this.getCurrentFolder();
        if (folder.children && folder.children[folderName] && folder.children[folderName].type === 'folder') {
            this.currentPath.push(folderName);
            return true;
        }
        return false;
    },

    mkdir(name) {
        const folder = this.getCurrentFolder();
        if (folder && folder.type === 'folder') {
            folder.children[name] = { type: 'folder', name: name, children: {} };
            this.save();
            return true;
        }
        return false;
    },

    touch(name, content = '') {
        const folder = this.getCurrentFolder();
        if (folder && folder.type === 'folder') {
            folder.children[name] = { type: 'file', name: name, content: content };
            this.save();
            return true;
        }
        return false;
    },

    write(name, content) {
        const folder = this.getCurrentFolder();
        if (folder && folder.children && folder.children[name]) {
            folder.children[name].content = content;
            this.save();
            return true;
        }
        return false;
    },

    read(name) {
        const folder = this.getCurrentFolder();
        if (folder && folder.children && folder.children[name]) {
            return folder.children[name].content;
        }
        return null;
    },

    remove(name) {
        const folder = this.getCurrentFolder();
        if (folder && folder.children && folder.children[name]) {
            delete folder.children[name];
            this.save();
            return true;
        }
        return false;
    },

    exists(name) {
        const folder = this.getCurrentFolder();
        return folder && folder.children && folder.children[name];
    },

    getPathString() {
        return '/' + this.currentPath.slice(1).join('/');
    },

    navigateTo(pathStr) {
        if (pathStr === '/') {
            this.currentPath = ['root'];
            return true;
        }

        const parts = pathStr.split('/').filter(p => p);
        const newPath = ['root', ...parts];
        const target = this.resolvePath(newPath);
        if (target) {
            this.currentPath = newPath;
            return true;
        }
        return false;
    }
};
