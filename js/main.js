window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        const bootStatus = document.querySelector('.boot-status');
        const statuses = [
            'Iniciando kernel...',
            'Carregando sistema de arquivos...',
            'Inicializando interface...',
            'Pronto!'
        ];

        let i = 0;
        const interval = setInterval(() => {
            if (i < statuses.length) {
                bootStatus.textContent = statuses[i];
                i++;
            }
        }, 400);

        setTimeout(() => {
            clearInterval(interval);
            document.getElementById('boot-screen').classList.add('hidden');
            document.getElementById('login-screen').classList.remove('hidden');
        }, 2000);
    }, 500);

    const loginBtn = document.querySelector('.login-btn');
    const passwordInput = document.querySelector('.login-password');

    const doLogin = () => {
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('desktop').classList.remove('hidden');
        document.getElementById('taskbar').classList.remove('hidden');

        FileSystem.init();
        Desktop.init();
        Taskbar.init();
    };

    loginBtn.addEventListener('click', doLogin);
    passwordInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') doLogin();
    });
});
