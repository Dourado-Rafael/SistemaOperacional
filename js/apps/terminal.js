const TerminalApp = {
    history: [],
    historyIndex: -1,

    create() {
        const content = `
            <div class="app-terminal">
                <div class="terminal-output" id="terminal-output-${Date.now()}"></div>
                <div class="terminal-input-line">
                    <span class="terminal-prompt">${this.getPrompt()}</span>
                    <input type="text" class="terminal-input" autofocus>
                </div>
            </div>
        `;

        const { win, pid } = Kernel.createWindow('terminal', 'Terminal', content, {
            width: '700px',
            height: '450px'
        });

        const input = win.querySelector('.terminal-input');
        const output = win.querySelector('.terminal-output');

        this.printWelcome(output);

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const cmd = input.value.trim();
                input.value = '';

                if (cmd) {
                    this.history.push(cmd);
                    this.historyIndex = this.history.length;
                    this.executeCommand(cmd, output);
                }
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (this.historyIndex > 0) {
                    this.historyIndex--;
                    input.value = this.history[this.historyIndex];
                }
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (this.historyIndex < this.history.length - 1) {
                    this.historyIndex++;
                    input.value = this.history[this.historyIndex];
                } else {
                    this.historyIndex = this.history.length;
                    input.value = '';
                }
            }
        });

        input.focus();

        win.querySelector('.terminal-input-line').addEventListener('click', () => {
            input.focus();
        });

        return win;
    },

    getPrompt() {
        return `<span class="terminal-prompt">user@webos</span>:<span class="terminal-path">${FileSystem.getPathString()}</span>$ `;
    },

    printWelcome(output) {
        this.print(output, 'WebOS Terminal v1.0\nDigite "help" para ver os comandos disponíveis.\n', 'terminal-output-text');
    },

    print(output, text, className = '') {
        const line = document.createElement('div');
        line.className = `terminal-line ${className}`;
        line.innerHTML = text;
        output.appendChild(line);
        output.scrollTop = output.scrollHeight;
    },

    executeCommand(cmd, output) {
        const parts = cmd.split(' ');
        const command = parts[0].toLowerCase();
        const args = parts.slice(1).join(' ');

        this.print(output, `${this.getPrompt()}<span class="terminal-command">${cmd}</span>`);

        switch (command) {
            case 'help':
                this.print(output, `
Comandos disponíveis:
  ls          - Lista arquivos e pastas
  cd [pasta]  - Navega para pasta (use '..' para voltar)
  pwd         - Mostra caminho atual
  mkdir [nome]- Cria uma pasta
  touch [nome]- Cria um arquivo
  rm [nome]   - Remove arquivo ou pasta
  cat [arquivo]- Mostra conteúdo do arquivo
  echo [texto]- Mostra texto
  clear       - Limpa a tela
  whoami      - Mostra usuário atual
  date        - Mostra data e hora
  neofetch    - Informações do sistema
`, 'terminal-output-text');
                break;

            case 'ls':
                const items = FileSystem.list();
                if (items.length === 0) {
                    this.print(output, '(vazio)', 'terminal-output-text');
                } else {
                    items.forEach(item => {
                        const color = item.type === 'folder' ? 'color: #3498db;' : 'color: #a0a0a0;';
                        this.print(output, `<span style="${color}">${item.type === 'folder' ? '📁' : '📄'} ${item.name}</span>`);
                    });
                }
                break;

            case 'cd':
                if (!args) {
                    FileSystem.currentPath = ['root'];
                } else if (FileSystem.changeDir(args)) {
                } else {
                    this.print(output, `cd: não encontrado: ${args}`, 'terminal-error');
                }
                break;

            case 'pwd':
                this.print(output, FileSystem.getPathString(), 'terminal-output-text');
                break;

            case 'mkdir':
                if (!args) {
                    this.print(output, 'mkdir: falta nome da pasta', 'terminal-error');
                } else if (FileSystem.mkdir(args)) {
                    this.print(output, `Pasta '${args}' criada`, 'terminal-output-text');
                } else {
                    this.print(output, `mkdir: erro ao criar pasta`, 'terminal-error');
                }
                break;

            case 'touch':
                if (!args) {
                    this.print(output, 'touch: falta nome do arquivo', 'terminal-error');
                } else if (FileSystem.touch(args)) {
                    this.print(output, `Arquivo '${args}' criado`, 'terminal-output-text');
                } else {
                    this.print(output, `touch: erro ao criar arquivo`, 'terminal-error');
                }
                break;

            case 'rm':
                if (!args) {
                    this.print(output, 'rm: falta nome', 'terminal-error');
                } else if (FileSystem.remove(args)) {
                    this.print(output, `'${args}' removido`, 'terminal-output-text');
                } else {
                    this.print(output, `rm: não encontrado: ${args}`, 'terminal-error');
                }
                break;

            case 'cat':
                if (!args) {
                    this.print(output, 'cat: falta nome do arquivo', 'terminal-error');
                } else {
                    const content = FileSystem.read(args);
                    if (content !== null) {
                        this.print(output, content, 'terminal-output-text');
                    } else {
                        this.print(output, `cat: não encontrado: ${args}`, 'terminal-error');
                    }
                }
                break;

            case 'echo':
                this.print(output, args, 'terminal-output-text');
                break;

            case 'clear':
                output.innerHTML = '';
                break;

            case 'whoami':
                this.print(output, 'user', 'terminal-output-text');
                break;

            case 'date':
                this.print(output, new Date().toLocaleString('pt-BR'), 'terminal-output-text');
                break;

            case 'neofetch':
                this.print(output, `
       ╭──────────╮     user@webos
       │  WebOS   │     ─────────────
       │   ❤️     │     OS: WebOS 1.0
       │          │     Host: Browser
       │  ▓▓▓▓▓▓  │     Kernel: JavaScript
       │  ▓▓▓▓▓▓  │     Shell: WebTerminal
       │  ▓▓▓▓▓▓  │     Resolution: ${window.innerWidth}x${window.innerHeight}
       │  ▓▓▓▓▓▓  │     CPU: Browser Engine
       ╰──────────╯     Memory: ${this.getMemory()}MB
`, 'terminal-output-text');
                break;

            default:
                this.print(output, `${command}: comando não encontrado`, 'terminal-error');
        }
    },

    getMemory() {
        const used = Object.keys(Kernel.processes).length;
        return Math.floor(50 + used * 10);
    }
};
