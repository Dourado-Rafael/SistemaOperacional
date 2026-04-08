# WebOS - Sistema Operacional Web

## Visão Geral

WebOS é um sistema operacional simulado que roda inteiramente no navegador, construído com HTML, CSS e JavaScript puro. O projeto simula uma experiência de desktop completo, incluindo gerenciamento de janelas, sistema de arquivos virtual, múltiplos aplicativos e até jogos.

## Demonstração

Para executar o WebOS:
1. Clone ou baixe os arquivos do projeto
2. Abra `index.html` em qualquer navegador moderno
3. Pressione Enter na tela de login (qualquer senha funciona)

---

## Estrutura de Diretórios

```
os-web/
├── index.html              # Página principal do sistema
├── css/
│   ├── os.css              # Estilos do sistema (boot, login, desktop, janelas, taskbar)
│   └── apps.css            # Estilos específicos dos aplicativos
└── js/
    ├── kernel.js           # Gerenciador de janelas e processos
    ├── filesystem.js       # Sistema de arquivos virtual
    ├── desktop.js          # Interface do desktop e ícones
    ├── taskbar.js          # Barra de tarefas e menu iniciar
    ├── main.js             # Inicialização e boot
    └── apps/
        ├── terminal.js     # Emulador de terminal
        ├── notepad.js      # Editor de texto
        ├── calculator.js   # Calculadora
        ├── filemanager.js  # Gerenciador de arquivos
        ├── browser.js      # Navegador web (iframe)
```

---

## Arquitetura

### 1. Kernel (`kernel.js`)

O kernel é o núcleo do sistema operacional, responsável por:

#### Gerenciamento de Processos
- Cada processo tem um PID único (contador incremental)
- Processos são armazenados em `Kernel.processes`
- Operações: `createProcess()`, `killProcess()`

#### Gerenciamento de Janelas
```javascript
Kernel.createWindow(appName, title, content, config)
```
- Cria janelas com PID único
- Suporta drag & drop
- Redimensionamento via handle
- Estados: normal, minimizado, maximizado

#### Sistema de Eventos (Event Bus)
```javascript
Kernel.on(event, callback)   // Registrar listener
Kernel.emit(event, data)     // Emitir evento
```

#### Foco de Janelas
- Z-index dinâmico para sobreposição
- `focusWindow(pid)` traz janela para frente
- `activeWindow` rastreia janela ativa

---

### 2. Sistema de Arquivos (`filesystem.js`)

Sistema de arquivos virtual persistente usando `localStorage`.

#### Estrutura de Dados
```javascript
{
    type: 'folder' | 'file',
    name: string,
    children: {...},  // apenas para pastas
    content: string   // apenas para arquivos
}
```

#### Diretórios Padrão
```
/root
├── Desktop/
├── Documentos/
│   ├── notas.txt
│   └── todo.txt
├── Downloads/
├── Imagens/
├── Música/
├── Vídeos/
└── sistema/
    └── readme.txt
```

#### API Principal
```javascript
FileSystem.list()                    // Lista conteúdo do diretório atual
FileSystem.changeDir(folderName)     // Navega para pasta
FileSystem.mkdir(name)               // Cria pasta
FileSystem.touch(name, content)      // Cria arquivo
FileSystem.read(name)                // Lê conteúdo
FileSystem.write(name, content)      // Escreve conteúdo
FileSystem.remove(name)              // Remove arquivo/pasta
FileSystem.getPathString()           // Retorna caminho atual como string
FileSystem.save()                    // Persiste em localStorage
```

---

### 3. Desktop (`desktop.js`)

#### Gerenciamento de Ícones
- Array `Desktop.icons` define apps no desktop
- Renderização dinâmica com SVG icons
- Duplo clique abre aplicativo
- Clique único seleciona

#### Menu de Contexto
- Botão direito no desktop
- Opções: Atualizar, Nova Pasta, Novo Arquivo, Abrir Terminal

#### Registro de Aplicativos
```javascript
const Apps = {
    terminal: {
        name: 'Terminal',
        icon: `<svg>...</svg>`,
        create: function() { return TerminalApp.create(); }
    },
    // ... outros apps
};
```

---

### 4. Taskbar (`taskbar.js`)

#### Componentes
- **Botão Iniciar**: Abre menu iniciar
- **Apps abertos**: Lista de processos em execução
- **Relógio**: Hora e data atualizados em tempo real

#### Menu Iniciar
- Lista todos os apps registrados
- Botão de desligar

#### Interações
- Clique em app da taskbar:
  - Se minimizado: restaura
  - Se ativo: minimiza
  - Se inativo: traz para frente

---

## Aplicativos

### Terminal (`terminal.js`)

Emulador de terminal com comandos Unix-like.

#### Comandos Disponíveis
| Comando | Descrição |
|---------|-----------|
| `ls` | Lista arquivos e pastas |
| `cd [pasta]` | Navega para pasta (`..` para voltar) |
| `pwd` | Mostra caminho atual |
| `mkdir [nome]` | Cria pasta |
| `touch [nome]` | Cria arquivo vazio |
| `rm [nome]` | Remove arquivo/pasta |
| `cat [arquivo]` | Mostra conteúdo do arquivo |
| `echo [texto]` | Imprime texto |
| `clear` | Limpa tela |
| `whoami` | Mostra usuário atual |
| `date` | Mostra data e hora |
| `neofetch` | Informações do sistema (estilo Linux) |
| `help` | Lista todos os comandos |

#### Recursos
- Histórico de comandos (setas ↑↓)
- Output colorido
- Paths dinâmicos no prompt

---

### Bloco de Notas (`notepad.js`)

Editor de texto simples.

#### Funcionalidades
- **Novo**: Limpa documento
- **Abrir**: Abre arquivo do sistema de arquivos
- **Salvar**: Salva arquivo no sistema de arquivos
- Área de texto com fonte monospace

#### Interação com FileSystem
```javascript
// Salvar
FileSystem.currentPath = ['root', ...pathParts];
FileSystem.touch(fileName, content);

// Abrir
FileSystem.read(fileName);
```

---

### Calculadora (`calculator.js`)

Calculadora funcional com interface estilo Windows.

#### Operações
- Adição, subtração, multiplicação, divisão
- Porcentagem
- Trocar sinal (±)
- Limpar (C)

#### Lógica
- Display único
- Cálculo em tempo real
- Tratamento de erro (divisão por zero)

---

### Gerenciador de Arquivos (`filemanager.js`)

Navegação visual do sistema de arquivos.

#### Funcionalidades
- Navegação por clique duplo em pastas
- Botão voltar e home
- Criar nova pasta/arquivo
- Menu de contexto em itens (Abrir, Renomear, Excluir)
- Path atual exibido na toolbar

#### Visual
- Ícones diferenciados para pastas e arquivos
- Seleção visual de itens
- Abre arquivos no Bloco de Notas automaticamente

---

### Navegador (`browser.js`)

Navegador web usando iframe.

#### Funcionalidades
- Navegação para qualquer URL
- Botões voltar/avançar com histórico
- Refresh
- Sandbox habilitada para scripts

#### Limitações
- Alguns sites bloqueiam iframe (X-Frame-Options)
- CORS pode limitar funcionalidades

---

## Estilos CSS

### Variáveis CSS (`os.css`)
```css
:root {
    --bg-primary: #1a1a2e;
    --bg-secondary: #16213e;
    --bg-tertiary: #0f3460;
    --accent: #e94560;
    --accent-hover: #ff6b6b;
    --text-primary: #ffffff;
    --text-secondary: #a0a0a0;
    --window-bg: #1a1a2e;
    --window-header: #16213e;
    --border: #2a2a4e;
}
```

### Componentes Principais

#### Boot Screen
- Logo com animação
- Spinner de loading
- Mensagens de status sequenciais

#### Login Screen
- Avatar circular
- Campo de senha
- Botão de entrada

#### Desktop
- Background gradiente
- Ícones em grid vertical
- Seleção visual

#### Janelas
- Header com título e controles (minimizar, maximizar, fechar)
- Área de conteúdo
- Handle de resize
- Estados: normal, minimized, maximized

#### Taskbar
- Botão iniciar com ícone
- Lista de apps em execução
- Relógio do sistema

---

## Fluxo de Inicialização

```
1. main.js:DOMContentLoaded
   ↓
2. Boot Screen (2 segundos)
   - Animação de loading
   - Mensagens de status
   ↓
3. Login Screen
   - Input de senha
   - Qualquer senha aceita
   ↓
4. Desktop + Taskbar
   - FileSystem.init() → carrega de localStorage
   - Desktop.init() → renderiza ícones
   - Taskbar.init() → setup menu + relógio
   ↓
5. Sistema Pronto
```

---

## Persistência de Dados

### localStorage Keys
| Key | Descrição |
|-----|-----------|
| `webos-filesystem` | Sistema de arquivos completo (JSON) |

### Estrutura Salva
```javascript
// webos-filesystem
{
    type: 'folder',
    name: 'root',
    children: {
        Desktop: { type: 'folder', children: {...} },
        Documentos: { type: 'folder', children: {...} },
        // ...
    }
}
```

---

## Extensibilidade

### Adicionando Novo Aplicativo

1. Criar arquivo em `js/apps/novoapp.js`:
```javascript
const NovoApp = {
    create() {
        const content = `<div class="app-novo">...</div>`;
        const { win, pid } = Kernel.createWindow('novoapp', 'Novo App', content, {
            width: '500px',
            height: '400px'
        });
        // Lógica do app...
        return win;
    }
};

Apps.novoapp = {
    name: 'Novo App',
    icon: `<svg>...</svg>`,
    create: function() { return NovoApp.create(); }
};
```

2. Adicionar estilos em `css/apps.css`:
```css
.app-novo {
    height: 100%;
    /* estilos...
}
```

3. Importar em `index.html`:
```html
<script src="js/apps/novoapp.js"></script>
```

4. Adicionar ao desktop em `desktop.js`:
```javascript
icons: [
    // ...
    { app: 'novoapp', x: 0, y: 6 }
]
```

---

## Limitações Conhecidas

1. **Navegador (iframe)**: Sites com `X-Frame-Options` não carregam
2. **Sistema de Arquivos**: Limitado ao localStorage (~5MB)
3. **Segurança**: Não há autenticação real
4. **Multi-tasking**: Não há preemptive multitasking real
5. **Performance**: Jogos podem ter performance variável dependendo do navegador

---

## Requisitos

- Navegador moderno com suporte a:
  - ES6+ (classes, arrow functions, template literals)
  - CSS3 (flexbox, grid, variables)
  - localStorage API
  - iframe sandbox

- Testado em:
  - Chrome 90+
  - Firefox 88+
  - Edge 90+
  - Safari 14+

---

## Créditos

- Desenvolvido como projeto educacional de simulação de sistema operacional
- Inspirado em Windows 95/XP e Linux desktop environments
- Ícones: SVG customizados inline

---

## Licença

Projeto de código aberto para fins educacionais.

---

## Como Usar Este Documento com IAs

Este documento foi estruturado para fornecer contexto completo para outras IAs:

1. **Contexto de Arquitetura**: Seções detalhadas de cada módulo
2. **API Reference**: Métodos e assinaturas documentadas
3. **Exemplos de Código**: Snippets para entender padrões
4. **Fluxos**: Sequências de inicialização e operação
5. **Extensibilidade**: Guias para adicionar novos componentes

Para alimentar outra IA:
```
"Leia o arquivo DOCUMENTACAO.md para entender a arquitetura do WebOS e me ajude a [tarefa específica]"
```

Exemplos de uso:
- "Me ajude a adicionar um app de configurações"
- "Como implementar um sistema de temas?"
- "Adicione suporte a múltiplos usuários"
- "Crie um app de música player"
- "Implemente drag & drop de arquivos no desktop"
