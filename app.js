const transactionForm = document.querySelector("#transactionForm");
const balance = document.querySelector("#balance");
const income = document.querySelector("#income");
const expense = document.querySelector("#expense");
const transactionList = document.querySelector(".transaction-list");

const emptyState =document.querySelector(".empty-state");

const addBtn =document.querySelector(".add-btn");

const sortInput =document.querySelector("#sort");

const titleInput = document.querySelector("#title");
const amountInput = document.querySelector("#amount");
const categoryInput = document.querySelector("#category");
const typeInput = document.querySelector("#type");
const dateInput = document.querySelector("#date");
const filterInput = document.querySelector("#filter");
const searchInput = document.querySelector("#search");

const totalTransactionsEl =document.querySelector("#totalTransactions");
const monthlyIncomeEl =document.querySelector("#monthlyIncome");
const monthlyExpenseEl =document.querySelector("#monthlyExpense");
const savingsRateEl =document.querySelector("#savingsRate");

const exportBtn =document.querySelector(".export-btn");

const themeBtn =document.querySelector(".theme-btn");
const themeIcon =document.querySelector(".theme-btn i");

const chips =document.querySelectorAll(".chip");

let editingId = null;

let transactions = [
    
];

const categoryIcons = {
    Food: "fa-burger",
    Travel: "fa-plane",
    Shopping: "fa-cart-shopping",
    Salary: "fa-briefcase",
    Bills: "fa-bolt",
    Entertainment: "fa-film",
    Others: "fa-box"
};

transactionForm.addEventListener("submit",(e)=>{

    e.preventDefault();

    const title = titleInput.value;
    const amount = amountInput.value;
    const category = categoryInput.value;
    const type = typeInput.value;
    const date = dateInput.value;

    const transaction = {
    id: Date.now(),
    title: title,
    amount: Number(amount),
    category: category,
    type: type,
    date: date
    };

    if(title === ""){
        alert("Please enter a title");
        return;
    }
    if(amount === ""){
        alert("Please enter an amount");
        return;
    }
    if(date === ""){
        alert("Please enter a date");
        return;
    }

    if(editingId){
        const index = transactions.findIndex(item => item.id === editingId);
        transactions[index] = {
            ...transaction,
            id: editingId
        };
        editingId = null;
        addBtn.textContent ="Add Transaction";
    }
    else{
        transactions.push(transaction);
    }

    saveTransactions();
    applyFilters();
    updateSummary();
    updateStats();
    transactionForm.reset();
});

function deleteTransaction(id){

    transactions =  transactions.filter(item =>item.id !== id);
    saveTransactions();
    applyFilters();
    updateStats();
    updateSummary();

}

function updateSummary() {

    const totalIncome =transactions.filter(item => item.type === "Income").reduce((acc,item)=>acc+item.amount,0);
    const totalExpense =transactions.filter(item => item.type === "Expense").reduce((acc,item)=>acc+item.amount,0);
    const totalBalance =totalIncome-totalExpense;

    balance.textContent =`₹${totalBalance}`;
    income.textContent =`₹${totalIncome}`;
    expense.textContent =`₹${totalExpense}`;
}

function saveTransactions(){

    localStorage.setItem("transactions",JSON.stringify(transactions));

}

function loadTransactions(){
    const storedData =localStorage.getItem("transactions");
    if(storedData){
        transactions = JSON.parse(storedData);
        renderTransactions();
        updateSummary();
        updateStats();
    }
}

function renderTransactions(data = transactions) {

    transactionList.innerHTML = "";

    if(data.length === 0){
        emptyState.style.display ="block";
    }
    else{
        emptyState.style.display ="none";
    }

    data.forEach((transaction)=>{    
        const iconClass = categoryIcons[transaction.category] ||"fa-receipt";
        const bgClass = transaction.type === "Income"? "income-bg": "expense-bg";

        const div = document.createElement("div");
        div.classList.add("transaction");

        const transactionInfo = document.createElement("div");
        transactionInfo.classList.add("transaction-info");

        // Icon Container

        const transactionIcon = document.createElement("div");
        transactionIcon.classList.add("transaction-icon",bgClass);

        // Icon

        const icon = document.createElement("i");
        icon.classList.add("fa-solid",iconClass);
        transactionIcon.appendChild(icon);

        // Details Wrapper

        const details = document.createElement("div");

        // Title

        const title = document.createElement("h4");
        title.textContent =transaction.title;

        // Category

        const category = document.createElement("span");
        category.textContent =transaction.category;

        //Amount

        const amount = document.createElement("strong");
        amount.textContent =`${transaction.type === "Income" ? "+" : "-"} ₹${transaction.amount}`;
        amount.classList.add(transaction.type === "Income"? "income": "expense");

        //Delete Button
        const deleteBtn =document.createElement("button");
        deleteBtn.classList.add("delete-btn");
        deleteBtn.innerHTML ='<i class="fa-solid fa-trash"></i>';

        deleteBtn.addEventListener("click",() => {
                deleteTransaction(transaction.id);
            }
        );

        //Edit Button
       const editBtn =document.createElement("button");
       editBtn.classList.add("edit-btn");
       editBtn.innerHTML ='<i class="fa-solid fa-pen"></i>';

       editBtn.addEventListener("click",() => {
            titleInput.value =transaction.title;
            amountInput.value =transaction.amount;
            categoryInput.value =transaction.category;
            typeInput.value =transaction.type;
            dateInput.value =transaction.date;
            editingId =transaction.id;
            addBtn.textContent ="Update Transaction";
        }
       );

        const actions =document.createElement("div");
        actions.classList.add("transaction-actions");
        actions.appendChild(amount);
        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        // Append Title + Category

        details.appendChild(title);
        details.appendChild(category);

        // Append Icon + Details

        transactionInfo.appendChild(transactionIcon);
        transactionInfo.appendChild(details);

        // Finally append inside main div

        div.appendChild(transactionInfo);
        div.appendChild(actions);
        transactionList.appendChild(div);

    });

}

function applyFilters(){

    let filtered =[...transactions];

    const selectedCategory = filterInput.value;

    if(selectedCategory !== "All Categories"){

        filtered =filtered.filter(transaction =>transaction.category ===selectedCategory);

    }

    const searchValue =searchInput.value.toLowerCase();

    filtered =filtered.filter(transaction =>transaction.title.toLowerCase().includes(searchValue));

    const sortValue =sortInput.value;
    if(sortValue === "high"){
        filtered.sort((a,b) => b.amount - a.amount);
    }
    else if(sortValue === "low"){
        filtered.sort((a,b) => a.amount - b.amount);
    }
    else if(sortValue === "newest"){
        filtered.sort((a,b) =>b.id - a.id);
    }
    else if(sortValue === "oldest"){
        filtered.sort((a,b) =>a.id - b.id);
    }


    renderTransactions(filtered);

}

function updateStats(){

    totalTransactionsEl.textContent =transactions.length;

    const currentMonth =new Date().toISOString().slice(0,7);

    const monthlyIncome =transactions.filter(item =>item.type === "Income" &&item.date.startsWith(currentMonth)).reduce((acc,item)=>acc + item.amount,0);
    const monthlyExpense =transactions.filter(item =>item.type === "Expense" &&item.date.startsWith(currentMonth)).reduce((acc,item)=>acc + item.amount,0);

    monthlyIncomeEl.textContent = `₹${monthlyIncome.toFixed(2)}`;
    monthlyExpenseEl.textContent = `₹${monthlyExpense.toFixed(2)}`;

    const savingsRate =monthlyIncome > 0 ? ((monthlyIncome -monthlyExpense)/monthlyIncome*100).toFixed(1):0;
    savingsRateEl.textContent = `${savingsRate}%`;

}

function exportTransactions(){
    let csv ="Title,Amount,Category,Type,Date\n";
    transactions.forEach(transaction => {
        csv +=`${transaction.title},${transaction.amount},${transaction.category},${transaction.type},${transaction.date}\n`;
    });
    const blob =new Blob([csv],{type:"text/csv"});  
    const url =URL.createObjectURL(blob);
    const a =document.createElement("a");
    a.href =url;
    a.download = "transactions.csv";
    a.click();
    URL.revokeObjectURL(url);
}

function loadTheme(){

    const savedTheme =localStorage.getItem("theme");

    if(savedTheme === "true"){
        document.body.classList.add("dark");
    }

}

searchInput.addEventListener("input", () => {
    applyFilters();
});

filterInput.addEventListener("change", () => {
    applyFilters();
});

sortInput.addEventListener("change",() => {
    applyFilters();
});

exportBtn.addEventListener("click", () => {
    exportTransactions();
});

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    const isDark =document.body.classList.contains("dark");
    localStorage.setItem("theme",isDark);

    if(document.body.classList.contains("dark")){
        themeIcon.className ="fa-solid fa-sun";
        }
    else{
        themeIcon.className ="fa-solid fa-moon";
    }

});

chips.forEach((chip) => {

    chip.addEventListener("click", () => {
        filterInput.value =chip.dataset.category;
        applyFilters();
    });

});

loadTheme();
loadTransactions();
renderTransactions();
updateSummary();