// DOM elemek
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const tasksList = document.getElementById('tasksList');
const emptyState = document.getElementById('emptyState');
const navItems = document.querySelectorAll('.nav-item');
const currentDateEl = document.getElementById('currentDate');
const countAll = document.getElementById('countAll');
const countActive = document.getElementById('countActive');
const countCompleted = document.getElementById('countCompleted');

// Állapot
let tasks = [];
let filter = 'all';

// Inicializálás
init();

function init() {
    loadTasks();
    setDate();
    render();
    setupListeners();
}

function setupListeners() {
    taskForm.addEventListener('submit', handleSubmit);
    
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            filter = item.dataset.filter;
            render();
        });
    });
}

function handleSubmit(e) {
    e.preventDefault();
    
    const text = taskInput.value.trim();
    if (!text) return;
    
    const task = {
        id: Date.now(),
        text: text,
        status: 'active',
        done: false,
        created: new Date().toISOString()
    };
    
    tasks.unshift(task);
    saveTasks();
    render();
    taskInput.value = '';
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.done = !task.done;
        task.status = task.done ? 'completed' : 'active';
        saveTasks();
        render();
    }
}

function changeStatus(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        if (task.status === 'active') {
            task.status = 'completed';
            task.done = true;
        } else {
            task.status = 'active';
            task.done = false;
        }
        saveTasks();
        render();
    }
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    render();
}

function render() {
    const filtered = getFilteredTasks();
    
    if (filtered.length === 0) {
        tasksList.innerHTML = '';
        emptyState.classList.add('show');
    } else {
        emptyState.classList.remove('show');
        tasksList.innerHTML = filtered.map(task => createTaskHTML(task)).join('');
    }
    
    updateCounts();
}

function createTaskHTML(task) {
    const date = new Date(task.created).toLocaleDateString('hu-HU');
    const statusText = task.status === 'active' ? 'Aktív' : 'Kész';
    
    return `
        <div class="task ${task.done ? 'done' : ''}">
            <input 
                type="checkbox" 
                class="task-check" 
                ${task.done ? 'checked' : ''}
                onchange="toggleTask(${task.id})"
            />
            <div class="task-body">
                <div class="task-text">${escapeHTML(task.text)}</div>
                <div class="task-meta">${date}</div>
            </div>
            <div class="task-actions">
                <button 
                    class="btn-status ${task.status}" 
                    onclick="changeStatus(${task.id})"
                >
                    ${statusText}
                </button>
                <button class="btn-delete" onclick="deleteTask(${task.id})">
                    Törlés
                </button>
            </div>
        </div>
    `;
}

function getFilteredTasks() {
    if (filter === 'all') return tasks;
    if (filter === 'active') return tasks.filter(t => !t.done);
    if (filter === 'completed') return tasks.filter(t => t.done);
    return tasks;
}

function updateCounts() {
    countAll.textContent = tasks.length;
    countActive.textContent = tasks.filter(t => !t.done).length;
    countCompleted.textContent = tasks.filter(t => t.done).length;
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadTasks() {
    const saved = localStorage.getItem('tasks');
    if (saved) {
        tasks = JSON.parse(saved);
    }
}

function setDate() {
    const now = new Date();
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    currentDateEl.textContent = now.toLocaleDateString('hu-HU', options);
}

function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
