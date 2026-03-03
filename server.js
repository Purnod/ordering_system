//  Import the required modules
const express = require('express');    // Express framework to handle HTTP requests
const mysql = require('mysql2');       // MySQL library to connect to database
const app = express();                 // Create an Express application
const PORT = 3000;                  // Port number for the server to listen on
const cors = require("cors");
app.use(cors()); // allows all origins to access your backend


//  Allows Express to read JSON sent from frontend
app.use(express.json());               

//  Serve static files - 
app.use(express.static('public'));     // Serves customer site from public folder
app.use('/admin', express.static('admin')); // Serves admin site from /admin path

// Function to Create MySQL connection
const db = mysql.createConnection({
    host: 'localhost',                 
    user: 'MySQL USERNAME',                     
    password: 'MYSQL PASSWORD',              
    database: 'DB NAME'          
});

// Function to connect to MySQL database
db.connect((err) => {
    if (err) {
        console.error('MySQL connection error:', err);
        return;
    }
    console.log('Connected to MySQL database!');
});
//---------------------------------------------------------------------------------------------------------------------------------------------------------------------
//---------------------------------------------------------------------------------------------------------------------------------------------------------------------
;
// ===============================
// CREATE NEW ORDER (Customer Side)
// ===============================
app.post("/orders", (req, res) => {

    const {
        customer_name,
        order_type,       // "Dine-In" or "Takeaway"
        payment_method,   // "Cash" or "Card"
        items,            // array of items [{name, quantity, unit_price, instruction}]
        vat,
        service_charge,
        card_fee
    } = req.body;

    if (!items || items.length === 0) {
        return res.status(400).json({ error: "Order must contain at least one item." });
    }

    //  Calculate subtotal
    let subtotal = 0;
    items.forEach(item => {
        subtotal += item.quantity * item.unit_price;
    });

    //  Calculate total
    const total = subtotal + (vat || 0) + (service_charge || 0) + (card_fee || 0);

    //  Insert into orders table
    const orderSql = `
        INSERT INTO orders 
        (customer_name, order_type, payment_method, subtotal, vat, service_charge, card_fee, total, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending', NOW())
    `;

    const orderValues = [
        customer_name,
        order_type,
        payment_method,
        subtotal,
        vat || 0,
        service_charge || 0,
        card_fee || 0,
        total
    ];

    db.query(orderSql, orderValues, (err, result) => {
        if (err) return res.status(500).json({ error: err });

        const orderId = result.insertId;

        //  Insert items into order_items table
        const itemSql = `
            INSERT INTO order_items 
            (order_id, item_name, quantity, unit_price, total, instruction)
            VALUES ?
        `;

        const itemValues = items.map(item => [
            orderId,
            item.name,
            item.quantity,
            item.unit_price,
            item.quantity * item.unit_price,
            item.instruction || ""
        ]);

        db.query(itemSql, [itemValues], (err2) => {
            if (err2) return res.status(500).json({ error: err2 });

            res.json({
                message: "Order created successfully!",
                orderId: orderId
            });
        });
    });
});


// ===============================
// GET ALL PENDING ORDERS (Restaurant Side)
// ===============================
app.get("/orders", (req, res) => {

    const sql = `
    SELECT 
        o.id,
        o.subtotal,
        o.vat,
        o.service_charge,
        o.card_fee,
        o.total AS order_total,
        o.change_amount,
        o.payment_method,
        o.created_at,
        o.completed_at,
        o.order_type,

        oi.id AS item_id,
        oi.item_name,
        oi.quantity,
        oi.unit_price,
        oi.total AS item_total,
        oi.instruction

    FROM orders o
    JOIN order_items oi ON o.id = oi.order_id
    WHERE o.status = 'Pending'
    ORDER BY o.created_at DESC
`;

    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err });

        res.json(results);
    });
});


// ===============================
// MARK ORDER AS COMPLETED
// ===============================
app.patch("/orders/:id/complete", (req, res) => {

    const orderId = req.params.id;

    const sql = `
        UPDATE orders 
        SET status='completed', completed_at=NOW() 
        WHERE id=?
    `;

    db.query(sql, [orderId], (err) => {
        if (err) return res.status(500).json({ error: err });

        res.json({ message: "Order marked as completed!" });
    });
});


// ===============================
// GET COMPLETED ORDERS
// ===============================
app.get("/orders/completed", (req, res) => {

    const sql = `
        SELECT o.*, 
            oi.id AS item_id,
            oi.item_name,
            oi.quantity,
            oi.unit_price,
            oi.instruction
        FROM orders o
        JOIN order_items oi ON o.id = oi.order_id
        WHERE o.status = 'completed'
        ORDER BY o.completed_at DESC
    `;

    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err });

        res.json(results);
    });
});

// Update change amount for an order
app.patch("/orders/:id/change", (req, res) => {
    const orderId = req.params.id;
    const { change_amount } = req.body;

    const sql = "UPDATE orders SET change_amount = ? WHERE id = ?";
    db.query(sql, [change_amount, orderId], (err) => {
        if (err) return res.status(500).json({ error: err });
        res.json({ message: "Change amount updated" });
    });
});

//  Start the server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port :${PORT}`);
});
