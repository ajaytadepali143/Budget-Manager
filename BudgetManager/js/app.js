// Budget Manager App

const balanceEl = document.getElementById("balance");
const totalIncomeEl = document.getElementById("total-income");
const totalExpenseEl = document.getElementById("total-expense");
const transactionForm = document.getElementById("transaction-form");
const transactionListEl = document.getElementById("transaction-list");
const filterTypeEl = document.getElementById("filter-type");
const clearAllBtn = document.getElementById("clear-all");
const categorySummaryEl = document.getElementById("category-summary");

const STORAGE_KEY = "budget_manager_transactions_v1";

let transactions = [];

// Load from localStorage on start
document.addEventListener("DOMContentLoaded", () => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
        try {
            transactions = JSON.parse(saved);
        } catch (e) {
            transactions = [];
        }
    }
    setDefaultDate();
    render();
});

function setDefaultDate() {
    const dateInput = document.getElementById("date");
    const today = new Date().toISOString().split("T")[0];
    dateInput.value = today;
}

// Save to localStorage
function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

// Handle form submit
transactionForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const type = document.getElementById("type").value;
    const amountVal = document.getElementById("amount").value;
    const category = document.getElementById("category").value.trim();
    const description = document.getElementById("description").value.trim();
    const date = document.getElementById("date").value;

    const amount = parseFloat(amountVal);
    if (isNaN(amount) || amount <= 0) {
        alert("Please enter a valid amount greater than 0.");
        return;
    }

    if (!category) {
        alert("Please enter a category.");
        return;
    }

    const tx = {
        id: Date.now(),
        type,
        amount,
        category,
        description,
        date
    };

    transactions.unshift(tx);
    persist();
    render();

    transactionForm.reset();
    setDefaultDate();
});

// Render all UI: totals, list, summary
function render() {
    renderSummary();
    renderTransactions();
    renderCategorySummary();
}

function renderSummary() {
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach((tx) => {
        if (tx.type === "income") {
            totalIncome += tx.amount;
        } else {
            totalExpense += tx.amount;
        }
    });

    const balance = totalIncome - totalExpense;

    balanceEl.textContent = `₹${balance.toFixed(2)}`;
    totalIncomeEl.textContent = `₹${totalIncome.toFixed(2)}`;
    totalExpenseEl.textContent = `₹${totalExpense.toFixed(2)}`;
}

function renderTransactions() {
    const filter = filterTypeEl.value;
    transactionListEl.innerHTML = "";

    const filtered = transactions.filter((tx) => {
        if (filter === "all") return true;
        return tx.type === filter;
    });

    if (filtered.length === 0) {
        const emptyMsg = document.createElement("p");
        emptyMsg.textContent = "No transactions found.";
        emptyMsg.style.fontSize = "0.9rem";
        emptyMsg.style.color = "#777";
        emptyMsg.style.padding = "0.5rem 0.3rem";
        transactionListEl.appendChild(emptyMsg);
        return;
    }

    filtered.forEach((tx) => {
        const li = document.createElement("li");
        li.className = "transaction-item";

        const titleDiv = document.createElement("div");
        const title = document.createElement("div");
        title.className = "transaction-title";
        title.textContent = tx.category || "Uncategorized";

        const meta = document.createElement("div");
        meta.className = "transaction-meta";
        const dateStr = tx.date || "";
        meta.textContent = tx.description
            ? `${dateStr} • ${tx.description}`
            : dateStr;

        titleDiv.appendChild(title);
        titleDiv.appendChild(meta);

        const amountDiv = document.createElement("div");
        amountDiv.className = `transaction-amount ${tx.type}`;
        const sign = tx.type === "income" ? "+" : "-";
        amountDiv.textContent = `${sign}₹${tx.amount.toFixed(2)}`;

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.innerHTML = "&times;";
        deleteBtn.addEventListener("click", () => handleDelete(tx.id));

        li.appendChild(titleDiv);
        li.appendChild(amountDiv);
        li.appendChild(deleteBtn);

        transactionListEl.appendChild(li);
    });
}

function handleDelete(id) {
    if (!confirm("Delete this transaction?")) return;
    transactions = transactions.filter((tx) => tx.id !== id);
    persist();
    render();
}

filterTypeEl.addEventListener("change", () => {
    renderTransactions();
});

clearAllBtn.addEventListener("click", () => {
    if (transactions.length === 0) return;
    if (!confirm("This will remove all transactions. Continue?")) return;
    transactions = [];
    persist();
    render();
});

function renderCategorySummary() {
    categorySummaryEl.innerHTML = "";
    if (transactions.length === 0) {
        const p = document.createElement("p");
        p.textContent = "No data to show yet. Add some transactions.";
        p.style.fontSize = "0.9rem";
        p.style.color = "#777";
        categorySummaryEl.appendChild(p);
        return;
    }

    const categoryMap = {};
    transactions.forEach((tx) => {
        const key = tx.category || "Uncategorized";
        if (!categoryMap[key]) {
            categoryMap[key] = { income: 0, expense: 0 };
        }
        categoryMap[key][tx.type] += tx.amount;
    });

    Object.keys(categoryMap).forEach((cat) => {
        const data = categoryMap[cat];
        const net = data.income - data.expense;

        const pill = document.createElement("div");
        pill.className = "category-pill";

        const title = document.createElement("h4");
        title.textContent = cat;

        const p = document.createElement("p");
        p.textContent = `Income: ₹${data.income.toFixed(2)} | Expense: ₹${data.expense.toFixed(2)} | Net: ₹${net.toFixed(2)}`;

        pill.appendChild(title);
        pill.appendChild(p);
        categorySummaryEl.appendChild(pill);
    });
}
