/* =====================================
   FINTRACK - JAVASCRIPT
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    // 1. Get HTML elements
    const transactionForm = document.getElementById("transactionForm");
    const transactionTableBody = document.getElementById("transactionTableBody");

    const balanceElement = document.getElementById("totalBalance");
    const incomeElement = document.getElementById("totalIncome");
    const expenseElement = document.getElementById("totalExpenses");
    const savingsElement = document.getElementById("totalSavings");

    const dateInput = document.getElementById("transactionDate");
    const chartPeriod = document.getElementById("chartPeriod");
    const chartCanvas = document.getElementById("incomeExpenseChart");
    const currentMonthElement = document.getElementById("currentMonth");

    // 2. Today's date (local timezone)
    function getTodayLocal() {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    if (dateInput) {
        dateInput.value = getTodayLocal();
    }

    // Display current month in topbar
    if (currentMonthElement) {
        currentMonthElement.textContent = new Date().toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric"
        });
    }

    // 3. Demo transactions
    const demoTransactions = [
        {
            id: 1,
            title: "Grocery Shopping",
            type: "expense",
            category: "Food",
            amount: 3000,
            date: "2026-11-28"
        },
        {
            id: 2,
            title: "Monthly Salary",
            type: "income",
            category: "Salary",
            amount: 65000,
            date: "2026-11-01"
        },
        {
            id: 3,
            title: "Clothing Store",
            type: "expense",
            category: "Shopping",
            amount: 4000,
            date: "2026-11-26"
        },
        {
            id: 4,
            title: "Cab Ride",
            type: "expense",
            category: "Transport",
            amount: 1000,
            date: "2026-11-25"
        },
        {
            id: 5,
            title: "Electricity Bill",
            type: "expense",
            category: "Bills",
            amount: 8440,
            date: "2026-11-24"
        }
    ];

    // 4. Load saved transactions
    let transactions = JSON.parse(
        localStorage.getItem("fintrackTransactions")
    );

    if (!transactions) {
        transactions = demoTransactions;
        saveTransactions();
    }

    // 5. Save data
    function saveTransactions() {
        localStorage.setItem(
            "fintrackTransactions",
            JSON.stringify(transactions)
        );
    }

    // 6. Currency formatting
    function formatCurrency(amount) {
        return "₹" + Number(amount).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    // 7. Update summary cards
    function updateDashboard() {

        const totalIncome = transactions
            .filter(t => t.type === "income")
            .reduce((sum, t) => sum + Number(t.amount), 0);

        const totalExpenses = transactions
            .filter(t => t.type === "expense")
            .reduce((sum, t) => sum + Number(t.amount), 0);

        const balance = totalIncome - totalExpenses;
        const savings = balance;

        if (balanceElement) balanceElement.textContent = formatCurrency(balance);
        if (incomeElement) incomeElement.textContent = formatCurrency(totalIncome);
        if (expenseElement) expenseElement.textContent = formatCurrency(totalExpenses);
        if (savingsElement) savingsElement.textContent = formatCurrency(savings);
    }

    // 8. Safe text for HTML display
    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, function (char) {
            const replacements = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };
            return replacements[char];
        });
    }

    // 9. Render transaction table
    function renderTransactions() {

        if (!transactionTableBody) return;

        transactionTableBody.innerHTML = "";

        const sortedTransactions = [...transactions].sort(
            (a, b) => new Date(b.date) - new Date(a.date)
        );

        sortedTransactions.forEach(transaction => {

            const row = document.createElement("tr");

            const formattedDate = new Date(
                transaction.date + "T00:00:00"
            ).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric"
            });

            const amountClass = transaction.type === "income"
                ? "income-amount"
                : "expense-amount";

            const sign = transaction.type === "income" ? "+" : "-";

            const iconClass = transaction.type === "income"
                ? "income-bg"
                : "food-bg";

            const iconName = transaction.type === "income"
                ? "fa-wallet"
                : "fa-arrow-down";

            row.innerHTML = `
                <td>
                    <div class="transaction-name">
                        <div class="transaction-icon ${iconClass}">
                            <i class="fa-solid ${iconName}"></i>
                        </div>
                        <div>
                            <strong>${escapeHTML(transaction.title)}</strong>
                            <small>${escapeHTML(transaction.type)}</small>
                        </div>
                    </div>
                </td>
                <td>${escapeHTML(transaction.category)}</td>
                <td>${formattedDate}</td>
                <td class="amount ${amountClass}">
                    ${sign}${formatCurrency(transaction.amount)}
                </td>
                <td>
                    <button class="delete-transaction-btn" data-id="${transaction.id}" title="Delete transaction">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            `;

            transactionTableBody.appendChild(row);
        });
    }

    // 10. Chart setup
    let incomeExpenseChart = null;

    function getChartData(period) {

        const now = new Date();
        let labels = [];
        let incomeData = [];
        let expenseData = [];

        // This Week: Monday to Sunday
        if (period === "week") {

            labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
            incomeData = Array(7).fill(0);
            expenseData = Array(7).fill(0);

            const monday = new Date(now);
            const dayOffset = (now.getDay() + 6) % 7;
            monday.setDate(now.getDate() - dayOffset);
            monday.setHours(0, 0, 0, 0);

            transactions.forEach(t => {

                const transactionDate = new Date(t.date + "T00:00:00");
                const difference = Math.floor(
                    (transactionDate - monday) / (1000 * 60 * 60 * 24)
                );

                if (difference >= 0 && difference < 7) {
                    if (t.type === "income") {
                        incomeData[difference] += Number(t.amount);
                    } else {
                        expenseData[difference] += Number(t.amount);
                    }
                }
            });
        }

        // This Month: Week 1 to Week 5
        else if (period === "month") {

            labels = ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5"];
            incomeData = Array(5).fill(0);
            expenseData = Array(5).fill(0);

            transactions.forEach(t => {

                const transactionDate = new Date(t.date + "T00:00:00");

                if (
                    transactionDate.getMonth() === now.getMonth() &&
                    transactionDate.getFullYear() === now.getFullYear()
                ) {
                    const weekIndex = Math.min(
                        Math.floor((transactionDate.getDate() - 1) / 7),
                        4
                    );

                    if (t.type === "income") {
                        incomeData[weekIndex] += Number(t.amount);
                    } else {
                        expenseData[weekIndex] += Number(t.amount);
                    }
                }
            });
        }

        // This Year: January to December
        else if (period === "year") {

            labels = [
                "Jan", "Feb", "Mar", "Apr", "May", "Jun",
                "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
            ];

            incomeData = Array(12).fill(0);
            expenseData = Array(12).fill(0);

            transactions.forEach(t => {

                const transactionDate = new Date(t.date + "T00:00:00");

                if (transactionDate.getFullYear() === now.getFullYear()) {
                    const monthIndex = transactionDate.getMonth();

                    if (t.type === "income") {
                        incomeData[monthIndex] += Number(t.amount);
                    } else {
                        expenseData[monthIndex] += Number(t.amount);
                    }
                }
            });
        }

        return { labels, incomeData, expenseData };
    }

    // 11. Create / update chart
    function updateChart() {

        if (!chartCanvas || typeof Chart === "undefined") {
            console.warn("Chart.js or chart canvas is missing.");
            return;
        }

        const selectedPeriod = chartPeriod ? chartPeriod.value : "month";
        const chartData = getChartData(selectedPeriod);

        if (incomeExpenseChart) {
            incomeExpenseChart.data.labels = chartData.labels;
            incomeExpenseChart.data.datasets[0].data = chartData.incomeData;
            incomeExpenseChart.data.datasets[1].data = chartData.expenseData;
            incomeExpenseChart.update();
            return;
        }

        incomeExpenseChart = new Chart(chartCanvas, {
            type: "bar",
            data: {
                labels: chartData.labels,
                datasets: [
                    {
                        label: "Income",
                        data: chartData.incomeData,
                        backgroundColor: "#4f7df3",
                        borderRadius: 6,
                        barPercentage: 0.65
                    },
                    {
                        label: "Expenses",
                        data: chartData.expenseData,
                        backgroundColor: "#ff8b72",
                        borderRadius: 6,
                        barPercentage: 0.65
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: "index",
                    intersect: false
                },
                plugins: {
                    legend: {
                        position: "bottom",
                        labels: {
                            usePointStyle: true,
                            padding: 20
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                return context.dataset.label + ": " +
                                    formatCurrency(context.raw);
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function (value) {
                                return "₹" + Number(value).toLocaleString("en-IN");
                            }
                        },
                        grid: {
                            color: "#edf0f5"
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    // 12. Change chart period
    if (chartPeriod) {
        chartPeriod.addEventListener("change", updateChart);
    }

    // 13. Add transaction form
    if (transactionForm) {

        transactionForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const title = document.getElementById("transactionTitle").value.trim();
            const type = document.getElementById("transactionType").value;
            const category = document.getElementById("transactionCategory").value;
            const amount = Number(document.getElementById("transactionAmount").value);
            const date = document.getElementById("transactionDate").value;

            if (!title || !type || !category || amount <= 0 || !date) {
                alert("Please fill all fields with valid information.");
                return;
            }

            const newTransaction = {
                id: Date.now(),
                title,
                type,
                category,
                amount,
                date
            };

            transactions.push(newTransaction);

            saveTransactions();
            updateDashboard();
            renderTransactions();
            updateChart();

            transactionForm.reset();

            if (dateInput) {
                dateInput.value = getTodayLocal();
            }

            alert("Transaction added successfully!");
        });
    }

    // 14. Delete transaction
    if (transactionTableBody) {

        transactionTableBody.addEventListener("click", function (event) {

            const deleteButton = event.target.closest(".delete-transaction-btn");

            if (!deleteButton) return;

            const transactionId = Number(deleteButton.dataset.id);

            if (confirm("Are you sure you want to delete this transaction?")) {

                transactions = transactions.filter(
                    t => t.id !== transactionId
                );

                saveTransactions();
                updateDashboard();
                renderTransactions();
                updateChart();
            }
        });
    }

    // 15. Initialize dashboard
    updateDashboard();
    renderTransactions();
    updateChart();

    console.log("FinTrack dashboard loaded successfully!");
});