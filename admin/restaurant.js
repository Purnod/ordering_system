// Get the current server address automatically
const SERVER_URL = window.location.protocol + '//' + window.location.host;

// Example: if you're on http://192.168.1.100:3000
// SERVER_URL becomes "http://192.168.1.100:3000"

// ==============================
// INITIAL LOAD
// ==============================

fetchOrders();
fetchCompletedOrders();
setInterval(fetchOrders, 3000);
setInterval(fetchCompletedOrders, 3000);
let openAdvancedOrders = new Set();
let openAdvancedCompletedOrders = new Set();

let orders = [];
let completedOrders = [];

// ==============================
// AUDIO
// ==============================

let ordersound = new Audio("Media/Order Sound.mp3");
ordersound.loop = true;

document.addEventListener("click", function unlockAudio() {
    ordersound.play().then(() => {
        ordersound.pause();
        ordersound.currentTime = 0;
        console.log("Audio unlocked");
    }).catch(() => {});
    document.removeEventListener("click", unlockAudio);
});

// ==============================
// NOTIFICATION LOGIC
// ==============================

let previousOrderIds = [];
let isFirstLoad = true;

// ==============================
// FETCH PENDING ORDERS
// ==============================

function fetchOrders() {

    fetch(`${SERVER_URL}/orders`)   
    .then(res => res.json())
    .then(data => {
        

        // 🔹 Step 1: Group flat DB rows into structured orders
        let grouped = {};

        data.forEach(row => {

            if (!grouped[row.id]) {
                grouped[row.id] = {
                    id: row.id,
                    customer_name: row.customer_name,
                    subtotal: Number(row.subtotal || 0),
                    vat: Number(row.vat || 0),
                    service_charge: Number(row.service_charge || 0),
                    card_fee: Number(row.card_fee || 0),
                    grand_total: Number(row.order_total || 0),
                    payment_method: row.payment_method,
                    created_at: row.created_at,
                    change_amount: row.change_amount,
                    order_type: row.order_type,
                    items: []
                };
            }

            // Push each item into items array
            grouped[row.id].items.push({
                name: row.item_name,
                quantity: Number(row.quantity || 0),
                price: Number(row.unit_price || 0),
                total: Number(row.item_total || 0),
                order_type: row.order_type,
                instruction: row.instruction || ""
,            });

        });

        // Convert grouped object into array
        orders = Object.values(grouped);

        console.log("Structured Orders:", orders);
        // 🔹 First load logic (no sound)
        if (isFirstLoad) {
            previousOrderIds = orders.map(o => o.id);
            isFirstLoad = false;
            displayTransactions();
            return;
        }

        // 🔹 Notification logic
        let newOrders = orders.filter(o => !previousOrderIds.includes(o.id));
        if (newOrders.length > 0) {
            ordersound.play().catch(() => {});
            document.getElementById("order-popup").style.display = "flex";
        }

        previousOrderIds = orders.map(o => o.id);

        displayTransactions();
    })
    .catch(err => console.error(err));
}

// ==============================
// FETCH COMPLETED ORDERS
// ==============================

function fetchCompletedOrders() {

    fetch(`${SERVER_URL}/orders/completed`)
    .then(res => res.json())
    .then(data => {

        let grouped = {};

        data.forEach(row => {

            if (!grouped[row.id]) {
                grouped[row.id] = {
                    id: row.id,
                    customer_name: row.customer_name,
                    subtotal: row.subtotal,
                    vat: row.vat,
                    service_charge: row.service_charge,
                    card_fee: row.card_fee,
                    grand_total: row.total,
                    payment_method: row.payment_method,
                    created_at: row.created_at,
                    completed_at: row.completed_at,
                    change_amount: row.change_amount,
                    items: []
                };
            }

            grouped[row.id].items.push({
                name: row.item_name,
                quantity: row.quantity,
                price: row.unit_price,
                instruction: row.instruction || ""
            });

        });

        completedOrders = Object.values(grouped);

        displayCompletedOrders();
        

    })
    .catch(err => console.error(err));
}


fetchOrders()

// Page wide JavaScript

function showPage() {
    let hash = window.location.hash;

    // Show selected section
    if (hash === "#Transactions") {
        document.getElementById("Transactions").style.display = "block";
        document.getElementById("Completed_Orders").style.display = "none";
        // document.getElementById("Order_Login").style.display = "none";
        displayTransactions();
    } 
    else if (hash === "#Completed_Orders") {
        document.getElementById("Completed_Orders").style.display = "block";
        document.getElementById("Transactions").style.display = "none";
        // document.getElementById("Order_Login").style.display = "none";
        displayCompletedOrders();
    } 
    else {
        // document.getElementById("Order_Login").style.display = "block";
        document.getElementById("Transactions").style.display = "block";
        document.getElementById("Completed_Orders").style.display = "block";
        // displayMenu();
        displayCompletedOrders();
        displayTransactions();
    }
}

// Run when page loads
window.addEventListener("load", showPage);

// Run when hash changes
window.addEventListener("hashchange", showPage);

function closePopup() {
    document.getElementById("order-popup").style.display = "none";
    ordersound.pause();
    ordersound.currentTime = 0;
}

// ==============================
// TOGGLE ADVANCED VIEW
// ==============================

function toggleAdvanced(orderId) {
    const section = document.getElementById(`advanced-${orderId}`);
    const orderCard = section.closest('.transaction-item');
    const arrow = orderCard.querySelector('.toggle-btn');
    
    if (!section || !arrow) return;

    // Toggle the section visibility using classes
    section.classList.toggle('open');
    arrow.classList.toggle('rotate');
    
    // Update the Set to track open state
    if (section.classList.contains('open')) {
        openAdvancedOrders.add(orderId);
    } else {
        openAdvancedOrders.delete(orderId);
    }
}

function toggleCompletedAdvanced(orderId) {

    const section = document.getElementById(`completed-advanced-${orderId}`);
    const btn = document.querySelector(`#completed-orders-list button[onclick*="${orderId}"]`);
    if (!section) return;

    section.classList.toggle("open");
    if (btn) btn.classList.toggle("rotate");
    
    if (section.classList.contains("open")) {
        openAdvancedCompletedOrders.add(orderId);
    } else {
        openAdvancedCompletedOrders.delete(orderId);
    }
}
// ==============================
// DISPLAY PENDING ORDERS
// ==============================

function displayTransactions() {
    

    let container = document.getElementById("pending-orders-list");
    container.innerHTML = "";

    orders.forEach(order => {

        let div = document.createElement("div");
        div.className = "transaction-item";

        /* -------------------------
           Build Items HTML
        ------------------------- */

        let itemsHTML = "";

        if (order.items && order.items.length > 0) {

            order.items.forEach(item => {

                itemsHTML += `
                    <div class="item-line">
                        <span><strong>${item.name}</strong></span>
                        <span>Qty: ${item.quantity}</span>
                        <span>Unit: LKR ${item.price}</span>
                        <span>Total: LKR ${item.total}</span>
                        <span>Type: ${item.order_type}</span>
                    </div>
                    ${item.instruction ? 
                        `<div class="item-instruction">Instruction: ${item.instruction}</div>` 
                        : ""
                    }
                `;
            });
        }

        /* -------------------------
           Calculate Remaining
        ------------------------- */

        const remaining = order.grand_total - (order.change_amount || 0);

        /* -------------------------
           Build Order Card
        ------------------------- */

        div.innerHTML = `
            <div class="order-header">

                <div class="order-left">
                    <span><strong>Order #${order.id}</strong></span>
                    <span>Remaining: LKR ${remaining}</span>
                </div>

                <div class="order-right">
                    <input type="number"
                        class="change-input"
                        value="${order.change_amount || 0}"
                        min="0"
                        onchange="updateChange(${order.id}, this)">

                    <button class="complete-btn"
                        onclick="markAsCompleted(${order.id})">
                        Mark as Completed
                    </button>

                    <span class="toggle-btn"
                        onclick="toggleAdvanced(${order.id}, this)">
                        ▼
                    </span>
                </div>

            </div>

            <div class="default-view">
                ${itemsHTML}
            </div>

            <div id="advanced-${order.id}" class="advanced-view">
                <div class="advanced-grid">
                    <div><strong>Arrived:</strong> ${new Date(order.created_at).toLocaleString()}</div>
                    <div><strong>Payment:</strong> ${order.payment_method}</div>
                    <div><strong>Subtotal:</strong> LKR ${order.subtotal}</div>
                    <div><strong>VAT:</strong> LKR ${order.vat}</div>
                    <div><strong>Service Charge:</strong> LKR ${order.service_charge}</div>
                    <div><strong>Total:</strong> LKR ${order.grand_total}</div>
                    
                </div>
            </div>
        `;

        container.appendChild(div);

        /* -------------------------
        Restore Open State
        ------------------------- */

        const adv = document.getElementById(`advanced-${order.id}`);
        const arrow = div.querySelector(".toggle-btn");

        if (openAdvancedOrders.has(order.id)) {
            adv.classList.add("open");
            arrow.classList.add("rotate");
        } else {
            adv.classList.remove("open");
            arrow.classList.remove("rotate");
        }

    });
}

// ==============================
// UPDATE CHANGE
// ==============================

function updateChange(orderId, inputElement) {

    let changeValue = parseFloat(inputElement.value) || 0;

    fetch(`${SERVER_URL}/orders/${orderId}/change`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ change_amount: changeValue })
    })
    .then(res => res.json())
    .then(() => fetchOrders())
    .catch(err => console.error(err));
}

// ==============================
// MARK AS COMPLETED
// ==============================

function markAsCompleted(orderId) {

    fetch(`${SERVER_URL}/orders/${orderId}/complete`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" }
    })
    .then(res => res.json())
    .then(() => {
        fetchOrders();
        fetchCompletedOrders();
    })
    .catch(err => console.error(err));
}

// ==============================
// DISPLAY COMPLETED ORDERS
// ==============================

function displayCompletedOrders() {

    let container = document.getElementById("completed-orders-list");
    container.innerHTML = "";

    completedOrders.forEach(order => {

        let div = document.createElement("div");
        div.className = "completed-orders-item";

        let itemsHTML = "";
        order.items.forEach(item => {
            itemsHTML += `
                <div class="item-line">
                    <span>${item.name}</span>
                    <span>Qty: ${item.quantity}</span>
                    <span>Unit: LKR ${item.price}</span>
                    <span>Total: LKR ${item.price * item.quantity}</span>                    
                </div>
                ${item.instruction ? 
                    `<div class="item-instruction">📝 Instruction: ${item.instruction}</div>` 
                    : ""
                }
            `;
        });

        div.innerHTML = `
            <h3>
                Order Number:${order.id}
                <button onclick="toggleCompletedAdvanced(${order.id})">▼</button>
            </h3>

            ${itemsHTML}

            <div id="completed-advanced-${order.id}" class="advanced-view">
                 

                <p><strong>Order Arrived:</strong> 
                    ${new Date(order.created_at).toLocaleString()}
                </p>

                <p><strong>Order Completed:</strong> 
                    ${new Date(order.completed_at).toLocaleString()}
                </p>

                <p><strong>Subtotal:</strong> LKR ${order.subtotal || 0}</p>
                <p><strong>VAT:</strong> LKR ${order.vat}</p>
                <p><strong>Service Charge:</strong> LKR ${order.service_charge}</p>
                <p><strong>Grand Total:</strong> LKR ${order.grand_total}</p>
                <p><strong>Payment Method:</strong> ${order.payment_method}</p>
                <p><strong>Change:</strong> LKR ${order.change_amount || 0}</p>

            </div>

            <span class="completed-span">Completed Order</span>
        `;

        container.appendChild(div);
        if (openAdvancedCompletedOrders.has(order.id)) {
            const adv = document.getElementById(`completed-advanced-${order.id}`);
            adv.classList.add("open");
        }
    });
}