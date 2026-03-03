let cart = [];

// Get the current server address automatically
const SERVER_URL = window.location.protocol + '//' + window.location.host;

// Example: if you're on http://192.168.1.100:3000
// SERVER_URL becomes "http://192.168.1.100:3000"



function addToCart(item) {

    let existingItem = cart.find(c => c.id === item.id);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: 1,
            instruction: ""
        });
    }
    console.log("Cart:", cart);

    renderCart();
    document.getElementById("cart-toggle").style.transform = "scale(1.1)";
    setTimeout(() => {
        document.getElementById("cart-toggle").style.transform = "scale(1)";
        }, 150);
}

//cart section 

function toggleCart() {
    document.getElementById("cart-sidebar").classList.toggle("open");
    document.body.classList.add("cart-open");
}

function closeCart() {
    document.getElementById("cart-sidebar").classList.remove("open");
    document.body.classList.remove("cart-open");
}

//cart rendering function

function renderCart() {

    let container = document.getElementById("cart-container");
    container.innerHTML = "";

    let subtotal = 0;

    cart.forEach((item, index) => {

        subtotal += item.price * item.quantity;

        let div = document.createElement("div");
        div.className = "cart-item";

        div.innerHTML = `
            <h4>${item.name}</h4>
            <p>Price: LKR ${item.price}</p>
            <p>
                Qty:
                <button onclick="decreaseQty(${index})">-</button>
                ${item.quantity}
                <button onclick="increaseQty(${index})">+</button>
            </p>

            <textarea placeholder="Special instruction and/or delivery info..."
                onchange="updateInstruction(${index}, this.value)">${item.instruction || ""}</textarea>

            <button onclick="removeItem(${index})">Remove</button>
        `;

        container.appendChild(div);
        // Update cart count badge
        
    });

    document.getElementById("cart-count").innerText = cart.length;
    calculateTotals(subtotal);
}

// Menu card section 
let menuItems = [
    {
        id: 1,
        name: "NAME OF THE FOOD",
        price: 0,
        image: "Media/image placeholder.jpg"
    },
    {
        id: 2,
        name: "NAME OF THE FOOD",
        price: 0,
        image: "Media/image placeholder.jpg"
    },
    {
        id: 3,
       name: "NAME OF THE FOOD",
        price: 0,
        image: "Media/image placeholder.jpg"
    },
    {
        id: 4,
        name: "NAME OF THE FOOD",
        price: 0,
        image: "Media/image placeholder.jpg"
    },
    {
        id: 5,
        name: "NAME OF THE FOOD",
        price: 0,
        image: "Media/image placeholder.jpg"
    } 
    // Add more items as needed
];

// Get section
let menuSection = document.getElementById("menu-section");

// Generate cards
function displayMenu() {

    menuSection.innerHTML = "";

    menuItems.forEach((item, index)=> {

        let card = document.createElement("div");
        card.className = "Menu_Card";

        card.innerHTML = `
            <img src="${item.image}" alt="${item.name}">
            <h3>${item.name}</h3>
            <p>LKR ${item.price}</p>          
            <button class="cart-btn" onclick="addToCart(menuItems[${index}])">
                Add To Cart
            </button>
        `;

        menuSection.appendChild(card);
    });
}

displayMenu();

// Quantity functions

function increaseQty(index) {
    cart[index].quantity += 1;
    renderCart();
}

function decreaseQty(index) {
    if (cart[index].quantity > 1) {
        cart[index].quantity -= 1;
    } else {
        cart.splice(index, 1);
    }
    renderCart();
}

function removeItem(index) {
    cart.splice(index, 1);
    renderCart();
}

// instruction function

function updateInstruction(index, value) {
    cart[index].instruction = value;
}

// Calculate totals function
function calculateTotals() {

    let subtotal = 0;

    cart.forEach(item => {
        subtotal += item.price * item.quantity;
    });

    let vat = subtotal * 0;

    // Order Type Logic
    let orderType = document.querySelector('input[name="orderType"]:checked').value;

    let service = 0;

    if (orderType === "dine-in") {
        service = subtotal * 0;
    }
    else if (orderType === "delivery") {
        service = subtotal * 0;
    }
    else {
        service = 0;
    }

    // Payment Method Logic
    let paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;

    let cardFee = 0;

    if (paymentMethod === "card") {
        cardFee = (subtotal + vat + service) * 0.00;
    }

    let total = subtotal + vat + service + cardFee;

    document.getElementById("subtotal").innerText = subtotal.toFixed(2);
    document.getElementById("vat").innerText = vat.toFixed(2);
    document.getElementById("service").innerText = service.toFixed(2);
    document.getElementById("card-fee").innerText = cardFee.toFixed(2);
    document.getElementById("total").innerText = total.toFixed(2);

    // Show / hide card fee row
    document.getElementById("card-fee-row").style.display =
        paymentMethod === "card" ? "block" : "none";
}

//order function 

function addOrder() {

    if (cart.length === 0) {
        alert("Cart is empty!");
        return;
    }

    // Get selected order type
    const orderType = document.querySelector('input[name="orderType"]:checked').value;

    // Get payment method
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;

    // Calculate totals from UI
    const vat = parseFloat(document.getElementById("vat").innerText) || 0;
    const serviceCharge = parseFloat(document.getElementById("service").innerText) || 0;
    const cardFee = parseFloat(document.getElementById("card-fee").innerText) || 0;

    // Prepare items array properly
    const items = cart.map(item => ({
        name: item.name,
        quantity: item.quantity,
        unit_price: item.price,
        instruction: item.instruction || ""
    }));

    const orderData = {
        customer_name: "Walk-in Customer",
        order_type: orderType,
        payment_method: paymentMethod,
        items: items,
        vat: vat,
        service_charge: serviceCharge,
        card_fee: cardFee
    };

    fetch(`${SERVER_URL}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData)
    })
    .then(response => response.json())
    .then(data => {
        console.log("Order sent:", data);

        alert("Order placed successfully!");

        cart = [];
        renderCart();
        document.getElementById("cart-count").innerText = 0;
    })
    .catch(err => console.error("Error:", err));
}
    


function closePopup() {
    document.getElementById("order-popup").style.display = "none";
    
}

