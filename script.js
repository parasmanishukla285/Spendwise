
const TRANSACTION_KEY = "spendWiseTransactions";
const SETTINGS_KEY = "spendWiseSettings";

// ELEMENTS

const transactionForm = document.getElementById("transactionForm");
const formSection = document.getElementById("formSection");

const openFormBtn = document.getElementById("openFormBtn");
const closeFormBtn = document.getElementById("closeFormBtn");
const cancelBtn = document.getElementById("cancelBtn");

const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("date");
const descriptionInput = document.getElementById("description");

const totalBalance = document.getElementById("totalBalance");
const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const totalTransactions = document.getElementById("totalTransactions");

const transactionList = document.getElementById("transactionList");
const filterSelect = document.getElementById("filterSelect");

const budgetAmount = document.getElementById("budgetAmount");
const budgetSpentText = document.getElementById("budgetSpentText");
const budgetRemainingText = document.getElementById("budgetRemainingText");
const budgetProgress = document.getElementById("budgetProgress");
const budgetStatus = document.getElementById("budgetStatus");

const savingsAmount = document.getElementById("savingsAmount");
const savedText = document.getElementById("savedText");
const savingsRemainingText = document.getElementById("savingsRemainingText");
const savingsProgress = document.getElementById("savingsProgress");
const savingsStatus = document.getElementById("savingsStatus");

const settingsForm = document.getElementById("settingsForm");
const budgetInput = document.getElementById("budgetInput");
const savingsInput = document.getElementById("savingsInput");

const monthlyChart = document.getElementById("monthlyChart");
const categoryChart = document.getElementById("categoryChart");
const categoryLegend = document.getElementById("categoryLegend");
const donutTotal = document.getElementById("donutTotal");
const weeklyChart = document.getElementById("weeklyChart");

// CATEGORIES

const categories = {
    expense: [
        "Food",
        "Shopping",
        "Transport",
        "Bills",
        "Entertainment",
        "Education",
        "Health",
        "Other"
    ],

    income: [
        "Salary",
        "Freelance",
        "Business",
        "Investment",
        "Gift",
        "Other"
    ]
};

// CATEGORY COLORS

const categoryColors = {
    Food: "#D99A72",
    Shopping: "#C98CA9",
    Transport: "#82A8C5",
    Bills: "#A995C9",
    Entertainment: "#D78D86",
    Education: "#79A991",
    Health: "#C98591",
    Salary: "#78A87C",
    Freelance: "#82A8C5",
    Business: "#A995C9",
    Investment: "#C5A65F",
    Gift: "#C98CA9",
    Other: "#A2AE98"
};

// LOAD DATA

function loadTransactions() {
    try {
        const data = JSON.parse(localStorage.getItem(TRANSACTION_KEY));

        if (!Array.isArray(data)) {
            return [];
        }

        return data.filter(item =>
            item &&
            typeof item.id === "string" &&
            ["income", "expense"].includes(item.type) &&
            typeof item.amount === "number" &&
            Number.isFinite(item.amount) &&
            item.amount > 0 &&
            typeof item.category === "string" &&
            typeof item.date === "string"
        );
    } catch {
        return [];
    }
}

function loadSettings() {
    try {
        const data = JSON.parse(localStorage.getItem(SETTINGS_KEY));

        return {
            budget: Number.isFinite(data?.budget) && data.budget > 0
                ? data.budget
                : 15000,

            savings: Number.isFinite(data?.savings) && data.savings >= 0
                ? data.savings
                : 5000
        };
    } catch {
        return {
            budget: 15000,
            savings: 5000
        };
    }
}

let transactions = loadTransactions();
let settings = loadSettings();

// SAVE DATA

function saveTransactions() {
    localStorage.setItem(
        TRANSACTION_KEY,
        JSON.stringify(transactions)
    );
}

function saveSettings() {
    localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify(settings)
    );
}

// HELPERS

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(amount);
}

function getToday() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getMonthKey(date) {
    return date.slice(0, 7);
}

function getCurrentMonthKey() {
    return getToday().slice(0, 7);
}

function getMonthTransactions(monthKey) {
    return transactions.filter(transaction =>
        getMonthKey(transaction.date) === monthKey
    );
}

function getMonthTotals(monthKey) {
    const monthTransactions = getMonthTransactions(monthKey);

    let income = 0;
    let expense = 0;

    monthTransactions.forEach(transaction => {
        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expense += transaction.amount;
        }
    });

    return {
        income,
        expense,
        savings: income - expense
    };
}

function formatDate(dateString) {
    const date = new Date(`${dateString}T00:00:00`);

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

// CATEGORY OPTIONS

function updateCategories() {
    const selectedType = typeInput.value;

    categoryInput.innerHTML = "";

    categories[selectedType].forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;

        categoryInput.appendChild(option);
    });
}

typeInput.addEventListener("change", updateCategories);

// FORM VISIBILITY

function openForm() {
    formSection.classList.remove("hidden");
    openFormBtn.classList.add("hidden");

    dateInput.value = getToday();

    formSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function closeForm() {
    formSection.classList.add("hidden");
    openFormBtn.classList.remove("hidden");

    transactionForm.reset();

    typeInput.value = "expense";
    updateCategories();

    dateInput.value = getToday();
}

openFormBtn.addEventListener("click", openForm);
closeFormBtn.addEventListener("click", closeForm);
cancelBtn.addEventListener("click", closeForm);

// ADD TRANSACTION

transactionForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const type = typeInput.value;
    const category = categoryInput.value;
    const amount = Number(amountInput.value);
    const date = dateInput.value;
    const description = descriptionInput.value.trim();

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }

    if (!date || date > getToday()) {
        alert("Please select a valid date.");
        return;
    }

    const transaction = {
        id: crypto.randomUUID
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random()}`,

        type,
        category,
        amount,
        date,
        description: description || category
    };

    transactions.unshift(transaction);

    saveTransactions();
    renderDashboard();

    closeForm();
});

// DASHBOARD

function renderDashboard() {
    let income = 0;
    let expense = 0;

    transactions.forEach(transaction => {
        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expense += transaction.amount;
        }
    });

    totalBalance.textContent = formatCurrency(income - expense);
    totalIncome.textContent = formatCurrency(income);
    totalExpense.textContent = formatCurrency(expense);
    totalTransactions.textContent = transactions.length;

    renderBudget();
    renderSavings();
    renderTransactions();

    renderMonthlyChart();
    renderCategoryChart();
    renderWeeklyChart();
}

// MONTHLY BUDGET

function renderBudget() {
    const monthData = getMonthTotals(getCurrentMonthKey());

    const budget = settings.budget;
    const spent = monthData.expense;

    const remaining = budget - spent;
    const percentage = budget > 0
        ? (spent / budget) * 100
        : 0;

    budgetAmount.textContent = formatCurrency(budget);
    budgetSpentText.textContent = `Spent: ${formatCurrency(spent)}`;

    budgetRemainingText.textContent = remaining >= 0
        ? `Left: ${formatCurrency(remaining)}`
        : `Over: ${formatCurrency(Math.abs(remaining))}`;

    budgetProgress.style.width = `${Math.min(percentage, 100)}%`;

    budgetStatus.className = "budget-status";

    if (percentage >= 100) {
        budgetProgress.style.background = "#c77a73";
        budgetStatus.textContent =
            `Budget exceeded by ${formatCurrency(Math.abs(remaining))}.`;
        budgetStatus.classList.add("danger");
    } else if (percentage >= 90) {
        budgetProgress.style.background = "#d3a45f";
        budgetStatus.textContent =
            "Careful! You have used more than 90% of your budget.";
        budgetStatus.classList.add("warning");
    } else if (percentage >= 70) {
        budgetProgress.style.background = "#d3b36e";
        budgetStatus.textContent =
            "You have used over 70% of your monthly budget.";
        budgetStatus.classList.add("warning");
    } else {
        budgetProgress.style.background = "#83a98a";
        budgetStatus.textContent =
            `${percentage.toFixed(1)}% of your budget used. You are within your limit.`;
    }
}

// SAVINGS GOAL

function renderSavings() {
    const monthData = getMonthTotals(getCurrentMonthKey());

    const target = settings.savings;
    const actualSavings = monthData.savings;

    const progress = target > 0
        ? Math.max(0, (actualSavings / target) * 100)
        : 0;

    const remaining = target - actualSavings;

    savingsAmount.textContent = formatCurrency(target);
    savedText.textContent = `Saved: ${formatCurrency(actualSavings)}`;

    savingsRemainingText.textContent = remaining > 0
        ? `To go: ${formatCurrency(remaining)}`
        : "Target achieved";

    savingsProgress.style.width = `${Math.min(progress, 100)}%`;

    if (actualSavings >= target && target > 0) {
        savingsStatus.textContent = "You have achieved your savings target.";
    } else if (actualSavings < 0) {
        savingsStatus.textContent =
            "Your expenses are higher than your income this month.";
    } else if (target === 0) {
        savingsStatus.textContent = "Set a savings target to track your progress.";
    } else {
        savingsStatus.textContent =
            `${progress.toFixed(1)}% of your savings target achieved.`;
    }
}

// SAVE BUDGET SETTINGS

function renderSettings() {
    budgetInput.value = settings.budget;
    savingsInput.value = settings.savings;
}

settingsForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const budget = Number(budgetInput.value);
    const savings = Number(savingsInput.value);

    if (!Number.isFinite(budget) || budget <= 0) {
        alert("Please enter a valid monthly budget.");
        return;
    }

    if (!Number.isFinite(savings) || savings < 0) {
        alert("Please enter a valid savings target.");
        return;
    }

    settings = {
        budget,
        savings
    };

    saveSettings();
    renderDashboard();

    alert("Your budget settings have been updated.");
});

// MONTHLY INCOME VS EXPENSE CHART

function renderMonthlyChart() {
    monthlyChart.innerHTML = "";

    const months = [];

    for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setDate(1);
        date.setMonth(date.getMonth() - i);

        const key =
            `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

        months.push({
            key,
            label: date.toLocaleDateString("en-IN", {
                month: "short"
            })
        });
    }

    const monthData = months.map(month => ({
        ...month,
        ...getMonthTotals(month.key)
    }));

    const maximum = Math.max(
        1,
        ...monthData.map(item => Math.max(item.income, item.expense))
    );

    monthData.forEach(item => {
        const column = document.createElement("div");
        column.className = "month-column";

        const bars = document.createElement("div");
        bars.className = "month-bars";

        const incomeBar = document.createElement("div");
        incomeBar.className = "month-bar income-bar";
        incomeBar.style.height =
            `${Math.max(2, (item.income / maximum) * 100)}%`;
        incomeBar.title = `Income: ${formatCurrency(item.income)}`;

        const expenseBar = document.createElement("div");
        expenseBar.className = "month-bar expense-bar";
        expenseBar.style.height =
            `${Math.max(2, (item.expense / maximum) * 100)}%`;
        expenseBar.title = `Expense: ${formatCurrency(item.expense)}`;

        const label = document.createElement("span");
        label.className = "month-label";
        label.textContent = item.label;

        bars.append(incomeBar, expenseBar);
        column.append(bars, label);

        monthlyChart.appendChild(column);
    });
}

// CATEGORY DONUT CHART

function renderCategoryChart() {
    const monthTransactions = getMonthTransactions(getCurrentMonthKey())
        .filter(transaction => transaction.type === "expense");

    const categoryTotals = {};

    monthTransactions.forEach(transaction => {
        categoryTotals[transaction.category] =
            (categoryTotals[transaction.category] || 0) + transaction.amount;
    });

    const entries = Object.entries(categoryTotals)
        .sort((a, b) => b[1] - a[1]);

    const total = entries.reduce((sum, entry) => sum + entry[1], 0);

    donutTotal.textContent = formatCurrency(total);
    categoryLegend.innerHTML = "";

    if (total === 0) {
        categoryChart.style.background =
            "conic-gradient(#e9eee7 0deg 360deg)";

        const message = document.createElement("p");
        message.className = "no-category-data";
        message.textContent = "No expenses recorded this month.";
        categoryLegend.appendChild(message);

        return;
    }

    let currentAngle = 0;
    const gradientParts = [];

    entries.forEach(([category, amount]) => {
        const color = categoryColors[category] || categoryColors.Other;
        const angle = (amount / total) * 360;
        const nextAngle = currentAngle + angle;

        gradientParts.push(
            `${color} ${currentAngle}deg ${nextAngle}deg`
        );

        currentAngle = nextAngle;

        const row = document.createElement("div");
        row.className = "category-legend-item";

        const left = document.createElement("div");
        left.className = "category-legend-name";

        const dot = document.createElement("span");
        dot.className = "category-legend-dot";
        dot.style.backgroundColor = color;

        const name = document.createElement("span");
        name.textContent = category;

        const value = document.createElement("span");
        value.className = "category-legend-value";
        value.textContent = formatCurrency(amount);

        left.append(dot, name);
        row.append(left, value);

        categoryLegend.appendChild(row);
    });

    categoryChart.style.background =
        `conic-gradient(${gradientParts.join(", ")})`;
}

// WEEKLY SPENDING CHART

function renderWeeklyChart() {
    weeklyChart.innerHTML = "";

    const days = [];

    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);

        const key =
            `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

        const spent = transactions
            .filter(transaction =>
                transaction.type === "expense" &&
                transaction.date === key
            )
            .reduce((sum, transaction) => sum + transaction.amount, 0);

        days.push({
            key,
            label: date.toLocaleDateString("en-IN", {
                weekday: "short"
            }),
            spent
        });
    }

    const maximum = Math.max(1, ...days.map(day => day.spent));

    days.forEach(day => {
        const column = document.createElement("div");
        column.className = "week-column";

        const barArea = document.createElement("div");
        barArea.className = "week-bar-area";

        const bar = document.createElement("div");
        bar.className = "week-bar";

        bar.style.height =
            `${day.spent === 0 ? 2 : Math.max(3, (day.spent / maximum) * 100)}%`;

        bar.title = `${day.label}: ${formatCurrency(day.spent)}`;

        const label = document.createElement("span");
        label.className = "week-label";
        label.textContent = day.label;

        barArea.appendChild(bar);
        column.append(barArea, label);

        weeklyChart.appendChild(column);
    });
}

// TRANSACTION HISTORY

function renderTransactions() {
    const filter = filterSelect.value;

    const filteredTransactions = transactions.filter(transaction =>
        filter === "all" || transaction.type === filter
    );

    transactionList.innerHTML = "";

    if (filteredTransactions.length === 0) {
        const emptyState = document.createElement("div");
        emptyState.className = "empty-state";

        const line = document.createElement("div");
        line.className = "empty-line";

        const heading = document.createElement("h3");
        heading.textContent = transactions.length === 0
            ? "No transactions yet"
            : "No matching transactions";

        const paragraph = document.createElement("p");
        paragraph.textContent = transactions.length === 0
            ? "Your transactions will appear here once you add them."
            : "Try selecting a different filter.";

        emptyState.append(line, heading, paragraph);
        transactionList.appendChild(emptyState);

        return;
    }

    filteredTransactions.forEach(transaction => {
        const item = document.createElement("div");
        item.className = "transaction-item";

        const left = document.createElement("div");
        left.className = "transaction-left";

        const color = categoryColors[transaction.category] ||
            categoryColors.Other;

        const dot = document.createElement("span");
        dot.className = "category-mark";
        dot.style.backgroundColor = color;

        const info = document.createElement("div");
        info.className = "transaction-info";

        const title = document.createElement("h4");
        title.textContent = transaction.description;

        const meta = document.createElement("div");
        meta.className = "transaction-meta";

        const category = document.createElement("span");
        category.className = "category-name";
        category.textContent = transaction.category;
        category.style.backgroundColor = `${color}25`;
        category.style.color = color;

        const date = document.createElement("span");
        date.textContent = formatDate(transaction.date);

        meta.append(category, date);
        info.append(title, meta);
        left.append(dot, info);

        const right = document.createElement("div");
        right.className = "transaction-right";

        const amount = document.createElement("span");

        if (transaction.type === "income") {
            amount.className = "transaction-amount income-amount";
            amount.textContent = `+ ${formatCurrency(transaction.amount)}`;
        } else {
            amount.className = "transaction-amount expense-amount";
            amount.textContent = `- ${formatCurrency(transaction.amount)}`;
        }

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.type = "button";
        deleteBtn.textContent = "×";
        deleteBtn.setAttribute("aria-label", "Delete transaction");

        deleteBtn.addEventListener("click", function () {
            deleteTransaction(transaction.id);
        });

        right.append(amount, deleteBtn);
        item.append(left, right);

        transactionList.appendChild(item);
    });
}

// DELETE TRANSACTION

function deleteTransaction(id) {
    const confirmed = confirm("Delete this transaction?");

    if (!confirmed) {
        return;
    }

    transactions = transactions.filter(transaction =>
        transaction.id !== id
    );

    saveTransactions();
    renderDashboard();
}

// FILTER

filterSelect.addEventListener("change", renderTransactions);

// INITIAL SETUP

function initializeApp() {
    updateCategories();

    dateInput.value = getToday();

    renderSettings();
    renderDashboard();
}

initializeApp();
