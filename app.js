
const express = require('express');
const app = express();

app.use(express.json());

let tasks = [
    { id: 1, title: 'Learn Docker', category: 'DevOps', completed: true },
    { id: 2, title: 'Build Node.js App', category: 'Development', completed: false },
    { id: 3, title: 'Create Jenkins Pipeline', category: 'CI/CD', completed: false },
    { id: 4, title: 'Push Code to GitHub', category: 'Git', completed: false }
];

app.get('/', (req, res) => {
    res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>TaskFlow | Task Manager</title>
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }

body {
    font-family: Arial, sans-serif;
    background: #0b1020;
    color: #f1f5f9;
    min-height: 100vh;
    padding: 35px 20px;
}

.container { max-width: 1050px; margin: auto; }

header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 35px;
    gap: 15px;
}

.logo { font-size: 25px; font-weight: bold; }
.logo span { color: #8b5cf6; }

.status {
    background: #123b2b;
    color: #4ade80;
    padding: 10px 16px;
    border-radius: 25px;
    font-size: 13px;
}

.hero { margin-bottom: 30px; }
.hero h1 { font-size: 34px; margin-bottom: 10px; }
.hero p { color: #94a3b8; }

.stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 18px;
    margin-bottom: 30px;
}

.card {
    background: #151d32;
    padding: 23px;
    border: 1px solid #28334b;
    border-radius: 15px;
}

.card small { color: #94a3b8; }
.card h2 { font-size: 30px; margin-top: 12px; }

.purple { color: #a78bfa; }
.green { color: #4ade80; }
.orange { color: #fb923c; }

.section {
    background: #151d32;
    border: 1px solid #28334b;
    border-radius: 15px;
    padding: 25px;
}

.section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 15px;
    margin-bottom: 22px;
}

button {
    background: #7c3aed;
    border: none;
    color: white;
    padding: 12px 17px;
    border-radius: 8px;
    cursor: pointer;
    font-weight: bold;
}

button:hover { background: #6d28d9; }

.task {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 17px 0;
    border-bottom: 1px solid #28334b;
}

.task:last-child { border-bottom: none; }
.task-info { display: flex; align-items: center; gap: 13px; }
.task input { width: 18px; height: 18px; accent-color: #8b5cf6; }
.task h3 { font-size: 15px; margin-bottom: 6px; }
.task small { color: #94a3b8; }
.done h3 { text-decoration: line-through; color: #64748b; }

.delete {
    background: #42212d;
    color: #fb7185;
    padding: 8px 12px;
}

.progress {
    height: 9px;
    background: #28334b;
    border-radius: 10px;
    margin-top: 15px;
    overflow: hidden;
}

.bar {
    height: 100%;
    background: linear-gradient(90deg, #7c3aed, #22d3ee);
    width: 0%;
    transition: width .3s;
}

input[type="text"] {
    width: 100%;
    padding: 13px;
    margin: 15px 0;
    background: #0b1020;
    border: 1px solid #38445e;
    border-radius: 8px;
    color: white;
}

.modal {
    display: none;
    position: fixed;
    inset: 0;
    background: #000a;
    align-items: center;
    justify-content: center;
    padding: 20px;
}

.modal-content {
    background: #151d32;
    padding: 25px;
    border-radius: 15px;
    width: 100%;
    max-width: 400px;
}

footer {
    text-align: center;
    color: #64748b;
    margin-top: 30px;
    font-size: 13px;
}

@media(max-width:650px) {
    .stats { grid-template-columns: 1fr; }
    .hero h1 { font-size: 27px; }
    header { align-items: flex-start; flex-direction: column; }
}
</style>
</head>

<body>
<div class="container">

<header>
    <div class="logo">Task<span>Flow.</span></div>
    <div class="status">● All Systems Operational</div>
</header>

<div class="hero">
    <h1>Welcome to your workspace 👋</h1>
    <p>Stay organized. Stay productive. Get things done.</p>
</div>

<div class="stats">
    <div class="card">
        <small>Total Tasks</small>
        <h2 class="purple" id="total">0</h2>
    </div>
    <div class="card">
        <small>Completed</small>
        <h2 class="green" id="completed">0</h2>
    </div>
    <div class="card">
        <small>Pending</small>
        <h2 class="orange" id="pending">0</h2>
    </div>
</div>

<div class="section">
    <div class="section-header">
        <div>
            <h2>My Tasks</h2>
            <small style="color:#94a3b8">Manage your daily activities</small>
        </div>
        <button onclick="openModal()">+ Add Task</button>
    </div>

    <div id="taskList"></div>

    <p style="margin-top:25px;color:#94a3b8">
        Overall Progress <strong id="percent">0%</strong>
    </p>
    <div class="progress">
        <div class="bar" id="bar"></div>
    </div>
</div>

<footer>TaskFlow © 2026 | Powered by Node.js & Docker</footer>

</div>

<div class="modal" id="modal">
    <div class="modal-content">
        <h2>Add New Task</h2>
        <input type="text" id="taskInput" placeholder="Enter task name">
        <button onclick="addTask()">Save Task</button>
        <button onclick="closeModal()" style="background:#334155">Cancel</button>
    </div>
</div>

<script>
async function loadTasks() {
    const response = await fetch('/api/tasks');
    const tasks = await response.json();

    const list = document.getElementById('taskList');
    list.innerHTML = '';

    tasks.forEach(task => {
        const div = document.createElement('div');
        div.className = 'task' + (task.completed ? ' done' : '');

        const info = document.createElement('div');
        info.className = 'task-info';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = task.completed;
        checkbox.addEventListener('change', () => toggleTask(task.id));

        const details = document.createElement('div');
        const title = document.createElement('h3');
        title.textContent = task.title;
        const category = document.createElement('small');
        category.textContent = task.category;

        details.append(title, category);
        info.append(checkbox, details);

        const remove = document.createElement('button');
        remove.className = 'delete';
        remove.textContent = 'Delete';
        remove.addEventListener('click', () => deleteTask(task.id));

        div.append(info, remove);
        list.appendChild(div);
    });

    const completed = tasks.filter(t => t.completed).length;
    const total = tasks.length;
    const percent = total ? Math.round(completed / total * 100) : 0;

    document.getElementById('total').textContent = total;
    document.getElementById('completed').textContent = completed;
    document.getElementById('pending').textContent = total - completed;
    document.getElementById('percent').textContent = percent + '%';
    document.getElementById('bar').style.width = percent + '%';
}

async function toggleTask(id) {
    await fetch('/api/tasks/' + id, { method: 'PATCH' });
    loadTasks();
}

async function deleteTask(id) {
    await fetch('/api/tasks/' + id, { method: 'DELETE' });
    loadTasks();
}

function openModal() {
    document.getElementById('modal').style.display = 'flex';
    document.getElementById('taskInput').focus();
}

function closeModal() {
    document.getElementById('modal').style.display = 'none';
}

async function addTask() {
    const input = document.getElementById('taskInput');
    const title = input.value.trim();

    if (!title) return alert('Please enter a task!');

    await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title })
    });

    input.value = '';
    closeModal();
    loadTasks();
}

loadTasks();
</script>
</body>
</html>
    `);
});

app.get('/api/tasks', (req, res) => {
    res.json(tasks);
});

app.post('/api/tasks', (req, res) => {
    const title = String(req.body.title || '').trim();

    if (!title) return res.status(400).json({ error: 'Task title required' });

    const task = {
        id: Date.now(),
        title,
        category: 'Personal',
        completed: false
    };

    tasks.push(task);
    res.status(201).json(task);
});

app.patch('/api/tasks/:id', (req, res) => {
    const task = tasks.find(t => t.id === Number(req.params.id));

    if (!task) return res.status(404).json({ error: 'Task not found' });

    task.completed = !task.completed;
    res.json(task);
});

app.delete('/api/tasks/:id', (req, res) => {
    tasks = tasks.filter(t => t.id !== Number(req.params.id));
    res.json({ message: 'Task deleted' });
});

app.listen(3000, '0.0.0.0', () => {
    console.log('TaskFlow server running on port 3000');
});
