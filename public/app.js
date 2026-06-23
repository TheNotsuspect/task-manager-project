const API_URL = '';
let token = localStorage.getItem('token') || '';
let currentPage = 1;


const authSection = document.getElementById('auth-section');
const mainSection = document.getElementById('main-section');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const tasksList = document.getElementById('tasks-list');
const searchInput = document.getElementById('search-input');
const statusFilter = document.getElementById('status-filter');


if (localStorage.getItem('savedStatusFilter') && statusFilter) {
    statusFilter.value = localStorage.getItem('savedStatusFilter');
}


document.getElementById('go-to-register').addEventListener('click', (e) => {
    e.preventDefault();
    loginForm.classList.add('hidden');
    registerForm.classList.remove('hidden');
    document.getElementById('auth-title').innerText = 'Регистрация';
});

document.getElementById('go-to-login').addEventListener('click', (e) => {
    e.preventDefault();
    registerForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
    document.getElementById('auth-title').innerText = 'Вход в систему';
});


if (token) {
    showMainDashboard();
}


registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('reg-username').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;

    if (!username || !email || !password) {
        return alert('Все поля обязательны для заполнения');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return alert('Пожалуйста, введите корректный формат Email');
    }

    if (password.length < 6) {
        return alert('Пароль слишком короткий! Минимальная длина — 6 символов');
    }

    const res = await fetch(`${API_URL}/api/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
    });
    const data = await res.json();

    if (res.ok) {
        alert('Регистрация успешна! Теперь вы можете войти.');
        document.getElementById('go-to-login').click();
    } else {
        alert(data.error);
    }
});


loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return alert('Пожалуйста, введите корректный формат Email (например, user@mail.com)');
    }

    if (password.length < 6) {
        return alert('Пароль должен содержать не менее 6 символов');
    }

    const res = await fetch(`${API_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (res.ok) {
        token = data.token;
        localStorage.setItem('token', token);
        showMainDashboard();
    } else {
        alert(data.error);
    }
});

//exit from system
document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('token');
    token = '';
    mainSection.classList.add('hidden');
    authSection.classList.remove('hidden');
    window.location.reload();
});

//showMainDashboard
async function showMainDashboard() {
    authSection.classList.add('hidden');
    mainSection.classList.remove('hidden');
    
    const res = await fetch(`${API_URL}/api/profile`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
        const user = await res.json();
        document.getElementById('user-display-name').innerText = user.username;
        document.getElementById('user-display-email').innerText = user.email;
        loadTasks();
    } else {
        document.getElementById('logout-btn').click();
    }
}

//loadTasks
async function loadTasks() {
    const search = searchInput.value;
    const status = statusFilter.value;
    
    localStorage.setItem('savedStatusFilter', status);

    const res = await fetch(`${API_URL}/api/resource?search=${search}&status=${status}&page=${currentPage}&limit=4`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();

    if (res.ok) {
        tasksList.innerHTML = '';
        if(data.tasks.length === 0) {
            tasksList.innerHTML = '<p style="text-align:center;color:#7f8c8d;">Задач не найдено</p>';
        }
        data.tasks.forEach(task => {
            const div = document.createElement('div');
            div.className = `task-item ${task.status === 'completed' ? 'completed' : ''}`;
            div.innerHTML = `
                <div>
                    <strong class="task-title-text">${task.title}</strong>
                    <p style="margin-top:5px; font-size:14px; color:#555;">${task.description || 'Нет описания'}</p>
                </div>
                <div class="task-actions">
                    <button class="btn" style="padding:5px 10px;" onclick="toggleTaskStatus('${task._id}', '${task.status}')">
                        ${task.status === 'pending' ? '✓ Выполнить' : '⟲ Вернуть'}
                    </button>
                    <button class="btn btn-danger" style="padding:5px 10px;" onclick="deleteTask('${task._id}')">Удалить</button>
                </div>
            `;
            tasksList.appendChild(div);
        });

        document.getElementById('page-info').innerText = `Страница ${data.currentPage} из ${data.totalPages || 1}`;
    }
}

if (searchInput) searchInput.addEventListener('input', () => { currentPage = 1; loadTasks(); });
if (statusFilter) statusFilter.value && statusFilter.addEventListener('change', () => { currentPage = 1; loadTasks(); });

document.getElementById('prev-page-btn').addEventListener('click', () => { if(currentPage > 1) { currentPage--; loadTasks(); } });
document.getElementById('next-page-btn').addEventListener('click', () => { currentPage++; loadTasks(); });

//task creating
document.getElementById('task-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('task-title').value;
    const description = document.getElementById('task-desc').value;

    const res = await fetch(`${API_URL}/api/resource`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, description })
    });

    if (res.ok) {
        document.getElementById('task-form').reset();
        loadTasks();
    }
});

//toggleTaskStatus
window.toggleTaskStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'pending' ? 'completed' : 'pending';
    await fetch(`${API_URL}/api/resource/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
    });
    loadTasks();
};


window.deleteTask = async (id) => {
    if (confirm('Удалить эту задачу?')) {
        await fetch(`${API_URL}/api/resource/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        loadTasks();
    }
};