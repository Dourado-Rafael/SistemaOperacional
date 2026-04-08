const Taskbar = {
    init() {
        this.setupStartMenu();
        this.startClock();
        this.setupShutdown();
    },

    setupStartMenu() {
        const startBtn = document.getElementById('start-btn');
        const startMenu = document.getElementById('start-menu');
        const menuApps = startMenu.querySelector('.start-menu-apps');

        startBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            startMenu.classList.toggle('hidden');
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('#start-menu')) {
                startMenu.classList.add('hidden');
            }
        });

        Object.entries(Apps).forEach(([key, app]) => {
            const item = document.createElement('button');
            item.className = 'start-menu-item';
            item.innerHTML = `
                ${app.icon}
                <span>${app.name}</span>
            `;
            item.addEventListener('click', () => {
                startMenu.classList.add('hidden');
                app.create();
            });
            menuApps.appendChild(item);
        });
    },

    startClock() {
        const updateClock = () => {
            const now = new Date();
            const time = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
            const date = now.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
            document.getElementById('clock').textContent = `${time} | ${date}`;
        };
        updateClock();
        setInterval(updateClock, 1000);
    },

    update() {
        const container = document.getElementById('taskbar-apps');
        container.innerHTML = '';

        Object.values(Kernel.processes).forEach(process => {
            const app = Apps[process.name];
            if (!app) return;

            const item = document.createElement('button');
            item.className = 'taskbar-item';
            if (Kernel.activeWindow === process.pid) item.classList.add('active');
            if (process.minimized) item.style.opacity = '0.6';

            item.innerHTML = `
                ${app.icon}
                <span>${app.name}</span>
            `;

            item.addEventListener('click', () => {
                if (process.minimized) {
                    Kernel.restoreWindow(process.pid);
                } else if (Kernel.activeWindow === process.pid) {
                    Kernel.minimizeWindow(process.pid);
                } else {
                    Kernel.focusWindow(process.pid);
                }
            });

            container.appendChild(item);
        });
    },

    setActive(pid) {
        document.querySelectorAll('.taskbar-item').forEach(item => {
            item.classList.remove('active');
        });
        this.update();
    },

    setupShutdown() {
        document.getElementById('shutdown-btn').addEventListener('click', () => {
            document.getElementById('start-menu').classList.add('hidden');
            document.getElementById('desktop').classList.add('hidden');
            document.getElementById('taskbar').classList.add('hidden');
            
            const bootScreen = document.getElementById('boot-screen');
            bootScreen.classList.remove('hidden');
            bootScreen.querySelector('.boot-status').textContent = 'Desligando...';
            
            setTimeout(() => {
                document.body.innerHTML = `
                    <div style="display: flex; align-items: center; justify-content: center; height: 100vh; background: #000; color: #fff; font-family: sans-serif;">
                        <div style="text-align: center;">
                            <h1>Desligado</h1>
                            <p style="margin-top: 20px;">Recarregue a página para iniciar novamente</p>
                        </div>
                    </div>
                `;
            }, 2000);
        });
    }
};
