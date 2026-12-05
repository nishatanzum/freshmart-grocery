require("dotenv").config();
const express = require("express");
const mysql = require("mysql2/promise");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "freshmart_db",
  waitForConnections: true,
  connectionLimit: 10
});

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (err) {
    res.status(500).json({ status: "error", message: "Database connection failed" });
  }
});

app.get("/api/products", async (req, res) => {
  try {
    const { category, search } = req.query;
    let sql = "SELECT * FROM products WHERE stock > 0";
    const params = [];
    if (category && category !== "All") {
      sql += " AND category = ?";
      params.push(category);
    }
    if (search) {
      sql += " AND (name LIKE ? OR description LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }
    sql += " ORDER BY name";
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not load products." });
  }
});

app.get("/api/categories", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT DISTINCT category FROM products ORDER BY category");
    res.json(rows.map(row => row.category));
  } catch (err) {
    res.status(500).json({ message: "Could not load categories." });
  }
});

// Admin/demo endpoint: create a product. Protect with authentication before public deployment.
app.post("/api/products", async (req, res) => {
  try {
    const { name, category, description = "", price, unit = "piece", image_url = "", stock = 0 } = req.body;
    if (!name || !category || !Number.isFinite(Number(price)) || Number(price) <= 0) {
      return res.status(400).json({ message: "Name, category and a valid price are required." });
    }
    const [result] = await pool.query(
      "INSERT INTO products (name, category, description, price, unit, image_url, stock) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [name, category, description, Number(price), unit, image_url, Math.max(0, Number(stock) || 0)]
    );
    res.status(201).json({ id: result.insertId, message: "Product created." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not create product." });
  }
});

app.post("/api/orders", async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { customer, items } = req.body;
    if (!customer?.name || !customer?.email || !customer?.phone || !customer?.address ||
        !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Please provide customer details and at least one item." });
    }
    await connection.beginTransaction();

    const ids = [...new Set(items.map(item => Number(item.productId)))];
    if (ids.some(id => !Number.isInteger(id) || id <= 0)) {
      await connection.rollback();
      return res.status(400).json({ message: "Invalid product in cart." });
    }

    const [products] = await connection.query(
      `SELECT id, name, price, stock FROM products WHERE id IN (${ids.map(() => "?").join(",")}) FOR UPDATE`, ids
    );
    const productMap = new Map(products.map(p => [p.id, p]));
    let total = 0;
    const normalized = [];
    for (const item of items) {
      const product = productMap.get(Number(item.productId));
      const quantity = Number(item.quantity);
      if (!product || !Number.isInteger(quantity) || quantity < 1 || product.stock < quantity) {
        throw new Error(`Insufficient stock or invalid quantity for ${product?.name || "a product"}.`);
      }
      total += Number(product.price) * quantity;
      normalized.push({ product, quantity });
    }

    const [customerResult] = await connection.query(
      "INSERT INTO customers (name, email, phone, address) VALUES (?, ?, ?, ?)",
      [customer.name.trim(), customer.email.trim(), customer.phone.trim(), customer.address.trim()]
    );
    const [orderResult] = await connection.query(
      "INSERT INTO orders (customer_id, total) VALUES (?, ?)", [customerResult.insertId, total]
    );

    for (const line of normalized) {
      await connection.query(
        "INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)",
        [orderResult.insertId, line.product.id, line.quantity, line.product.price]
      );
      await connection.query("UPDATE products SET stock = stock - ? WHERE id = ?", [line.quantity, line.product.id]);
    }

    await connection.commit();
    res.status(201).json({ message: "Order placed successfully!", orderId: orderResult.insertId, total });
  } catch (err) {
    await connection.rollback();
    res.status(400).json({ message: err.message || "Could not place order." });
  } finally {
    connection.release();
  }
});

app.get("/api/orders", async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT o.id, o.total, o.status, o.created_at,
             c.name AS customer_name, c.email, c.phone, c.address
      FROM orders o JOIN customers c ON c.id = o.customer_id
      ORDER BY o.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Could not load orders." });
  }
});

app.patch("/api/orders/:id/status", async (req, res) => {
  const allowed = ["Pending", "Confirmed", "Delivered", "Cancelled"];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Invalid status." });
  try {
    const [result] = await pool.query("UPDATE orders SET status = ? WHERE id = ?", [req.body.status, req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Order not found." });
    res.json({ message: "Order status updated." });
  } catch (err) {
    res.status(500).json({ message: "Could not update order." });
  }
});

app.get("*", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(PORT, () => console.log(`FreshMart running at http://localhost:${PORT}`));
