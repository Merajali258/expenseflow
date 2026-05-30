const categories = {
            income: [
                { id: "salary", label: "Salary", icon: "briefcase", color: "from-emerald-400 to-emerald-600", emoji: "💼" },
                { id: "freelance", label: "Freelance", icon: "code", color: "from-cyan-400 to-cyan-600", emoji: "💻" },
                { id: "investments", label: "Investments", icon: "trending-up", color: "from-purple-400 to-purple-600", emoji: "📈" },
                { id: "cash", label: "Pocket Money/Cash", icon: "wallet", color: "from-amber-400 to-amber-600", emoji: "💵" },
                { id: "others_inc", label: "Other Income", icon: "plus-square", color: "from-slate-400 to-slate-600", emoji: "🎁" }
            ],
            expense: [
                { id: "food", label: "Food & Dining", icon: "utensils", color: "from-orange-400 to-orange-600", emoji: "🍕" },
                { id: "rent", label: "Rent & Housing", icon: "home", color: "from-indigo-400 to-indigo-600", emoji: "🏠" },
                { id: "groceries", label: "Groceries", icon: "shopping-bag", color: "from-green-400 to-green-600", emoji: "🥦" },
                { id: "utilities", label: "Bills & Utilities", icon: "zap", color: "from-yellow-400 to-yellow-600", emoji: "⚡" },
                { id: "travel", label: "Transit & Travel", icon: "car", color: "from-blue-400 to-blue-600", emoji: "🚗" },
                { id: "shopping", label: "Shopping", icon: "shopping-cart", color: "from-pink-400 to-pink-600", emoji: "🛍️" },
                { id: "entertainment", label: "Entertainment", icon: "film", color: "from-red-400 to-red-600", emoji: "🍿" },
                { id: "health", label: "Medical & Health", icon: "heart-pulse", color: "from-rose-400 to-rose-600", emoji: "🩺" },
                { id: "education", label: "Education", icon: "book-open", color: "from-sky-400 to-sky-600", emoji: "📚" },
                { id: "others_exp", label: "Other Expenses", icon: "minus-square", color: "from-slate-400 to-slate-600", emoji: "💸" }
            ]
        };

        // Reactive Application State
        let state = {
            transactions: [],
            currentView: 'dashboard'
        };

        // Globals for Chart instances to clear and redraw on state modifications
        let expenseChartInstance = null;
        let largeAnalyticsChartInstance = null;

        // Initialize App
        document.addEventListener("DOMContentLoaded", () => {
            // Load and parse transactions from storage
            const savedData = localStorage.getItem("rupee_keep_txs");
            if (savedData) {
                try {
                    state.transactions = JSON.parse(savedData);
                } catch (e) {
                    state.transactions = [];
                }
            } else {
                // Seed mock data for stunning first-time user preview
                seedInitialData();
            }

            // Sync theme configuration on boot
            initTheme();
            
            // Set friendly greeting date
            initDateDisplay();

            // Populate filters and forms
            populateFormCategories('income');
            buildRegistryFilters();

            // Render view state & bind elements
            renderApp();
            lucide.createIcons();

            // Set up search and filter live bindings
            setupEventBindings();
        });

        // Initialize friendly greeting
        function initDateDisplay() {
            const dateStrElem = document.getElementById("currentDateString");
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            dateStrElem.textContent = new Date().toLocaleDateString('en-IN', options);
        }

        // Seeds sample transactions representing premium user behavior
        function seedInitialData() {
            const today = new Date();
            const formatOffsetDate = (daysAgo) => {
                const date = new Date();
                date.setDate(today.getDate() - daysAgo);
                return date.toISOString().split('T')[0];
            };

            state.transactions = [
                { id: "tx-1", type: "income", category: "salary", amount: 125000, date: formatOffsetDate(5), description: "Monthly Corporate Salary" },
                { id: "tx-2", type: "income", category: "freelance", amount: 18500, date: formatOffsetDate(3), description: "UI Design Project Freelance" },
                { id: "tx-3", type: "expense", category: "rent", amount: 24000, date: formatOffsetDate(4), description: "BHK Rent Payment" },
                { id: "tx-4", type: "expense", category: "groceries", amount: 4850, date: formatOffsetDate(2), description: "Zepto Weekly Grocery Delivery" },
                { id: "tx-5", type: "expense", category: "food", amount: 2450, date: formatOffsetDate(1), description: "Dinner with Friends at Barbeque Nation" },
                { id: "tx-6", type: "expense", category: "travel", amount: 3500, date: formatOffsetDate(0), description: "Outstation Ola Cab Fare" },
                { id: "tx-7", type: "expense", category: "utilities", amount: 5600, date: formatOffsetDate(3), description: "Tata Power Electricity Bill" }
            ];
            persistData();
        }

        // Commit modifications to Local Storage
        function persistData() {
            localStorage.setItem("rupee_keep_txs", JSON.stringify(state.transactions));
        }

        // High Fidelity Currency Formatter (Indian Number System Standard)
        function formatINR(number) {
            return new Intl.NumberFormat('en-IN', {
                style: 'currency',
                currency: 'INR',
                maximumFractionDigits: 2
            }).format(number);
        }

        // State Machine Render Engine
        function renderApp() {
            calculateMetrics();
            renderTransactionFeed();
            renderRegistryTable();
            renderProportionBars();
            updateChart();
            lucide.createIcons();
        }

        // Compute balances, total income, total expenses
        function calculateMetrics() {
            let totalInc = 0;
            let totalExp = 0;
            let countInc = 0;
            let countExp = 0;

            state.transactions.forEach(tx => {
                const amt = parseFloat(tx.amount);
                if (tx.type === 'income') {
                    totalInc += amt;
                    countInc++;
                } else {
                    totalExp += amt;
                    countExp++;
                }
            });

            const netBal = totalInc - totalExp;

            // Animate or bind values to UI
            document.getElementById("netBalance").textContent = formatINR(netBal);
            document.getElementById("totalIncome").textContent = formatINR(totalInc);
            document.getElementById("totalExpense").textContent = formatINR(totalExp);

            // Bind transaction stats
            document.getElementById("incomeCount").textContent = countInc;
            document.getElementById("expenseCount").textContent = countExp;
        }

        // Populate Add / Edit modal category select menu dynamically
        function populateFormCategories(type) {
            const selectEl = document.getElementById("formCategory");
            selectEl.innerHTML = '';
            
            categories[type].forEach(cat => {
                const opt = document.createElement("option");
                opt.value = cat.id;
                opt.textContent = `${cat.emoji} ${cat.label}`;
                selectEl.appendChild(opt);
            });
        }

        // Dynamic category labels retriever helper
        function getCategoryDetails(type, catId) {
            const catObj = categories[type].find(c => c.id === catId);
            return catObj || { label: "General", icon: "circle-dollar-sign", color: "from-gray-400 to-gray-600", emoji: "💵" };
        }

        // Populate filters on Advanced Ledger registry
        function buildRegistryFilters() {
            const selectEl = document.getElementById("registryCategoryFilter");
            selectEl.innerHTML = '<option value="all">All Sectors</option>';

            // Combine both groups for selection
            const combined = [...categories.income, ...categories.expense];
            combined.forEach(cat => {
                const opt = document.createElement("option");
                opt.value = cat.id;
                opt.textContent = `${cat.emoji} ${cat.label}`;
                selectEl.appendChild(opt);
            });
        }

        // Render Recent Ledger elements dynamically
        function renderTransactionFeed() {
            const listContainer = document.getElementById("recentTransactionsList");
            const searchVal = document.getElementById("searchBar").value.toLowerCase();
            const filterVal = document.getElementById("categoryFilter").value;

            listContainer.innerHTML = '';

            // Filter transactions
            let filtered = state.transactions.filter(tx => {
                const matchSearch = tx.description.toLowerCase().includes(searchVal) || 
                                    getCategoryDetails(tx.type, tx.category).label.toLowerCase().includes(searchVal);
                
                let matchCat = true;
                if (filterVal === 'income') {
                    matchCat = tx.type === 'income';
                } else if (filterVal === 'expense') {
                    matchCat = tx.type === 'expense';
                }

                return matchSearch && matchCat;
            });

            // Sort by absolute date newest first
            filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

            // Show empty placeholder inside panel
            if (filtered.length === 0) {
                listContainer.innerHTML = `
                    <div class="flex flex-col items-center justify-center h-full py-10 text-center">
                        <div class="p-3 bg-gray-50 dark:bg-slate-800 rounded-full text-gray-400 mb-2">
                            <i data-lucide="receipt" class="w-8 h-8"></i>
                        </div>
                        <p class="text-sm font-semibold text-gray-500">No matching items</p>
                        <p class="text-xs text-gray-400">Try broad terms or clear query fields.</p>
                    </div>
                `;
                lucide.createIcons();
                return;
            }

            // Display listing
            filtered.forEach(tx => {
                const details = getCategoryDetails(tx.type, tx.category);
                const isInc = tx.type === 'income';
                const sign = isInc ? '+' : '-';
                const amtColor = isInc ? 'text-emerald-500' : 'text-red-500';

                const cardHtml = `
                    <div class="flex items-center justify-between p-3.5 bg-gray-50 hover:bg-gray-100/80 dark:bg-slate-800/50 dark:hover:bg-slate-800 rounded-xl transition duration-150">
                        <div class="flex items-center space-x-3.5">
                            <div class="w-10 h-10 rounded-xl bg-gradient-to-br ${details.color} flex items-center justify-center text-white font-semibold text-lg shadow-sm">
                                ${details.emoji}
                            </div>
                            <div>
                                <h5 class="font-bold text-sm text-gray-900 dark:text-white">${tx.description || details.label}</h5>
                                <div class="flex items-center space-x-2 mt-0.5">
                                    <span class="text-xs font-semibold text-gray-400">${details.label}</span>
                                    <span class="text-xs text-gray-300">•</span>
                                    <span class="text-xs text-gray-400">${formatDateFriendly(tx.date)}</span>
                                </div>
                            </div>
                        </div>
                        <div class="flex items-center space-x-3">
                            <div class="text-right">
                                <span class="font-bold text-sm ${amtColor}">${sign} ${formatINR(tx.amount)}</span>
                            </div>
                            <div class="flex items-center space-x-1">
                                <button onclick="editTransaction('${tx.id}')" class="p-1 rounded text-gray-400 hover:text-emerald-500 hover:bg-white dark:hover:bg-slate-700 transition" title="Edit">
                                    <i data-lucide="edit-2" class="w-3.5 h-3.5"></i>
                                </button>
                                <button onclick="deleteTransaction('${tx.id}')" class="p-1 rounded text-gray-400 hover:text-red-500 hover:bg-white dark:hover:bg-slate-700 transition" title="Delete">
                                    <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                `;
                listContainer.insertAdjacentHTML('beforeend', cardHtml);
            });
            lucide.createIcons();
        }

        // Render Comprehensive Registry table on All Transactions view
        function renderRegistryTable() {
            const tableBody = document.getElementById("registryTableBody");
            const emptyState = document.getElementById("registryEmptyState");

            // Extract filters
            const searchVal = document.getElementById("registrySearch").value.toLowerCase();
            const categoryVal = document.getElementById("registryCategoryFilter").value;
            const sortVal = document.getElementById("registrySort").value;

            tableBody.innerHTML = '';

            let filtered = state.transactions.filter(tx => {
                const matchSearch = tx.description.toLowerCase().includes(searchVal) || 
                                    getCategoryDetails(tx.type, tx.category).label.toLowerCase().includes(searchVal);
                const matchCat = categoryVal === 'all' || tx.category === categoryVal;
                return matchSearch && matchCat;
            });

            // Handle sorting selections
            if (sortVal === 'newest') {
                filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
            } else if (sortVal === 'oldest') {
                filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
            } else if (sortVal === 'highest') {
                filtered.sort((a, b) => b.amount - a.amount);
            } else if (sortVal === 'lowest') {
                filtered.sort((a, b) => a.amount - b.amount);
            }

            if (filtered.length === 0) {
                tableBody.parentElement.classList.add("hidden");
                emptyState.classList.remove("hidden");
                return;
            }

            tableBody.parentElement.classList.remove("hidden");
            emptyState.classList.add("hidden");

            filtered.forEach(tx => {
                const details = getCategoryDetails(tx.type, tx.category);
                const isInc = tx.type === 'income';
                const sign = isInc ? '+' : '-';
                const badgeStyle = isInc ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400' : 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400';

                const rowHtml = `
                    <tr class="border-b border-gray-100 dark:border-slate-800/50 hover:bg-gray-50/50 dark:hover:bg-slate-800/30 transition">
                        <td class="py-3 px-4 font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap">${formatDateFriendly(tx.date)}</td>
                        <td class="py-3 px-4 whitespace-nowrap">
                            <span class="inline-flex items-center px-2 py-1 text-xs font-bold rounded-lg uppercase ${badgeStyle}">
                                ${tx.type}
                            </span>
                        </td>
                        <td class="py-3 px-4 whitespace-nowrap">
                            <span class="flex items-center space-x-1.5 font-semibold text-gray-700 dark:text-gray-300">
                                <span class="text-sm">${details.emoji}</span>
                                <span>${details.label}</span>
                            </span>
                        </td>
                        <td class="py-3 px-4 font-medium text-gray-900 dark:text-white max-w-xs truncate">${tx.description || '-'}</td>
                        <td class="py-3 px-4 text-right font-extrabold whitespace-nowrap text-gray-900 dark:text-white">
                            <span class="${isInc ? 'text-emerald-500' : 'text-red-500'}">${sign} ${formatINR(tx.amount)}</span>
                        </td>
                        <td class="py-3 px-4 text-center whitespace-nowrap">
                            <div class="flex items-center justify-center space-x-2">
                                <button onclick="editTransaction('${tx.id}')" class="p-1.5 rounded-lg text-gray-400 hover:text-emerald-500 hover:bg-gray-50 dark:hover:bg-slate-800 transition">
                                    <i data-lucide="edit-3" class="w-4 h-4"></i>
                                </button>
                                <button onclick="deleteTransaction('${tx.id}')" class="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-gray-50 dark:hover:bg-slate-800 transition">
                                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                                </button>
                            </div>
                        </td>
                    </tr>
                `;
                tableBody.insertAdjacentHTML('beforeend', rowHtml);
            });
            lucide.createIcons();
        }

        // Render proportionate progress shares on Analytics page
        function renderProportionBars() {
            const container = document.getElementById("proportionProgressContainer");
            container.innerHTML = '';

            const expenseTxs = state.transactions.filter(tx => tx.type === 'expense');
            const totalExp = expenseTxs.reduce((acc, tx) => acc + parseFloat(tx.amount), 0);

            if (expenseTxs.length === 0) {
                container.innerHTML = `
                    <div class="flex flex-col items-center justify-center py-12 text-center text-gray-400">
                        <i data-lucide="bar-chart-2" class="w-10 h-10 mb-2"></i>
                        <p class="text-sm font-semibold">No Expense proportions</p>
                    </div>
                `;
                return;
            }

            // Aggregate totals per category
            const aggregates = {};
            expenseTxs.forEach(tx => {
                aggregates[tx.category] = (aggregates[tx.category] || 0) + parseFloat(tx.amount);
            });

            // Transform & sort by volume
            const dataArray = Object.keys(aggregates).map(catId => {
                const details = getCategoryDetails('expense', catId);
                return {
                    id: catId,
                    label: details.label,
                    amount: aggregates[catId],
                    percentage: (aggregates[catId] / totalExp) * 100,
                    color: details.color,
                    emoji: details.emoji
                };
            }).sort((a, b) => b.amount - a.amount);

            dataArray.forEach(item => {
                const barHtml = `
                    <div class="space-y-1.5">
                        <div class="flex justify-between items-center text-xs font-bold">
                            <span class="flex items-center space-x-1.5 text-gray-700 dark:text-gray-300">
                                <span>${item.emoji}</span>
                                <span>${item.label}</span>
                            </span>
                            <span class="text-gray-900 dark:text-white">
                                ${formatINR(item.amount)} 
                                <span class="text-gray-400 font-normal">(${item.percentage.toFixed(1)}%)</span>
                            </span>
                        </div>
                        <div class="w-full bg-gray-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                            <div class="bg-gradient-to-r ${item.color} h-full rounded-full transition-all duration-500" style="width: ${item.percentage}%"></div>
                        </div>
                    </div>
                `;
                container.insertAdjacentHTML('beforeend', barHtml);
            });
        }

        // Helpers: Date Formatter
        function formatDateFriendly(dateStr) {
            const date = new Date(dateStr);
            const options = { day: '2-digit', month: 'short', year: 'numeric' };
            return date.toLocaleDateString('en-IN', options);
        }

        // Event bindings setup
        function setupEventBindings() {
            // Dashboard search & category filters
            document.getElementById("searchBar").addEventListener("input", renderTransactionFeed);
            document.getElementById("categoryFilter").addEventListener("change", renderTransactionFeed);

            // Registry Table search & filters
            document.getElementById("registrySearch").addEventListener("input", renderRegistryTable);
            document.getElementById("registryCategoryFilter").addEventListener("change", renderRegistryTable);
            document.getElementById("registrySort").addEventListener("change", renderRegistryTable);

            // Responsive Mobile Menu Handlers
            const sidebar = document.getElementById("sidebar");
            const mobileBtn = document.getElementById("mobileMenuBtn");
            const overlay = document.getElementById("sidebarOverlay");

            const toggleMobileSidebar = () => {
                sidebar.classList.toggle("-translate-x-full");
                overlay.classList.toggle("hidden");
            };

            mobileBtn.addEventListener("click", toggleMobileSidebar);
            overlay.addEventListener("click", toggleMobileSidebar);

            // Intercept navigation toggles for mobile view switches
            const navButtons = sidebar.querySelectorAll("nav button");
            navButtons.forEach(btn => {
                btn.addEventListener("click", () => {
                    if (window.innerWidth < 768) {
                        toggleMobileSidebar();
                    }
                });
            });
        }

        // View Router Controller
        function switchView(viewName) {
            state.currentView = viewName;

            // Update title
            const viewTitle = document.getElementById("viewTitle");
            if (viewName === 'dashboard') {
                viewTitle.textContent = "Financial Dashboard";
            } else if (viewName === 'transactions') {
                viewTitle.textContent = "All Transactions";
            } else if (viewName === 'analytics') {
                viewTitle.textContent = "Category Analysis";
            }

            // Hide all views
            document.getElementById("view-dashboard-section").classList.add("hidden");
            document.getElementById("view-transactions-section").classList.add("hidden");
            document.getElementById("view-analytics-section").classList.add("hidden");

            // Show selected view
            document.getElementById(`view-${viewName}-section`).classList.remove("hidden");

            // Reset navigation active state styling
            const navs = ['dashboard', 'transactions', 'analytics'];
            navs.forEach(n => {
                const navBtn = document.getElementById(`nav-${n}`);
                if (n === viewName) {
                    navBtn.className = "w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition duration-150 font-medium text-sm bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400";
                } else {
                    navBtn.className = "w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition duration-150 font-medium text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800";
                }
            });

            // Recalculate metrics & charts
            renderApp();
        }

        // Dark Theme System Initializer
        function initTheme() {
            const themeBtn = document.getElementById("themeToggle");
            const mobileThemeBtn = document.getElementById("themeToggleMobile");

            const toggleTheme = () => {
                const html = document.documentElement;
                if (html.classList.contains("dark")) {
                    html.classList.remove("dark");
                    localStorage.setItem("rupee_keep_theme", "light");
                } else {
                    html.classList.add("dark");
                    localStorage.setItem("rupee_keep_theme", "dark");
                }
            };

            themeBtn.addEventListener("click", toggleTheme);
            mobileThemeBtn.addEventListener("click", toggleTheme);

            // Apply saved settings
            const savedTheme = localStorage.getItem("rupee_keep_theme");
            if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                document.documentElement.classList.add("dark");
            } else {
                document.documentElement.classList.remove("dark");
            }
        }

        // Form handling: Change Categories dynamically based on dynamic user selection (Income / Expense)
        function toggleFormType(type) {
            const incLabel = document.getElementById("typeIncomeLabel");
            const expLabel = document.getElementById("typeExpenseLabel");

            if (type === 'income') {
                incLabel.className = "flex items-center justify-center space-x-2 py-2 px-4 rounded-xl border-2 border-emerald-500/20 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 cursor-pointer font-bold text-sm transition-all shadow-sm";
                expLabel.className = "flex items-center justify-center space-x-2 py-2 px-4 rounded-xl border border-gray-200 dark:border-slate-700 text-gray-500 cursor-pointer font-bold text-sm transition-all";
                populateFormCategories('income');
            } else {
                expLabel.className = "flex items-center justify-center space-x-2 py-2 px-4 rounded-xl border-2 border-red-500/20 bg-red-50/50 dark:bg-red-950/20 text-red-600 dark:text-red-400 cursor-pointer font-bold text-sm transition-all shadow-sm";
                incLabel.className = "flex items-center justify-center space-x-2 py-2 px-4 rounded-xl border border-gray-200 dark:border-slate-700 text-gray-500 cursor-pointer font-bold text-sm transition-all";
                populateFormCategories('expense');
            }
        }

        // Open transaction dialog overlay
        function openTransactionModal(defaultType = 'expense', editId = null) {
            const modal = document.getElementById("transactionModal");
            const form = document.getElementById("transactionForm");
            const modalTitle = document.getElementById("modalTitle");

            form.reset();
            document.getElementById("editId").value = editId || '';
            
            // Default date helper to today in India time zone
            const todayStr = new Date().toISOString().split('T')[0];
            document.getElementById("formDate").value = todayStr;

            if (editId) {
                // Find existing target
                const tx = state.transactions.find(t => t.id === editId);
                if (tx) {
                    modalTitle.textContent = "Modify Transaction";
                    // Toggle type inputs
                    if (tx.type === 'income') {
                        document.getElementById("typeIncome").checked = true;
                        toggleFormType('income');
                    } else {
                        document.getElementById("typeExpense").checked = true;
                        toggleFormType('expense');
                    }
                    
                    document.getElementById("formCategory").value = tx.category;
                    document.getElementById("formAmount").value = tx.amount;
                    document.getElementById("formDate").value = tx.date;
                    document.getElementById("formDescription").value = tx.description || '';
                }
            } else {
                modalTitle.textContent = defaultType === 'income' ? "Add Incoming Revenue" : "Add Outgoing Expense";
                if (defaultType === 'income') {
                    document.getElementById("typeIncome").checked = true;
                    toggleFormType('income');
                } else {
                    document.getElementById("typeExpense").checked = true;
                    toggleFormType('expense');
                }
            }

            modal.classList.remove("hidden");
            setTimeout(() => {
                modal.querySelector(".transform").classList.remove("scale-95");
                modal.querySelector(".transform").classList.add("scale-100");
            }, 10);
        }

        // Close modal dialog animation gracefully
        function closeTransactionModal() {
            const modal = document.getElementById("transactionModal");
            modal.querySelector(".transform").classList.add("scale-95");
            modal.querySelector(".transform").classList.remove("scale-100");
            setTimeout(() => {
                modal.classList.add("hidden");
            }, 150);
        }

        // Form Submit handler (Upsert actions)
        function handleFormSubmit(e) {
            e.preventDefault();

            const editId = document.getElementById("editId").value;
            const type = document.querySelector('input[name="type"]:checked').value;
            const category = document.getElementById("formCategory").value;
            const amount = parseFloat(document.getElementById("formAmount").value);
            const date = document.getElementById("formDate").value;
            const description = document.getElementById("formDescription").value.trim();

            if (isNaN(amount) || amount <= 0) {
                showToast("Please enter a valid monetary amount.", "error");
                return;
            }

            if (editId) {
                // Update
                const index = state.transactions.findIndex(t => t.id === editId);
                if (index !== -1) {
                    state.transactions[index] = { id: editId, type, category, amount, date, description };
                    showToast("Transaction modified successfully!");
                }
            } else {
                // Insert new
                const newTx = {
                    id: 'tx-' + Date.now(),
                    type,
                    category,
                    amount,
                    date,
                    description
                };
                state.transactions.push(newTx);
                showToast("New transaction logged!");
            }

            persistData();
            renderApp();
            closeTransactionModal();
        }

        // Initiates Edit state
        function editTransaction(id) {
            openTransactionModal('expense', id);
        }

        // Interactive Delete Operation
        function deleteTransaction(id) {
            const tx = state.transactions.find(t => t.id === id);
            const label = tx ? (tx.description || getCategoryDetails(tx.type, tx.category).label) : 'transaction';
            
            // Fully integrated modern modal confirm check
            const confirmDel = confirm(`Are you sure you want to delete "${label}"?`);
            if (confirmDel) {
                state.transactions = state.transactions.filter(t => t.id !== id);
                persistData();
                renderApp();
                showToast("Transaction removed from register.", "warning");
            }
        }

        // Charts configuration engine
        function updateChart() {
            const expenseTxs = state.transactions.filter(tx => tx.type === 'expense');
            const totals = {};

            expenseTxs.forEach(tx => {
                totals[tx.category] = (totals[tx.category] || 0) + parseFloat(tx.amount);
            });

            const labels = [];
            const data = [];
            const backgroundColors = [];

            // Preset distinct modern colors mapping
            const colorMapping = {
                food: '#f97316',
                rent: '#6366f1',
                groceries: '#22c55e',
                utilities: '#eab308',
                travel: '#3b82f6',
                shopping: '#ec4899',
                entertainment: '#ef4444',
                health: '#f43f5e',
                education: '#0ea5e9',
                others_exp: '#64748b'
            };

            Object.keys(totals).forEach(catId => {
                const details = getCategoryDetails('expense', catId);
                labels.push(details.label);
                data.push(totals[catId]);
                backgroundColors.push(colorMapping[catId] || '#cbd5e1');
            });

            const hasData = data.length > 0;
            const emptyMsg = document.getElementById("emptyChartMsg");

            if (!hasData) {
                emptyMsg.classList.remove("hidden");
            } else {
                emptyMsg.classList.add("hidden");
            }

            // Top Category Sector Injections on Dashboard
            const sectorContainer = document.getElementById("topCategoriesContainer");
            sectorContainer.innerHTML = '';

            if (hasData) {
                // Sort categories by expenditure volume
                const sortedSectors = Object.keys(totals).map(catId => ({
                    id: catId,
                    amount: totals[catId],
                    details: getCategoryDetails('expense', catId)
                })).sort((a, b) => b.amount - a.amount).slice(0, 3);

                sortedSectors.forEach(sec => {
                    const secHtml = `
                        <div class="flex items-center justify-between p-2.5 rounded-xl bg-gray-50/50 dark:bg-slate-800/30">
                            <div class="flex items-center space-x-2.5">
                                <span class="text-xl">${sec.details.emoji}</span>
                                <span class="font-bold text-sm text-gray-700 dark:text-gray-300">${sec.details.label}</span>
                            </div>
                            <span class="text-sm font-extrabold text-red-500">${formatINR(sec.amount)}</span>
                        </div>
                    `;
                    sectorContainer.insertAdjacentHTML('beforeend', secHtml);
                });
            } else {
                sectorContainer.innerHTML = `
                    <div class="text-center py-6 text-gray-400 text-xs">
                        No active sector spending recorded.
                    </div>
                `;
            }

            // Standard configuration parameters for charts
            const chartConfig = {
                type: 'doughnut',
                data: {
                    labels: labels,
                    datasets: [{
                        data: data,
                        backgroundColor: backgroundColors,
                        borderWidth: 0,
                        hoverOffset: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                color: document.documentElement.classList.contains('dark') ? '#94a3b8' : '#475569',
                                font: {
                                    size: 11,
                                    weight: 'bold'
                                },
                                usePointStyle: true,
                                padding: 15
                            }
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    const value = context.raw;
                                    return ` ${context.label}: ${formatINR(value)}`;
                                }
                            }
                        }
                    },
                    cutout: '70%'
                }
            };

            // Update Dashboard Chart Instance
            if (expenseChartInstance) {
                expenseChartInstance.destroy();
            }
            if (hasData) {
                const ctx = document.getElementById('expenseChart').getContext('2d');
                expenseChartInstance = new Chart(ctx, chartConfig);
            }

            // Update Analytics Chart Instance
            if (largeAnalyticsChartInstance) {
                largeAnalyticsChartInstance.destroy();
            }
            if (state.currentView === 'analytics' && hasData) {
                const ctxLarge = document.getElementById('largeAnalyticsChart').getContext('2d');
                // Alter details slightly for larger analytics view
                const largeConfig = JSON.parse(JSON.stringify(chartConfig));
                largeConfig.options.plugins.legend.position = 'right';
                // Assign callbacks lost during JSON stringify serialization
                largeConfig.options.plugins.tooltip = {
                    callbacks: {
                        label: function(context) {
                            return ` ${context.label}: ${formatINR(context.raw)}`;
                        }
                    }
                };
                largeAnalyticsChartInstance = new Chart(ctxLarge, largeConfig);
            }
        }

        // Custom non-blocking visual Toast Notifications system
        function showToast(message, type = 'success') {
            const container = document.getElementById("toastContainer");
            const id = 'toast-' + Date.now();

            let icon = 'check-circle';
            let bgClass = 'bg-emerald-500 text-white';
            if (type === 'error') {
                icon = 'alert-triangle';
                bgClass = 'bg-red-500 text-white';
            } else if (type === 'warning') {
                icon = 'trash-2';
                bgClass = 'bg-amber-500 text-white';
            }

            const toastHtml = `
                <div id="${id}" class="flex items-center space-x-3 px-4 py-3 rounded-xl shadow-xl transition-all duration-300 transform translate-y-2 opacity-0 pointer-events-auto ${bgClass}">
                    <i data-lucide="${icon}" class="w-5 h-5 shrink-0"></i>
                    <span class="text-sm font-bold tracking-tight">${message}</span>
                </div>
            `;

            container.insertAdjacentHTML('beforeend', toastHtml);
            lucide.createIcons();

            const toastEl = document.getElementById(id);
            setTimeout(() => {
                toastEl.classList.remove('translate-y-2', 'opacity-0');
            }, 50);

            // Auto dismiss toast
            setTimeout(() => {
                toastEl.classList.add('opacity-0', 'scale-90');
                setTimeout(() => {
                    toastEl.remove();
                }, 300);
            }, 3500);
        }

        // Data Management: Local Backup JSON Exporter
        function exportData() {
            const backup = {
                version: "1.0",
                app: "RupeeKeep",
                exportedAt: new Date().toISOString(),
                transactions: state.transactions
            };

            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backup, null, 2));
            const downloadAnchor = document.createElement('a');
            downloadAnchor.setAttribute("href", dataStr);
            downloadAnchor.setAttribute("download", `RupeeKeep_Backup_${new Date().toISOString().split('T')[0]}.json`);
            document.body.appendChild(downloadAnchor);
            downloadAnchor.click();
            downloadAnchor.remove();
            showToast("Backup downloaded successfully.");
        }

        // Data Management: Local Backup JSON Importer Trigger
        function triggerImport() {
            document.getElementById("importFile").click();
        }

        // Data Management: File reader parser
        function importData(event) {
            const file = event.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const parsed = JSON.parse(e.target.result);
                    if (parsed.app === "RupeeKeep" && Array.isArray(parsed.transactions)) {
                        state.transactions = parsed.transactions;
                        persistData();
                        renderApp();
                        showToast("Financial backup imported successfully!");
                    } else {
                        showToast("Invalid backup structure. Check compatibility.", "error");
                    }
                } catch (err) {
                    showToast("Failed to parse file. Ensure valid JSON.", "error");
                }
            };
            reader.readAsText(file);
            // reset file selector
            event.target.value = '';
        }