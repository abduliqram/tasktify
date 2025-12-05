document.addEventListener('DOMContentLoaded', () => {
    // theme
    const themeToggle = document.getElementById('themeToggle');
    const body = document.body;
    const icon = themeToggle ? themeToggle.querySelector('i') : null;

    // saved theme
    const savedTheme = localStorage.getItem('theme') || 'light';
    body.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = body.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            body.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateThemeIcon(newTheme);
        });
    }

    function updateThemeIcon(theme) {
        if (!icon) return;
        if (theme === 'dark') {
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        } else {
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
        }
    }

    // login
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            // Store a dummy token
            localStorage.setItem('userLoggedIn', 'true');
            window.location.href = 'dashboard.html';
        });
    }

    // task
    const taskForm = document.getElementById('addTaskForm');
    const taskListContainer = document.getElementById('taskList');
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    if (taskForm) {
        renderTasks();

        taskForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const newTask = {
                id: Date.now(),
                name: document.getElementById('taskName').value,
                desc: document.getElementById('taskDesc').value,
                date: document.getElementById('taskDate').value,
                category: document.getElementById('taskCategory').value,
                completed: false
            };

            tasks.push(newTask);
            saveAndRender();
            taskForm.reset();
        });
    }

    window.toggleComplete = (id) => {
        tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
        saveAndRender();
    };

    window.deleteTask = (id) => {
        if(confirm('Are you sure you want to delete this task?')) {
            tasks = tasks.filter(t => t.id !== id);
            saveAndRender();
        }
    };

    window.editTask = (id) => {
        const task = tasks.find(t => t.id === id);
        if(task) {
            document.getElementById('taskName').value = task.name;
            document.getElementById('taskDesc').value = task.desc;
            document.getElementById('taskDate').value = task.date;
            document.getElementById('taskCategory').value = task.category;
            
            // remove and edit
            tasks = tasks.filter(t => t.id !== id);
            saveTasks();
            renderTasks();
            window.scrollTo(0,0);
        }
    };

    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    function saveAndRender() {
        saveTasks();
        renderTasks();
    }

    function renderTasks() {
        if (!taskListContainer) return;
        taskListContainer.innerHTML = '';

        tasks.forEach(task => {
            const isChecked = task.completed ? 'checked' : '';
            const statusClass = task.completed ? 'task-completed' : '';
            
            // category's badge color
            let badgeClass = 'bg-secondary';
            if(task.category === 'Work') badgeClass = 'bg-primary';
            if(task.category === 'Personal') badgeClass = 'bg-info';
            if(task.category === 'Finance') badgeClass = 'bg-success';
            if(task.category === 'Social') badgeClass = 'bg-warning text-dark';
            if(task.category === 'Family') badgeClass = 'bg-danger';

            const html = `
                <div class="task-item ${statusClass} row align-items-center">
                    <div class="col-1 text-center">
                        <input type="checkbox" class="form-check-input" ${isChecked} onchange="toggleComplete(${task.id})">
                    </div>
                    <div class="col-md-7 col-8">
                        <h5 class="task-name mb-1">${task.name} <span class="badge ${badgeClass} ms-2" style="font-size: 0.6em">${task.category}</span></h5>
                        <p class="mb-0 text-muted small">${task.desc}</p>
                        <small class="text-xs font-weight-bold text-primary">Due: ${task.date}</small>
                    </div>
                    <div class="col-md-4 col-12 btn-group-action text-end">
                        <button class="btn btn-sm btn-outline-secondary me-2" onclick="editTask(${task.id})"><i class="fas fa-edit"></i></button>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteTask(${task.id})"><i class="fas fa-trash"></i></button>
                    </div>
                </div>
            `;
            taskListContainer.innerHTML += html;
        });
    }

    // dashboard
    const dashboardChart = document.getElementById('categoryChart');
    if (dashboardChart) {
        updateDashboardCounts();
        renderChart();
    }

    function updateDashboardCounts() {
        const totalCompleted = tasks.filter(t => t.completed).length;
        const totalPending = tasks.filter(t => !t.completed).length;
        
        // missed day calculation
        const today = new Date().toISOString().split('T')[0];
        const totalMissed = tasks.filter(t => !t.completed && t.date < today).length;

        document.getElementById('countCompleted').innerText = totalCompleted;
        document.getElementById('countPending').innerText = totalPending;
        document.getElementById('countMissed').innerText = totalMissed;
    }

    function renderChart() {
        const categories = ['Family', 'Social', 'Finance', 'Personal', 'Work'];
        const dataCounts = categories.map(cat => tasks.filter(t => t.category === cat).length);

        new Chart(dashboardChart, {
            type: 'doughnut',
            data: {
                labels: categories,
                datasets: [{
                    data: dataCounts,
                    backgroundColor: ['#e74a3b', '#f6c23e', '#1cc88a', '#36b9cc', '#4e73df'],
                    hoverBackgroundColor: ['#be2617', '#dda20a', '#17a673', '#2c9faf', '#2e59d9'],
                    hoverBorderColor: "rgba(234, 236, 244, 1)",
                }],
            },
            options: {
                maintainAspectRatio: false,
                tooltips: {
                    backgroundColor: "rgb(255,255,255)",
                    bodyFontColor: "#858796",
                    borderColor: '#dddfeb',
                    borderWidth: 1,
                    xPadding: 15,
                    yPadding: 15,
                    displayColors: false,
                    caretPadding: 10,
                },
                legend: {
                    display: true,
                    position: 'bottom'
                },
                cutoutPercentage: 80,
            },
        });
    }
});