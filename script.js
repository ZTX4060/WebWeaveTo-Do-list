document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const timeDisplay = document.getElementById('timeDisplay');
    const completedCountDisplay = document.getElementById('completedCount');
    const categoryStatusDisplay = document.getElementById('categoryStatus');
    const taskInput = document.getElementById('taskInput');
    const categorySelect = document.getElementById('categorySelect');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const removeTaskBtn = document.getElementById('removeTaskBtn');
    const taskList = document.getElementById('taskList');

    // State
    let tasks = [];
    let expenses = [];

    // Local Storage Functions
    function saveData() {
        localStorage.setItem('todo_tasks', JSON.stringify(tasks));
        localStorage.setItem('money_income', monthlyIncomeInput.value);
        localStorage.setItem('money_percent', savingsPercentSelect.value);
        localStorage.setItem('money_goal', savingsGoalInput.value);
        localStorage.setItem('money_expenses', JSON.stringify(expenses));
    }

    function loadData() {
        const savedTasks = localStorage.getItem('todo_tasks');
        if (savedTasks) tasks = JSON.parse(savedTasks);

        const savedIncome = localStorage.getItem('money_income');
        if (savedIncome) monthlyIncomeInput.value = savedIncome;

        const savedPercent = localStorage.getItem('money_percent');
        if (savedPercent) savingsPercentSelect.value = savedPercent;

        const savedGoal = localStorage.getItem('money_goal');
        if (savedGoal) savingsGoalInput.value = savedGoal;

        const savedExpenses = localStorage.getItem('money_expenses');
        if (savedExpenses) expenses = JSON.parse(savedExpenses);
    }

    // Time Update Function
    function updateTime() {
        const now = new Date();
        timeDisplay.textContent = now.toLocaleTimeString('en-US', { hour12: false });
    }
    setInterval(updateTime, 1000);
    updateTime();

    const taskDateTime = document.getElementById('taskDateTime');

    // Task Management
    function renderTasks() {
        taskList.innerHTML = '';
        let completedCount = 0;
        let activeCategories = new Set();

        tasks.forEach((task, index) => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            
            // Format date if exists
            let dateHtml = '';
            if (task.dueDate) {
                const dateObj = new Date(task.dueDate);
                const dateOptions = { month: 'short', day: 'numeric', year: 'numeric' };
                const timeOptions = { hour: '2-digit', minute: '2-digit' };
                const dateStr = dateObj.toLocaleDateString('en-US', dateOptions);
                const timeStr = dateObj.toLocaleTimeString('en-US', timeOptions);
                
                dateHtml = `<span class="task-date">${dateStr} <span class="date-separator">•</span> ${timeStr}</span>`;
            }

            li.innerHTML = `
                <div class="task-content">
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                    <span class="task-text">${escapeHtml(task.text)}</span>
                    ${dateHtml}
                    <span class="task-tag tag-${task.category}">${task.category}</span>
                </div>
                <button class="delete-btn" title="Delete Task">×</button>
            `;

            // Event Listeners for dynamic elements
            const checkbox = li.querySelector('.task-checkbox');
            checkbox.addEventListener('change', () => toggleTask(index));

            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', () => deleteTask(index));

            taskList.appendChild(li);

            if (task.completed) {
                completedCount++;
            } else {
                activeCategories.add(task.category);
            }
        });

        // Update Stats
        completedCountDisplay.textContent = completedCount;
        updateCategoryStatus(activeCategories);
        saveData(); // Save on render
    }

    function addTask() {
        const text = taskInput.value.trim();
        const category = categorySelect.value;
        const dueDate = taskDateTime.value;

        if (text) {
            tasks.push({
                text: text,
                category: category,
                dueDate: dueDate,
                completed: false
            });
            taskInput.value = '';
            taskDateTime.value = '';
            renderTasks();
        }
    }

    function toggleTask(index) {
        tasks[index].completed = !tasks[index].completed;
        renderTasks();
    }

    function deleteTask(index) {
        tasks.splice(index, 1);
        renderTasks();
    }

    function removeCompletedTasks() {
        tasks = tasks.filter(task => !task.completed);
        renderTasks();
    }

    function updateCategoryStatus(activeCategories) {
        if (activeCategories.size === 0) {
            categoryStatusDisplay.textContent = "No active tasks";
            return;
        }

        const categories = Array.from(activeCategories).map(c => c.charAt(0).toUpperCase() + c.slice(1));
        categoryStatusDisplay.innerHTML = `
            Active: <br>
            ${categories.join(', ')}
        `;
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Event Listeners
    addTaskBtn.addEventListener('click', addTask);
    
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });

    removeTaskBtn.addEventListener('click', removeCompletedTasks);

    // Money Saver Logic
    const monthlyIncomeInput = document.getElementById('monthlyIncome');
    const savingsPercentSelect = document.getElementById('savingsPercent');
    const savingsAmountDisplay = document.getElementById('savingsAmount');
    const remainingBalanceDisplay = document.getElementById('remainingBalance');
    const savingsGoalInput = document.getElementById('savingsGoal');
    const goalFeedbackDisplay = document.getElementById('goalFeedback');
    
    // Expense Elements
    const expenseNameInput = document.getElementById('expenseName');
    const expenseAmountInput = document.getElementById('expenseAmount');
    const addExpenseBtn = document.getElementById('addExpenseBtn');
    const expenseList = document.getElementById('expenseList');

    function calculateMoney() {
        const income = parseFloat(monthlyIncomeInput.value) || 0;
        const percent = parseFloat(savingsPercentSelect.value) || 0;
        
        const savings = income * percent;
        
        // Calculate total expenses
        const totalExpenses = expenses.reduce((sum, exp) => sum + (parseFloat(exp.amount) || 0), 0);
        
        const remaining = income - savings - totalExpenses;

        savingsAmountDisplay.textContent = `$${savings.toFixed(2)}`;
        remainingBalanceDisplay.textContent = `$${remaining.toFixed(2)}`;

        updateGoalFeedback(savings);
        saveData(); // Save on calculation
    }

    function updateGoalFeedback(monthlySavings) {
        const goal = parseFloat(savingsGoalInput.value) || 0;
        
        if (goal > 0 && monthlySavings > 0) {
            const months = Math.ceil(goal / monthlySavings);
            goalFeedbackDisplay.textContent = `It will take approximately ${months} month${months !== 1 ? 's' : ''} to reach your goal.`;
        } else if (goal > 0) {
            goalFeedbackDisplay.textContent = "Enter income to see timeline.";
        } else {
            goalFeedbackDisplay.textContent = "";
        }
    }

    function renderExpenses() {
        expenseList.innerHTML = '';
        expenses.forEach((exp, index) => {
            const li = document.createElement('li');
            li.className = 'expense-item';
            const amount = parseFloat(exp.amount) || 0;
            li.innerHTML = `
                <span>${escapeHtml(exp.name)}</span>
                <div>
                    <span>-$${amount.toFixed(2)}</span>
                    <button class="expense-delete" title="Remove">×</button>
                </div>
            `;
            
            li.querySelector('.expense-delete').addEventListener('click', () => {
                expenses.splice(index, 1);
                renderExpenses();
                calculateMoney();
            });
            
            expenseList.appendChild(li);
        });
    }

    function addExpense() {
        const name = expenseNameInput.value.trim();
        const amount = parseFloat(expenseAmountInput.value);

        if (name && !isNaN(amount) && amount > 0) {
            expenses.push({ name, amount });
            expenseNameInput.value = '';
            expenseAmountInput.value = '';
            renderExpenses();
            calculateMoney();
        }
    }

    monthlyIncomeInput.addEventListener('input', calculateMoney);
    savingsPercentSelect.addEventListener('change', calculateMoney);
    savingsGoalInput.addEventListener('input', calculateMoney);
    addExpenseBtn.addEventListener('click', addExpense);

    // Initial Load
    loadData();
    renderTasks();
    renderExpenses();
    calculateMoney();
});